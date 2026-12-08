"""Fichiers et regreffe : file add/remove/mv, dir add/remove, graft (FIC-1 à FIC-3, FIC-6 ;
interface §3.7, §3.8).

Toute création se fait dans le clone du greffon propriétaire, jamais dans le trunk (FIC-3), puis
`scion graft --scion <clé>` ; le contrôle final du trunk suit chaque commande.
"""

import json
import os
import shutil
import sys
from dataclasses import dataclass, field
from pathlib import Path

from lepton.errors import EXIT_OK, EXIT_USER, LeptonError
from lepton.rootstock import GRAFTED_LIST, STEM_DIR, Rootstock, expand_user, find_manifest, is_system_file
from lepton.scion_runner import git, scion
from lepton.seed import _info, finish, scion_on_trunk, watch_trunk

# Fichiers dont l'ajout, le retrait ou le déplacement impose une reconfiguration CMake (§3.7)
CMAKE_FILES = {"CMakeLists.txt", "lepton-greffon.json"}
GITKEEP = ".gitkeep"


@dataclass(frozen=True)
class Owner:
    key: str
    name: str
    stem: Path          # <clone>/scion, résolu ; clé projetée : racine du clone tiers (P-G3)
    porter: str | None = None   # clé projetée : nom du greffon porteur, « graine » si la graine la déclare
    # clé projetée dont le clone est partagé avec d'autres clés (P-V2) : fichiers du clone qu'elle
    # projette (P-G3, d'après `Rootstock.projection_tables`) ; None : tout le clone
    files: frozenset[Path] | None = field(default=None, compare=False)

    @property
    def projected(self) -> bool:
        return self.porter is not None


@dataclass
class Target:
    rs: Rootstock
    rel: Path                    # chemin relatif au trunk (et à scion/ du clone)
    owner: Owner | None          # connu si le chemin est donné dans un clone ou est un lien du trunk
    in_clone: bool = False       # chemin donné dans un clone (et non par le trunk)
    unlinked: bool = False       # chemin du trunk absent, fichier présent dans le clone (lien supprimé, L3-4)

    @property
    def trunk_path(self) -> Path:
        return self.rs.trunk / self.rel

    def clone_path(self, owner: Owner) -> Path:
        if owner.projected and not self.in_clone:
            # lien projeté : la cible du lien (le chemin du trunk ne se retrouve pas dans le clone tiers)
            return self.trunk_path.resolve() if self.trunk_path.is_symlink() else owner.stem / self.rel
        return owner.stem / self.rel


def _owners(rs: Rootstock) -> list[Owner]:
    found, projected = [], rs.projected_keys()
    names = {}
    grafted = rs.grafted()
    roots = [rs.clone(e).resolve() for e in grafted if e.key in projected]
    shared = {r for r in roots if roots.count(r) > 1}
    tables = rs.projection_tables() if shared else {}
    for e in grafted:
        m = find_manifest(rs.clone(e))
        names[e.key] = m.name if m else e.name
        if e.key in projected:
            porter = rs.porter_of(e)
            stem = rs.clone(e).resolve()
            files = frozenset(stem / rel for rel in tables.get(e.key, {})) if stem in shared else None
            found.append(Owner(e.key, e.name, stem,
                               names.get(porter.key, porter.name) if porter else "graine", files))
        else:
            found.append(Owner(e.key, names[e.key], (rs.clone(e) / STEM_DIR).resolve()))
    return found


def _owner_of(owners: list[Owner], real: Path) -> Owner | None:
    """Greffon dont le clone contient `real`. Clone partagé par plusieurs clés projetées : la clé qui
    projette ce fichier (P-G3) ; un fichier qu'aucune ne projette va à la première."""
    first = None
    for o in owners:
        if real == o.stem or o.stem in real.parents:
            if o.files is None or real in o.files:
                return o
            first = first or o
    return first


