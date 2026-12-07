"""EP-6 (chantier espace-projet, PA-E12 du 2026-12-07) : sondes par carte.

Sondes connectées listées par l'hôte (ioreg, /sys), simulées ici : aucun test ne dépend d'une sonde
branchée. Cartes du fichier de poste (`cartes`, T7) projetées dans les lancements, les tâches « flasher »
et `.lepton/sondes.cmake` ; sans carte : `--probe-serial` (surcharge gardée, PA-E12 (4)), sinon choix au
lancement (`${input:…}` servi par `lepton.choisirSonde`). Numéros factices seulement.
"""

import json
import plistlib
import subprocess
from pathlib import Path

import pytest

from conftest import assert_trunk_clean
from lepton import generate as gen
from lepton import probes
from lepton.cli import main
from test_generate import (_board_project, _probe_files, _project_repo, _set_bsp, _target_launches,  # noqa: F401
                           _workspace, repos, tools)
from test_reference_seed import reference  # noqa: F401  (graine de référence commitée)

POSTE_REL = "scion/sys/user/demo/lepton-poste.json"
A, B, C, D = "0027000000000000000000A1", "004F000000000000000000B2", "0670FF000000000000000001", "ATML0000000000000001"


# --------------------------------------------------------------------------
# énumération simulée
# --------------------------------------------------------------------------
def _usb(vid, pid, name, serial=None, port=None, children=()):
    node = {"IOObjectClass": "IOUSBHostDevice", "idVendor": vid, "idProduct": pid, "USB Product Name": name,
            "IORegistryEntryChildren": list(children)}
    if serial:
        node["USB Serial Number"] = serial
    if port:
        node["IORegistryEntryChildren"].append(
            {"IOObjectClass": "IOUSBHostInterface",
             "IORegistryEntryChildren": [{"IOObjectClass": "IOSerialBSDClient", "IOCalloutDevice": port}]})
    return node


IOREG = plistlib.dumps([
    _usb(0x0483, 0x374B, "STM32 STLink", C, "/dev/cu.usbmodem14303"),
    _usb(0x1A40, 0x0101, "USB 2.0 Hub", children=[
        _usb(0x0483, 0x374E, "STLINK_V3", B, "/dev/cu.usbmodem1454403"),
        _usb(0x03EB, 0x2111, "EDBG CMSIS_DAP", D, "/dev/cu.usbmodem145102"),
        _usb(0x04E8, 0x61FB, "PSSD T7 Shield", "S6YKNS0000000"),          # disque : ignoré
    ]),
    _usb(0x0483, 0x374E, "STLINK_V3", A, "/dev/cu.usbmodem14603"),
])


def test_from_ioreg_tree_types_ports():
    """Arbre parcouru (sondes derrière un concentrateur) ; type par VID:PID ; console d'un descendant ;
    périphérique non sonde ignoré."""
    found = probes.from_ioreg(IOREG)
    assert [(p.serie, p.sonde, p.modele, p.vid_pid, p.port) for p in found] == [
        (C, "stlink", "ST-LINK/V2-1", "0483:374B", "/dev/cu.usbmodem14303"),
        (B, "stlink", "STLINK-V3", "0483:374E", "/dev/cu.usbmodem1454403"),
        (D, "cmsis-dap", "EDBG CMSIS_DAP", "03EB:2111", "/dev/cu.usbmodem145102"),
        (A, "stlink", "STLINK-V3", "0483:374E", "/dev/cu.usbmodem14603")]
    assert probes.from_ioreg(b"") == []


