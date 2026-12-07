"""Fichier de poste (EP-4 du chantier espace-projet, PA-E8 du 2026-12-03) et outils de l'hôte.

`lepton-poste.json` : valeurs propres à la machine (chaîne, outils hôtes), dans le greffon projet
(`scion/sys/user/<nom>/`, C5 (a)), ignoré par git (`.gitignore` à la racine du greffon), greffé par
scion ≥ 0.6.4.0 (`scion/.scion/.scion.ignored.grafted`). Un fichier par rootstock et par projet (T1).
Créé par détection dans le PATH (`lepton seed new`, `lepton generate` s'il manque,
`lepton poste init`) ; un outil nécessaire absent du fichier est détecté puis ajouté. Sans greffon
projet greffé (T11) : détection à chaque génération, aucun fichier.
"""

import json
import os
import re
import shutil
import subprocess
from pathlib import Path

from lepton.errors import EXIT_OK, EXIT_TOOL, EXIT_USER, LeptonError
from lepton.rootstock import STEM_DIR, Rootstock, expand_user, find_manifest
from lepton.seed import _git_root, _info, _remind_commit, _warn, graft_project
from lepton.validation import validate_json

POSTE_FILE = "lepton-poste.json"
POSTE_VERSION = 1
GITIGNORE = ".gitignore"
IGNORED_GRAFTED = Path(STEM_DIR) / ".scion" / ".scion.ignored.grafted"   # déclaration de scion (EP-2)
# Clés de « outils », dans l'ordre d'écriture ; réglages d'espace `lepton.poste.<clé>`
TOOL_KEYS = ("chaine", "gdb", "cmake", "ctest", "clangd", "qemu", "openocd", "lepton")
BASE_TOOLS = ("chaine", "gdb", "cmake", "ctest", "clangd", "lepton")       # toujours nécessaires
GCC = "arm-none-eabi-gcc"

_CLANGD_NAME = re.compile(r"^clangd(?:-mp)?(?:-(\d+))?$")
_CLANGD_VERSION = re.compile(r"clangd version (\d+)\.")


# --------------------------------------------------------------------------
# outils de l'hôte (NF-3 : résolus par le PATH, aucun préfixe codé en dur)
# --------------------------------------------------------------------------
def require_tool(name: str, why: str, *fallbacks: str) -> str:
    """Premier de `name`, `fallbacks` trouvé dans le PATH ; sinon code 2 (EXIT_TOOL)."""
    for candidate in (name, *fallbacks):
        path = shutil.which(candidate)
        if path is not None:
            return path
    names = " ou ".join((name, *fallbacks))
    raise LeptonError(f"{name} absent du PATH ({why})", f"installer {names} et vérifier le PATH", EXIT_TOOL)


def _gdb_has_python(gdb: str) -> bool:
    try:
        out = subprocess.run([gdb, "-nx", "-batch", "-ex", "python print('ok')"],
                             capture_output=True, text=True, timeout=30).stdout
    except (OSError, subprocess.SubprocessError):
        return False
    return out.strip() == "ok"


def find_gdb() -> str:
    """gdb de débogage (O9) : parmi les `arm-none-eabi-gdb` puis `gdb-multiarch` du PATH, le premier
    construit avec Python (lepton-stacks de debug/gdbinit-lepton ; le gdb de l'Arm GNU Toolchain n'en a
    pas) ; à défaut, le premier trouvé (avertissement) ; aucun : code 2."""
    candidates: list[str] = []
    seen = set()
    for name in ("arm-none-eabi-gdb", "gdb-multiarch"):
        for d in os.environ.get("PATH", "").split(os.pathsep):
            path = shutil.which(name, path=d) if d else None
            if path is not None and os.path.realpath(path) not in seen:
                seen.add(os.path.realpath(path))
                candidates.append(path)
    if not candidates:
        return require_tool("arm-none-eabi-gdb", "débogage", "gdb-multiarch")   # code 2 (EXIT_TOOL)
    for gdb in candidates:
        if _gdb_has_python(gdb):
            return gdb
    _warn(f"aucun gdb avec Python dans le PATH ; {candidates[0]} retenu (lepton-stacks indisponible ; "
          "MacPorts arm-none-eabi-gdb +python313, Debian gdb-multiarch)")
    return candidates[0]


