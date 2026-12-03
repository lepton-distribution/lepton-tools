#!/usr/bin/env python3
"""EP-2 : fichiers ignorés par git greffés sur déclaration du greffon.

Usage : fixture.py <seed.scions> <exécutable scion> <base> <sortie versionnée>

Forme de doc/devenv/rapports/env-65-scion/fixture.py : rootstocks temporaires sous <base>, dépôts
sous <base>/repos servis en file://localhost, aucune URL réseau. Chaque commande relevée donne
<cas>.cmd, .out, .err, .code, l'état des clones (env-60-scion/etat.py : <cas>.clones) et
<cas>.arbre : liste greffée, répertoires et liens du trunk. Les fichiers ignorés n'existent pas
dans les dépôts : ils sont posés dans les clones après le clonage, hors de scion ; la pose est
écrite dans <cas>.prep. Tableau : <sortie>/fixture.tsv.

Nom de la déclaration : variable EP2_DECLARATION (défaut `.scion.ignored.grafted`, proposition du
PA-E4) ; le fichier est posé dans `scion/.scion/` du greffon. Sans effet avec scion ≤ 0.6.3.4 :
les cas « d » y donnent le comportement d'avant.

Configuration git globale fixée (GIT_CONFIG_GLOBAL) : `core.excludesFile` = `.DS_Store`, comme
les tests de scion (test_ignored.py). git en anglais (LC_ALL=C). graft-update n'est jamais lancé.
Rien n'est nettoyé : <base> est supprimé entier (scripts/supprimer-essai.sh).
"""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

SEED_SCIONS, SCION, BASE, OUT = (Path(a) for a in sys.argv[1:5])
sys.path.insert(0, str(SEED_SCIONS / "tests"))
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "devenv/rapports/env-60-scion"))
import etat  # noqa: E402
import make_fixture  # noqa: E402

DECL = os.environ.get("EP2_DECLARATION", ".scion.ignored.grafted")
BASE = BASE.resolve()
OUT.mkdir(parents=True, exist_ok=True)
REPOS = BASE / "repos"
REPOS.mkdir(parents=True, exist_ok=True)
(BASE / "excludes").write_text(".DS_Store\n")
(BASE / "gitconfig").write_text(f"[core]\n\texcludesFile = {BASE / 'excludes'}\n"
                                "[user]\n\tname = fixture\n\temail = fixture@example.invalid\n")
ENV = {**os.environ, "LC_ALL": "C", "GIT_TERMINAL_PROMPT": "0",
       "GIT_CONFIG_GLOBAL": str(BASE / "gitconfig")}
os.environ["GIT_CONFIG_GLOBAL"] = str(BASE / "gitconfig")


def g(repo: Path, *args: str) -> str:
    return subprocess.run(["git", *args], cwd=repo, check=True, capture_output=True, text=True,
                          env=ENV).stdout.strip()


GITIGNORE = "poste.json\n*.log\nbuild/\ncfg/\n*.local.json\n"
DECLARED = ("# fichiers ignorés greffés\n"
            "poste.json\n"             # ignoré, à la racine de scion/
            "cfg/poste.json\n"         # ignoré, dans un répertoire ignoré en entier
            "*.local.json\n"           # joker dans le dernier segment
            "absent.json\n"            # aucun fichier
            "a.txt\n"                  # suivi par git
            "libre.txt\n"              # non suivi, non ignoré
            "build\n")                 # répertoire ignoré
# proj : master sans déclaration ; decl avec ; mauvais avec des lignes refusées (proposition)
PROJ = make_fixture.make_repo(REPOS / "proj", {
    "scion/a.txt": "a\n", "scion/sub/b.txt": "b\n", "scion/.gitignore": GITIGNORE})
g(REPOS / "proj", "checkout", "-q", "-b", "decl")
(REPOS / "proj/scion/.scion").mkdir()
(REPOS / "proj/scion/.scion" / DECL).write_text(DECLARED)
make_fixture.commit_all(REPOS / "proj", "decl")
g(REPOS / "proj", "checkout", "-q", "-b", "mauvais", "master")
(REPOS / "proj/scion/.scion").mkdir()
(REPOS / "proj/scion/.scion" / DECL).write_text("../dehors.json\n/absolu.json\n**/poste.json\n"
                                                 ".scion/x\nsub/../poste.json\n")
