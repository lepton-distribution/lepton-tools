"""Fixtures : dépôts git locaux de greffons factices et rootstocks temporaires (scion réel, sans réseau)."""

import json
import os
import pwd
import re
import shutil
import subprocess
from pathlib import Path
from types import SimpleNamespace

import pytest

from lepton.cli import main

MKCONF = "sys/user/ref/etc/mkconf_ref.xml"           # XML de référence du noyau (modèle)
PROJECT_XML = "sys/user/demo/etc/mkconf_demo.xml"     # copie du projet demo dans la graine (O5)

KERNEL = {"nom": "lepton-noyau", "type": "noyau", "version": "1.0.0", "destination": "",
          "coeurs": ["cortex-m4f", "cortex-m7"], "backends": ["embos", "freertos"]}
FAMILY = {"nom": "fam-test", "type": "famille", "version": "1.0.0",
          "destination": "kernel/dev/arch/cortexm/fam-test", "bibliotheque": "kernel",
          "coeurs": ["cortex-m4f"], "mcu": ["ARMCM4"]}


def bsp_manifest(name: str, family: str = "fam-test", core: str = "cortex-m4f", qemu: bool = True) -> dict:
    data = {"nom": name, "type": "bsp", "version": "1.0.0", "destination": f"kernel/dev/bsp/{name}",
            "bibliotheque": "bsp", "famille": family, "coeur": core, "mcu": "ARMCM4",
            "frequence_cpu": 25000000, "script_liens": f"ld/mem_{name}.ld", "demarrage": ["board.c"]}
    if qemu:
        data["qemu"] = {"machine": "mps2-an386"}
    else:
        data.update(openocd=[f"openocd/{name}.cfg"], sonde="stlink")
    return data


def app_manifest(name: str, kind: str = "application") -> dict:
    lib = "bin" if kind == "application" else "lib"
    return {"nom": name, "type": kind, "version": "0.1.0", "destination": f"{lib}/{name}",
            "bibliotheque": lib, "sources": [""], "dependances": ["lepton-noyau"]}


def _git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True).stdout


def make_scion_repo(path: Path, manifest: dict, files: dict | None = None) -> Path:
    """Dépôt git d'un greffon : scion/sys/root/src/<destination>/lepton-greffon.json et fichiers."""
    dest = path / "scion" / "sys" / "root" / "src" / manifest["destination"]
    dest.mkdir(parents=True)
    (dest / "lepton-greffon.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    for rel, text in (files or {}).items():
        target = path / "scion" / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text)
    subprocess.run(["git", "init", "-q", "-b", "master", str(path)], check=True)
    _git(path, "add", "-A")
    _git(path, "commit", "-q", "-m", "initial")
    return path


@pytest.fixture(autouse=True)
def git_identity(monkeypatch):
    for var in ("AUTHOR", "COMMITTER"):
        monkeypatch.setenv(f"GIT_{var}_NAME", "lepton-tests")
        monkeypatch.setenv(f"GIT_{var}_EMAIL", "lepton-tests@example.invalid")


@pytest.fixture
def repos(tmp_path):
    """Dépôts git locaux : noyau, famille, deux BSP (QEMU, carte), application, bibliothèque."""
    if shutil.which("scion") is None:
        pytest.skip("scion absent")
    base = tmp_path / "repos"
    r = {
        "kernel": make_scion_repo(base / "kernel", KERNEL, {
            MKCONF: '<mklepton version="2">\n<kernel>\n   <heap size="10000" />\n</kernel>\n</mklepton>\n', "sys/root/src/kernel/core/kernel.c": "/* noyau */\n"}),
        "family": make_scion_repo(base / "fam-test", FAMILY, {
            "sys/root/src/kernel/dev/arch/cortexm/fam-test/uart.c": "/* uart */\n"}),
        "bsp": make_scion_repo(base / "board-q", bsp_manifest("board-q"), {
            "sys/root/src/kernel/dev/bsp/board-q/board.c": "/* board-q */\n"}),
        "bsp2": make_scion_repo(base / "board-c", bsp_manifest("board-c", qemu=False), {
            "sys/root/src/kernel/dev/bsp/board-c/board.c": "/* board-c */\n"}),
        "app": make_scion_repo(base / "my-app", app_manifest("my-app"), {
            "sys/root/src/bin/my-app/my-app.c": "int my_app_main(void){return 0;}\n"}),
        "lib": make_scion_repo(base / "my-lib", app_manifest("my-lib", "bibliotheque"), {
            "sys/root/src/lib/my-lib/my-lib.c": "int my_lib(void){return 0;}\n"}),
    }
    return r


def url(path: Path) -> str:
    """Forme git d'un dépôt local, clonée par scion (GRA-3)."""
    return f"file://localhost{path}"


@pytest.fixture
def project(tmp_path, repos):
    """Rootstock créé par lepton seed new (noyau en URL git, famille et BSP en répertoires locaux)."""
    root = tmp_path / "project"
    code = main(["seed", "new", "demo", "-C", str(root), "--bsp", "board-q", "--mkconf", MKCONF,
                 "--origin", f"lepton-noyau={url(repos['kernel'])}@master",
                 "--origin", f"fam-test={repos['family']}",
                 "--origin", f"board-q={repos['bsp']}"])
    assert code == 0
    return root