def find_clangd(explicit: str | None) -> str | None:
    """clangd LLVM (PA-1) : `--clangd`, sinon le plus récent des `clangd`, `clangd-N`, `clangd-mp-N` du
    PATH dont la version n'est pas celle d'Apple ; à défaut, `clangd` tel quel (avertissement)."""
    if explicit:
        if explicit.startswith("~"):   # D21 : chemin développé ; nom sans `/` cherché dans le PATH
            explicit = str(expand_user(explicit, "--clangd"))
        if "/" in explicit:            # D30 (PA-123) : relatif rendu absolu depuis le répertoire courant
            explicit = os.path.abspath(explicit)
        path = shutil.which(explicit) or (explicit if Path(explicit).is_file() else None)
        if path is None:
            raise LeptonError(f"--clangd « {explicit} » introuvable", "donner le chemin d'un exécutable clangd")
        return path
    best: tuple[int, str] | None = None
    seen = set()
    for d in os.environ.get("PATH", "").split(os.pathsep):
        if not d or not Path(d).is_dir():
            continue
        for p in sorted(Path(d).iterdir()):
            if not _CLANGD_NAME.match(p.name) or p.name in seen or not os.access(p, os.X_OK):
                continue
            seen.add(p.name)
            try:
                out = subprocess.run([str(p), "--version"], capture_output=True, text=True, timeout=10).stdout
            except (OSError, subprocess.SubprocessError):
                continue
            m = _CLANGD_VERSION.search(out)
            if m is None or "Apple" in out:
                continue
            if best is None or int(m.group(1)) > best[0]:
                best = (int(m.group(1)), str(p))
    if best is not None:
        return best[1]
    fallback = shutil.which("clangd")
    _warn("aucun clangd LLVM trouvé dans le PATH" + (f" ; {fallback} retenu" if fallback else " ; clangd.path omis")
          + " (PA-1 : clangd LLVM, ex. MacPorts clang-21, Debian clangd)")
    return fallback


def detect(key: str, clangd: str | None = None) -> str | None:
    """Valeur de l'outil `key` détectée dans le PATH ; outil nécessaire introuvable : code 2 ; clangd
    introuvable : None (avertissement) ; lepton introuvable : None (commande `lepton` telle quelle)."""
    if key == "chaine":
        return str(Path(require_tool(GCC, "clangd --query-driver")).parent)
    if key == "gdb":
        return find_gdb()
    if key == "cmake":
        return require_tool("cmake", "presets")
    if key == "ctest":
        return require_tool("ctest", "tests")
    if key == "clangd":
        return find_clangd(clangd)
    if key == "qemu":
        return require_tool("qemu-system-arm", "configuration qemu")
    if key == "openocd":
        return require_tool("openocd", "configuration carte")
    if key == "lepton":
        return shutil.which("lepton")
    raise ValueError(key)


def _try_detect(key: str, clangd: str | None) -> str | None:
    """Détection sans erreur (création du fichier : outil facultatif absent omis)."""
    try:
        return detect(key, clangd)
    except LeptonError:
        return None


