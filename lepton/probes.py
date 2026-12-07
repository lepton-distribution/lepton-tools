"""Sondes et cartes du poste (EP-6 du chantier espace-projet, PA-E12 du 2026-12-07).

Sondes connectées : listées par l'hôte, jamais par OpenOCD (aucune énumération ; son pilote ST-LINK
n'affiche pas le numéro de la sonde prise) : macOS `ioreg` (plist), Linux `/sys/bus/usb/devices`.
Type (`sonde` du schéma des greffons) par VID:PID, jamais par le nom USB (`STLINK_V3` / `STLINK-V3`).

Cartes : bloc `cartes` du fichier de poste (`{<carte>: {serie, bsp: [...], sonde?}}`, T7 : une carte
par sonde physique ; un BSP peut avoir plusieurs cartes, une carte servir plusieurs BSP). Projetées par
`lepton generate` dans les lancements, les tâches « flasher » et `<rootstock>/.lepton/sondes.cmake`,
seul fichier que lit le lecteur CMake du noyau (`LEPTON_POSTE_SONDES`), sans rien savoir du projet.
"""

import json
import plistlib
import re
import subprocess
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

from lepton.errors import EXIT_OK, EXIT_TOOL, LeptonError

SERIAL = re.compile(r"^[A-Za-z0-9._:-]+$")          # motif du schéma et du lecteur du noyau
CARD_NAME = re.compile(r"^[a-z0-9][a-z0-9-]*$")
PROBE_TYPES = ("stlink", "cmsis-dap", "jlink")
CMAKE_FILE = Path(".lepton") / "sondes.cmake"       # <rootstock>/.lepton/sondes.cmake, non versionné
CMAKE_PREFIX = "LEPTON_POSTE_SONDES_"               # + <bsp> : « <sonde>|<numéro>|<carte> », liste CMake
SYSFS = Path("/sys/bus/usb/devices")

# PID du pilote ST-LINK d'OpenOCD 0.12.0 (stlink_usb.c : V1, V2, V2-1, V3 et variantes)
_STLINK_PIDS = {0x3744, 0x3748, 0x374B, 0x374D, 0x374E, 0x374F, 0x3752, 0x3753, 0x3754, 0x3757}
_MODELS = {0x3744: "ST-LINK/V1", 0x3748: "ST-LINK/V2", 0x374B: "ST-LINK/V2-1", 0x3752: "ST-LINK/V2-1",
           0x374D: "STLINK-V3", 0x374E: "STLINK-V3", 0x374F: "STLINK-V3", 0x3753: "STLINK-V3",
           0x3754: "STLINK-V3", 0x3757: "STLINK-V3"}
ST_VID, ATMEL_VID, SEGGER_VID = 0x0483, 0x03EB, 0x1366


@dataclass
class Probe:
    """Sonde connectée : `sonde` du schéma, modèle, numéro de série, VID:PID, console (port série)."""
    sonde: str
    modele: str
    serie: str
    vid_pid: str
    port: str | None = None


def probe_type(vid: int, pid: int, product: str) -> str | None:
    """Type de sonde par VID:PID (CMSIS-DAP : aussi par le nom, norme d'Arm) ; inconnue : None."""
    if vid == ST_VID and pid in _STLINK_PIDS:
        return "stlink"
    if vid == SEGGER_VID:
        return "jlink"
    if (vid, pid) == (ATMEL_VID, 0x2111) or "CMSIS-DAP" in product.upper().replace("_", "-"):
        return "cmsis-dap"
    return None


def _probe(vid: int, pid: int, product: str, serial: str | None, port: str | None) -> Probe | None:
    kind = probe_type(vid, pid, product)
    if kind is None or not serial:
        return None
    model = _MODELS.get(pid, product) if kind == "stlink" else product
    return Probe(kind, model, serial, f"{vid:04X}:{pid:04X}", port)


# --------------------------------------------------------------------------
# énumération par l'hôte
# --------------------------------------------------------------------------
def from_ioreg(data: bytes) -> list[Probe]:
    """Sortie de `ioreg -a -r -l -c IOUSBHostDevice` (plist) : arbre parcouru en entier (sondes derrière
    un concentrateur) ; console : premier `IOCalloutDevice` d'un descendant."""
    def walk(nodes):
        for n in nodes:
            yield n
            yield from walk(n.get("IORegistryEntryChildren", []))

    def callout(node) -> str | None:
        for n in walk([node]):
            if "IOCalloutDevice" in n:
                return n["IOCalloutDevice"]
        return None

    probes, seen = [], set()
    for n in walk(plistlib.loads(data) if data.strip() else []):
        if "idVendor" not in n or "USB Serial Number" not in n:
            continue
        p = _probe(n["idVendor"], n.get("idProduct", 0), n.get("USB Product Name", ""),
                   n["USB Serial Number"], callout(n))
        if p is not None and p.serie not in seen:
            seen.add(p.serie)
            probes.append(p)
    return probes