def test_from_sysfs(tmp_path):
    def dev(name, vid, pid, product, serial, tty=None):
        d = tmp_path / name
        d.mkdir()
        for f, v in (("idVendor", vid), ("idProduct", pid), ("product", product), ("serial", serial)):
            (d / f).write_text(v + "\n")
        if tty:
            (d / f"{name}:1.1" / "tty" / tty).mkdir(parents=True)
    dev("1-1", "0483", "374e", "STLINK-V3", A, "ttyACM0")
    dev("1-2", "03eb", "2111", "EDBG CMSIS-DAP", D, "ttyACM1")
    dev("1-3", "1366", "0101", "J-Link", "000123456789")
    dev("2-1", "046d", "c52b", "USB Receiver", "")
    (tmp_path / "1-1:1.0").mkdir()                                          # interface : ignorée
    assert [(p.serie, p.sonde, p.port) for p in probes.from_sysfs(tmp_path)] == [
        (A, "stlink", "/dev/ttyACM0"), (D, "cmsis-dap", "/dev/ttyACM1"), ("000123456789", "jlink", None)]


def test_probe_type():
    assert probes.probe_type(0x0483, 0x3748, "STM32 STLink") == "stlink"
    assert probes.probe_type(0x0483, 0x5740, "STM32 Virtual ComPort") is None
    assert probes.probe_type(0x0D28, 0x0204, "DAPLink CMSIS-DAP") == "cmsis-dap"
    assert probes.probe_type(0x1366, 0x0105, "J-Link") == "jlink"


@pytest.fixture
def connected(monkeypatch):
    """Sondes connectées simulées (liste modifiable par le test)."""
    current = probes.from_ioreg(IOREG)
    monkeypatch.setattr(probes, "connected", lambda: list(current))
    return current


# --------------------------------------------------------------------------
# cartes : lancements, tâches, sondes.cmake
# --------------------------------------------------------------------------
def _poste(root: Path) -> Path:
    return _project_repo(root) / POSTE_REL


def _cards(root: Path, cards: dict) -> None:
    path = _poste(root)
    data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {"version": 1, "outils": {}}
    data["cartes"] = cards
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def _board(project, repos):
    _board_project(project, repos)
    _set_bsp(project, "board-c", sonde=["stlink", "jlink"], openocd_cible=["openocd/board-c-cible.cfg"])
    _probe_files(project, "stlink", "jlink")


def test_two_cards_same_bsp(project, repos, tools, capsys):
    """T7 : deux cartes du même BSP → un lancement et une tâche par carte, numéro fixé, sans question ;
    sonde J-Link sans carte : choix au lancement ; sondes.cmake : cartes du BSP dans l'ordre du fichier."""
    _board(project, repos)
    assert main(["generate", "-C", str(project)]) == 0                    # crée le fichier de poste
    _cards(project, {"wl55-a": {"serie": A, "bsp": ["board-c"]}, "wl55-b": {"serie": B, "bsp": ["board-c"]}})
    capsys.readouterr()
    assert main(["generate", "-C", str(project)]) == 0
    err = capsys.readouterr().out
    assert f"carte wl55-a : sonde {A} (demo-debug-board)" in err and "choisie au lancement" in err
    ws = _workspace(project)
    launches = {c["name"]: c for c in _target_launches(ws)}
    assert list(launches) == ["Déboguer demo-debug-board (wl55-a, OpenOCD, ST-LINK)",
                              "Déboguer demo-debug-board (wl55-b, OpenOCD, ST-LINK)",
                              "Déboguer demo-debug-board (carte, OpenOCD, J-Link)"]
    assert launches["Déboguer demo-debug-board (wl55-b, OpenOCD, ST-LINK)"]["openOCDLaunchCommands"] == [
        f'echo "Lepton : carte wl55-b, sonde {B}"', f"adapter serial {B}"]
    ident = "lepton-sonde-board-c-jlink"
    assert launches["Déboguer demo-debug-board (carte, OpenOCD, J-Link)"]["openOCDLaunchCommands"][-1] == \
        f"adapter serial ${{input:{ident}}}"
    tasks = {t["label"]: t for t in ws["tasks"]["tasks"]}
    flash = tasks["lepton : flasher demo-debug-board (wl55-a, ST-LINK)"]
    assert flash["args"][4:8] == ["-c", f'echo "Lepton : carte wl55-a, sonde {A}"', "-c", f"adapter serial {A}"]
    assert "lepton : flasher demo-debug-board (J-Link)" in tasks
    expected = [{"id": ident, "type": "command", "command": "lepton.choisirSonde",
                 "args": {"bsp": "board-c", "sonde": "jlink"}}]
    assert ws["launch"]["inputs"] == expected and ws["tasks"]["inputs"] == expected
    cmake = (project / ".lepton" / "sondes.cmake").read_text(encoding="utf-8")
    assert f'set(LEPTON_POSTE_SONDES_board-c "stlink|{A}|wl55-a;stlink|{B}|wl55-b")' in cmake
    assert cmake.startswith("# généré par lepton generate depuis ")
    assert_trunk_clean(project)