# --------------------------------------------------------------------------
# fichier de poste du greffon projet
# --------------------------------------------------------------------------
class Poste:
    """Fichier de poste d'un greffon projet greffé (`clone` : répertoire qui porte `scion/`)."""

    def __init__(self, clone: Path, name: str):
        self.clone, self.name = clone, name
        self.rel = f"sys/user/{name}/{POSTE_FILE}"          # relatif à scion/ et au trunk
        self.path = clone / STEM_DIR / self.rel

    @classmethod
    def of(cls, rs: Rootstock, name: str | None = None) -> "Poste | None":
        """Greffon projet greffé (de nom `name` si donné) ; aucun : None (T11)."""
        entry = rs.project_entry(name)
        if entry is None:
            return None
        clone = rs.clone(entry)
        m = find_manifest(clone)
        return cls(clone, m.name if m is not None else (name or entry.name))

    def read_data(self) -> dict | None:
        """Contenu validé du fichier ; absent : None ; invalide : code 1."""
        if not self.path.is_file():
            return None
        anomalies = validate_json(self.path, "poste")
        if anomalies:
            raise LeptonError("fichier de poste invalide :\n" + "\n".join(f"  {a}" for a in anomalies),
                              f"corriger {self.path}, ou lepton poste init --force", EXIT_USER)
        return json.loads(self.path.read_text(encoding="utf-8"))

    def read(self) -> dict[str, str] | None:
        """Outils du fichier, `~` développé ; absent : None ; invalide : code 1."""
        data = self.read_data()
        if data is None:
            return None
        return {k: str(expand_user(v, f"{POSTE_FILE} : {k}")) if v.startswith("~") else v
                for k, v in data["outils"].items()}

    def render(self, tools: dict[str, str | None], cards: dict | None = None) -> str:
        """Outils dans l'ordre de TOOL_KEYS ; bloc `cartes` (EP-6) tel quel, omis s'il est vide."""
        data = {"version": POSTE_VERSION, "outils": {k: tools[k] for k in TOOL_KEYS if tools.get(k)}}
        if cards:
            data["cartes"] = cards
        return json.dumps(data, ensure_ascii=False, indent=2) + "\n"

    def _cards(self) -> dict:
        """Bloc `cartes` du fichier existant (conservé par une réécriture des outils) ; illisible : vide."""
        try:
            return json.loads(self.path.read_text(encoding="utf-8")).get("cartes") or {}
        except (OSError, ValueError, AttributeError):
            return {}

    def write(self, tools: dict[str, str | None], cards: dict | None = None) -> bool:
        """Écrit les outils ; `cards` None : cartes du fichier existant conservées."""
        text = self.render(tools, self._cards() if cards is None else cards)
        if self.path.is_file() and self.path.read_text(encoding="utf-8") == text:
            return False
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(text, encoding="utf-8")
        return True

    def set_card(self, name: str, card: dict | None) -> None:
        """EP-6 : crée, remplace (à sa place) ou retire (`card` None) une carte ; outils inchangés. Fichier
        absent : créé par détection des outils de base (comme `lepton poste init`)."""
        data = self.read_data()
        if data is None:
            tools, _ = resolve_tools(self, set(BASE_TOOLS) - {"clangd", "lepton"}, force=True)
        else:
            tools = data["outils"]
        cards = dict(data.get("cartes") or {}) if data else {}
        if card is None:
            cards.pop(name, None)
        else:
            cards[name] = card
        self.write(tools, cards)

    def ensure_declarations(self) -> list[Path]:
        """`.gitignore` du greffon et déclaration de scion : ligne du fichier de poste ajoutée si absente ;
        rend les fichiers modifiés (versionnés : à commiter)."""
        changed = []
        for path, line in ((self.clone / GITIGNORE, f"/{STEM_DIR}/{self.rel}"),
                           (self.clone / IGNORED_GRAFTED, self.rel)):
            text = path.read_text(encoding="utf-8") if path.is_file() else ""
            if line in (l.strip() for l in text.splitlines()):
                continue
            if text and not text.endswith("\n"):
                text += "\n"
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text + line + "\n", encoding="utf-8")
            changed.append(path)
        return changed


def resolve_tools(poste: Poste | None, needed: set[str], clangd: str | None = None,
                  force: bool = False) -> tuple[dict[str, str | None], bool]:
    """Outils nécessaires : lus dans le fichier de poste, les absents détectés dans le PATH (code 2 si
    introuvable) ; création (fichier absent, ou `force`) : tous les outils, facultatifs absents omis.
    `clangd` (`--clangd`) remplace la valeur du fichier. Rien n'est écrit ici. Rend (outils, création)."""
    current = None if poste is None or force else poste.read()
    creating = poste is not None and current is None
    tools: dict[str, str | None] = dict(current or {})
    if clangd:
        tools["clangd"] = detect("clangd", clangd)
    for key in TOOL_KEYS:
        if key in tools:
            continue
        if key in needed:
            tools[key] = detect(key, clangd)
        elif creating:
            value = _try_detect(key, clangd)
            if value is not None:
                tools[key] = value
    return tools, creating


def store(rs: Rootstock, poste: Poste, tools: dict[str, str | None], creating: bool, graft: bool = True) -> bool:
    """Écrit le fichier de poste et les déclarations ; `graft` : regreffe le greffon projet pour que le
    fichier paraisse dans le trunk (fichier créé après la greffe, EP-2). Rend vrai si le trunk a changé."""
    written = poste.write(tools)
    declared = poste.ensure_declarations()
    if written:
        _info(f"{'créé     ' if creating else 'écrit    '} {poste.path} (fichier de poste, ignoré par git)")
    for p in declared:
        _info(f"ajouté    {poste.rel} à {p}")
    if declared:
        _remind_commit(_git_root(poste.clone), "greffon projet")
    entry = rs.project_entry(poste.name)
    return graft_project(rs, entry) if graft and entry is not None else False


def poste_init(args) -> int:
    """lepton poste init : crée le fichier de poste par détection ; existant : refus sans --force."""
    rs = Rootstock.discover(args.rootstock)
    poste = Poste.of(rs)
    if poste is None:
        raise LeptonError("aucun greffon projet greffé : pas de fichier de poste (outils détectés dans le PATH "
                          "à chaque lepton generate)", "lepton seed status")
    if poste.path.is_file() and not args.force:
        raise LeptonError(f"{poste.path} existe", "lepton poste init --force pour le re-détecter")
    tools, _ = resolve_tools(poste, set(BASE_TOOLS) - {"clangd", "lepton"}, args.clangd, force=True)
    store(rs, poste, tools, creating=True)
    _info(f"espace de travail à régénérer : lepton generate -C {rs.path}")
    return EXIT_OK
