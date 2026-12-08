"""EP-4 (chantier espace-projet, PA-E8 du 2026-12-03) : espace portable et fichier de poste.

Espace sans chemin absolu hors du bloc `lepton.poste.*` ; fichier `lepton-poste.json` dans le greffon
projet, ignoré par git, greffé par scion sur déclaration, créé par détection, complété, validé ;
`lepton poste init` ; sans greffon projet greffé (T11) : outils détectés dans le PATH, sans fichier.
"""

import json
import re
import shutil
import subprocess
from pathlib import Path

from conftest import expand_workspace
from lepton import SCION_MIN_VERSION, __version__
from lepton import generate as gen
from lepton.cli import main
from test_generate import _board_project, _project_repo, _raw_workspace, _set_graine, repos, tools  # noqa: F401
from test_reference_seed import reference  # noqa: F401  (fixture : graine de référence commitée)

POSTE_REL = "scion/sys/user/demo/lepton-poste.json"
EXCEPTIONS = re.compile(r"^lepton\.(poste\.|probeSerial$)")      # PA-E8 (10)
ABSOLUTE = re.compile(r"(?:^|[\s=\"'])(?:/|~|file:)")


def _git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True).stdout


def _strings(node, where=()):
    if isinstance(node, dict):
        for k, v in node.items():
            if not (where == ("settings",) and EXCEPTIONS.match(k)):
                yield from _strings(v, where + (k,))
    elif isinstance(node, list):
        for v in node:
            yield from _strings(v, where)
    elif isinstance(node, str):
        yield where, node


def _absolute(ws: dict, root: Path) -> list:
    """Chaînes absolues hors exceptions du PA-E8 : bloc lepton.poste.*, lepton.probeSerial, dossier d'un
    dépôt hors du rootstock (origine locale en place)."""
    return [(w, s) for w, s in _strings(ws) if ABSOLUTE.search(s)
            and not (w == ("folders", "path") and not Path(s).is_relative_to(root))]


def _poste(root: Path) -> Path:
    return _project_repo(root) / POSTE_REL


def test_versions():
    assert __version__ == "0.5.1"                 # EP-7 (PA-E14)
    assert SCION_MIN_VERSION == (0, 6, 4, 0)       # fichiers ignorés greffés sur déclaration (EP-2)


def test_espace_sans_chemin_absolu(project, repos, tools):
    """Critère d'EP-4 : aucun chemin absolu hors des exceptions du PA-E8 (bloc lepton.poste.*,
    lepton.probeSerial), configurations QEMU et carte, série de sonde comprise."""
    _board_project(project, repos)
    _set_graine(project, bsp="board-c", configurations=[
        {"nom": "debug-board", "construction": "Debug", "execution": "carte"}])
    assert main(["generate", "-C", str(project), "--probe-serial", "066DFF3A"]) == 0
    ws = _raw_workspace(project)
    assert _absolute(ws, project) == []
    assert str(project) not in json.dumps({k: v for k, v in ws.items() if k != "settings"})
    block = {k: v for k, v in ws["settings"].items() if k.startswith(gen.POSTE_SETTING)}
    assert set(block) == {f"lepton.poste.{k}" for k in gen.TOOL_KEYS}   # création : tous les outils trouvés
    assert block["lepton.poste.chaine"] == str(tools) and block["lepton.poste.openocd"] == str(tools / "openocd")


def test_espace_qemu_sans_chemin_absolu_et_copie(project, tools, tmp_path):
    """Essai « copie » au niveau du fichier : le même espace, développé dans une copie du rootstock, ne
    désigne que la copie."""
    assert main(["generate", "-C", str(project)]) == 0
    raw = _raw_workspace(project)
    assert _absolute(raw, project) == []
    copy = tmp_path / "ailleurs" / "copie"
    shutil.copytree(project, copy, symlinks=True, ignore=shutil.ignore_patterns("build"))
    text = (copy / "demo.code-workspace").read_text(encoding="utf-8")
    assert str(project) not in text.replace(str(tools), "")          # outils du poste exceptés
    expanded = json.dumps(expand_workspace(copy, json.loads(text.split("\n", 1)[1])))
    assert str(project) not in expanded.replace(str(tools), "")
    assert str(copy / "build" / "demo-debug-qemu" / "lepton.elf") in expanded
    assert (copy / ".lepton" / "schemas" / "mklepton.xsd").is_file()   # copié avec le rootstock


def test_fichier_de_poste_cree_greffe_ignore(project, tools, capsys):
    """Créé par generate dans le greffon projet, valide, greffé dans le trunk, ignoré par git ;
    .gitignore et déclaration de scion écrits par seed new et commités ; lepton check l'examine."""
    repo = _project_repo(project)
    assert (repo / ".gitignore").read_text() == "/scion/sys/user/demo/lepton-poste.json\n"
    assert (repo / "scion/.scion/.scion.ignored.grafted").read_text() == "sys/user/demo/lepton-poste.json\n"
    assert _git(repo, "ls-files", ".gitignore", "scion/.scion/.scion.ignored.grafted").split() == [
        ".gitignore", "scion/.scion/.scion.ignored.grafted"]
    assert not _poste(project).exists()

    capsys.readouterr()
    assert main(["generate", "-C", str(project)]) == 0
    assert "créé" in capsys.readouterr().out
    data = json.loads(_poste(project).read_text())
    assert data["version"] == 1
    assert data["outils"]["chaine"] == str(tools) and data["outils"]["gdb"] == str(tools / "arm-none-eabi-gdb")
    assert data["outils"]["clangd"] == str(tools / "clangd-mp-21")
    link = project / "trunk/sys/user/demo/lepton-poste.json"
    assert link.is_symlink() and link.resolve() == _poste(project).resolve()
    assert _git(repo, "check-ignore", POSTE_REL).strip() == POSTE_REL
    assert "lepton-poste.json" not in _git(repo, "status", "--porcelain", "--untracked-files=all")

    capsys.readouterr()
    main(["check", "--json", "-C", str(project)])           # BSP factice : anomalies propres au BSP
    result = json.loads(capsys.readouterr().out)
    assert "trunk/sys/user/demo/lepton-poste.json" in result["files"]
    assert not [a for a in result["anomalies"] if "lepton-poste" in a["file"]]


