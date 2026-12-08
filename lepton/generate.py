"""lepton generate : presets CMake et espace de travail VSCodium (ENV-9, rapports/env-9-generation.md).

Sources : manifeste de graine et manifestes des greffons greffés (CFG-1 : jamais le XML mklepton,
dont seul le chemin est recopié). Emplacements (décisions ENV-9 du 2026-10-14) :

- `CMakeUserPresets.json` à la racine `scion/` du greffon de type projet (EP-1, PA-E2 ; auparavant
  `project/scion/` de la graine), greffé à la racine du trunk ; il hérite des presets cachés du noyau ;
- `<ROOTSTOCK>/<projet>.code-workspace`, non versionné, avec `launch` et `tasks` intégrés.

Graine de référence (PA-23 d'ENV-18 ; T8 au PA-E2 d'EP-1) : aucun `CMakeUserPresets.json`, même si un
greffon projet est greffé ; les presets de carte du noyau servent tels quels ; espace `<ROOTSTOCK>/<répertoire de la graine>.code-workspace`.

Écriture seulement si le contenu change ; aucun horodatage : deux appels successifs ne changent rien.
"""

import json
import os
import re
import shutil
from dataclasses import dataclass, field
from pathlib import Path, PurePosixPath

from lepton.checks import KERNEL_PRESETS, board_presets, check_seed_options
from lepton import probes as probes_mod
from lepton.errors import EXIT_OK, LeptonError
from lepton.poste import (BASE_TOOLS, GCC, TOOL_KEYS, Poste, _gdb_has_python, find_clangd,  # noqa: F401
                          find_gdb, require_tool, resolve_tools, store)
from lepton.rootstock import STEM_DIR, Rootstock, SOURCE_ROOT
from lepton.scion_runner import run
from lepton.seed import (_git_root, _info, _remind_commit, _warn, finish, graft_project, load_graine, project_entry,
                         project_stem, watch_trunk)
from lepton.validation import POSTE_MANIFEST, SCHEMA_FILES, SCION_MANIFEST, SEED_MANIFEST, schemas_dir

PRESETS_FILE = "CMakeUserPresets.json"
BASE_PRESET = "cross"              # preset caché du CMakePresets.json du noyau (chaîne croisée)
HOST_PRESET = "host"               # preset du noyau qui construit mklepton (LEPTON_MKLEPTON de cross)
NOTE = "généré par lepton generate, ne pas éditer"
ACTIVE_DIR = ".active"             # build/.active : compile_commands.json du preset actif (clangd)
OPTION_PREFIX = "LEPTON_OPTION_"   # + <greffon>_<NOM> : valeur d'option de la graine (CFG-4)
COMPILE_COMMANDS = "compile_commands.json"
PROBE_SERIAL_SETTING = "lepton.probeSerial"   # réglage de l'espace : série de sonde conservée (O8) ; EP-6 :
                                              # surcharge des seules configurations sans carte (PA-E12 (4))
PICK_PROBE_COMMAND = "lepton.choisirSonde"    # EP-6 : choix au lancement (extension), inputs de type command
MKCONF_PATTERN = "**/mkconf_*.xml"            # XML mklepton du noyau (xml.fileAssociations, CFG-7)
# DBG-5 (PA-37 d'ENV-25) : débogage hôte de mklepton par CodeLLDB, sorties hors de celles des presets
MKLEPTON_DIR = ".mklepton"                    # build/.mklepton/<BSP> : sortie (-o) et cwd du lancement
MKLEPTON_TASK = "lepton : mklepton (preset host)"
MKLEPTON_PREPARE = "lepton : préparer le débogage de mklepton"
CODELLDB = "vadimcn.vscode-lldb"
# Sortie de `lepton check` (« <fichier>: [<ligne xmllint>: ]<emplacement et message> ») → panneau Problems,
# en erreur (CFG-7 : le service JSON intégré signale les fautes de schéma en avertissement seulement)
CHECK_MATCHER = {"owner": "lepton", "source": "lepton check", "severity": "error",
                 "pattern": {"regexp": r"^(?!lepton: )(\S[^:]*): (?:(\d+): )?(.*)$",
                             "file": 1, "line": 2, "message": 3}}
# L6-7 (ENV-12) : `$gcc` vient de l'extension C/C++ de Microsoft (absente : clangd, Open VSX) ;
# diagnostics de gcc (`fichier:ligne:colonne: error|warning: message`), chemins absolus sous CMake
GCC_MATCHER = {"owner": "lepton-gcc", "source": "gcc",
               "pattern": {"regexp": r"^(.*?):(\d+):(\d+):\s+(?:fatal\s+)?(warning|error):\s+(.*)$",
                           "file": 1, "line": 2, "column": 3, "severity": 4, "message": 5}}
# API fichier CMake : requête propre à lepton (seed tree), relative au répertoire de construction
API_QUERY = Path(".cmake/api/v1/query/client-lepton/query.json")
API_REQUESTS = {"requests": [{"kind": "codemodel", "version": 2}]}
_PROBE_SERIAL = re.compile(r"""^[^\s"'\\]+$""")
# EP-4 (PA-E8) : espace portable. Chemins du rootstock par variable ; outils du poste dans le bloc de
# réglages lepton.poste.<outil>, cités ailleurs par ${config:…} ; schémas copiés hors du venv.
TRUNK_VAR = "${workspaceFolder:trunk}"       # tâches, launch, CMake Tools (résolus par VSCodium)
FIRST_VAR = "${workspaceFolder}"             # clangd, vscode-xml : premier dossier = trunk (PA-1)
POSTE_SETTING = "lepton.poste."
SCHEMAS_DIR = Path(".lepton") / "schemas"    # <rootstock>/.lepton/schemas/, non versionné