def _locate(rs: Rootstock, owners: list[Owner], raw: str) -> Target:
    """Chemin du trunk (absolu ou relatif au cwd) ou chemin dans un clone greffé."""
    path = Path(os.path.abspath(expand_user(raw, "chemin")))    # `~` reçu sans shell (D21)
    path = path.parent.resolve() / path.name        # répertoires du trunk : vrais répertoires (E6)
    if path == rs.trunk or rs.trunk in path.parents:
        rel = path.relative_to(rs.trunk)
        if path.is_symlink():
            return Target(rs, rel, _owner_of(owners, path.resolve()))
        if not path.exists() and rel.parts:
            # lien supprimé du trunk (explorateur, L3-4) : greffon unique dont le clone a le fichier
            found = [o for o in owners if (o.stem / rel).is_file()]
            if len(found) == 1:
                return Target(rs, rel, found[0], unlinked=True)
        return Target(rs, rel, None)
    owner = _owner_of(owners, path)
    if owner is None or path == owner.stem:
        raise LeptonError(f"{raw} : ni dans le trunk {rs.trunk}, ni dans un greffon greffé",
                          "donner un chemin du trunk, ou d'un clone sous scion/")
    return Target(rs, path.relative_to(owner.stem), owner, in_clone=True)


def _owners_under(owners: list[Owner], directory: Path) -> list[Owner]:
    """Greffons des feuilles (liens) sous un répertoire du trunk, dans l'ordre des greffons."""
    found = set()
    for p in directory.rglob("*"):
        if p.is_symlink():
            o = _owner_of(owners, p.resolve())
            if o is not None:
                found.add(o)
    return [o for o in owners if o in found]


def _search_dir(rs: Rootstock, owners: list[Owner], start: Path) -> tuple[Path, list[Owner]]:
    """Répertoire du trunk qui décide du propriétaire d'un chemin nouveau : `start` ou son plus proche
    parent existant, en remontant au-delà des répertoires sans aucune feuille (créés dans le trunk par
    l'éditeur, décision du 2026-10-20) ; greffons de ses feuilles."""
    existing = start
    while not existing.is_dir():
        existing = existing.parent
    candidates = _owners_under(owners, existing)
    while not candidates and existing != rs.trunk:
        existing = existing.parent
        candidates = _owners_under(owners, existing)
    return existing, candidates


def _by_name(rs: Rootstock, owners: list[Owner], name: str) -> Owner:
    o = next((o for o in owners if o.name == name), None)
    if o is None:
        raise LeptonError(f"--scion « {name} » : greffon non greffé", "lepton seed status")
    return o


def refuse_projected(owner: Owner) -> Owner:
    """Clé projetée : fichiers d'un dépôt tiers, jamais modifiés par lepton (ENV-41, PA-69)."""
    if owner.projected:
        raise LeptonError(f"« {owner.name} » ({owner.key}) : dépôt tiers projeté par {owner.porter}, "
                          f"fichiers non modifiables",
                          "modifier la projection dans le scion/.scion/ du porteur, ou fournir un fichier local "
                          "par un autre greffon (exclusion !motif) ; --scion NAME pour créer dans un greffon")
    return owner


def _in_seed(rs: Rootstock, owner: Owner) -> Owner:
    refuse_projected(owner)
    if owner.key not in {s.key for s in rs.sources()}:
        raise LeptonError(f"greffon « {owner.name} » ({owner.key}) hors de la graine",
                          f"lepton seed add {owner.name} … pour l'y déclarer")
    return owner


@dataclass
class Ownership:
    """Propriétaire d'un chemin (lepton file owner) : déterminé, ambigu ou absent."""
    status: str                  # owned | ambiguous | none
    source: str | None           # clone | link | directory | scion (--scion) | None
    owner: Owner | None
    candidates: list[Owner]
    searched: Path | None        # répertoire du trunk dont les feuilles ont été examinées


