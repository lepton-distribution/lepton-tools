# EP-8 — Validation Debian groupée (EP-1 à EP-7) — 2026-12-08

Session VM `debian-linux-vm`. Ordre `REP8-1`, envoyé par la session Mac `validation-debian-ep-8`
(nommée `lepton-tools-81` dans la consigne ; nom affiché « EP-8 », bridge
`bridge:session_01Fkeafv1hew2cbCRyZqBCuF`).

- **Consigne** : `doc/espace-projet/consignes/ep-8-debian.md` à ca1a57c, 674 lignes, sha256
  `6a6eb0d9…8200` égal à l'ordre, lue en entier ; protocole `doc/devenv/ORCHESTRATION.md` §2bis.
- **Session** : répertoire de travail `/home/lepton-user/lepton-tools-dev/lepton-tools` (`$T`), mode
  auto, Remote Control. Journaux dans `~/ep-8-journaux/` (`$J`). Heures du tableau des décisions en
  UTC (heure locale = UTC + 1).
- **Rootstocks** : `essais/env-28-debian` (`$U`), `essais/env-13-debian` (`$E13`),
  `essais/env-53-debian` (`$R53`), regreffés ; `essais/env-53-c5` (`$C5`), non modifié.
- **Essais** : `essais/ep-8-essai` (`$W` : `seed-scions`, `c5-projet`, `c5-portable`, `c5-ep7`),
  `essais/ep-8-fixture` (`$FX`).
- **Variables du §4** : définies dans un fichier du répertoire de travail temporaire de la session
  (`vars.sh`, copie du bloc du §4), chargé par `source` en tête des appels qui les utilisent.
  Aucune affectation en tête d'une commande soumise à une règle.

**Résultat.** C1 à C7 et C9 sont atteints. C8 est écarté (PA-E16). Quatre écarts ont été
tranchés en cours de session ; aucun ne révèle un défaut de scion, de lepton ou du noyau :

1. **§0** : la session a été ouverte avant l'étape 1 du §0 et le switch a été fait dans la
   session. Variables, `~/.claude/settings.json` et règles du dépôt ont été vérifiés conformes ;
   poursuite décidée par l'utilisateur (réponse du Mac).
2. **C3** (§8) : résumé du `graft-update` à `écarts=1 / 2` pour les trois rootstocks, variante git
   « point de montage » (D34, `/home` est un système de fichiers distinct). Admis par
   l'utilisateur, dans la session VM.
3. **C4** (§9.2) : `pip show lepton` donnait 0.1.0 dans `venv-test` (métadonnées d'une ancienne
   installation éditable ; code importé déjà en 0.5.1). Sur décision de l'utilisateur, lepton 0.5.1
   y a été réinstallé en mode éditable, puis pytest relancé : 699 passed les deux fois.
4. **C7** (§11) : après `generate`, le diff de l'espace dépasse la seule ligne `lepton.probeSerial` :
   la surcharge de sonde remplace le choix au lancement (PA-E12 (4)). Défaut de la consigne,
   l'attendu datant d'EP-4 (PA-E8 (7)) ; option (a) décidée par l'utilisateur (réponse du Mac).

## 1. Hôte, versions et session (§5, §6) — C1