# Cœur (enum du schéma) → famille d'ISA du noyau (cmake/isa/) et cœur QEMU (-cpu)
ISA_OF_CORE = {"cortex-m0plus": "armv6m", "cortex-m3": "armv7m", "cortex-m4f": "armv7m", "cortex-m7": "armv7m"}
QEMU_CPU_OF_CORE = {"cortex-m0plus": "cortex-m0", "cortex-m3": "cortex-m3", "cortex-m4f": "cortex-m4",
                    "cortex-m7": "cortex-m7"}

# --------------------------------------------------------------------------
# contexte : graine, BSP, presets du noyau
# --------------------------------------------------------------------------
def check_configuration(c: dict, bsp_name: str, bsp: dict, action: str) -> None:
    """Exécution de la configuration `c` permise par le BSP (qemu : machine ; carte : openocd)."""
    if c["execution"] == "qemu" and not bsp.get("qemu", {}).get("machine"):
        raise LeptonError(f"configuration {c['nom']} : exécution qemu, le BSP {bsp_name} ne déclare pas qemu", action)
    if c["execution"] == "carte" and not bsp.get("openocd"):
        raise LeptonError(f"configuration {c['nom']} : exécution carte, le BSP {bsp_name} ne déclare pas openocd", action)


def preset_name(project: str, configuration: dict) -> str:
    """Preset CMake d'une configuration de la graine : <projet>-<nom>."""
    return f"{project}-{configuration['nom']}"


@dataclass(frozen=True)
class Configuration:
    """Configuration de l'espace : un preset CMake et le BSP qu'il construit. Graine de projet : une
    configuration de la graine, BSP de la graine ; graine de référence (PA-23 d'ENV-18) : un preset de
    carte du noyau, BSP désigné par `LEPTON_BOARD`."""
    name: str                    # nom de la configuration (graine de projet) ou du preset (référence)
    preset: str
    build_type: str
    execution: str | None        # qemu | carte ; None : configurer et construire seulement
    board: str                   # nom du BSP
    bsp: dict = field(default_factory=dict)   # manifeste du BSP ; vide s'il n'est pas greffé
    mkconf: str | None = None    # XML mklepton relatif au trunk (`mklepton_xml`, `LEPTON_MKCONF`)


def _execution(bsp: dict) -> str | None:
    """Exécution d'un preset de la graine de référence : qemu si le BSP déclare une machine, sinon carte
    s'il déclare openocd."""
    if bsp.get("qemu", {}).get("machine"):
        return "qemu"
    return "carte" if bsp.get("openocd") else None


class Context:
    def __init__(self, rs: Rootstock):
        self.rs = rs
        self.seed_root = rs.seed_root()
        self.reference = rs.is_reference_seed()
        self.ungrafted: dict[str, list[str]] = {}      # graine de référence : BSP non greffé → presets
        by_name = {m.name: m for m in rs.manifests().values()}
        self.greffons = by_name
        self.families = {n: m.data for n, m in by_name.items() if m.kind == "famille"}   # svd (PA-39)
        if self.reference:
            self._check_kernel_presets()
            self._reference_seed(by_name)
            return
        self.graine = load_graine(rs.seed_manifest_path())
        self.project = self.graine["projet"]["nom"]
        bsp = by_name.get(self.graine["bsp"])
        if bsp is None:
            raise LeptonError(f"BSP « {self.graine['bsp']} » de la graine non greffé", "lepton seed status")
        self.bsp = bsp.data
        self.core = self.bsp.get("coeur")
        if self.core not in ISA_OF_CORE:
            raise LeptonError(f"BSP {bsp.name} : cœur « {self.core} » inconnu de lepton generate",
                              f"cœurs pris en charge : {', '.join(ISA_OF_CORE)}")
        for c in self.graine["configurations"]:
            check_configuration(c, bsp.name, self.bsp, f"corriger « execution » dans {rs.seed_manifest_path()}")
        self.configurations = [Configuration(c["nom"], preset_name(self.project, c), c["construction"],
                                             c["execution"], bsp.name, self.bsp, self.graine["mklepton_xml"])
                               for c in self.graine["configurations"]]
        anomalies = check_seed_options(self.graine, by_name, str(rs.seed_manifest_path()))
        if anomalies:
            raise LeptonError("valeurs d'options de la graine refusées (CFG-4) :\n"
                              + "\n".join(str(a) for a in anomalies), "corriger « options », puis lepton check")
        self._check_kernel_presets()

    def _reference_seed(self, by_name: dict) -> None:
        """PA-23 d'ENV-18 : espace nommé d'après le répertoire de la graine ; une configuration par preset
        de carte du noyau, avec tâches et lancement si son BSP est greffé ; rien n'est écrit dans la graine."""
        self.graine, self.bsp, self.core = None, None, None
        self.project = self.seed_root.name
        path = self.rs.trunk / KERNEL_PRESETS
        try:
            presets = board_presets(self.rs)
        except (OSError, ValueError, AttributeError, TypeError) as e:
            raise LeptonError(f"{path} illisible ({e})", "le greffon noyau doit fournir CMakePresets.json") from e
        self.configurations = []
        for name, variables in presets.items():
            board = variables["LEPTON_BOARD"]
            m = by_name.get(board)
            bsp = m.data if m is not None and m.kind == "bsp" else {}
            if not bsp:
                self.ungrafted.setdefault(board, []).append(name)
            execution = _execution(bsp)
            if execution == "qemu" and bsp.get("coeur") not in QEMU_CPU_OF_CORE:
                raise LeptonError(f"BSP {board} : cœur « {bsp.get('coeur')} » inconnu de lepton generate",
                                  f"cœurs pris en charge : {', '.join(QEMU_CPU_OF_CORE)}")
            self.configurations.append(Configuration(name, name, str(variables.get("CMAKE_BUILD_TYPE", "")),
                                                     execution, board, bsp, variables.get("LEPTON_MKCONF")))
        if not self.configurations:
            raise LeptonError(f"{path} : aucun preset de carte (LEPTON_BOARD)", "greffon noyau d'ENV-5 ou plus récent")

    def _check_kernel_presets(self) -> None:
        path = self.rs.trunk / KERNEL_PRESETS
        try:
            names = {p.get("name") for p in json.loads(path.read_text(encoding="utf-8")).get("configurePresets", [])}
        except (OSError, ValueError) as e:
            raise LeptonError(f"{path} illisible ({e})", "le greffon noyau doit fournir CMakePresets.json") from e
        missing = {BASE_PRESET, HOST_PRESET} - names
        if missing:
            raise LeptonError(f"{path} : preset(s) {', '.join(sorted(missing))} absent(s)",
                              "greffon noyau d'ENV-5 ou plus récent")

    def greffon_tests(self, c: Configuration) -> bool:
        """TST-2 (PA-47 d'ENV-30) : un greffon actif de `c` déclare `tests`. Règle _lepton_greffon_actif
        du lecteur CMake : BSP de la configuration, sa famille, applications et bibliothèques ; noyau exclu."""
        def active(m) -> bool:
            if m.kind == "bsp":
                return m.name == c.board
            if m.kind == "famille":
                return m.name == c.bsp.get("famille")
            return m.kind in ("application", "bibliotheque")
        return any(m.data.get("tests") and active(m) for m in self.greffons.values())

    def bsp_file(self, c: Configuration, rel: str) -> Path:
        """Fichier déclaré par le BSP de `c`, par le chemin du trunk (chemin canonique, PA-1)."""
        return self.rs.trunk / SOURCE_ROOT / c.bsp["destination"] / rel

    def svd_file(self, c: Configuration) -> Path | None:
        """SVD du MCU (DBG-4, PA-39 d'ENV-26) : chaîne = fichier du BSP ; {"famille": …} = fichier de la
        famille du BSP, par le trunk ; None si non déclaré ou famille non greffée."""
        svd = c.bsp.get("svd")
        if isinstance(svd, str):
            return self.bsp_file(c, svd)
        family = self.families.get(c.bsp.get("famille"))
        if isinstance(svd, dict) and family is not None:
            return self.rs.trunk / SOURCE_ROOT / family["destination"] / svd["famille"]
        return None

    def build_dir(self, c: Configuration) -> Path:
        return self.rs.build / c.preset