make_fixture.commit_all(REPOS / "proj", "mauvais")
g(REPOS / "proj", "checkout", "-q", "master")
# autre : un second greffon ; master sans déclaration, decl déclare poste.json (conflit)
AUTRE = make_fixture.make_repo(REPOS / "autre", {     # .gitignore hors de scion/ : pas de conflit
    "scion/c.txt": "c\n", ".gitignore": "poste.json\n*.log\n"})
g(REPOS / "autre", "checkout", "-q", "-b", "decl")
(REPOS / "autre/scion/.scion").mkdir()
(REPOS / "autre/scion/.scion" / DECL).write_text("poste.json\n")
make_fixture.commit_all(REPOS / "autre", "decl")
g(REPOS / "autre", "checkout", "-q", "master")

rows: list[str] = []


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def norm(text: str) -> str:
    return text.replace(str(BASE), "<B>").replace(str(Path.home()), "<HOME>")


def rootstock(name: str) -> Path:
    r = BASE / name / "rootstock"
    (r / "depots").mkdir(parents=True)
    (r / ".scion.rootstock.signature").touch()
    (r / "trunk").mkdir()
    (r / "trunk/.scion.grafted.list").touch()
    return r


def seed(name: str, scions) -> Path:
    dot = BASE / name / "seed/scion/.scion"
    write(dot / ".scion.sources.list", "".join("\t".join(s) + "\n" for s in scions))
    write(dot / ".scion.ramifications", "".join("\t".join(s[:3]) + "\n" for s in scions))
    return dot.parent.parent


IGNORED = {  # posés dans scion/ du clone de proj
    "poste.json": "poste\n", "run.log": "log\n", "build/out.o": "objet\n",
    "cfg/poste.json": "cfg poste\n", "cfg/autre.json": "cfg autre\n",
    "x.local.json": "local\n", "libre.txt": "libre\n", "sub/.DS_Store": "finder\n",
}


def pose(name: str, clone: Path, files: dict[str, str]) -> None:
    """Fichiers posés à la main dans scion/ d'un clone (hors scion), consignés dans <cas>.prep."""
    for rel, text in files.items():
        write(clone / "scion" / rel, text)
    with (OUT / f"{name}.prep").open("a") as h:
        h.write("".join(f"posé {norm(str(clone))}/scion/{rel}\n" for rel in files))


def retire(name: str, clone: Path, *rels: str) -> None:
    """Fichiers non suivis non ignorés retirés à la main (sinon --purge refuse le clone)."""
    for rel in rels:
        (clone / "scion" / rel).unlink()
    with (OUT / f"{name}.prep").open("a") as h:
        h.write("".join(f"retiré {norm(str(clone))}/scion/{rel}\n" for rel in rels))


def arbre(r: Path) -> str:
    grafted = r / "trunk/.scion.grafted.list"
    lines = ["-- liste greffée", grafted.read_text().rstrip("\n") if grafted.exists() else "(absente)"]
    entries = []
    for dirpath, dirnames, filenames in os.walk(r / "trunk"):
        for n in dirnames + filenames:
            p = Path(dirpath) / n
            rel = p.relative_to(r)
            if p.is_symlink():
                entries.append(f"{rel} -> {os.readlink(p)}")
            elif p.is_dir():
                entries.append(f"{rel}/")
            elif n != ".scion.grafted.list":
                entries.append(f"{rel} (fichier régulier)")
    lines.append(f"-- trunk : {len(entries)} entrée(s)")
    return norm("\n".join(lines + sorted(entries)) + "\n")


def case(name: str, r: Path, label: str, *argv: str) -> None:
    p = subprocess.run([str(SCION), *argv], cwd=r, capture_output=True, text=True, env=ENV)
    (OUT / f"{name}.cmd").write_text(norm("scion " + " ".join(argv)) + "\n")
    (OUT / f"{name}.err").write_text(norm(p.stderr))
    (OUT / f"{name}.out").write_text(norm(p.stdout))
    (OUT / f"{name}.code").write_text(f"{p.returncode}\n")
    tree = arbre(r)
    (OUT / f"{name}.arbre").write_text(tree)
    etat.releve(r, OUT, name, BASE)
    (OUT / f"{name}.trunk").unlink()      # remplacé par <cas>.arbre (répertoires compris)
    links = tree.count(" -> ")
    last = (p.stderr.strip().splitlines() or ["—"])[-1]
    rows.append("\t".join([name, label, str(p.returncode), str(links), norm(last)[:200]]))