def from_sysfs(root: Path = SYSFS) -> list[Probe]:
    """`/sys/bus/usb/devices/<périphérique>/{idVendor,idProduct,product,serial}` ; console : `tty*` d'une
    interface (`<périphérique>:<config>.<n>/tty/ttyACM0`)."""
    def read(path: Path) -> str:
        try:
            return path.read_text(encoding="utf-8", errors="replace").strip()
        except OSError:
            return ""

    probes = []
    for dev in sorted(root.glob("*")):
        if ":" in dev.name or not (dev / "idVendor").is_file():
            continue
        try:
            vid, pid = int(read(dev / "idVendor"), 16), int(read(dev / "idProduct"), 16)
        except ValueError:
            continue
        ttys = sorted(t.name for t in dev.glob(f"{dev.name}:*/tty/*")) or \
            sorted(t.name for t in dev.glob(f"{dev.name}:*/tty*") if t.name.startswith("tty"))
        p = _probe(vid, pid, read(dev / "product"), read(dev / "serial"), f"/dev/{ttys[0]}" if ttys else None)
        if p is not None:
            probes.append(p)
    return probes


def connected() -> list[Probe]:
    """Sondes connectées à l'hôte ; hôte non pris en charge ou `ioreg` en échec : code 2."""
    if sys.platform == "darwin":
        try:
            out = subprocess.run(["ioreg", "-a", "-r", "-l", "-c", "IOUSBHostDevice"], capture_output=True,
                                 check=True).stdout
        except (OSError, subprocess.CalledProcessError) as e:
            raise LeptonError(f"ioreg : {e}", "liste des périphériques USB indisponible", EXIT_TOOL)
        return from_ioreg(out)
    if sys.platform.startswith("linux"):
        return from_sysfs()
    raise LeptonError(f"liste des sondes : hôte {sys.platform} non pris en charge (macOS, Linux)",
                      "numéro de série par lepton probe set --serie", EXIT_TOOL)


# --------------------------------------------------------------------------
# cartes du fichier de poste
# --------------------------------------------------------------------------
@dataclass
class Card:
    nom: str
    serie: str
    bsp: list[str]
    sonde: str | None = None

    def probe_for(self, admitted: list[str]) -> str | None:
        """Sonde de la carte pour un BSP qui admet `admitted` : `sonde` si admise, sinon la première admise ;
        `sonde` non admise : None (carte hors de ce BSP pour cette sonde)."""
        if self.sonde is None:
            return admitted[0] if admitted else None
        return self.sonde if self.sonde in admitted else None


def cards_of(data: dict | None) -> list[Card]:
    return [Card(n, c["serie"], list(c["bsp"]), c.get("sonde")) for n, c in ((data or {}).get("cartes") or {}).items()]


def cards_for(cards: list[Card], board: str, admitted: list[str], probe: str) -> list[Card]:
    """Cartes du BSP `board` dont la sonde (selon le BSP) est `probe`, dans l'ordre du fichier."""
    return [c for c in cards if board in c.bsp and c.probe_for(admitted) == probe]


def render_cmake(cards: list[Card], admitted_of: dict[str, list[str]], source: str) -> str:
    """`.lepton/sondes.cmake` : par BSP greffé, cartes « <sonde>|<numéro>|<carte> » dans l'ordre du
    fichier de poste ; forme définie par le lecteur du noyau (`_lepton_sonde_cfg`)."""
    lines = [f"# généré par lepton generate depuis {source} : ne pas éditer",
             f"# {CMAKE_PREFIX}<bsp> : cartes du BSP, « <sonde>|<numéro de série>|<carte> », ordre du fichier"
             " de poste (la première : construction, flash et tests ; lu par cmake/lepton_greffons.cmake du noyau)"]
    for board in sorted(admitted_of):
        entries = [f"{c.probe_for(admitted_of[board])}|{c.serie}|{c.nom}" for c in cards
                   if board in c.bsp and c.probe_for(admitted_of[board])]
        if entries:
            lines.append(f'set({CMAKE_PREFIX}{board} "{";".join(entries)}")')
    return "\n".join(lines) + "\n"


# --------------------------------------------------------------------------
# commandes
# --------------------------------------------------------------------------
def _info(message: str) -> None:
    print(f"lepton: {message}", file=sys.stderr)


def _rootstock_cards(rootstock: str | None):
    """(rootstock, fichier de poste, cartes) ; aucun rootstock trouvé : (None, None, [])."""
    from lepton.poste import Poste
    from lepton.rootstock import Rootstock
    try:
        rs = Rootstock.discover(rootstock)
    except LeptonError:
        if rootstock:
            raise
        return None, None, []
    poste = Poste.of(rs)
    return rs, poste, cards_of(poste.read_data()) if poste is not None else []