# --------------------------------------------------------------------------
# CMakeUserPresets.json (CFG-6, BLD-5)
# --------------------------------------------------------------------------
def option_cache(graine: dict) -> dict[str, str]:
    """Valeurs d'options de la graine (CFG-4, N5) : LEPTON_OPTION_<greffon>_<NOM>, lue par le lecteur
    CMake du noyau à la place du défaut ; booléen : 1 ou 0."""
    cache = {}
    for scion_name, values in graine.get("options", {}).items():
        for name, value in values.items():
            if isinstance(value, bool):
                value = 1 if value else 0
            cache[f"{OPTION_PREFIX}{scion_name}_{name}"] = str(value)
    return cache


def render_presets(ctx: Context) -> dict:
    configure, build, test = [], [], []
    for c in ctx.configurations:
        name = c.preset
        cache = {"CMAKE_BUILD_TYPE": c.build_type,
                 "LEPTON_ISA": ISA_OF_CORE[ctx.core],
                 "LEPTON_CPU": ctx.core,
                 "LEPTON_BOARD": ctx.graine["bsp"],
                 "LEPTON_KAL_BACKEND": ctx.graine["backend"],
                 "LEPTON_MKCONF": ctx.graine["mklepton_xml"]}
        if ctx.bsp.get("abi_flottante"):
            cache["LEPTON_FLOAT_ABI"] = ctx.bsp["abi_flottante"]
        cache.update(option_cache(ctx.graine))
        where = f"QEMU {ctx.bsp['qemu']['machine']}" if c.execution == "qemu" else "carte"
        configure.append({"name": name,
                          "displayName": f"{ctx.project} — {c.name} ({ctx.graine['bsp']}, {where}, "
                                         f"{ctx.graine['backend']}, {c.build_type})",
                          "inherits": BASE_PRESET,
                          "cacheVariables": cache})
        build.append({"name": name, "configurePreset": name})
        test.append({"name": name, "configurePreset": name, "output": {"outputOnFailure": True}})
    return {"version": 6,
            "cmakeMinimumRequired": {"major": 3, "minor": 24, "patch": 0},
            "vendor": {"lepton": {"note": NOTE, "seed": ctx.project}},
            "configurePresets": configure, "buildPresets": build, "testPresets": test}


# --------------------------------------------------------------------------
# <projet>.code-workspace : dossiers, réglages, launch, tasks
# --------------------------------------------------------------------------
def _git_toplevel(path: Path) -> Path | None:
    res = run(["git", "-C", str(path), "rev-parse", "--show-toplevel"], check=False)
    return Path(res.stdout.strip()).resolve() if res.returncode == 0 else None


def _folder_path(ctx: Context, path: Path) -> str:
    try:
        return str(path.relative_to(ctx.rs.path))
    except ValueError:
        return str(path)