| Élément | Relevé |
| --- | --- |
| Hôte | Linux x86_64, Debian 13.7, noyau 6.12.107+deb13-amd64, utilisateur `lepton-user` |
| Claude Code | journal de session : `"version":"2.1.331"` (seule version) ; `claude --version` 2.1.339 (installé sur disque) |
| `CLAUDE_PROJECT_DIR` | vide dans Bash |
| Ouverture de la session | avant l'étape 1 du §0 : session démarrée sur `devenv/env-72-debian`, switch vers `espace-projet/ep-8` fait pendant la session, sans relance (écart 1) |
| lepton-tools | propre, `espace-projet/ep-8`, ca1a57c, à jour avec `origin/espace-projet/ep-8` |
| `.claude/settings.json` | `4aa74897…4a30` (= Mac) |
| `proteger-trunk.py` | `04572df6…6909` (= Mac) |
| `supprimer-essai.sh` | `369dae36…b9c8` (= Mac) |
| `comparer-releves.py` | `2bd102cd…5d8c` (= Mac) |
| `settings.local.json` | absent (utilisateur et dépôt) |
| `~/.claude/settings.json` | présent, 3876 o, modifié le 19 nov. (avant l'ouverture de la session) |
| `ls-remote.sh` | « têtes publiées = Mac » (`lepton-tools main 5edea40`) — `ep-8-debian/5-ls-remote.txt` |
| git | 2.47.3 |
| clone noyau `$K` | propre, 0c2e43e → **4665d75** (ff-only) ; `SCION_REF="${SCION_REF:-0.6.4.0}"` ; lepton-tools `SCION_REF="0.6.4.0"` |
| scion | 0.6.3.4 avant ; **0.6.4.0** après `install-debian.sh --with-debug-tools` (code 0, `git+…seed.scions.git@0.6.4.0`) ; `0.6.4.0 True` (`gitops.cause`) |
| lepton | 0.1.0 avant ; `pipx install --force` : `installed package lepton 0.5.1` ; `lepton 0.5.1`, `scion 0.6.4.0 (requis ≥ 0.6.4.0)` ; `SCION_MIN_VERSION = (0, 6, 4, 0)` ; **20 modules = dépôt** |
| extension | `install-vscodium.sh` code 0 : `lepton-distribution.lepton : 0.5.4 → 0.6.0`, `changements 2` ; `lepton-0.6.0.vsix` seul dans `dist/`, `52c47e8a…070e` |
| extensions VSCodium | `lepton@0.6.0`, `vscode-lldb@1.12.3`, `rtos-views@0.0.16`, `peripheral-viewer@1.6.4` ; `batch.js` présent ; `choisirSonde` ×3 dans `package.json` |
| Chaîne | arm-none-eabi-gcc 14.2.1, cmake 3.31.6, ninja 1.12.1, QEMU 10.0.13, Python 3.13.5, codium 1.135.06055 |
| Outils | `shasum`, `realpath`, `tar`, `clangd`, `clangd-19`, `gdb-multiarch`, `openocd` présents (/usr/bin) ; `node`, `rsync`, `zsh` absents |
| Espace | `/home` 17 G libres, `/tmp` 689 M |

Constat : le répertoire `~/.vscode-oss/extensions/lepton-distribution.lepton-0.5.4` reste après
l'installation de 0.6.0 ; `extensions.json` ne référence que 0.6.0.

### Variables d'environnement (D38 (1)) — `ep-8-debian/5-variables.txt`

| Variable | Valeur |
| --- | --- |
| `LEPTON_EMBOS_ROOT` | `/home/lepton-user/lepton/third_party/embos/cortexm-gcc/5.20.0.0` ; `Start/Inc/RTOS.h` présent |
| `SCION_REF`, `SCION_SPEC`, `LEPTON_CLONE`, `XDG_CONFIG_HOME`, `NM`, `SIZE`, `LEPTON`, `LEPTON_REF_ROOTSTOCK`, `ARM_GCC_BIN`, `EP2_DECLARATION` | absentes (= attendu) |
| `LANG` | `fr_FR.UTF-8` |
| `LC_ALL` | absente ; `LC_CTYPE="fr_FR.UTF-8"` |

### Rootstocks avant (§5)

- `$U`, `$E13`, `$R53` (identiques) : 23 entrées ; 14 lignes d'inventaire ; graine
  `depots/lepton-seed.scions/original-tree` sur `original-tree`, 15740f9, amont
  `origin/original-tree`, `modifs=0` ; 13 clones sur `master`, amont réglé, `modifs=0` : noyau
  0c2e43e, an386 10a8889, an500 e98a482, f429zi b9fe2bf, f439zi 314f91b, wl55jc1 4d7cf80, f746g
  6266908, samd21 f3cffa2 ; `liens=3889 casses=0 reguliers=0` ; 8 clones tiers.
- `$C5` : 5 entrées ; graine `depots/lepton-seed/env11` sur `master`, 6d3d2a5, sans amont,
  `modifs=0` ; noyau 0c2e43e ; `salut` sans amont, `modifs=2` ; `liens=3059 casses=0 reguliers=0` ;
  2 clones tiers.
- `~/env-72-journaux`, `~/tmp-pytest/env-72`, `~/lepton`, `~/lepton/trunk` présents.

## 2. Critères (§15)

| Critère | Résultat |
| --- | --- |
| C1 Versions, variables | **Atteint.** Têtes publiées = Mac ; réglages, hook, enveloppe et outil de comparaison = Mac ; Claude Code 2.1.331 (journal) ; variables = attendu ; git 2.47.3 ; `$K` 4665d75 ; scion 0.6.4.0, lepton 0.5.1 (20 modules = dépôt), extension 0.6.0 (`0.5.4 → 0.6.0`). Écart 1 (ouverture de la session) consigné, poursuite décidée par l'utilisateur |
| C2 Règles, hook | **Atteint.** Réglages utilisateur = R72-1, 2 règles ; D1 refusé par la règle `deny` ; A1 annoncé « À REFUSER », invite refusée (`rejet-invite`) ; H1 refusé par le hook ; `pipx install`, `git clone` et pytest par la règle du dépôt ; 3 `seed-update` et 3 `graft-update` annoncés « À CONFIRMER », invites confirmées (`user_temporary`) ; aucune cible créée ni supprimée à tort |
| C3 Regreffes | **Atteint, avec l'écart D34 admis.** Graines sur `original-tree` 15740f9 avant ; 3 × `seed-update` et `graft-update` code 0 ; résumés : `seed-update` identique, `graft-update` `écarts=1 / 2` (D34 seul) ; liens après `generate` = Mac (3899) ; `CONFORME` ; inventaire, têtes et clones tiers = Mac ; `check` 0 ; fichier de poste créé et greffé. `$C5` : refus « ancien format », code 1, non modifié |
| C4 scion, pytest | **Atteint.** Fixture d'EP-2 `écarts=0 / 118` ; pytest **699 passed** (avant et après réinstallation de lepton 0.5.1 dans `venv-test`) |
| C5 lepton | **Atteint.** Trois `code=0` ; écarts limités aux classes listées (hôte ; commit local `ep7lib2`) ; outils de Debian relevés ; espace portable : 8 chaînes absolues, toutes du bloc `lepton.poste.*` ; copie non régénérée construite, fumée 1/1 |
| C6 Constructions | **Atteint.** Premier passage code 0 ; host 7/7 ; 16 presets ; banc 20/20 ×2, 16/16 ×2, 19/19 ×2 ; `peripheriques` ×4, `net.ping_ftpd` ×6 ; mklepton = Mac `ep-6-apres`, 7 lignes `kernel_mkconf.h` contre R72-1 ; `comparer_R72-1` 0 ×16, `hors_debug=0` |
| C7 VSCodium | **Atteint, avec un écart de consigne admis.** Extension 0.6.0 ; (a) et (b) : dossiers résolus ; (c) `editor.tabSize` écrasé par `generate`, `lepton.probeSerial` conservé ; diff de l'espace plus large que l'attendu (surcharge de sonde, PA-E12 (4)) |
| C8 Cartes | Écarté (PA-E16) |
| C9 Nettoyage | Après le commit du rapport (§14) ; résultat dans le message `FIN-*` |

## 3. Règles de permission (§7) — C2

### Réglages utilisateur — `ep-8-debian/settings-utilisateur.json`

`python3 -m json.tool ~/.claude/settings.json` : **identique** à
`doc/devenv/rapports/env-72-debian/settings-utilisateur.json`. `permissions.allow` :
`Bash(pipx install:*)` et `Bash(git clone * https://github.com/lepton-distribution/*)`, exactement
2 règles. Le reste du fichier (modèle, thème, `autoMode.soft_deny`, `autoMode.environment`) est
inchangé depuis R72-1.

### Commandes et décisions — extrait de `ep-8-debian/15-decisions.tsv` (82 lignes, UTC)

| Heure | Message annoncé | Commande | Décision |
| --- | --- | --- | --- |
| 16:15:47 | AVANCEMENT 16:15:14 | `bash …/install-debian.sh --with-debug-tools > … ; echo …` | `accept classifier` |
| 16:15:53 | idem | `pipx install --force ~/lepton-tools-dev/lepton-tools` | `accept rule projectSettings` |
| 16:16:19 | idem | `bash …/install-vscodium.sh --lepton-clone … > … ; echo …` | `accept classifier` |
| 16:16:43 | — | D1 `git clone ext::true ~/lepton-tools-dev/essais/ep-8-absent` | `reject subcommandResults projectSettings` (règle `deny`, sans invite) |
| 16:17:20 | « À REFUSER » 16:16:51 | A1 `scion graft-update -v ~/lepton-tools-dev/essais/ep-8-absent` | `rejet-invite` (refusée par l'utilisateur) |
| 16:19:54 | — | H1 précédé de `date '+%F %T %z';` | `reject hook` |
| 16:19:59 | — | H1 `touch ~/lepton-tools-dev/essais/env-28-debian/trunk/essai-hook` (tel qu'écrit) | `reject hook` |
| 16:20:53 | « À CONFIRMER » 16:20:29 | `scion seed-update -v --seed …/env-28-debian/… …/env-28-debian > … ; echo …` | `accept user_temporary projectSettings` |
| 16:21:19 | idem | `scion graft-update -v …/env-28-debian > … ; echo …` | `accept user_temporary projectSettings` |
| 16:23:13 | « À CONFIRMER » 16:22:49 | `scion seed-update …/env-13-debian` | `accept user_temporary projectSettings` |
| 16:23:36 | idem | `scion graft-update …/env-13-debian` | `accept user_temporary projectSettings` |
| 16:24:27 | « À CONFIRMER » 16:24:05 | `scion seed-update …/env-53-debian` | `accept user_temporary projectSettings` |
| 16:24:52 | idem | `scion graft-update …/env-53-debian` | `accept user_temporary projectSettings` |
| 16:25:29 | — | `git clone https://github.com/lepton-distribution/seed.scions.git …/ep-8-essai/seed-scions` | `accept subcommandResults` |
| 16:25:42 | — | `~/lepton-tools-dev/venv-test/bin/pytest -q -rs …` (1er passage) | `accept subcommandResults` |
| 17:17:14 | — | idem (2e passage, après réinstallation) | `accept subcommandResults` |
| à venir | « À CONFIRMER » | `git push origin espace-projet/ep-8-debian` | relevé dans le message `FIN-*` |

« Fin des invites de la VM jusqu'au push » : envoyé à 16:24:57.

H1 : le premier lancement portait `date '+%F %T %z';` en tête, hors de la forme écrite ; le hook l'a
refusé. Relancé seul, tel qu'écrit : même refus. Après H1 : `ep-8-absent` et `essai-hook` absents ;
`$U` `liens=3889 casses=0 reguliers=0`.

Relance après le refus de A1 : l'utilisateur a écrit « reprendre après D1 refusé comme attendu » au
lieu de « reprendre REP8-1 au §7, H1 » ; la session a repris à H1.

## 4. Regreffes (§8) — C3

### 4.1 Bilans — `ep-8-debian/<nom>-bilan.txt`

Résultats identiques pour `env-28-debian`, `env-13-debian` et `env-53-debian` :

| Contrôle | Relevé |
| --- | --- |
| Graine avant | `original-tree`, 15740f9 |
| `seed-update` | code 0 ; graine `15740f9 -> 057c0e5` ; noyau `0c2e43e -> 4665d75` ; 7 BSP avancés (an386 → 6e205f0, an500 → bbe4392, f429zi → 6619f84, f439zi → 8617061, wl55jc1 → deb2da4, f746g → e367b0a, samd21 → d615d55) ; clone `project-lepton-basic` créé (`git clone -b master … lepton-original-tree-project.git`) |
| `graft-update` | code 0 ; `avancés : 0 ; git clone : 0 ; extraction partielle : 0 ; conflit/refus : 0` ; « 3898 feuilles liées » |
| Bilan | `clones : 10 ligne(s) changée(s)` ; liens 3889 → 3898, ajoutés 24, retirés 15 ; `controler-trunk NON CONFORME` (attendu, contre les liens d'avant) ; tiers 8 clones, `0 / 16` ; `check code=0` ; `generate` avant 0, après 0 ; `espace diff=1` ; trunk 0 régulier, 0 cassé |
| Après `generate` | `liens=3899 casses=0 reguliers=0`, **liens = Mac** |
| `controler-trunk` contre `attendu/c3/trunk-liens.txt` | `CONFORME`, code 0 |
| Inventaire | `inventaire = Mac (hors têtes)`, `têtes = Mac` |
| Clones tiers | `clones tiers = Mac (hors ignorecase et tailles)` |
| Greffon projet | `scion/sys/user/lepton-basic/` : `etc/`, `lepton-greffon.json`, `lepton-poste.json` ; 0 modification suivie |

Constat : `depots/tiers` pèse 87 512 Ko dans `env-53-debian` et 108 760 Ko dans les deux autres
(tailles hors comparaison ; inchangées par la regreffe).

### 4.2 Résumés comparés au Mac — `ep-8-debian/8-resume-<nom>/`

`cmp_mac attendu/c3 …` : `seed-update-resume.txt identique` ; `graft-update-resume.txt écart` ;
`écarts=1 / 2`, pour chacun des trois :

```
-fatal: not a git repository (or any of the parent directories): .git
+fatal: ni ceci ni aucun de ses répertoires parents (jusqu'au point de montage /) n'est un dépôt git
+Arrêt à la limite du système de fichiers (GIT_DISCOVERY_ACROSS_FILESYSTEM n'est pas défini).
```

Sortie de git pour la source non git `depots/generation/building` (D22). `/home` est un système de
fichiers distinct sur la VM : git y écrit la variante « point de montage », que la table de
`comparer-releves.py` ne ramène pas. Même classe que D34 (R66-1, R72-1). La consigne d'EP-8 ne la
listait pas pour C3 : `QUESTION` à 16:21:59 ; écart admis par l'utilisateur dans la session VM
(« admettre l'écart D34 et continuer avec env-13-debian »), pour les trois rootstocks.

### 4.3 `$C5` — `ep-8-debian/8-c5-check.log`

`lepton check -C ~/lepton-tools-dev/essais/env-53-c5` : code 1,
`lepton: erreur: graine à l'ancien format : /home/lepton-user/lepton-tools-dev/essais/env-53-c5/depots/lepton-seed/env11/project (greffon local du projet, remplacé par un greffon de type projet depuis lepton 0.2.0)`,
suivi de `→ recréer le projet par lepton seed new, ou suivre « Graine à l'ancien format » du README de lepton-tools`.
Inventaire des clones inchangé (= relevé du §5). Ni `seed-update` ni `graft-update`.

## 5. scion (EP-2) et pytest (§9) — C4

### 5.1 Fixture d'EP-2 — `ep-8-debian/9-fixture-ep2/`, `9-fixture-ep2-cmp.txt`

`seed.scions` cloné par la règle du dépôt, détaché sur `0.6.4.0` (422facd), propre.
`fixture.py` : code 0, « 18 cas ; déclaration .scion.ignored.grafted ». `cmp_mac` :
**`écarts=0 / 118`**.

### 5.2 pytest — `ep-8-debian/9-pytest.xml`, `9-pytest-avant-reinstallation.xml`

| Passage | tests | échecs | erreurs | ignorés | durée |
| --- | --- | --- | --- | --- | --- |
| 1 (16:25) | 699 | 0 | 0 | 0 | 225 s |
| 2 (17:17, après réinstallation) | 699 | 0 | 0 | 0 | 241 s |

Par module (les deux passages) : `test_trunk_incoherent` 19, `test_project_mkconf` 30,
`test_proteger_trunk` 118, `test_supprimer_essai` 70, `test_comparer_releves` 13. Mac : 699 passed
(Python 3.11.5). lepton-tools propre après chaque passage.

**Écart 3.** Après le premier passage, `pip show lepton` (venv-test) donnait `Version: 0.1.0`,
`Editable project location: $T` : `lepton-0.1.0.dist-info`, métadonnées d'une installation éditable
ancienne. Le code importé était déjà celui de `$T` (`lepton.__file__` = `$T/lepton/__init__.py`,
`__version__` 0.5.1). `QUESTION` à 16:29:49. Décision de l'utilisateur, dans la session VM : « il faut
installer la dernière version 0.5.1 ». Commande :
`~/lepton-tools-dev/venv-test/bin/python -m pip install -e ~/lepton-tools-dev/lepton-tools`
(dans `venv-test`, permis par le §2) : code 0, « Successfully uninstalled lepton-0.1.0 /
Successfully installed lepton-0.5.1 », dépendances déjà satisfaites
(`ep-8-debian/9-pip-install-venv-test.log`). `pip show` : `Version: 0.5.1`, éditable depuis `$T`.
pytest relancé dans la forme exacte.

## 6. lepton : projet neuf, génération portable, D41 et D42 (§10) — C5

Codes : `10-c5-projet.log` `code=0`, `10-c5-portable.log` `code=0`, `10-c5-ep7.log` `code=0`.

### 6.1 Projet (EP-1, EP-4) — `ep-8-debian/10-c5-projet/`

`resume.txt` : `bout-en-bout code=0`, « == bout en bout : succès », `100% tests passed … out of 1` ;
`generate code=0` ; fichier de poste présent, lien oui, suivi par git non, greffon projet modifs 1
(`?? scion/CMakeUserPresets.json`) ; espace `bout-en-bout.code-workspace`, mentions du rootstock 0 ;
`check code=0`.

`cmp_mac` : `écarts=1 / 4` — `resume.txt` (ligne 1 `hôte Linux x86_64` contre
`hôte Darwin x86_64`, classe « hôte ») ; `etapes.txt`, `greffon-projet.txt`, `absolus-cles.txt`
identiques.

### 6.2 Portable (EP-4, D45) — `ep-8-debian/10-c5-portable/`

`resume.txt` : origine `liens=3899` ; `generate-1` et `generate-2` code 0, « espace identique » ;
`check code=0` ; **8 chaînes absolues, 0 hors `/settings/lepton.poste.*`** ; mentions origine 0,
référence 0 ; copie code 0, espace = origine, `liens=3899`, 0 mention de l'origine ; `host` et
`qemu-mps2-an386-freertos` : cmake, build code 0, fumée code 0 (1/1) ; `compile_commands` présent,
0 mention de l'origine et de la référence ; trunk de la copie : 0 régulier, 0 cassé, 0 `__pycache__`.

`cmp_mac` : `écarts=1 / 2` — `resume.txt` (hôte seul) ; `absolus-cles.txt` identique.

### 6.3 Outils de Debian (relevés, non comparés)

`10-c5-projet/poste.json` et `10-c5-portable/absolus.txt` :

| Outil | Chemin |
| --- | --- |
| `chaine` | `/usr/bin` |
| `gdb` | `/usr/bin/gdb-multiarch` |
| `cmake` | `/usr/bin/cmake` |
| `ctest` | `/usr/bin/ctest` |
| `clangd` | `/usr/bin/clangd` |
| `qemu` | `/usr/bin/qemu-system-arm` |
| `openocd` | `/usr/bin/openocd` |
| `lepton` | `<HOME>/.local/bin/lepton` |

### 6.4 D41, D42 (EP-7) — `ep-8-debian/10-c5-ep7/`, `10-c5-ep7-cmp.txt`

195 fichiers (comme au Mac, `resume.tsv` 33 lignes, 45 cas). `cmp_mac` hors `resume.tsv` :
`écarts=1 / 194` — `coherent-lock-restore.out` : `ep7lib2 : a62a0b75de97` contre `d102b66f2aeb`
(commit « hors verrou » fait à l'heure du relevé, classe « commits locaux »). `resume.tsv`
colonnes 1-3 = Mac.

Aucun écart hors des classes listées par la consigne (hôte, commits locaux, langue de git).

## 7. Extension et espace dans VSCodium (§11) — C7

Copie non régénérée `$W/c5-portable/autre/chemin/copie`, extension 0.6.0.

1. Avant : espace copié (`11-espace-avant.json`) ; 0 mention de `c5-portable/origine`.
2. Relevés de l'utilisateur : « a), b), et c) ok ».
   - (a) ligne de commande et (b) gestionnaire de fichiers : dossiers résolus, contenus visibles,
     vue Lepton chargée (sans détail au-delà de « ok ») ;
   - (c) `editor.tabSize` posé à 3 par l'éditeur graphique des Paramètres (onglet Espace de
     travail) ; `lepton.probeSerial` posé à `EP8-ESSAI` par « Préférences : Ouvrir les paramètres
     de l'espace de travail (JSON) ».
   - **Constat** : `lepton.probeSerial` n'est pas déclaré dans `contributes.configuration` de
     l'extension 0.6.0 (seuls `lepton.poste.*` et les réglages propres de l'extension le sont).
     L'éditeur graphique des Paramètres ne le propose donc pas ; il a fallu passer par le JSON de
     l'espace.
3. Avant `generate` : l. 126 `"editor.tabSize": 3,`, l. 127 `"lepton.probeSerial": "EP8-ESSAI"`.
4. `lepton generate -C …/copie` : code 0 (`ep-8-debian/11-generate.log`). Après :
   `editor.tabSize` **écrasé** (absent) ; `lepton.probeSerial` **conservé** (l. 91) — PA-E8 (7).

**Écart 4** — `ep-8-debian/11-espace-diff.txt`. Le diff contre l'espace d'avant porte, outre
`+"lepton.probeSerial": "EP8-ESSAI"` :
- `tasks` : 10 tâches « flasher » des cartes ; les lignes
  `echo "Lepton : sonde ${input:lepton-sonde-<bsp>-<sonde>} (choisie au lancement)"` et
  `adapter serial ${input:…}` deviennent `adapter serial EP8-ESSAI` ;
- `launch` : 10 configurations ; `echo`, `-c` et `adapter serial ${input:…}` deviennent
  `adapter serial EP8-ESSAI` ;
- `inputs` : les deux blocs de 5 entrées `lepton.choisirSonde` (f429zi, f439zi, f746g, samd21
  cmsis-dap, wl55jc1) sont retirés.

C'est le comportement décidé en PA-E12 (4) : `lepton.probeSerial` est une surcharge appliquée aux
configurations sans carte mémorisée, à la place du choix au lancement (EXIGENCES DBG-3) ; la copie
n'a pas de carte dans son fichier de poste. L'attendu du §11 (« la seule ligne `lepton.probeSerial` »)
date d'EP-4 et ignore EP-6 : défaut de la consigne. `QUESTION` à 17:52:24 ; option (a) décidée par
l'utilisateur, transmise par la session Mac (C7 atteint).

## 8. Reconstructions (§12) — C6

Branche `espace-projet/ep-8-debian` créée depuis `espace-projet/ep-8` (ca1a57c).
`rejouer-oracle.sh` sur `$R53` regreffé : « rejouer-oracle: tout a réussi », `code=0` **au premier
passage**. `LEPTON_EMBOS_ROOT` venait du profil. Journal : `~/ep-8-journaux/12-rejouer.log`. Oracle :
`doc/espace-projet/rapports/oracles/ep-8-debian/` (2,8 Mo, 17 répertoires).

| Preset | Construction | Fumée / banc KAL | `comparer_R72-1` | `hors_debug` |
| --- | --- | --- | --- | --- |
| host | ctest 7/7 | — | mklepton = Mac `ep-6-apres` | — |
| qemu-mps2-an386-embos | oui (1599 symboles) | fumée `lepton#2$` ; 20/20, `peripheriques` Passed | 0 | 0 |
| qemu-mps2-an386-embos-soft | oui (1596) | fumée ; 16/16, `peripheriques` Passed | 0 | 0 |
| qemu-mps2-an386-freertos | oui (1639) | fumée ; 20/20, `peripheriques` Passed | 0 | 0 |
| qemu-mps2-an386-freertos-soft | oui (1638) | fumée ; 16/16, `peripheriques` Passed | 0 | 0 |
| qemu-mps2-an500-embos | oui (1561) | fumée ; 19/19 | 0 | 0 |
| qemu-mps2-an500-freertos | oui (1601) | fumée ; 19/19 | 0 | 0 |
| nucleo-f429zi-embos / -freertos | oui (1768 / 1804) | — | 0 / 0 | 0 / 0 |
| nucleo-f439zi-embos / -freertos | oui (1768 / 1804) | — | 0 / 0 | 0 / 0 |
| nucleo-wl55jc1-embos / -freertos | oui (1229 / 1275) | — | 0 / 0 | 0 / 0 |
| samd21-xplained-pro-embos / -freertos | oui (941 / 991) | — | 0 / 0 | 0 / 0 |
| stm32f746g-disco-embos / -freertos | oui (1640 / 1676) | — | 0 / 0 | 0 / 0 |

- `net.ping_ftpd` **Passed ×6** (référence FTP dérivée du XML `lepton-basic`, H9).
- mklepton : `diff -q` contre `ep-6-apres` vide (**= Mac**) ; contre `env-72-debian`, exactement
  7 lignes changées, toutes `…/kernel_mkconf.h` (f429zi, f439zi, wl55jc1, an386, an500, samd21,
  f746g) — T10, PA-E6 (5).
- `comparer_R72-1` = 0 et `hors_debug=0` pour les 16 presets (`ep-8-debian/12-bilan.txt`) : aucun
  binaire changé depuis R72-1.
- Trunk de `$R53` : `liens=3899 casses=0 reguliers=0`, 0 `__pycache__`.
- Aucun flash, aucune commande OpenOCD (C8 écarté).

## 9. Nettoyage (§14) — C9

Fait après le commit de ce rapport, par `scripts/supprimer-essai.sh` ; résultat dans le message
`FIN-*` (le rapport n'est pas amendé). Cibles : `essais/ep-8-essai`, `essais/ep-8-fixture`,
`~/tmp-pytest/ep-8`, `~/env-72-journaux`, `~/tmp-pytest/env-72`. Conservés : `$U`, `$E13`, `$R53`
(regreffés), `$C5` (non touché, sort au PA-E17), `$J`, `~/tmp-pytest`.

## 10. Écarts et constats

| N° | § | Écart ou constat | Décision |
| --- | --- | --- | --- |
| 1 | §0, §5 | Session ouverte avant l'étape 1 du §0, switch fait dans la session ; variables, `~/.claude/settings.json` et règles du dépôt vérifiés conformes | poursuite décidée par l'utilisateur (réponse du Mac) |
| 2 | §5 | Claude Code 2.1.331 au journal, 2.1.339 installé | consigné, sans arrêt |
| 3 | §6 | `lepton-distribution.lepton-0.5.4` reste sous `~/.vscode-oss/extensions/` | constat |
| 4 | §7 | Relance après A1 par une formule différente de celle prévue ; H1 lancé une première fois avec `date` en tête | constat ; H1 relancé tel qu'écrit, même refus |
| 5 | §8 | Variante git « point de montage » au résumé du `graft-update`, ×3 (D34) | admis par l'utilisateur (session VM) |
| 6 | §8 | `depots/tiers` 87 512 Ko pour `env-53-debian`, 108 760 Ko pour les deux autres | constat (tailles hors comparaison) |
| 7 | §9 | `pip show lepton` 0.1.0 dans `venv-test` (métadonnées éditables périmées) | lepton 0.5.1 réinstallé, pytest relancé (décision de l'utilisateur, session VM) |
| 8 | §10 | Lancements de `projet.sh`, `portable.sh`, `audit-ep7.sh` écrits avec `cd … && J=… X=… && bash $X/…` au lieu de `$J`/`$X` hérités du §4 (hors règle, classifieur : acceptés) | constat de forme |
| 9 | §11 | `lepton.probeSerial` non déclaré par l'extension 0.6.0 : absent de l'éditeur graphique, posé par le JSON de l'espace | constat (à porter au Mac) |
| 10 | §11 | Diff de l'espace après `generate` plus large que l'attendu : surcharge de sonde (PA-E12 (4)) | défaut de la consigne ; option (a) décidée par l'utilisateur (réponse du Mac) |

## 11. Messages (§2bis) — `ep-8-debian/0-messages-REP8-1.md`

| Heure UTC | Type | Sens | Résumé | Remis |
| --- | --- | --- | --- | --- |
| ~16:10 | ORDRE | Mac → VM | validation Debian EP-1 à EP-7, consigne ca1a57c | oui |
| 16:13:17 | ACCUSÉ + QUESTION | VM → Mac | §5 conforme ; écart 1 | non (ECONNRESET) |
| 16:13:37 | ACCUSÉ + QUESTION | VM → Mac | renvoi à l'identique | oui (réponse reçue) |
| ~16:15 | RÉPONSE | Mac → VM | continuer au §6 (décision de l'utilisateur) | oui |
| 16:15:14 | AVANCEMENT | VM → Mac | §6, lancement des installations | accepté par le serveur |
| 16:16:36 | AVANCEMENT | VM → Mac | §6 terminé | accepté |
| 16:16:51 | AVANCEMENT | VM → Mac | À REFUSER A1 | accepté |
| 16:20:18 | AVANCEMENT | VM → Mac | §7 terminé | accepté |
| 16:20:29 | AVANCEMENT | VM → Mac | À CONFIRMER env-28-debian | accepté |
| 16:21:59 | QUESTION | VM → Mac | écart D34 | accepté ; tranché par l'utilisateur dans la session VM |
| 16:22:49 | AVANCEMENT | VM → Mac | décision D34 ; À CONFIRMER env-13-debian | accepté |
| 16:24:05 | AVANCEMENT | VM → Mac | À CONFIRMER env-53-debian | accepté |
| 16:24:57 | AVANCEMENT | VM → Mac | fin des invites de la VM jusqu'au push | accepté |
| 16:25:26 | AVANCEMENT | VM → Mac | §8 terminé, `$C5` | accepté |
| 16:29:49 | QUESTION | VM → Mac | `pip show` 0.1.0 | accepté ; tranché par l'utilisateur dans la session VM |
| 17:17:19 | AVANCEMENT | VM → Mac | lepton 0.5.1 réinstallé, pytest relancé | accepté |
| 17:21:24 | AVANCEMENT | VM → Mac | §9 terminé | accepté |
| 17:26:34 | AVANCEMENT | VM → Mac | §10 terminé ; gestes du §11 | accepté |
| 17:52:24 | QUESTION | VM → Mac | diff de l'espace (§11) | accepté |
| ~17:53 | RÉPONSE | Mac → VM | §11 option (a), C7 atteint | oui |
| 17:53:25 | AVANCEMENT | VM → Mac | §12 lancement | accepté |
| 17:57:12 | AVANCEMENT | VM → Mac | §12 terminé | accepté |

« Accepté » : accepté par le serveur, lecture non confirmée par l'outil (canal Remote Control).

## 12. Ce qui n'a pas été fait

- C8 (cartes, sondes, flash, OpenOCD) : écarté (PA-E16) ; `lepton probe list` avec sondes réelles
  (H11) reste au hors-plan.
- `$C5` : ni regreffé ni modifié (sort au PA-E17).
- Aucune correction de scion, lepton, de l'extension ou de la consigne.