def _ownership(rs: Rootstock, owners: list[Owner], t: Target, scion_name: str | None) -> Ownership:
    """Clone donné ou lien du trunk, --scion, sinon greffons des feuilles du répertoire (§3.7) : le
    répertoire lui-même s'il existe dans le trunk, sinon son plus proche parent existant (_search_dir)."""
    chosen = _by_name(rs, owners, scion_name) if scion_name else None
    if t.owner is not None:
        if chosen is not None and chosen != t.owner:
            raise LeptonError(f"{t.rel} est dans le clone de {t.owner.name}, --scion désigne {chosen.name}",
                              "retirer --scion ou donner le chemin du trunk")
        return Ownership("owned", "clone" if t.in_clone else "link", t.owner, [t.owner], None)
    if chosen is not None:
        return Ownership("owned", "scion", chosen, [chosen], None)
    start = t.trunk_path if t.trunk_path.is_dir() and not t.trunk_path.is_symlink() else t.trunk_path.parent
    existing, candidates = _search_dir(rs, owners, start)
    status = "owned" if len(candidates) == 1 else "ambiguous" if candidates else "none"
    return Ownership(status, "directory" if candidates else None,
                     candidates[0] if len(candidates) == 1 else None, candidates, existing)


def _new_path_owner(rs: Rootstock, owners: list[Owner], t: Target, scion_name: str | None) -> Owner:
    """Propriétaire d'un chemin nouveau : clone donné, --scion, sinon greffon unique des feuilles du
    plus proche répertoire du trunk qui en a (§3.7, _search_dir)."""
    o = _ownership(rs, owners, t, scion_name)
    where = o.searched.relative_to(rs.trunk.parent) if o.searched else None
    writable = [c for c in o.candidates if not c.projected]
    if o.status == "ambiguous" and len(writable) == 1:
        # répertoire partagé avec une clé projetée (P-G1) : seul le greffon ordinaire peut recevoir le fichier
        o = Ownership("owned", o.source, writable[0], o.candidates, o.searched)
    if o.status == "none":
        raise LeptonError(f"{t.rel} : chemin du trunk sans greffon propriétaire (aucune feuille sous {where})",
                          "désigner le greffon par --scion NAME")
    if o.status == "ambiguous":
        raise LeptonError(f"{t.rel} : plusieurs greffons possèdent {where} "
                          f"({', '.join(c.name for c in o.candidates)})",
                          "désigner le greffon par --scion NAME")
    return _in_seed(rs, o.owner)


def _existing_owner(t: Target, what: str) -> Owner:
    if t.owner is None:
        raise LeptonError(f"{t.rel} : {what} absent du trunk (lien vers un clone attendu)",
                          "lepton seed status ; ou donner le chemin dans le clone du greffon")
    return t.owner


def _tracked(repo_dir: Path, path: Path) -> bool:
    return bool(git(repo_dir, "ls-files", "--", str(path)).stdout.strip())


def _regraft(rs: Rootstock, owner: Owner, cmake: bool) -> int:
    scion_on_trunk(rs, "graft", "--scion", owner.key)
    return finish(rs, no_cmake=not cmake)


def _refuse_existing(t: Target, owner: Owner) -> None:
    for p in (t.trunk_path, t.clone_path(owner)):
        if p.exists() or p.is_symlink():
            raise LeptonError(f"{p} existe déjà", "choisir un autre nom")


# --------------------------------------------------------------------------
# file add / remove / mv (FIC-1, FIC-3, FIC-6)
# --------------------------------------------------------------------------
def file_add(args) -> int:
    rs = Rootstock.discover(args.rootstock)
    watch_trunk(rs)
    owners = _owners(rs)
    t = _locate(rs, owners, args.path)
    if args.adopt:
        return _adopt(rs, owners, t, args)
    owner = _new_path_owner(rs, owners, t, args.scion)
    _refuse_existing(t, owner)
    target = t.clone_path(owner)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.touch()
    _info(f"créé dans {owner.name} : {target}")
    return _regraft(rs, owner, t.rel.name in CMAKE_FILES)


def _adopt(rs: Rootstock, owners: list[Owner], t: Target, args) -> int:
    """--adopt : fichier régulier créé dans le trunk (éditeur, FIC-3) déplacé, contenu conservé, dans
    le clone propriétaire, puis regreffe ; le lien prend sa place."""
    source = t.trunk_path
    if t.owner is not None or source.is_symlink() or not source.is_file():
        raise LeptonError(f"--adopt : {args.path} n'est pas un fichier régulier du trunk",
                          "lepton file add sans --adopt pour créer un fichier vide")
    owner = _new_path_owner(rs, owners, t, args.scion)
    target = t.clone_path(owner)
    if target.exists() or target.is_symlink():
        raise LeptonError(f"{target} existe déjà dans le clone de {owner.name}",
                          "renommer le fichier du trunk, ou le supprimer puis lepton graft")
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(source), str(target))
    _info(f"déplacé dans {owner.name} : {source} → {target}")
    return _regraft(rs, owner, t.rel.name in CMAKE_FILES)