def workspace_folders(ctx: Context) -> list[dict]:
    """Trunk d'abord (seul chemin d'ouverture des fichiers, PA-1), puis un dossier par dépôt git (IDE-2).
    Clés projetées (dépôts tiers, ENV-41) omises : leurs fichiers ne s'éditent pas (IDE-4) et
    `files.exclude` ne masquerait rien d'un clone sans `scion/`."""
    folders = [{"name": "trunk", "path": _folder_path(ctx, ctx.rs.trunk)}]
    names = {key: m.name for key, m in ctx.rs.manifests().items()}
    seen = set()
    skipped = ctx.rs.projected_keys()
    repos = [(f"graine {ctx.project}", ctx.seed_root)]
    repos += [(names.get(e.key, e.name), ctx.rs.clone(e)) for e in ctx.rs.grafted() if e.key not in skipped]
    for label, path in repos:
        top = _git_toplevel(path) if path.is_dir() else None
        if top is None or top in seen:
            continue
        seen.add(top)
        folders.append({"name": f"git · {label}", "path": _folder_path(ctx, top)})
    return folders


def _ws(ctx: Context, path: Path) -> str:
    """Chemin d'un fichier du rootstock pour l'espace (EP-4, PA-E8) : sous le trunk, par
    `${workspaceFolder:trunk}` ; ailleurs dans le rootstock, par `${workspaceFolder:trunk}/..` ; hors du
    rootstock, absolu (exception du PA-E8)."""
    for base, var in ((ctx.rs.trunk, TRUNK_VAR), (ctx.rs.path, f"{TRUNK_VAR}/..")):
        try:
            rel = path.relative_to(base)
        except ValueError:
            continue
        return var if rel == Path(".") else f"{var}/{rel.as_posix()}"
    return str(path)


def _tool(key: str) -> str:
    """Outil du poste cité par son réglage d'espace (`lepton.poste.<clé>`)."""
    return "${config:" + POSTE_SETTING + key + "}"


GCC_REF = f"{_tool('chaine')}/{GCC}"


def poste_settings(tools: dict) -> dict:
    """Bloc des valeurs du poste (fichier de poste, ou PATH sans greffon projet) : seules valeurs
    propres à la machine dans l'espace ; lepton introuvable : commande `lepton` telle quelle."""
    block = {POSTE_SETTING + k: tools[k] for k in TOOL_KEYS if tools.get(k) and k != "lepton"}
    block[POSTE_SETTING + "lepton"] = tools.get("lepton") or "lepton"
    return block


def schema_settings(ctx: Context) -> dict:
    """CFG-7 (N4) : manifestes JSON, fichier de poste et XML mklepton associés aux schémas copiés dans
    `<rootstock>/.lepton/schemas/` (EP-4 : hors du venv de lepton) ; JSON relatif au fichier d'espace,
    XML par le premier dossier (`trunk`). Complétion à la saisie (JSON intégré, lemminx), validation XML
    par lemminx. Validation JSON intégrée coupée (ENV-12 lot 4) : elle ne signale qu'en avertissement,
    l'extension Lepton signale en erreur (`lepton check --stdin`)."""
    patterns = [MKCONF_PATTERN]
    # graine de référence : XML du noyau seuls, tous de la forme mkconf_*.xml
    if ctx.graine is not None and not Path(ctx.graine["mklepton_xml"]).match(MKCONF_PATTERN.removeprefix("**/")):
        patterns.append(f"**/{ctx.graine['mklepton_xml']}")
    return {
        "json.schemas": [{"fileMatch": [f"**/{name}"], "url": f"./{(SCHEMAS_DIR / SCHEMA_FILES[kind]).as_posix()}"}
                         for name, kind in ((SCION_MANIFEST, "scion"), (SEED_MANIFEST, "seed"),
                                            (POSTE_MANIFEST, "poste"))],
        "xml.fileAssociations": [{"pattern": p,
                                  "systemId": f"{FIRST_VAR}/../{(SCHEMAS_DIR / SCHEMA_FILES['mklepton']).as_posix()}"}
                                 for p in patterns],
        "json.validate.enable": False,
    }


def write_schemas(rs: Rootstock) -> bool:
    """Schémas du paquet lepton copiés dans `<rootstock>/.lepton/schemas/` (écriture si changé) : l'espace
    ne cite plus le venv, une réinstallation de lepton ne le rend pas faux."""
    changed = False
    for name in SCHEMA_FILES.values():
        text = (schemas_dir() / name).read_text(encoding="utf-8")
        changed = _write_if_changed(rs.path / SCHEMAS_DIR / name, text) or changed
    return changed


def workspace_settings(ctx: Context, tools: dict, probe_serial: str | None = None) -> dict:
    active = f"{TRUNK_VAR}/../build/{ACTIVE_DIR}"
    settings = {
        # Dossiers « git · … » : fichiers greffés masqués (ouverts par le trunk seul, IDE-4) ; restent
        # visibles les fichiers non greffés et `scion/.scion/` de la graine. Le trunk n'a pas de `scion/`.
        "files.exclude": {"**/.DS_Store": True, "**/._*": True, f"{STEM_DIR}/[!.]*": True},
        "cmake.useCMakePresets": "always",
        "cmake.configureOnOpen": False,
        "cmake.ignoreCMakeListsMissing": True,
        "cmake.options.statusBarVisibility": "visible",   # sélecteur de preset (IDE-5, O11)
        "cmake.copyCompileCommands": f"{active}/{COMPILE_COMMANDS}",
        # sources déclarées par les manifestes : CMake Tools n'édite aucun CMakeLists (O-b, ENV-12)
        "cmake.modifyLists.addNewSourceFiles": "no",
        "cmake.modifyLists.removeDeletedSourceFiles": "no",
        # clangd ne développe pas ${workspaceFolder:trunk} (EP-0) : premier dossier
        "clangd.arguments": [f"--compile-commands-dir={FIRST_VAR}/../build/{ACTIVE_DIR}", "--background-index",
                             f"--query-driver={GCC_REF}"],
        "cortex-debug.armToolchainPath": _tool("chaine"),   # objdump, nm (gdb : gdbPath)
        "cortex-debug.gdbPath": _tool("gdb"),
    }
    if tools.get("clangd"):
        settings["clangd.path"] = _tool("clangd")
    if tools.get("openocd"):
        settings["cortex-debug.openocdPath"] = _tool("openocd")
    if probe_serial:
        settings[PROBE_SERIAL_SETTING] = probe_serial
    settings.update(schema_settings(ctx))
    settings.update(poste_settings(tools))
    return settings