def probe_list(args) -> int:
    """lepton probe list [--json] [--sonde S] : sondes connectées, carte du fichier de poste qui les nomme ;
    puis cartes absentes. Code 0, même sans sonde."""
    probes = [p for p in connected() if not args.sonde or p.sonde == args.sonde]
    rs, poste, cards = _rootstock_cards(args.rootstock)
    by_serial = {c.serie: c for c in cards}
    if args.sonde:                   # sonde d'une carte : la sienne, sinon la première admise par ses BSP
        admitted = _context_bsps(rs) if rs is not None else {}
        cards = [c for c in cards if args.sonde in {c.probe_for(admitted.get(b, [])) for b in c.bsp}]
    absent = [c for c in cards if c.serie not in {p.serie for p in probes}]
    if args.json:
        print(json.dumps({"sondes": [{**asdict(p), "carte": by_serial[p.serie].nom if p.serie in by_serial else None,
                                      "bsp": by_serial[p.serie].bsp if p.serie in by_serial else []}
                                     for p in probes],
                          "absentes": [asdict(c) for c in absent]}, ensure_ascii=False, indent=2))
        return EXIT_OK
    if not probes:
        print("aucune sonde connectée" + (f" ({args.sonde})" if args.sonde else ""))
    for p in probes:
        card = by_serial.get(p.serie)
        where = f"carte {card.nom} ({', '.join(card.bsp)})" if card else "carte non déclarée"
        print(f"{p.serie:<24}  {p.sonde:<9}  {p.modele:<14}  {p.vid_pid}  {p.port or '-':<26}  {where}")
    for c in absent:
        print(f"{c.serie:<24}  carte {c.nom} ({', '.join(c.bsp)}) : sonde non connectée")
    if poste is None and probes:
        _info("aucun greffon projet greffé : cartes non déclarables (lepton probe set)")
    return EXIT_OK


def _context_bsps(rs) -> dict[str, list[str]]:
    """BSP greffés du rootstock → sondes admises (champ `sonde`)."""
    from lepton.generate import Context, bsp_probes
    ctx = Context(rs)
    return {n: bsp_probes(m.data) for n, m in ctx.greffons.items() if m.kind == "bsp"}


def probe_set(args) -> int:
    """lepton probe set CARTE [--serie N] --bsp B[,B…] [--sonde S] : crée ou remplace la carte dans le
    fichier de poste, puis régénère l'espace et `.lepton/sondes.cmake`."""
    from lepton import generate
    rs, poste, _ = _rootstock_cards(args.rootstock)
    if rs is None:
        raise LeptonError("aucun rootstock trouvé", "lepton probe set -C <rootstock> …")
    if poste is None:
        raise LeptonError("aucun greffon projet greffé : pas de fichier de poste où déclarer la carte",
                          "lepton generate --probe-serial <n°> (espace), -DLEPTON_BOARD_PROBE_SERIAL=<n°> (CMake)")
    if not CARD_NAME.match(args.carte):
        raise LeptonError(f"nom de carte « {args.carte} » : minuscules, chiffres et tirets, ex. wl55-a")
    boards = [b for b in (x.strip() for x in args.bsp.split(",")) if b]
    known = _context_bsps(rs)
    for b in boards:
        if b not in known:
            raise LeptonError(f"BSP « {b} » non greffé dans ce rootstock",
                              f"BSP greffés : {', '.join(sorted(known)) or 'aucun'}")
        if args.sonde and args.sonde not in known[b]:
            raise LeptonError(f"sonde {args.sonde} non admise par le BSP {b} ({', '.join(known[b])})")
        if not args.sonde and not known[b]:
            raise LeptonError(f"BSP {b} sans champ sonde (BSP QEMU ?) : aucune carte à déclarer")
    serial = args.serie
    if serial is None:
        kinds = {args.sonde} if args.sonde else {known[b][0] for b in boards}
        candidates = [p for p in connected() if p.sonde in kinds]
        if len(candidates) != 1:
            found = ", ".join(f"{p.serie} ({p.modele})" for p in candidates) or "aucune"
            raise LeptonError(f"--serie absent : {len(candidates)} sonde(s) {'/'.join(sorted(kinds))} connectée(s) "
                              f"({found})", "lepton probe list, puis lepton probe set … --serie <n°>")
        serial = candidates[0].serie
        _info(f"sonde connectée retenue : {serial} ({candidates[0].modele})")
    if not SERIAL.match(serial):
        raise LeptonError(f"numéro de série « {serial} » : lettres, chiffres, . _ : - (tel qu'OpenOCD le lit)")
    card = {"serie": serial, "bsp": boards, **({"sonde": args.sonde} if args.sonde else {})}
    poste.set_card(args.carte, card)
    _info(f"carte {args.carte} : {serial}, BSP {', '.join(boards)} → {poste.path}")
    return generate.generate(_regenerate_args(rs))


def probe_unset(args) -> int:
    """lepton probe unset CARTE : retire la carte du fichier de poste, puis régénère."""
    from lepton import generate
    rs, poste, cards = _rootstock_cards(args.rootstock)
    if rs is None or poste is None or args.carte not in {c.nom for c in cards}:
        raise LeptonError(f"carte « {args.carte} » absente du fichier de poste", "lepton probe list")
    poste.set_card(args.carte, None)
    _info(f"carte {args.carte} retirée de {poste.path}")
    return generate.generate(_regenerate_args(rs))


def _regenerate_args(rs):
    import argparse
    return argparse.Namespace(rootstock=str(rs.path), clangd=None, probe_serial=None)

