# EP-3 — Greffon `lepton-original-tree-project` (extraction de `lepton-basic`)

Session du 2026-12-03. Branche lepton-tools `espace-projet/ep-3` (depuis `main` 8c725c1).
État de départ : clone noyau `master` 8195cfd (= `origin/master`), graine `original-tree` 15740f9,
7 BSP sur `master` propres, scion 0.6.4.0, lepton 0.2.0, `gh` authentifié. Le fichier d'étape cite
le noyau 0c2e43e : écart attendu (EP-2 a ajouté 990bb12 et 8195cfd, sans rapport avec
`tauon-basic`).

Copie d'essai : `~/lepton-tools-dev/essais/ep-3-copie` (`rsync -a` de `<ROOTSTOCK>` sans `build/`,
liens conservés ; 3889 liens dans le trunk, comme en EP-2). Aucun clone de `<ROOTSTOCK>` n'est
modifié.

## 1. Audit (lecture seule)

### 1.1 Recomptes

- `git ls-files scion/sys/user/tauon-basic | wc -l` → **51** (attendu 51) ; 3 `.DS_Store` non
  suivis (`tauon-basic/`, `src/`, `src/bin/`).
- Les 5 XML de cartes portées : leurs seules lignes portant un chemin sont les 10 `src_file`
  `sys/user/tauon-basic/etc/<carte>/{.boot,.init}` (2 par XML). Les autres attributs de chemin
  (`env path`, `binaries src_path|dest_path`) sont des chemins du système de fichiers de la cible ;
  deux commentaires d'en-tête citent d'anciens XML IAR (`mkconf_tauon_basic_stm32wl55jci_nucleo.xml`,
  `tauon_sampleapp/…`), non lus.
- Le XML Olimex (non repris) cite `etc/.init_olimex_with_net`, `.boot`, `.mount`,
  `src/bin/net/{html,cgi-bin}/*` : tous non repris, le jeu reste cohérent.
- `CMakePresets.json` : 16 presets de carte + `host` ; 8 `LEPTON_MKCONF` (5 XML distincts).
- Graine : `scion/.scion/.scion.sources.list`, 14 entrées.

### 1.2 Références `tauon[-_]basic` hors du répertoire

`git grep` sur les clones de la copie et sur lepton-tools ; `.claude/skills/` : 0.

| Dépôt | Fichier | Nature | Effet du déplacement |
| --- | --- | --- | --- |
| noyau | `scion/CMakePresets.json` (8) | `LEPTON_MKCONF`, lu par `cmake/mklepton.cmake` | à réécrire (T4) |
| noyau | `scion/tests/host/CMakeLists.txt` l. 55 | `host.mklepton_format`, XML QEMU | T10 (1) |
| noyau | `scion/tests/host/CMakeLists.txt` l. 39, 44, 46 ; `mklepton_empreintes.sh` l. 43-44 | jeu Olimex | aucun (non repris) |
| noyau | `scion/tests/host/mklepton_empreintes.sha256` (50 lignes) | sorties nommées d'après le **nom** du XML (inchangé) | T10 (2), §1.3 |
| noyau | `scion/tests/board_net.py` l. 20, `scion/tests/net_qemu.py` l. 20 | **exemple de docstring** (valeur réelle : `LEPTON_NET_TEST_FTP_REFERENCE`) | aucun à l'exécution ; `net_qemu.py` cite `etc/qemu-mps2-an386/.boot`, chemin qui n'existe pas (répertoire `etc/qemu-mps2`) |
| noyau | `doc/BUILDING.md` l. 163 | documentation (`nucleo-f439zi/.init`) | texte périmé |
| noyau | `doc/migration/**` (≈ 1 300 occurrences), `tools/migration/*.py` (7 scripts) | historique du portage, **hors `scion/`**, non greffé | aucun |
| 5 BSP | `CMakeLists.txt` : `LEPTON_NET_TEST_FTP_REFERENCE` | lu par `cmake/components/firmware.cmake` (tests `board.net`, `net.ping_ftpd`), passé tel quel, sans contrôle d'existence | T10 (3) |
| familles, 2 BSP restants, graine | — | aucune | — |
| lepton-tools | `scripts/bout-en-bout.sh` l. 25 | `seed new --mkconf`, **lu** | T4 |
| lepton-tools | `README.md` l. 32 | exemple `seed new --mkconf` | T4 |
| lepton-tools | `tests/test_milestone2.py` l. 18 | valeur rendue dans un modèle, jamais lue sur disque | aucun |
| lepton-tools | `schemas/exemples/` : `graine.json`, `greffon-projet.json`, 11 XML `mklepton*.xml` (dont 9 invalides), 10 JSON invalides | exemples de schéma (nom `tauon-basic`, chemins dans des valeurs) ; non lus sur disque | aucun |
| lepton-tools | `doc/` (≈ 1 640 fichiers, surtout `doc/devenv/rapports/`) | historique | aucun |