# EP-5 (PA-E10) : interface OpenOCD d'une sonde, fichier du noyau relatif au trunk, composé avec la
# cible seule du BSP (`openocd_cible`) ; libellé affiché dans les lancements et les tâches.
PROBE_DIR = PurePosixPath("debug/openocd")
PROBE_LABELS = {"stlink": "ST-LINK", "cmsis-dap": "CMSIS-DAP", "jlink": "J-Link"}


def bsp_probes(bsp: dict) -> list[str]:
    """Sondes admises par le BSP (`sonde` : chaîne ou liste ; la première est celle du cfg `openocd`)."""
    probe = bsp.get("sonde")
    return [probe] if isinstance(probe, str) else list(probe or [])


def probe_file(ctx: Context, probe: str) -> Path:
    return ctx.rs.trunk / PROBE_DIR / f"sonde-{probe}.cfg"


def board_runs(ctx: Context, c: Configuration) -> list[tuple[str, list[Path]]]:
    """(sonde, fichiers OpenOCD) par sonde admise. Avec `openocd_cible` : interface du noyau + cible,
    sonde intégrée comprise (PA-E10) ; interface absente du trunk (noyau antérieur) : première sonde par
    le cfg `openocd`, les autres omises. Sans `openocd_cible` : première sonde, cfg `openocd`."""
    probes = bsp_probes(c.bsp) or [""]
    whole = [ctx.bsp_file(c, f) for f in c.bsp["openocd"]]
    target = [ctx.bsp_file(c, f) for f in c.bsp.get("openocd_cible", [])]
    if not target:
        return [(probes[0], whole)]
    runs = []
    for i, probe in enumerate(probes):
        if probe_file(ctx, probe).is_file():
            runs.append((probe, [probe_file(ctx, probe), *target]))
        elif i == 0:
            runs.append((probe, whole))
    return runs


@dataclass
class BoardTarget:
    """Lancement et tâche « flasher » d'une configuration carte (EP-6) : sonde, fichiers OpenOCD, carte du
    fichier de poste (None : sans carte), commandes OpenOCD après les fichiers (`-c`)."""
    probe: str
    files: list[Path]
    card: str | None
    commands: list[str]
    input: dict | None = None    # inputs de type command (choix au lancement)

    def launch_suffix(self) -> str:
        return ", ".join(x for x in (self.card, "OpenOCD", _probe_label(self.probe)) if x)

    def task_suffix(self) -> str:
        return ", ".join(x for x in (self.card, _probe_label(self.probe)) if x)


def _input_id(board: str, probe: str) -> str:
    return f"lepton-sonde-{board}-{probe}"


def board_targets(ctx: Context, c: Configuration, cards: list, probe_serial: str | None = None) -> list[BoardTarget]:
    """EP-6 (PA-E12) : par sonde admise (EP-5), une cible par carte du fichier de poste (numéro fixé, sans
    question) ; sans carte : `--probe-serial` de l'espace (surcharge), sinon choix au lancement par la
    commande de l'extension (`${input:…}`)."""
    targets = []
    admitted = bsp_probes(c.bsp)
    for probe, files in board_runs(ctx, c):
        matched = probes_mod.cards_for(cards, c.board, admitted, probe)
        for card in matched:
            targets.append(BoardTarget(probe, files, card.nom, [
                f'echo "Lepton : carte {card.nom}, sonde {card.serie}"', f"adapter serial {card.serie}"]))
        if matched:
            continue
        if probe_serial:
            targets.append(BoardTarget(probe, files, None, [f"adapter serial {probe_serial}"]))
        else:
            ident = _input_id(c.board, probe)
            targets.append(BoardTarget(probe, files, None, [
                f'echo "Lepton : sonde ${{input:{ident}}} (choisie au lancement)"', f"adapter serial ${{input:{ident}}}"],
                {"id": ident, "type": "command", "command": PICK_PROBE_COMMAND,
                 "args": {"bsp": c.board, "sonde": probe}}))
    return targets


def board_inputs(ctx: Context, cards: list, probe_serial: str | None = None) -> list[dict]:
    """`inputs` des lancements et des tâches : un par (BSP, sonde) sans carte, dans l'ordre des configurations."""
    seen, inputs = set(), []
    for c in ctx.configurations:
        if c.execution != "carte":
            continue
        for t in board_targets(ctx, c, cards, probe_serial):
            if t.input is not None and t.input["id"] not in seen:
                seen.add(t.input["id"])
                inputs.append(t.input)
    return inputs


def missing_probe_files(ctx: Context) -> list[str]:
    """Interfaces de sonde citées par un BSP à `openocd_cible` et absentes du trunk."""
    missing = []
    for c in ctx.configurations:
        if c.execution == "carte" and c.bsp.get("openocd_cible"):
            for probe in bsp_probes(c.bsp):
                rel = str(PROBE_DIR / f"sonde-{probe}.cfg")
                if not probe_file(ctx, probe).is_file() and rel not in missing:
                    missing.append(rel)
    return missing


def _probe_label(probe: str) -> str:
    return PROBE_LABELS.get(probe, probe)