def _owner_json(o: Owner, rs: Rootstock, t: Target | None = None) -> dict:
    data = {"name": o.name, "key": o.key, "in_seed": o.key in {s.key for s in rs.sources()}}
    if o.projected:
        data["projected_by"] = o.porter
    if t is not None:
        data["clone_path"] = str(t.clone_path(o))
    return data


def file_owner(args) -> int:
    """Propriétaire d'un chemin du trunk ou d'un clone (§3.7) ; code 1 s'il n'est pas déterminé."""
    rs = Rootstock.discover(args.rootstock)
    owners = _owners(rs)
    t = _locate(rs, owners, args.path)
    p = t.trunk_path
    if not t.in_clone and p.is_file() and not p.is_symlink() and (p == rs.trunk / GRAFTED_LIST
                                                                    or is_system_file(p.name)):
        o = Ownership("none", None, None, [], None)          # liste de scion, fichier système (Q8)
        kind = "ignored"
    else:
        o = _ownership(rs, owners, t, None)
        kind = ("clone" if t.in_clone else "unlinked" if t.unlinked else "link" if p.is_symlink()
                else "directory" if p.is_dir() else "regular" if p.is_file() else "absent")
    result = {"path": args.path, "relative": str(t.rel), "trunk_path": str(p), "kind": kind,
              "status": o.status, "source": o.source,
              "owner": _owner_json(o.owner, rs, t) if o.owner else None,
              "candidates": [_owner_json(c, rs) for c in o.candidates]}
    if args.json:
        json.dump(result, sys.stdout, ensure_ascii=False, indent=2)
        print()
    elif o.owner:
        porter = f", projeté par {o.owner.porter}" if o.owner.projected else ""
        print(f"{o.owner.name} ({o.owner.key}{porter}) : {t.clone_path(o.owner)}")
    elif o.candidates:
        print(f"plusieurs greffons : {', '.join(c.name for c in o.candidates)}")
    else:
        print(f"aucun greffon propriétaire pour {t.rel}")
    return EXIT_OK if o.status == "owned" else EXIT_USER


def file_remove(args) -> int:
    rs = Rootstock.discover(args.rootstock)
    watch_trunk(rs)
    t = _locate(rs, _owners(rs), args.path)
    owner = _in_seed(rs, _existing_owner(t, "fichier"))
    target = t.clone_path(owner)
    if not target.is_file() or target.is_symlink():
        raise LeptonError(f"{target} : fichier absent du clone de {owner.name}", "lepton dir remove pour un répertoire")
    if _tracked(target.parent, target):
        git(target.parent, "rm", "-q", "--", target.name)
    else:
        target.unlink()
    _info(f"retiré de {owner.name} : {target}")
    return _regraft(rs, owner, t.rel.name in CMAKE_FILES)


def file_mv(args) -> int:
    rs = Rootstock.discover(args.rootstock)
    watch_trunk(rs)
    owners = _owners(rs)
    src = _locate(rs, owners, args.source)
    owner = _in_seed(rs, _existing_owner(src, "fichier source"))
    if not src.clone_path(owner).is_file():
        raise LeptonError(f"{src.clone_path(owner)} : fichier absent du clone de {owner.name}",
                          "lepton file mv ne déplace que des fichiers")
    dst = _locate(rs, owners, args.destination)
    if dst.owner is not None and dst.owner != owner:
        raise LeptonError(f"source dans {owner.name}, destination dans {dst.owner.name}",
                          "déplacement limité à un greffon : lepton file add puis lepton file remove")
    if dst.owner is None:
        if owner not in _search_dir(rs, owners, dst.trunk_path.parent)[1]:
            raise LeptonError(f"{dst.rel} : hors des répertoires de {owner.name}",
                              "déplacement limité à un greffon : lepton file add puis lepton file remove")
    _refuse_existing(dst, owner)
    source, target = src.clone_path(owner), dst.clone_path(owner)
    target.parent.mkdir(parents=True, exist_ok=True)
    if _tracked(source.parent, source):
        git(owner.stem, "mv", "--", str(source), str(target))
    else:
        source.rename(target)
    _info(f"déplacé dans {owner.name} : {source} → {target}")
    return _regraft(rs, owner, bool({src.rel.name, dst.rel.name} & CMAKE_FILES))