def test_card_several_bsps_and_probe(project, repos, tools):
    """Une carte sert plusieurs BSP (F429ZI : nucleo-f429zi et nucleo-f439zi) ; `sonde` de la carte
    (J-Link posée sur la carte) ; carte d'un BSP non greffé : sans lancement, avertie."""
    _board(project, repos)
    assert main(["generate", "-C", str(project)]) == 0
    _cards(project, {"f429": {"serie": C, "bsp": ["board-c", "board-x"]},
                     "ext": {"serie": "000123456789", "bsp": ["board-c"], "sonde": "jlink"}})
    assert main(["generate", "-C", str(project)]) == 0
    ws = _workspace(project)
    assert [c["name"] for c in _target_launches(ws)] == ["Déboguer demo-debug-board (f429, OpenOCD, ST-LINK)",
                                                         "Déboguer demo-debug-board (ext, OpenOCD, J-Link)"]
    assert "inputs" not in ws["launch"]
    cmake = (project / ".lepton" / "sondes.cmake").read_text(encoding="utf-8")
    assert f'set(LEPTON_POSTE_SONDES_board-c "stlink|{C}|f429;jlink|000123456789|ext")' in cmake
    assert "board-x" not in cmake


def test_without_card_input_then_override(project, repos, tools, capsys):
    """Sans carte : choix au lancement ; --probe-serial (surcharge gardée, PA-E12 (4)) remplace le choix
    des seules configurations sans carte, conservé ; les cartes gardent leur numéro."""
    _board_project(project, repos)
    assert main(["generate", "-C", str(project)]) == 0
    [launch] = _target_launches(_workspace(project))
    assert launch["name"] == "Déboguer demo-debug-board (carte, OpenOCD, ST-LINK)"
    assert launch["openOCDLaunchCommands"][-1] == "adapter serial ${input:lepton-sonde-board-c-stlink}"
    assert "choisie au lancement" in capsys.readouterr().out

    assert main(["generate", "-C", str(project), "--probe-serial", "066DFF3A"]) == 0
    ws = _workspace(project)
    [launch] = _target_launches(ws)
    assert launch["openOCDLaunchCommands"] == ["adapter serial 066DFF3A"] and "inputs" not in ws["launch"]

    _cards(project, {"une": {"serie": C, "bsp": ["board-c"]}})
    assert main(["generate", "-C", str(project)]) == 0                    # surcharge conservée, inutilisée
    ws = _workspace(project)
    assert ws["settings"][gen.PROBE_SERIAL_SETTING] == "066DFF3A"
    [launch] = _target_launches(ws)
    assert launch["openOCDLaunchCommands"][-1] == f"adapter serial {C}"


def test_poste_rewrite_keeps_cards(project, repos, tools):
    """Une réécriture des outils (poste init --force, outil ajouté) garde le bloc cartes."""
    _board_project(project, repos)
    assert main(["generate", "-C", str(project)]) == 0
    _cards(project, {"une": {"serie": C, "bsp": ["board-c"]}})
    assert main(["poste", "init", "--force", "-C", str(project)]) == 0
    assert json.loads(_poste(project).read_text())["cartes"] == {"une": {"serie": C, "bsp": ["board-c"]}}