def _elf(ctx: Context, c: Configuration) -> str:
    return _ws(ctx, ctx.build_dir(c) / "lepton.elf")


def launch_configurations(ctx: Context, tools: dict, probe_serial: str | None = None,
                          cards: list | None = None) -> list[dict]:
    configs = []
    for c in ctx.configurations:
        if c.execution not in ("qemu", "carte"):
            continue                     # BSP non greffé (graine de référence) : aucun lancement
        preset = c.preset
        common = {"type": "cortex-debug", "request": "launch", "cwd": TRUNK_VAR,
                  "executable": _elf(ctx, c), "gdbPath": _tool("gdb"), "runToEntryPoint": "main",
                  "preLaunchTask": f"lepton : construire {preset}"}
        svd = ctx.svd_file(c)
        if svd is not None:
            common["svdFile"] = _ws(ctx, svd)
        if c.execution == "qemu":
            configs.append({"name": f"Déboguer {preset} (QEMU {c.bsp['qemu']['machine']})", **common,
                            "servertype": "qemu", "serverpath": _tool("qemu"),
                            "cpu": QEMU_CPU_OF_CORE[c.bsp["coeur"]], "machine": c.bsp["qemu"]["machine"]})
        else:                            # EP-5 : un lancement par sonde admise (T6 : jlink par OpenOCD) ;
            for t in board_targets(ctx, c, cards or [], probe_serial):        # EP-6 : et par carte
                board = {"name": f"Déboguer {preset} ({'carte, ' if t.card is None else ''}{t.launch_suffix()})",
                         **common, "servertype": "openocd", "serverpath": _tool("openocd"),
                         "configFiles": [_ws(ctx, f) for f in t.files]}
                if t.commands:   # O8 : Cortex-Debug n'applique pas serialNumber à OpenOCD
                    board["openOCDLaunchCommands"] = t.commands
                configs.append(board)
    configs.extend(mklepton_launch(ctx, c) for c in mklepton_runs(ctx))
    return configs


def mklepton_runs(ctx: Context) -> list[Configuration]:
    """DBG-5 (PA-37 d'ENV-25) : une configuration par combinaison (BSP, XML) distincte, BSP greffé et
    XML renseigné, dans l'ordre des configurations."""
    seen, runs = set(), []
    for c in ctx.configurations:
        if c.bsp and c.mkconf and (c.board, c.mkconf) not in seen:
            seen.add((c.board, c.mkconf))
            runs.append(c)
    return runs


def _mklepton_out(ctx: Context, c: Configuration) -> Path:
    return ctx.rs.build / MKLEPTON_DIR / c.board


def mklepton_launch(ctx: Context, c: Configuration) -> dict:
    """Lancement hôte de mklepton (CodeLLDB) : arguments de lepton_generate() du noyau
    (cmake/mklepton.cmake), sauf -o et cwd, hors des sorties du preset ; le binaire peut manquer :
    la tâche préalable le construit."""
    out = _ws(ctx, _mklepton_out(ctx, c))
    args = ["-s", TRUNK_VAR, "-o", out]
    if c.bsp.get("frequence_cpu"):
        args += ["--cpu-freq", str(c.bsp["frequence_cpu"])]
    if c.bsp.get("entete_config_noyau"):           # relatif au trunk, comme LEPTON_BOARD_KERNEL_CONFIG_HEADER
        header = SOURCE_ROOT / c.bsp["destination"] / c.bsp["entete_config_noyau"]
        args += ["--kernel-config-header", header.as_posix()]
    return {"name": f"Déboguer mklepton {c.board} ({PurePosixPath(c.mkconf).name})", "type": "lldb",
            "request": "launch", "program": _ws(ctx, ctx.rs.build / HOST_PRESET / "mklepton"),
            "args": [*args, c.mkconf], "cwd": out, "env": {"SOURCE_DATE_EPOCH": "0"},
            "preLaunchTask": MKLEPTON_PREPARE}


def _task(label: str, command: str, args: list[str], cwd: str, **extra) -> dict:
    task = {"label": label, "type": "process", "command": command, "args": args,
            "options": {"cwd": cwd}, "problemMatcher": []}
    task.update(extra)
    return task