def seed_add(name: str, label: str, scions) -> Path:
    r = rootstock(name)
    case(name, r, label, "seed-add", str(seed(name, scions)))
    return r


CP = "depots/own/proj/{}"
CA = "depots/own/autre/{}"

# --------------------------------------------------------------------------
# s : sans déclaration (référence d'iso-fonctionnalité)
# --------------------------------------------------------------------------
r = seed_add("s01", "seed-add proj master + autre master",
             [("own", "proj", "master", PROJ), ("own", "autre", "master", AUTRE)])
pose("s02", r / CP.format("master"), IGNORED)
pose("s02", r / CA.format("master"), {"poste.json": "autre\n", "sub/.DS_Store": "finder\n"})
case("s02", r, "graft : ignorés posés dans les deux clones", "graft")
pose("s03", r / CP.format("master"), {"y.local.json": "y\n", "nouveau.txt": "n\n"})
case("s03", r, "graft --scion own@proj après création d'un ignoré et d'un non ignoré",
     "graft", "--scion", "own@proj")
retire("s04", r / CP.format("master"), "libre.txt", "nouveau.txt")
case("s04", r, "graft-remove --purge own@proj (ignorés présents)",
     "graft-remove", "--purge", "own@proj")

# --------------------------------------------------------------------------
# d : avec déclaration
# --------------------------------------------------------------------------
r = seed_add("d01", "seed-add proj decl + autre master",
             [("own", "proj", "decl", PROJ), ("own", "autre", "master", AUTRE)])
pose("d02", r / CP.format("decl"), IGNORED)
pose("d02", r / CA.format("master"), {"poste.json": "autre\n", "sub/.DS_Store": "finder\n"})
case("d02", r, "graft : déclaration de proj (7 lignes), ignorés posés", "graft")
pose("d03", r / CP.format("decl"), {"y.local.json": "y\n"})
case("d03", r, "graft --scion own@proj après création d'un ignoré déclaré",
     "graft", "--scion", "own@proj")
case("d04", r, "graft (regreffe complète)", "graft")
case("d05", r, "ungraft", "ungraft")
case("d06", r, "graft après ungraft", "graft")
retire("d07", r / CP.format("decl"), "libre.txt")
case("d07", r, "graft-remove --purge own@proj (ignorés déclarés présents)",
     "graft-remove", "--purge", "own@proj")
case("d08", r, "graft-remove own@autre", "graft-remove", "own@autre")

# conflit : proj decl et autre decl déclarent tous deux poste.json, présent dans les deux
r = seed_add("c01", "seed-add proj decl + autre decl",
             [("own", "proj", "decl", PROJ), ("own", "autre", "decl", AUTRE)])
pose("c02", r / CP.format("decl"), IGNORED)
pose("c02", r / CA.format("decl"), {"poste.json": "autre\n", "sub/.DS_Store": "finder\n"})
case("c02", r, "graft : poste.json déclaré et présent dans deux greffons", "graft")

# déclaration refusée (lignes hors de scion/, absolue, **, .scion)
r = seed_add("m01", "seed-add proj mauvais", [("own", "proj", "mauvais", PROJ)])
pose("m02", r / CP.format("mauvais"), IGNORED)
case("m02", r, "graft : déclaration aux lignes refusées", "graft")

# source hors de git : règles de ses .gitignore et de la configuration globale (E1)
r = rootstock("n01")
local = r / "depots/local/plain"
write(local / ".gitignore", "poste.json\n")
write(local / "scion/a.txt", "a\n")
write(local / "scion/.scion" / DECL, "poste.json\n")
write(local / "scion/poste.json", "poste\n")
write(local / "scion/autre.json", "autre\n")
(OUT / "n01.prep").write_text(norm(
    f"source hors git {local} : .gitignore (poste.json), scion/a.txt, "
    f"scion/.scion/{DECL} (poste.json), scion/poste.json, scion/autre.json\n"))
seed("n01", [("local", "plain", "*", "depots/local/plain")])
case("n01", r, "seed-add, source locale hors git", "seed-add", str(BASE / "n01/seed"))
case("n02", r, "graft : poste.json ignoré et déclaré, source hors git", "graft")

(OUT / "fixture.tsv").write_text(
    "cas\tlibellé\tcode\tliens\tdernière ligne de stderr\n" + "\n".join(rows) + "\n")
print(f"{len(rows)} cas ; déclaration {DECL}")