def test_valeurs_du_poste_lues_et_completees(project, tools, tmp_path, monkeypatch):
    """Changement de chaîne : fichier de poste modifié, generate : seul l'espace change ; outil
    nécessaire absent du fichier : détecté et ajouté ; valeur `~` développée."""
    assert main(["generate", "-C", str(project)]) == 0
    repo = _project_repo(project)
    _git(repo, "add", "-A")
    _git(repo, "commit", "-q", "-m", "presets")
    other = tmp_path / "home" / "chaine" / "bin"
    other.mkdir(parents=True)
    data = json.loads(_poste(project).read_text())
    data["outils"]["chaine"] = "~/chaine/bin"
    del data["outils"]["qemu"]
    _poste(project).write_text(json.dumps(data))
    monkeypatch.setenv("HOME", str(tmp_path / "home"))
    assert main(["generate", "-C", str(project)]) == 0
    s = _raw_workspace(project)["settings"]
    assert s["lepton.poste.chaine"] == str(other)
    assert s["lepton.poste.qemu"] == str(tools / "qemu-system-arm")
    assert json.loads(_poste(project).read_text())["outils"]["qemu"] == str(tools / "qemu-system-arm")
    assert _git(repo, "status", "--porcelain") == ""                   # aucun fichier versionné changé


def test_deux_generations_identiques(project, tools):
    assert main(["generate", "-C", str(project)]) == 0
    files = [project / "demo.code-workspace", _poste(project), project / ".lepton/schemas/poste.schema.json"]
    before = {p: (p.read_bytes(), p.stat().st_mtime_ns) for p in files}
    assert main(["generate", "-C", str(project)]) == 0
    assert {p: (p.read_bytes(), p.stat().st_mtime_ns) for p in files} == before


def test_poste_invalide(project, tools, capsys):
    assert main(["generate", "-C", str(project)]) == 0
    _poste(project).write_text(json.dumps({"version": 1, "outils": {"cmake": "bin/cmake", "jlink": "/x"}}))
    capsys.readouterr()
    assert main(["generate", "-C", str(project)]) == 1
    err = capsys.readouterr().err
    assert "fichier de poste invalide" in err and "lepton poste init --force" in err
    assert main(["check", "-C", str(project)]) == 1
    out = capsys.readouterr()
    assert "trunk/sys/user/demo/lepton-poste.json" in out.out + out.err


def test_poste_init(project, tools, tmp_path, monkeypatch, capsys):
    assert main(["poste", "init", "-C", str(project)]) == 0
    assert json.loads(_poste(project).read_text())["outils"]["gdb"] == str(tools / "arm-none-eabi-gdb")
    assert (project / "trunk/sys/user/demo/lepton-poste.json").is_symlink()
    capsys.readouterr()
    assert main(["poste", "init", "-C", str(project)]) == 1
    assert "--force" in capsys.readouterr().err
    other = tmp_path / "autre"
    other.mkdir()
    (other / "arm-none-eabi-gdb").write_text("#!/bin/sh\necho ok\n")
    (other / "arm-none-eabi-gdb").chmod(0o755)
    monkeypatch.setenv("PATH", f"{other}:{__import__('os').environ['PATH']}")
    assert main(["poste", "init", "--force", "-C", str(project)]) == 0
    assert json.loads(_poste(project).read_text())["outils"]["gdb"] == str(other / "arm-none-eabi-gdb")


def test_outil_manquant_rien_ecrit(project, tools, monkeypatch):
    """NF-3 : outil nécessaire introuvable → code 2, ni fichier de poste ni espace."""
    which = gen.shutil.which
    monkeypatch.setattr(gen.shutil, "which", lambda n, *a, **k: None if n == "arm-none-eabi-gcc" else which(n, *a, **k))
    assert main(["generate", "-C", str(project)]) == 2
    assert not _poste(project).exists() and not (project / "demo.code-workspace").exists()


def test_reference_sans_greffon_projet(reference, tools, capsys):  # noqa: F811
    """T11 : aucun greffon projet greffé → outils détectés dans le PATH à chaque génération, aucun
    fichier de poste ; mêmes réglages lepton.poste.*."""
    capsys.readouterr()
    assert main(["generate", "-C", str(reference)]) == 0
    assert "aucun greffon projet greffé : outils détectés dans le PATH" in capsys.readouterr().out
    assert not list(reference.rglob("lepton-poste.json"))
    text = (reference / "graine.code-workspace").read_text(encoding="utf-8")
    ws = json.loads(text.split("\n", 1)[1])
    assert _absolute(ws, reference) == []
    assert ws["settings"]["lepton.poste.gdb"] == str(tools / "arm-none-eabi-gdb")