def tasks(ctx: Context, tools: dict, probe_serial: str | None = None, cards: list | None = None) -> list[dict]:
    trunk, root = TRUNK_VAR, f"{TRUNK_VAR}/.."
    cmake, lepton = _tool("cmake"), _tool("lepton")
    mk = MKLEPTON_TASK
    gcc = {**GCC_MATCHER, "fileLocation": ["autoDetect", trunk]}
    result = [
        _task("lepton : regreffer", lepton, ["graft", "-C", root], root),
        _task("lepton : vérifier", lepton, ["check", "-C", root], root,
              problemMatcher={**CHECK_MATCHER, "fileLocation": ["autoDetect", root]}),
        _task("lepton : configurer host", cmake, ["--preset", HOST_PRESET], trunk),
        _task(mk, cmake, ["--build", "--preset", HOST_PRESET, "--target", "mklepton"], trunk,
              dependsOn=["lepton : configurer host"], dependsOrder="sequence", problemMatcher=gcc),
    ]
    outs = [_ws(ctx, _mklepton_out(ctx, c)) for c in mklepton_runs(ctx)]
    if outs:                                       # DBG-5 : répertoires de sortie des lancements hôtes
        result.append(_task(MKLEPTON_PREPARE, cmake, ["-E", "make_directory", *outs], trunk, dependsOn=[mk]))
    env = {"env": {"PYTHONDONTWRITEBYTECODE": "1"}}   # tests servis par le trunk : aucun __pycache__
    for c in ctx.configurations:
        preset = c.preset
        configure, build = f"lepton : configurer {preset}", f"lepton : construire {preset}"
        result.append(_task(configure, cmake, ["--preset", preset], trunk, dependsOn=[mk]))
        result.append(_task(build, cmake, ["--build", "--preset", preset], trunk,
                            dependsOn=[configure], group="build", problemMatcher=gcc))
        if c.execution == "qemu":
            result.append(_task(f"lepton : QEMU {preset} (console série)", _tool("qemu"),
                                ["-M", c.bsp["qemu"]["machine"], "-kernel", _elf(ctx, c), "-nographic",
                                 "-monitor", "none", "-serial", "stdio"], trunk,
                                dependsOn=[build], isBackground=False,
                                presentation={"panel": "dedicated", "focus": True}))
            suites = [("test de fumée", "smoke"), ("banc KAL", "kal")]
            if ctx.greffon_tests(c):                   # TST-2 : étiquette greffon:<nom> (PA-47 d'ENV-30)
                suites.append(("tests des greffons", "greffon:"))
            for label, test_label in suites:
                result.append(_task(f"lepton : {label} {preset}", _tool("ctest"),
                                    ["--preset", preset, "-L", test_label, "--output-on-failure"], trunk,
                                    dependsOn=[build], group="test", options={"cwd": trunk, **env}))
        elif c.execution == "carte":     # EP-5 : une tâche par sonde admise ; EP-6 : et par carte
            for t in board_targets(ctx, c, cards or [], probe_serial):
                cfgs = [a for f in t.files for a in ("-f", _ws(ctx, f))]
                cfgs += [a for cmd in t.commands for a in ("-c", cmd)]
                result.append(_task(f"lepton : flasher {preset} ({t.task_suffix()})", _tool("openocd"),
                                    [*cfgs, "-c", f"program {_elf(ctx, c)} verify reset exit"], trunk,
                                    dependsOn=[build]))
    return result


def render_workspace(ctx: Context, tools: dict, probe_serial: str | None = None, cards: list | None = None) -> str:
    recommendations = ["llvm-vs-code-extensions.vscode-clangd", "ms-vscode.cmake-tools", "marus25.cortex-debug"]
    if mklepton_runs(ctx):
        recommendations.append(CODELLDB)
    launch = {"version": "0.2.0", "configurations": launch_configurations(ctx, tools, probe_serial, cards)}
    task_block = {"version": "2.0.0", "tasks": tasks(ctx, tools, probe_serial, cards)}
    inputs = board_inputs(ctx, cards or [], probe_serial)
    if inputs:                       # EP-6 : choix de la sonde au lancement (extension Lepton)
        launch["inputs"] = inputs
        task_block["inputs"] = inputs
    data = {"folders": workspace_folders(ctx),
            "settings": workspace_settings(ctx, tools, probe_serial),
            "launch": launch, "tasks": task_block,
            "extensions": {"recommendations": recommendations}}
    return f"// {NOTE}\n" + json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def write_probes_cmake(ctx: Context, cards: list, source: str) -> bool:
    """EP-6 (PA-E12 (2)) : `<rootstock>/.lepton/sondes.cmake`, cartes par BSP greffé, lu par le lecteur
    CMake du noyau (`LEPTON_POSTE_SONDES`) ; écrit à chaque génération, sans carte : en-tête seul."""
    admitted = {n: bsp_probes(m.data) for n, m in ctx.greffons.items() if m.kind == "bsp" and bsp_probes(m.data)}
    return _write_if_changed(ctx.rs.path / probes_mod.CMAKE_FILE, probes_mod.render_cmake(cards, admitted, source))


def needed_tools(ctx: Context) -> set[str]:
    """Outils nécessaires à l'espace : de base, plus qemu ou openocd selon les exécutions."""
    executions = {c.execution for c in ctx.configurations}
    return set(BASE_TOOLS) | ({"qemu"} if "qemu" in executions else set()) | \
        ({"openocd"} if "carte" in executions else set())


# --------------------------------------------------------------------------
# commande
# --------------------------------------------------------------------------
def _write_if_changed(path: Path, text: str) -> bool:
    if path.exists() and path.read_text(encoding="utf-8") == text:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    return True


def touch_link(link: Path) -> None:
    """L6-5 (ENV-12) : l'observateur de fichiers de VSCodium ne suit pas les liens ; la réécriture de
    la cible dans le clone n'est pas vue sur le chemin du trunk (CMake Tools ne relit pas ses presets).
    La date du lien lui-même est avancée ; cible et contenu inchangés."""
    if link.is_symlink():
        os.utime(link, follow_symlinks=False)


def probe_serial(ctx: Context, workspace: Path, option: str | None) -> str | None:
    """O8 : série de sonde de l'option ; sans option, celle de l'espace existant ; "" la retire."""
    if option is not None:
        if option and not _PROBE_SERIAL.match(option):
            raise LeptonError(f"--probe-serial « {option} » : ni espace, ni guillemet, ni barre oblique inverse",
                              "donner le numéro de série de la sonde tel qu'OpenOCD l'affiche")
        return option or None
    try:
        text = workspace.read_text(encoding="utf-8")
        previous = json.loads(text.split("\n", 1)[1] if text.startswith("//") else text)
        return previous.get("settings", {}).get(PROBE_SERIAL_SETTING) or None
    except FileNotFoundError:
        return None
    except (OSError, ValueError, IndexError, AttributeError) as e:
        _warn(f"{workspace} illisible ({e}) : série de sonde précédente ignorée")
        return None


