"""EP-7 (PA-E14) : D41, opération lancée sur un trunk déjà incohérent ; D42, répertoire vide laissé
dans depots/ par le retrait d'un greffon déclaré sans clone."""

import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from conftest import assert_trunk_clean, url
from lepton import seed
from lepton.cli import main
from lepton.errors import LeptonError
from lepton.rootstock import Rootstock, scion_key
from test_generate import repos, tools  # noqa: F401  (noyau à CMakePresets.json, outils factices : generate)

LIB_CLONE = "depots/lepton/library-my-lib/master"
APP_DIR = "trunk/sys/root/src/bin/my-app"
APP_CLONE_DIR = "depots/lepton/application-my-app/master/scion/sys/root/src/bin/my-app"
ANTERIEURE = "lepton: attention: opération faite ; trunk déjà incohérent avant elle"
AVANT = "lepton: attention: trunk déjà incohérent avant l'opération"


def _add(project: Path, repos, name: str, kind: str) -> None:
    repo = repos["lib"] if kind == "bibliotheque" else repos["app"]
    assert main(["seed", "add", name, url(repo), "--type", kind, "-C", str(project), "--no-cmake"]) == 0


@pytest.fixture
def incoherent(project, repos, capsys):
    """Application my-app greffée ; bibliothèque my-lib déclarée, clone supprimé hors de lepton
    (cas d'ENV-68) : liens cassés dans le trunk."""
    _add(project, repos, "my-app", "application")
    _add(project, repos, "my-lib", "bibliotheque")
    shutil.rmtree(project / LIB_CLONE)
    assert Rootstock(project).check_trunk().broken_links
    capsys.readouterr()
    return project


def _last_message(err: str) -> str:
    """Comme l'extension (`lastMessage`) : de la dernière ligne `lepton:` à la fin de stderr."""
    lines = [line.strip() for line in err.splitlines() if line.strip()]
    start = max(i for i, line in enumerate(lines) if line.startswith("lepton:"))
    return " ".join(lines[start:])


# --- D41 : incohérence antérieure seule ---------------------------------------------------------
@pytest.mark.parametrize("argv, done, out", [
    (["file", "add", "{root}/" + APP_DIR + "/nouveau.c"], f"{APP_CLONE_DIR}/nouveau.c", "créé dans my-app"),
    (["dir", "add", "{root}/" + APP_DIR + "/sous", "--scion", "my-app"], f"{APP_CLONE_DIR}/sous", None),
    (["graft", "--scion", "my-app", "--no-cmake"], None, "regreffe de my-app faite"),
    (["seed", "remove", "my-app", "--no-cmake"], None, "graine modifiée, non commitée"),
    (["generate"], None, "presets :"),
], ids=["file-add", "dir-add", "graft-scion", "seed-remove", "generate"])
def test_d41_incoherence_anterieure(incoherent, capsys, request, argv, done, out):
    """Opération faite et menée à son terme (rappels, résumé) ; avertissement au début ; dernière
    ligne : opération faite, trunk déjà incohérent, action pour le greffon sans clone ; code 1."""
    if argv[0] == "generate":
        request.getfixturevalue("tools")
    code = main([a.format(root=incoherent) for a in argv] + ["-C", str(incoherent)])
    res = capsys.readouterr()
    assert code == 1, res.err
    assert "lepton: erreur" not in res.err, res.err
    assert AVANT in res.err, res.err
    last = _last_message(res.err)
    assert last.startswith(ANTERIEURE), last
    assert "lien cassé" in last and "my-lib/my-lib.c" in last
    assert "lepton seed remove my-lib" in last
    if done:
        assert (incoherent / done).exists()
    if out:
        assert out in res.out, res.out


def test_d41_seed_remove_fait(incoherent, capsys):
    """Retrait d'un autre greffon : fait (graine, liste greffée), malgré l'incohérence antérieure."""
    assert main(["seed", "remove", "my-app", "--no-cmake", "-C", str(incoherent)]) == 1
    assert scion_key("application", "my-app") not in {s.key for s in Rootstock(incoherent).sources()}
    assert "my-app retiré" in capsys.readouterr().out


def test_d41_reparation(incoherent, capsys):
    """Retrait du greffon sans clone (D37) : trunk de nouveau cohérent, code 0, aucune ligne finale."""
    assert main(["seed", "remove", "my-lib", "--no-cmake", "-C", str(incoherent)]) == 0
    res = capsys.readouterr()
    assert AVANT in res.err
    assert ANTERIEURE not in res.err and "lepton: erreur" not in res.err
    assert "trunk de nouveau cohérent" in res.out
    assert_trunk_clean(incoherent)


def test_d41_check_action_sans_clone(incoherent, capsys):
    """`check` : un lien cassé vers un clone absent renvoie à `lepton seed remove`, pas à `lepton graft`."""
    assert main(["check", "-C", str(incoherent)]) == 1
    out = capsys.readouterr()
    text = out.out + out.err
    assert "lien cassé dans le trunk" in text and "lepton seed remove my-lib" in text