Écarts avec `CADRAGE.md` §2.5 : les exemples de schéma sont plus nombreux que « `graine.json` et 8
exemples invalides » (EP-1 a ajouté `greffon-projet.json` et 2 `projet-*.json` ; 11 XML d'exemple
préexistants n'y figuraient pas) ; `doc/BUILDING.md`, `doc/migration/`, `tools/migration/` du noyau
n'y figuraient pas. Les trois points de T10 sont confirmés.

### 1.3 Sorties de mklepton et chemin du XML

`tools/mklepton/src/mklepton.c` l. 374 : `//generated from <xml> by mklepton`, première ligne de
`kernel_mkconf.h` ; aucune autre sortie n'écrit le chemin du XML ni d'un `src_file` (les `src_file`
sont ouverts, leur contenu entre dans l'image).

Essai (relevé dans la session) : mklepton de la copie sur le XML QEMU à son chemin actuel, puis sur
une copie placée à `sys/user/lepton-basic/etc/` avec `src_file` réécrits et `.boot`/`.init` copiés.
Résultat : `.fsflash.o`, `bin_mkconf.c`, `dev_dskimg.c`, `dev_dskimg.h`, `dev_mkconf.c`
**identiques** ; `kernel_mkconf.h` diffère par sa ligne 1 seulement. Un commentaire n'entre pas
dans le binaire : binaires attendus identiques. Conséquence pour `mklepton_empreintes.sha256` :
les 7 lignes `kernel_mkconf.h` des couples de cartes (l. 14, 20, 26, 32, 38, 44, 50) changent ; les
8 lignes Olimex et les 35 autres lignes des cartes restent.

### 1.4 Tests qui citent un fichier repris : où ils sont joués

| Test | Fichier repris lu | macOS | Debian | Carte |
| --- | --- | --- | --- | --- |
| construction des 16 presets, `smoke.lsh`, banc KAL (`ctest` QEMU) | XML et `.boot`/`.init` (image) | oui (oracle) | oui | construction |
| `host.mklepton_format` | XML QEMU et son `.boot`/`.init` | oui | oui | — |
| `host.mklepton_empreintes` | 5 XML via les presets | oui | oui | — |
| `net.ping_ftpd` | `.boot` QEMU (`LEPTON_NET_TEST_FTP_REFERENCE`) | **non créé** (firmware.cmake : tap Linux seul) | oui | — |
| `board.net` | `.boot` de carte | si `LEPTON_NET_TEST_HOST_IP` posé et carte branchée | idem | oui |

Pas de CI dans le noyau (aucun `.github/workflows`). L'oracle du Mac couvre les trois premières
lignes ; `net.ping_ftpd` relève d'EP-8 (VM), `board.net` d'EP-5/EP-6.

### 1.5 Rootstock à graine de projet

`lepton generate` écrit, pour une graine de projet, des presets qui posent
`LEPTON_MKCONF` = XML du greffon projet (`lepton/generate.py` l. 315) ; `bout-en-bout.sh` passe
`-DLEPTON_MKCONF=$xml_projet`. La construction ne lit donc pas les XML du noyau ; les `src_file`
du XML copié désignent `sys/user/<projet>/etc/`. Seule la **création** (`seed new --mkconf`,
`seed mkconf import`) lit un XML de référence, qui doit être dans le trunk du rootstock créé
(`_new_mkconf`, D29 de PA-123 d'ENV-68) ; `seed new` n'accepte que noyau, une famille, BSP et
greffon projet. Après amputation, une graine de projet n'a plus aucun XML de carte portée dans
son trunk (le seul XML restant au noyau est l'Olimex) : c'est le cœur de T4.

Les BSP posent `LEPTON_NET_TEST_FTP_REFERENCE` sur le `.boot` du noyau, identique à la copie du
projet : après le déplacement, la référence vaudra `sys/user/lepton-basic/…`, absente d'un
rootstock à graine de projet (tests réseau Linux et carte seulement).

`lepton check` ne contrôle les `LEPTON_MKCONF` du noyau qu'en régime de référence
(`check_reference_seed`, `lepton/checks.py` l. 419-469) ; `generate` n'émet aucune tâche `ctest -L
host` (seulement `smoke`, `kal`, `greffon:`).

Relevé sur un rootstock à graine de projet (`essais/ep-3-projet`, par `bout-en-bout.sh` depuis la
copie) : §1.7.

### 1.6 Oracle avant

`scripts/oracle/rejouer-oracle.sh` sur la copie, sortie `oracles/ep-3-avant/` ; 6 presets QEMU
(`--qemu`), 10 presets carte (`--carte`). Résultat : **tout a réussi** ; `ctest` hôte 7/7 ;
empreintes de mklepton identiques à `mklepton_empreintes.sha256` du noyau ; `ctest` QEMU 100 %
(an386 embos et freertos 19, variantes `-soft` 15, an500 18). Écarts avec le dernier oracle Mac
`doc/devenv/rapports/oracles/env-52-apres/` sur les 16 presets : attendus, le noyau ayant évolué
d'ENV-53 à EP-2 ; la référence d'EP-3 est `ep-3-avant`.

### 1.7 Graine de projet : relevé

`LEPTON_REF_ROOTSTOCK=<copie> scripts/bout-en-bout.sh essais/ep-3-projet` : **succès** (seed new
avec `--mkconf sys/user/tauon-basic/…`, check, lock, host, `qemu-mps2-an386-freertos`, fumée).
Dans `build/qemu-mps2-an386-freertos` : `LEPTON_MKCONF` = `sys/user/bout-en-bout/etc/mkconf_bout-en-bout.xml` ;
aucune occurrence de `tauon-basic` dans `build.ninja`, `CMakeCache.txt`, `*.cmake`, `*.h` : la
construction ne lit aucun des 15 fichiers. Ce rootstock sert de témoin pour le critère « regreffé
sur le noyau amputé, construit comme avant ».

`ctest -L host` dans ce rootstock (un seul BSP) : 6/7 ; **`host.mklepton_empreintes` échoue déjà**
avant toute modification (36 lignes de la référence absentes : couples des 6 BSP non greffés).
`host.mklepton_format` passe (XML QEMU du noyau).

### 1.8 Essai : `host.mklepton_format` sur le XML Olimex

`mklepton_format_check.cmake` joué à la main (mklepton et `test_ufs_check` de la copie) avec le
XML Olimex, son en-tête `olimex-stm32-p407/…/user_kernel_mkconf.h` et 80 MHz (valeurs de
`host.mklepton`) : **conforme** (3 refus de format, image automatique `size=41399 node=50` relue,
refus des valeurs trop petites, minimum exact accepté). Différence de couverture : le XML QEMU a
`<cpufs blocksz>` (branche « valeurs déjà absentes », ENV-24), l'Olimex `<cpufs size node
blocksz>` (branche « valeurs retirées »).

### 1.9 Versions, dépôts publiés

- Noyau : tags `version-4.9.0.2`, `version-4.10.0.2` (055fc60, 2025-02-27, 459 commits avant
  `master`) ; `ver.h` `__LEPTON_VERSION "4.10.0.2"` (entre dans le binaire), manifeste noyau
  `4.10.0.2`. Aucun tag posé pendant le portage ni le chantier ENV.
- Graine : tag `v_0.1.0.1` ; BSP : aucun tag, manifestes `1.0.0`.
- `lepton-distribution/lepton-original-tree.scions` : public, **MPL-2.0**. BSP publiés : publics,
  sans licence, sans `README.md` (clone : `scion/` seul). `lepton-original-tree-project` :
  n'existe pas.
- Convention de clé de lepton pour un greffon projet : `lepton@project-<nom>`
  (`project_key`, `lepton/rootstock.py` l. 63).

## 2. Propositions pour le PA-E6 (non validées)

### 2.1 Clé, clone, branche, manifeste

Dépôt `lepton-distribution/lepton-original-tree-project`, branche `master`. Ligne de graine
`lepton project-lepton-basic master https://github.com/lepton-distribution/lepton-original-tree-project.git`,
après les BSP ; clone `depots/lepton/project-lepton-basic/master` (convention d'ENV-13 ; préfixe
`project-` = celui que lepton donne à un greffon projet créé). Variante : clé
`lepton-original-tree-project`.

Manifeste `scion/sys/user/lepton-basic/lepton-greffon.json` (schéma d'EP-1) : `nom`
`lepton-basic`, `type` `projet`, `version` `1.0.0` (comme les BSP), `description`.

### 2.2 Arborescence

```
README.md
scion/sys/user/lepton-basic/lepton-greffon.json
scion/sys/user/lepton-basic/etc/mkconf_tauon_basic_{qemu_mps2,nucleo_f439zi,nucleo_wl55jc1,stm32f746g_disco,samd21_xplained_pro}.xml
scion/sys/user/lepton-basic/etc/{qemu-mps2,nucleo-f439zi,nucleo-wl55jc1,stm32f746g-disco,samd21-xplained-pro}/{.boot,.init}
```
`etc/` conservé (forme d'EP-1, `sys/user/<nom>/etc/`) : réécriture `src_file` réduite à
`tauon-basic` → `lepton-basic`.

### 2.3 Historique, visibilité, licence, README — `<À CONFIRMER au PA-E6>`

- Historique : **copie simple** (recommandé) ; message du commit mécanique citant la source
  (`lepton-original-tree.scions` 8195cfd, chemins d'origine). L'historique reste dans le noyau.
  Variante : `git filter-repo` des 15 chemins avec renommage.
- Visibilité : **public** (comme le noyau et les BSP).
- Licence : **MPL-2.0** (`LICENSE`), celle du noyau d'où viennent les 15 fichiers. Variante : pas
  de licence, comme les BSP.
- `README.md` à la racine : oui, d'après le modèle `lepton/templates/project/README.md`
  (contenu, origine, régime de référence).

### 2.4 T4

1. Presets du noyau : les 8 `LEPTON_MKCONF` → `sys/user/lepton-basic/etc/mkconf_tauon_basic_*.xml`,
   forme inchangée. Le noyau cite un chemin fourni par un autre dépôt, comme ses tests cités par
   les BSP ; seul le régime de référence lit ces presets sans surcharge.
2. Source de `seed new --mkconf` pour `scripts/bout-en-bout.sh` et l'exemple du `README.md` :
   - **(a) recommandé** : lepton accepte pour `--mkconf` (et `seed mkconf import`) un XML **hors**
     du rootstock à créer, s'il est sous le trunk d'un autre rootstock scion (ex.
     `~/lepton/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml`) ; XML et
     `src_file` lus dans ce trunk, copiés dans le greffon projet comme aujourd'hui. Revient sur la
     règle de refus de D29 (PA-123 d'ENV-68) ; amendement dans `EXIGENCES.md` (T9) ; lepton 0.2.1 ;
     tests d'abord. `bout-en-bout.sh` : `--mkconf "$ref/trunk/sys/user/lepton-basic/…"`.
   - (b) `bout-en-bout.sh` prépare un greffon projet **désigné** (dépôt local, manifeste, XML et
     `.boot`/`.init` recopiés par le script) : aucun changement de lepton, mais le scénario de bout
     en bout ne couvre plus la création par `--mkconf`, et l'exemple du README n'a pas de solution.
   - (c) aucune : `bout-en-bout.sh` et l'exemple du README cassés après publication du noyau.
3. `tests/test_milestone2.py` et `schemas/exemples/` : inchangés (valeurs d'exemple, non lues).

### 2.5 T10

1. `host.mklepton_format` : **XML Olimex** resté au noyau, en-tête Olimex, 80 MHz (essai §1.8,
   conforme) ; test autonome du noyau. Variante : chemin `lepton-basic` (test du noyau dépendant du
   greffon projet) ; copie du XML QEMU sous `tests/host/` (16ᵉ copie).
2. `mklepton_empreintes.sha256` : **régénéré** ; seules les 7 lignes `kernel_mkconf.h` des couples
   de cartes changent (§1.3) ; les 8 lignes Olimex inchangées. Variante : jeu réduit à l'Olimex.
   Dans un rootstock à moins de BSP, ce test échoue déjà (§1.7) : pas de régression nouvelle.
   Avec la variante « chemin `lepton-basic` » du point 1, `host.mklepton_format` échouerait en
   revanche dans tout rootstock à graine de projet, où il passe aujourd'hui.
3. `LEPTON_NET_TEST_FTP_REFERENCE` des 5 BSP → `sys/user/lepton-basic/etc/<carte>/.boot` (une
   ligne, un commit par BSP ; contenu identique). Conséquence : dans un rootstock à graine de
   projet, la référence est absente (`net.ping_ftpd` sur Debian, `board.net`). **Recommandé** : ce
   remplacement, plus un point hors plan (H9) : dériver la référence du XML effectivement utilisé
   (`.boot` du `src_file` de destination `etc`), pour EP-5 ou plus tard.
4. Docstrings de `tests/board_net.py` et `tests/net_qemu.py`, `doc/BUILDING.md` l. 163 : chemins
   `lepton-basic` (documentation ; l'exemple de `net_qemu.py` corrigé en `qemu-mps2`). Variante :
   laissés.

### 2.6 Ordre de publication

1. Création (`gh repo create`) et push du greffon.
2. Graine `original-tree` : ligne ajoutée (15 entrées), push. État : `tauon-basic` complet et
   `lepton-basic` côte à côte, aucun conflit de chemin.
3. 5 BSP : `LEPTON_NET_TEST_FTP_REFERENCE`, push (le chemin existe dès l'étape 2).
4. Noyau amputé, presets, tests hôte, docstrings, `BUILDING.md` : push.
5. lepton-tools (`bout-en-bout.sh`, README, lepton 0.2.1 si T4 (a)) : fusion dans `main`, push.
Application à `<ROOTSTOCK>` : `scion seed-update` **puis** `scion graft-update` (PA-P). Seul état
cassé possible : noyau à jour sans graine à jour (presets sans XML) ; consigne « graine
d'abord » dans le README du greffon et le rapport.

### 2.7 Version du noyau — `<À CONFIRMER au PA-E6>`

**Aucun tag, `ver.h` et manifeste noyau inchangés** (recommandé) : changer `__LEPTON_VERSION`
changerait le binaire (contraire de l'archétype migration) ; aucun tag n'a été posé depuis
4.10.0.2. Greffon projet `1.0.0` ; graine sans tag.

## 3. Décisions du PA-E6 (2026-12-03, utilisateur)

Propositions recommandées du §2 retenues toutes, sans variante : §2.1 et §2.2 ; §2.3 copie simple,
public, MPL-2.0, README ; §2.4 (a) lepton 0.2.1 ; §2.5 points 1 à 4, H9 au hors-plan ; §2.6 ;
§2.7 aucun tag. Consignées dans `STATUS.md` §Décisions (PA-E6).

## 4. Implémentation (copie d'essai et lepton-tools)

Commits d'essai, branche `espace-projet/ep-3` de chaque clone de la copie (depuis `master`, ou
`original-tree` pour la graine) ; aucun clone de `<ROOTSTOCK>` touché.

| Dépôt | Commits |
| --- | --- |
| greffon (`essais/ep-3-greffon`, `master`) | 8a43669 15 fichiers copiés tels quels (mécanique ; `cmp` à la source : 0 écart) ; 844f3b3 `src_file` réécrits par `ep-3-lepton-basic/reecrire-src-file.py` (10 lignes, aucune autre) ; 4e48148 manifeste (validé par le schéma de lepton : 0 anomalie), `README.md`, `LICENSE` (texte du noyau) |
| graine `original-tree` | 4300852 ligne `project-lepton-basic` dans `.scion.sources.list` (URL GitHub définitive) et `.scion.ramifications` |
| 5 BSP | 690a2e2 (an386), 83d305f (an500), b2b43f9 (f429zi), a204355 (f439zi), b022a49 (f746g) : `LEPTON_NET_TEST_FTP_REFERENCE` → `sys/user/lepton-basic/etc/<carte>/.boot` |
| noyau | 71e5ade `git rm` des 15 fichiers (mécanique) ; c9c3bb1 8 `LEPTON_MKCONF` ; 86c9f9a `host.mklepton_format` sur le jeu Olimex ; daa533d référence des empreintes régénérée (7 lignes `kernel_mkconf.h`) ; 37c600f docstrings et `BUILDING.md` |

Identité des commits : greffon et noyau, identité locale du clone noyau (`lepton`, adresse
`noreply` de GitHub) ; graine et BSP, identité globale (`lepton.phlb`), comme leurs commits
précédents.

Le clone du greffon dans la copie est un `git clone` du dépôt local, `origin` réglé sur l'URL
GitHub définitive ; `scion seed-clone --seed …` ne reclone pas (`.git` présent), puis `scion graft`.
État intermédiaire de publication essayé (graine à jour, noyau complet) : 3905 liens (3889 + 16),
`tauon-basic` et `lepton-basic` côte à côte, 0 lien cassé, `lepton check` code 0. État final :
**3890 liens** (3905 − 15), 0 lien cassé, 0 fichier régulier ; `git ls-files
scion/sys/user/tauon-basic | wc -l` → **36** ; `lepton check` code 0 (20 fichiers conformes) ;
`seed status` : `lepton-basic`, rôle `projet` ; `generate` (régime de référence) : aucun
`CMakeUserPresets.json` écrit (T8) ; espace : seuls écarts, dossier « git · lepton-basic » et les 7
chemins de XML `lepton-basic`.

Incident : `python3 -m py_compile` (contrôle des docstrings) a créé `scion/tests/__pycache__` dans
le clone noyau de la copie ; ignoré par git (jamais greffé), supprimé par
`scripts/supprimer-essai.sh` (rc 0).

lepton-tools (`espace-projet/ep-3`) : 067dcc7 lepton 0.2.1 (`reference_trunk`,
`lepton/rootstock.py` ; `import_mkconf` et `seed new`, `lepton/seed.py` ; aide de `cli.py`) et 6
tests `test_ep3_*` (`tests/test_project_mkconf.py`) : **4 en échec sur 0.2.0** (XML d'un autre
rootstock, par `seed new` absolu et `~`, par `mkconf import`, `src_file` absent), 2 refus déjà
verts (trunk sans signature, clone d'un autre rootstock) ; `test_project_mkconf.py` : 30 verts.
c3da373 `bout-en-bout.sh` (`--mkconf $ref/trunk/sys/user/lepton-basic/…`, clone du greffon dans
l'état comparé) et `README.md`. `EXIGENCES.md` : section EP-3. `test_milestone2.py`,
`schemas/exemples/` : inchangés (PA-E6).

## 5. Oracle après (tâche 5)

`rejouer-oracle.sh` sur la copie, mêmes arguments qu'avant, sortie `oracles/ep-3-apres/` : **tout a
réussi**.

| Preset | Sections/symboles | Empreinte | Fumée | Banc KAL | Écarts expliqués |
| --- | --- | --- | --- | --- | --- |
| host | — | empreintes mklepton : 7 lignes `kernel_mkconf.h` (§1.3) | — | `ctest` 7/7 (avant 7/7) | oui |
| 6 presets QEMU | code 0 × 6 | différente (date) ; **identique à date figée** | conforme | identique (19, 15, 19, 15, 18, 18) | oui |
| 10 presets carte | code 0 × 10 | différente (date) ; **identique à date figée** | — | — | oui |
| témoin graine de projet `qemu-mps2-an386-freertos` | code 0 | différente (date) | conforme | — | oui |

Écarts :
- Empreintes des `lepton.{elf,bin,hex}` : `__DATE__`/`__TIME__` (`kernel/core/core-*/kernel.c`,
  `kernel_static.c`) rendent toute construction non reproductible (constat d'ENV-41 §4.1). Preuve
  à l'octet (`ep-3-lepton-basic/build-sde.sh`) : les 16 presets construits à neuf avec
  `SOURCE_DATE_EPOCH=0`, état avant (`essais/ep-3-copie-avant`, copie fraîche de `<ROOTSTOCK>`,
  avec son `build/host`) puis état après, **au même chemin** (`essais/ep-3-copie`, copies échangées
  par `mv`) : `lepton.bin` et `lepton.elf` **identiques pour les 16** (`oracles/ep-3-date-figee/`).
  Témoin préalable : deux constructions du même état à une minute d'écart, identiques.
- Fumée (journaux comparés en ignorant la date de compilation et le marqueur aléatoire de
  l'UART1) : identique, sauf an500-embos où le message asynchrone `rcv SIGCHLD` s'insère à une
  autre ligne de la console.
- Banc KAL et `ctest` hôte : mêmes cas, mêmes résultats (durées ignorées).

Liste `chemin -> cible` du trunk (`ep-3-lepton-basic/liens-trunk.diff`) : 3889 → 3890 liens ; **15
retirés** (les 15 `sys/user/tauon-basic/…` repris), **16 ajoutés** (`sys/user/lepton-basic/…`, dont
le manifeste, vers `depots/lepton/project-lepton-basic/master`), aucun autre écart.

Témoin à graine de projet (`essais/ep-3-projet`, §1.7) : noyau et BSP an386 avancés sur
`espace-projet/ep-3` de la copie (`git pull --ff-only`), `scion graft` (3044 liens, 0 cassé),
`lepton check` 0, `sys/user/tauon-basic` à 36 fichiers ; construction à neuf de
`qemu-mps2-an386-freertos` (`-DLEPTON_MKCONF` du projet) : fumée conforme, 0 écart de sections ou
de symboles avec sa capture d'avant ; `build.ninja` sans `tauon-basic`.

Erreurs de la session pendant la preuve à date figée : liste de presets passée en un seul mot (zsh
ne découpe pas `$P`) puis état avant sans `build/host` ; les deux passes ont échoué en entier
(relevés « raté » non retenus), le message « identiques » de la première était sans valeur ;
rejouées correctement.

## 6. lepton-tools (tâche 4)

- `pytest` complet (venv `~/lepton-tools-dev/venv-lepton-tools`) : **648 verts** (642 + 6
  `test_ep3_*`), 15 min 11 s, joué en même temps que des constructions.
- `scripts/valider-schemas.sh` : conforme.
- `scripts/bout-en-bout.sh` modifié, `LEPTON=<venv>/bin/lepton` (0.2.1),
  `LEPTON_REF_ROOTSTOCK=essais/ep-3-copie` (état après) → `essais/ep-3-bout-en-bout` : **succès** ;
  `--mkconf <copie>/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml`, « XML du
  projet : … (copie de <chemin absolu>, avec .boot, .init) », fumée verte, rootstock de référence
  inchangé (clone du greffon compris).

## 7. Propositions pour le PA-E7 (non validées)

1. **Création du dépôt** (commande montrée avant exécution) :
   `gh repo create lepton-distribution/lepton-original-tree-project --public --description "lepton original tree project (lepton-basic)"`,
   puis, dans `essais/ep-3-greffon` : `git remote add origin https://github.com/lepton-distribution/lepton-original-tree-project.git`
   et `git push -u origin master` (3 commits, identité `lepton` / `noreply`, comme le noyau).
2. **Report sur `<ROOTSTOCK>`** (forme d'ENV-19) : dans chaque clone touché (graine, 5 BSP, noyau),
   `git fetch <clone de la copie> espace-projet/ep-3:espace-projet/ep-3`, puis fusion `--no-ff` dans
   la branche par défaut (`original-tree`, `master`).
3. **Pushs dans l'ordre du PA-E6** (PA-P) : greffon ; graine `original-tree` ; 5 BSP `master` ;
   noyau `master` ; lepton-tools (`main`, après le commit de fin de session et la fusion `--no-ff`).
4. **Application à `<ROOTSTOCK>`** : `scion seed-clone --seed depots/lepton-seed.scions/original-tree`
   (clone le greffon depuis GitHub), `scion graft`, contrôles du trunk, `lepton check`,
   `lepton generate` (espace de `<ROOTSTOCK>` réécrit : dossier « git · lepton-basic », chemins
   `lepton-basic`). Les clones de `<ROOTSTOCK>` portant déjà les fusions, `seed-update` et
   `graft-update` n'ont rien à tirer. Les `build/<preset>` existants de `<ROOTSTOCK>` gardent
   l'ancien `LEPTON_MKCONF` en cache : reconfiguration (`cmake --preset`) à la prochaine
   construction.
5. **pipx** : `pipx install --force <LEPTON_TOOLS>` depuis `main` après la fusion (lepton 0.2.1).
6. **Essais** : `essais/ep-3-copie`, `ep-3-copie-avant`, `ep-3-projet`, `ep-3-bout-en-bout`,
   `ep-3-greffon` (redondant une fois poussé) supprimés en fin de session par
   `scripts/supprimer-essai.sh`.