def prime_active(ctx: Context) -> None:
    """O10 : clangd démarre avec l'espace et ne relit pas une base apparue ensuite pour les fichiers
    ouverts ; build/.active est amorcé avec la base du premier preset de la graine déjà configuré
    (CMake Tools la remplace ensuite, cmake.copyCompileCommands)."""
    active = ctx.rs.build / ACTIVE_DIR / COMPILE_COMMANDS
    if active.exists():
        return
    for c in ctx.configurations:
        source = ctx.build_dir(c) / COMPILE_COMMANDS
        if source.is_file():
            active.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, active)
            _info(f"amorcé    {active} (preset {c.preset})")
            return
    first = ctx.configurations[0].preset
    _warn(f"{active} absent, aucun preset configuré : clangd sans base à l'ouverture de l'espace ; "
          f"configurer {first} (tâche « lepton : configurer {first} » ou CMake Tools), "
          "puis « clangd: Restart language server », ou relancer lepton generate avant l'ouverture")


def write_api_queries(ctx: Context) -> None:
    """Requête codemodel-v2 de l'API fichier CMake dans chaque répertoire de construction de la graine :
    la réponse lue par `lepton seed tree` (vue IDE-1) existe aussi après une configuration en ligne de
    commande, sans CMake Tools (ENV-12 lot 5)."""
    for c in ctx.configurations:
        _write_if_changed(ctx.build_dir(c) / API_QUERY, json.dumps(API_REQUESTS, indent=2) + "\n")


def generate(args) -> int:
    rs = Rootstock.discover(args.rootstock)
    watch_trunk(rs)
    ctx = Context(rs)
    # EP-4 (PA-E8) : outils du fichier de poste du greffon projet, les absents détectés dans le PATH ;
    # aucun greffon projet greffé (T11) : PATH à chaque génération. Détection avant toute écriture.
    poste = Poste.of(rs, None if ctx.reference else ctx.graine["projet"]["nom"])
    tools, creating = resolve_tools(poste, needed_tools(ctx), args.clangd)
    workspace = rs.path / f"{ctx.project}.code-workspace"
    serial = probe_serial(ctx, workspace, args.probe_serial)
    cards = probes_mod.cards_of(poste.read_data()) if poste is not None else []   # EP-6 : avant toute écriture

    if poste is not None:            # regreffe ci-dessous (graine de projet) ou par store (référence)
        store(rs, poste, tools, creating, graft=ctx.reference)
    project_changed = False
    if not ctx.reference:            # graine de référence : rien n'est écrit (PA-23 Q3 ; T8, PA-E2 d'EP-1)
        presets = project_stem(rs, project_entry(rs, ctx.graine)) / PRESETS_FILE
        presets_changed = _write_if_changed(presets, json.dumps(render_presets(ctx), ensure_ascii=False, indent=2) + "\n")
        grafted = graft_project(rs, project_entry(rs, ctx.graine))    # presets, fichier de poste nouveaux
        project_changed = presets_changed or (grafted and not creating)
        if presets_changed:
            touch_link(rs.trunk / PRESETS_FILE)
    write_schemas(rs)
    write_probes_cmake(ctx, cards, str(rs.trunk / poste.rel) if poste is not None else "aucun fichier de poste")
    ws_changed = _write_if_changed(workspace, render_workspace(ctx, tools, serial, cards))
    prime_active(ctx)
    write_api_queries(ctx)
    finish(rs, no_cmake=True)

    if ctx.reference:
        _info(f"graine de référence {ctx.seed_root} : presets du noyau ({rs.trunk / KERNEL_PRESETS}), "
              f"aucun {PRESETS_FILE} écrit")
    else:
        _info(f"{'écrit    ' if project_changed else 'inchangé '} {presets} (greffé : {rs.trunk / PRESETS_FILE})")
    _info(f"{'écrit    ' if ws_changed else 'inchangé '} {workspace}")
    _info(f"presets : {', '.join(c.preset for c in ctx.configurations)} (cmake --list-presets dans {rs.trunk})")
    for board, names in ctx.ungrafted.items():
        _info(f"BSP « {board} » non greffé : preset(s) {', '.join(names)} : tâches configurer et construire "
              "seulement, sans lancement")
    boards = [c for c in ctx.configurations if c.execution == "carte"]
    if boards:                       # EP-6 : cartes du fichier de poste ; sans carte : surcharge ou choix
        targets = [(c, t) for c in boards for t in board_targets(ctx, c, cards, serial)]
        for card in cards:
            presets = sorted({c.preset for c, t in targets if t.card == card.nom})
            if presets:
                _info(f"carte {card.nom} : sonde {card.serie} ({', '.join(presets)})")
            else:
                _warn(f"carte {card.nom} : aucun BSP greffé de {', '.join(card.bsp)} n'admet sa sonde "
                      f"({card.sonde or 'sonde intégrée'}) : sans lancement")
        bare = sorted({c.preset for c, t in targets if t.card is None})
        if bare and serial:
            _info(f"sonde : adapter serial {serial} (lancement et tâche « flasher » sans carte : {', '.join(bare)})")
        elif bare:
            _info(f"sans carte déclarée ({', '.join(bare)}) : sonde choisie au lancement (extension Lepton, "
                  "commande lepton.choisirSonde) ; lepton probe set pour la mémoriser")
    for rel in missing_probe_files(ctx):
        _warn(f"{rs.trunk / rel} absent (noyau antérieur à EP-5) : première sonde par le cfg « openocd » "
              "du BSP, autres sondes sans lancement ni tâche")
    if poste is None:
        _info("aucun greffon projet greffé : outils détectés dans le PATH, sans fichier de poste")
    else:
        _info(f"outils du poste : {rs.trunk / poste.rel} (lepton poste init --force pour les re-détecter)")
    if project_changed:
        _remind_commit(_git_root(presets.parent), "greffon projet")
    return EXIT_OK