def test_d41_avis_en_derniere_ligne_dans_un_tube(incoherent):
    """Sortie dans un tube (extension, redirection) : l'avis de fin de commande suit la sortie standard
    de la commande (rappels compris), stdout et stderr confondus dans un même tube."""
    res = subprocess.run([sys.executable, "-m", "lepton", "seed", "remove", "my-app", "--no-cmake", "-C",
                          str(incoherent)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    assert res.returncode == 1, res.stdout
    lines = res.stdout.splitlines()
    notice = next(i for i, line in enumerate(lines) if line.startswith(ANTERIEURE))
    assert notice > max(i for i, line in enumerate(lines) if "my-app retiré" in line or "graine modifiée" in line), \
        res.stdout


# --- D41 : finish, unitaire -----------------------------------------------------------------------
def test_d41_anomalie_nouvelle(incoherent, capsys):
    """Anomalie créée pendant l'opération : erreur « opération faite, mais elle a rendu le trunk
    incohérent », anomalie nouvelle listée avant les antérieures."""
    rs = Rootstock(incoherent)
    seed.watch_trunk(rs)
    intrus = rs.trunk / "sys/root/src/bin/my-app/intrus.c"
    intrus.write_text("/* intrus */\n")
    with pytest.raises(LeptonError) as e:
        seed.finish(rs, no_cmake=True)
    message = e.value.message
    assert message.startswith("opération faite, mais elle a rendu le trunk incohérent")
    assert message.index(str(intrus)) < message.index("déjà présent avant l'opération")
    assert "my-lib/my-lib.c" in message.split("déjà présent avant l'opération")[1]
    assert "déplacer les fichiers réguliers" in e.value.action
    assert "lepton seed remove my-lib" in e.value.action


def test_d41_anomalie_nouvelle_trunk_coherent(project):
    """Trunk cohérent avant, fichier régulier créé : erreur qui dit l'opération faite, sans liste
    « déjà présent »."""
    rs = Rootstock(project)
    seed.watch_trunk(rs)
    (rs.trunk / "sys/root/src/kernel/core/intrus.c").write_text("/* intrus */\n")
    with pytest.raises(LeptonError) as e:
        seed.finish(rs, no_cmake=True)
    assert e.value.message.startswith("opération faite, mais elle a rendu le trunk incohérent")
    assert "déjà présent" not in e.value.message


def test_d41_fichier_regulier_anterieur(project, capsys):
    """Fichier régulier présent avant, inchangé : avis de fin de commande, action des fichiers réguliers."""
    rs = Rootstock(project)
    (rs.trunk / "sys/root/src/kernel/core/intrus.c").write_text("/* intrus */\n")
    seed.NOTICES.clear()
    seed.watch_trunk(rs)
    assert AVANT in capsys.readouterr().err
    assert seed.finish(rs, no_cmake=True) == 0
    [(message, action)] = seed.NOTICES
    assert message.startswith("opération faite ; trunk déjà incohérent avant elle")
    assert "fichier régulier" in message and "déplacer les fichiers réguliers" in action
    seed.NOTICES.clear()


# --- trunk cohérent : messages et codes inchangés -------------------------------------------------
@pytest.mark.parametrize("argv", [
    ["file", "add", "{root}/" + APP_DIR + "/nouveau.c"],
    ["graft", "--scion", "my-app", "--no-cmake"],
    ["seed", "remove", "my-app", "--no-cmake"],
], ids=["file-add", "graft-scion", "seed-remove"])
def test_d41_trunk_coherent_inchange(project, repos, capsys, argv):
    _add(project, repos, "my-app", "application")
    capsys.readouterr()
    assert main([a.format(root=project) for a in argv] + ["-C", str(project)]) == 0
    res = capsys.readouterr()
    assert "lepton:" not in res.err, res.err
    assert "incohérent" not in res.out and "de nouveau cohérent" not in res.out, res.out


# --- D42 ------------------------------------------------------------------------------------------
def test_d42_repertoire_vide_retire(incoherent, capsys):
    parent = incoherent / LIB_CLONE / ".."
    assert parent.resolve().is_dir()
    assert main(["seed", "remove", "my-lib", "--no-cmake", "-C", str(incoherent)]) == 0
    assert not (incoherent / "depots/lepton/library-my-lib").exists()
    assert "répertoire vide retiré : depots/lepton/library-my-lib" in capsys.readouterr().out
    assert (incoherent / "depots/lepton").is_dir()          # autres clones : non touchés


def test_d42_apres_scion_graft_remove(incoherent, capsys):
    """Entrée déjà retirée de la liste greffée : chemin du clone tiré de la graine."""
    subprocess.run(["scion", "graft-remove", scion_key("bibliotheque", "my-lib")], cwd=incoherent, check=True,
                   capture_output=True)
    assert main(["seed", "remove", "my-lib", "--no-cmake", "-C", str(incoherent)]) == 0
    assert not (incoherent / "depots/lepton/library-my-lib").exists()


def test_d42_repertoire_non_vide_laisse(incoherent, capsys):
    autre = incoherent / "depots/lepton/library-my-lib/v2/fichier.txt"
    autre.parent.mkdir(parents=True)
    autre.write_text("autre version\n")
    assert main(["seed", "remove", "my-lib", "--no-cmake", "-C", str(incoherent)]) == 0
    assert autre.read_text() == "autre version\n"
    out = capsys.readouterr().out
    assert "depots/lepton/library-my-lib laissé : non vide" in out
    assert "répertoire vide retiré" not in out


def test_d42_greffon_clone_non_touche(project, repos, capsys):
    """Retrait sans --purge d'un greffon cloné : le clone reste (aucun retrait de répertoire)."""
    _add(project, repos, "my-lib", "bibliotheque")
    assert main(["seed", "remove", "my-lib", "--no-cmake", "-C", str(project)]) == 0
    assert (project / LIB_CLONE / ".git").exists()
    assert "répertoire vide retiré" not in capsys.readouterr().out