@pytest.fixture
def fake_build(project, tmp_path, monkeypatch):
    """Répertoire build/ factice dont le cache désigne le trunk ; cmake remplacé par un traceur."""
    build = project / "build" / "demo-debug"
    build.mkdir(parents=True)
    (build / "CMakeCache.txt").write_text(f"CMAKE_HOME_DIRECTORY:INTERNAL={project / 'trunk'}\n")
    other = project / "build" / "other"
    other.mkdir()
    (other / "CMakeCache.txt").write_text("CMAKE_HOME_DIRECTORY:INTERNAL=/elsewhere\n")
    log = tmp_path / "cmake.log"
    bindir = tmp_path / "bin"
    bindir.mkdir()
    (bindir / "cmake").write_text(f'#!/bin/sh\necho "$@" >> {log}\n')
    (bindir / "cmake").chmod(0o755)
    monkeypatch.setenv("PATH", f"{bindir}:{__import__('os').environ['PATH']}")
    return log


def assert_trunk_clean(root: Path) -> None:
    """Critère ENV-8 / FIC-3 : aucun fichier régulier (hors liste greffée), aucun lien cassé."""
    trunk = root / "trunk"
    for p in trunk.rglob("*"):
        if p.is_symlink():
            assert p.exists(), f"lien cassé : {p}"
        elif p.is_file():
            assert p.name == ".scion.grafted.list", f"fichier régulier dans le trunk : {p}"


# --- D21 (ENV-63, PA-113) : `~` dans les chemins saisis --------------------------------------------
D21_USER = "lepton-d21"                 # compte simulé : `~lepton-d21` = HOME de test
D21_UNKNOWN = "lepton-inconnu-d21"      # compte absent : message de lepton (forme du PA-105)
# formes : `~` et `~<utilisateur>` reçus sans shell (extension, `--option=~/…`), à développer ;
# relative (au répertoire courant) et absolue, inchangées
D21_FORMS = ["~", "~utilisateur", "relatif", "absolu"]


@pytest.fixture
def tilde(tmp_path, monkeypatch):
    """HOME = tmp_path ; `~lepton-d21` développé en tmp_path (`pwd.getpwnam` simulé, lu par
    `os.path.expanduser`) ; répertoire courant vide `tmp_path/cwd`. `no_tilde()` vérifie qu'aucun
    `<cwd>/~…` n'a été créé ; `prefix(forme)` désigne tmp_path dans chaque forme."""
    real = pwd.getpwnam
    if D21_UNKNOWN in {p.pw_name for p in pwd.getpwall()}:
        pytest.skip(f"le compte {D21_UNKNOWN} existe")
    monkeypatch.setattr(pwd, "getpwnam",
                        lambda name: SimpleNamespace(pw_dir=str(tmp_path)) if name == D21_USER else real(name))
    monkeypatch.setenv("HOME", str(tmp_path))
    cwd = tmp_path / "cwd"
    cwd.mkdir()
    monkeypatch.chdir(cwd)

    def no_tilde() -> None:
        assert sorted(p.name for p in cwd.iterdir()) == [], "<cwd>/~… créé (D21)"

    def prefix(form: str) -> str:
        """Préfixe qui désigne tmp_path dans la forme `form` (D21_FORMS)."""
        return {"~": "~/", "~utilisateur": f"~{D21_USER}/", "relatif": "../", "absolu": f"{tmp_path}/"}[form]
    return SimpleNamespace(home=tmp_path, cwd=cwd, no_tilde=no_tilde, prefix=prefix)


# --- EP-4 (PA-E8) : espace portable -----------------------------------------------------------------
_WS_VAR = re.compile(r"\$\{(config:[^}]+|workspaceFolder(?::[^}]+)?)\}")


def expand_workspace(root: Path, data: dict) -> dict:
    """Espace développé comme par VSCodium : `${config:<clé>}` par ses réglages, `${workspaceFolder}`
    (premier dossier) et `${workspaceFolder:<nom>}` par les dossiers relatifs à `root` ; chemins
    contenant `/..` normalisés. Les assertions sur chemins réels restent lisibles."""
    settings = data["settings"]
    folders = {f["name"]: str(root / f["path"]) for f in data["folders"]}
    first = str(root / data["folders"][0]["path"])

    def var(m: re.Match) -> str:
        v = m.group(1)
        if v.startswith("config:"):
            return str(settings[v[len("config:"):]])
        return first if v == "workspaceFolder" else folders[v.split(":", 1)[1]]

    def norm(text: str) -> str:
        return re.sub(r"/[^\s=]*", lambda m: os.path.normpath(m.group(0)) if "/.." in m.group(0) else m.group(0),
                      text)

    def walk(x):
        if isinstance(x, dict):
            return {k: walk(v) for k, v in x.items()}
        if isinstance(x, list):
            return [walk(v) for v in x]
        return norm(_WS_VAR.sub(var, x)) if isinstance(x, str) else x
    return walk(data)