# --------------------------------------------------------------------------
# dir add / remove (FIC-2, FIC-3)
# --------------------------------------------------------------------------
def dir_add(args) -> int:
    rs = Rootstock.discover(args.rootstock)
    watch_trunk(rs)
    owners = _owners(rs)
    t = _locate(rs, owners, args.path)
    owner = _new_path_owner(rs, owners, t, args.scion)
    _refuse_existing(t, owner)
    target = t.clone_path(owner)
    target.mkdir(parents=True)
    (target / GITKEEP).touch()
    _info(f"créé dans {owner.name} : {target}/ ({GITKEEP})")
    return _regraft(rs, owner, False)


def dir_remove(args) -> int:
    rs = Rootstock.discover(args.rootstock)
    watch_trunk(rs)
    owners = _owners(rs)
    t = _locate(rs, owners, args.path)
    if t.owner is not None:
        candidates = [t.owner]
    elif t.trunk_path.is_dir() and not t.trunk_path.is_symlink():
        candidates = _owners_under(owners, t.trunk_path)
    else:
        raise LeptonError(f"{t.rel} : répertoire absent du trunk", "lepton file remove pour un fichier")
    if args.scion:
        chosen = _by_name(rs, owners, args.scion)
        if chosen not in candidates:
            raise LeptonError(f"{t.rel} : aucune feuille de {chosen.name} ({', '.join(o.name for o in candidates)})",
                              "choisir un des greffons listés")
        candidates = [chosen]
    if not candidates:
        raise LeptonError(f"{t.rel} : répertoire du trunk sans greffon propriétaire", "rien à retirer")
    if len(candidates) > 1:
        raise LeptonError(f"{t.rel} : plusieurs greffons y ont des fichiers ({', '.join(o.name for o in candidates)})",
                          "désigner la part à retirer par --scion NAME")
    owner = _in_seed(rs, candidates[0])
    target = t.clone_path(owner)
    if not target.is_dir() or target.is_symlink():
        raise LeptonError(f"{target} : répertoire absent du clone de {owner.name}", "lepton seed status")
    cmake = any(p.name in CMAKE_FILES for p in target.rglob("*"))
    if _tracked(target, target):
        git(target, "rm", "-r", "-q", "--", ".")
    if target.exists():
        shutil.rmtree(target)                    # fichiers non suivis du greffon dans ce répertoire
    _info(f"retiré de {owner.name} : {target}/")
    return _regraft(rs, owner, cmake)


# --------------------------------------------------------------------------
# graft (§3.8)
# --------------------------------------------------------------------------
def graft(args) -> int:
    rs = Rootstock.discover(args.rootstock)
    watch_trunk(rs)
    owners = _owners(rs)
    chosen = [_by_name(rs, owners, n) for n in args.scion or []]
    paths = args.path or []
    for raw in paths:                       # --path : greffon déduit du chemin (observateur, F2)
        t = _locate(rs, owners, raw)
        if t.owner is None:
            raise LeptonError(f"{raw} : greffon non déterminé (ni dans un clone, ni lien du trunk)",
                              "donner un chemin sous scion/ d'un clone greffé, ou --scion NAME")
        if t.owner not in chosen:
            chosen.append(t.owner)
    scion_on_trunk(rs, "graft", *(["--force"] if args.force else []),
                   *(a for o in chosen for a in ("--scion", o.key)))
    _info("regreffe " + (f"de {', '.join(o.name for o in chosen)}" if chosen else "complète") + " faite")
    # --path sans --scion : CMake reconfiguré seulement pour un fichier qui l'impose (§3.7)
    cmake_needed = not paths or bool(args.scion) or any(Path(p).name in CMAKE_FILES for p in paths)
    return finish(rs, args.no_cmake or not cmake_needed)