def test_reference_without_poste_writes_empty_cmake(reference, tools):  # noqa: F811
    """Graine de référence sans greffon projet (T11) : sondes.cmake réduit à son en-tête."""
    assert main(["generate", "-C", str(reference)]) == 0
    text = (reference / ".lepton" / "sondes.cmake").read_text(encoding="utf-8")
    assert "aucun fichier de poste" in text and "set(" not in text


# --------------------------------------------------------------------------
# lepton probe
# --------------------------------------------------------------------------
def test_probe_set_list_unset(project, repos, tools, connected, capsys):
    """set : numéro donné ou seule sonde compatible connectée ; refus (nom, BSP non greffé, sonde non
    admise, plusieurs sondes) ; list --json : carte de chaque sonde, cartes absentes ; unset. Aucun numéro
    dans un fichier versionné."""
    _board(project, repos)
    assert main(["generate", "-C", str(project)]) == 0
    assert main(["probe", "set", "wl55-a", "--bsp", "board-c", "--serie", A, "-C", str(project)]) == 0
    assert main(["probe", "set", "Maj", "--bsp", "board-c", "--serie", A, "-C", str(project)]) == 1
    assert main(["probe", "set", "x", "--bsp", "board-z", "--serie", A, "-C", str(project)]) == 1
    assert main(["probe", "set", "x", "--bsp", "board-c", "--sonde", "cmsis-dap", "--serie", A,
                 "-C", str(project)]) == 1
    assert main(["probe", "set", "x", "--bsp", "board-c", "--serie", "a b", "-C", str(project)]) == 1
    capsys.readouterr()
    assert main(["probe", "set", "x", "--bsp", "board-c", "-C", str(project)]) == 1      # 3 ST-LINK connectés
    assert "3 sonde(s) stlink" in capsys.readouterr().err
    assert main(["probe", "set", "ext", "--bsp", "board-c", "--sonde", "jlink", "-C", str(project)]) == 1
    connected.append(probes.Probe("jlink", "J-Link", "000123456789", "1366:0101"))
    assert main(["probe", "set", "ext", "--bsp", "board-c", "--sonde", "jlink", "-C", str(project)]) == 0

    data = json.loads(_poste(project).read_text())
    assert data["cartes"] == {"wl55-a": {"serie": A, "bsp": ["board-c"]},
                              "ext": {"serie": "000123456789", "bsp": ["board-c"], "sonde": "jlink"}}
    assert [c["name"] for c in _target_launches(_workspace(project))] == [
        "Déboguer demo-debug-board (wl55-a, OpenOCD, ST-LINK)", "Déboguer demo-debug-board (ext, OpenOCD, J-Link)"]

    connected.pop(0)                                                      # C débranchée
    connected.pop()                                                       # J-Link débranchée
    capsys.readouterr()
    assert main(["probe", "list", "--json", "-C", str(project)]) == 0
    out = json.loads(capsys.readouterr().out)
    assert [(p["serie"], p["carte"]) for p in out["sondes"]] == [(B, None), (D, None), (A, "wl55-a")]
    assert [c["nom"] for c in out["absentes"]] == ["ext"]
    assert main(["probe", "list", "--sonde", "cmsis-dap", "-C", str(project)]) == 0
    text = capsys.readouterr().out
    assert D in text and A not in text

    assert main(["probe", "unset", "ext", "-C", str(project)]) == 0
    assert main(["probe", "unset", "ext", "-C", str(project)]) == 1
    assert list(json.loads(_poste(project).read_text())["cartes"]) == ["wl55-a"]

    repo = _project_repo(project)
    tracked = subprocess.run(["git", "-C", str(repo), "ls-files"], capture_output=True, text=True).stdout
    assert "lepton-poste.json" not in tracked
    assert subprocess.run(["git", "-C", str(repo), "grep", "-q", A], capture_output=True).returncode == 1


def test_probe_list_without_rootstock(tmp_path, connected, capsys, monkeypatch):
    """Hors rootstock : la liste des sondes, sans carte."""
    monkeypatch.chdir(tmp_path)
    assert main(["probe", "list"]) == 0
    out = capsys.readouterr().out
    assert A in out and "carte non déclarée" in out
