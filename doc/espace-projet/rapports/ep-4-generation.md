# EP-4 — `lepton generate` portable et fichier de poste

Session du 2026-12-03, branche `espace-projet/ep-4` de lepton-tools (depuis `main` f8ac507).
Versions : lepton 0.2.1, scion 0.6.4.0, extension 0.5.5, clangd 0.6.0, CMake Tools 1.24.42,
Cortex-Debug 1.13.0-pre6, vscode-xml 0.29.3, CodeLLDB 1.12.3.

## 1. Audit (lecture seule)

### 1.1 Espace actuel de `<ROOTSTOCK>` (`~/lepton/original-tree.code-workspace`)
16 dossiers, 23 lancements, 69 tâches. Chaînes absolues comptées par réglage (script
`mesure_absolus.py` de la session, bloc-notes) :

| Emplacement | Classe | Nombre |
| --- | --- | --- |
| `tasks[].options.cwd` | rootstock | 69 |
| `tasks[].command` | outil hôte (cmake, ctest, lepton, qemu, openocd) | 69 |
| `tasks[].args` (`-C <rootstock>`, `-kernel <elf>`, `program <elf>`, `-f <cfg>`, `make_directory <sorties>`) | rootstock | 35 |
| `tasks[].problemMatcher.fileLocation` | rootstock | 18 |
| `launch[].cwd`, `executable`, `program`, `args`, `svdFile`, `configFiles` | rootstock | 80 |
| `launch[].gdbPath`, `serverpath` | outil hôte | 32 |
| `settings` : `clangd.path`, `clangd.arguments` (`--query-driver`), `cortex-debug.gdbPath`, `armToolchainPath`, `openocdPath` | outil hôte | 5 |
| `settings` : `clangd.arguments` (`--compile-commands-dir`), `cmake.copyCompileCommands` | rootstock | 2 |
| `settings` : `json.schemas` (2), `xml.fileAssociations` (1) | venv pipx (`…/pipx/venvs/lepton/lib/python3.11/site-packages/lepton/schemas/`) | 3 |
| `folders` | relatifs au rootstock (`_folder_path`) | 0 |

Total ≈ 310. `files.exclude` porte encore `project/scion` (H8). `lepton.probeSerial` absent.

### 1.2 Code (`lepton/generate.py`)
| Valeur | Source à la génération | Réglages qui la portent | Classe |
| --- | --- | --- | --- |
| Rootstock, trunk, `build/<preset>`, `build/.active`, `build/.mklepton/<bsp>`, `build/host/mklepton` | `Rootstock.discover` | `cwd` des tâches et lancements ; `-C` ; ELF ; sorties mklepton ; `fileLocation` ; `clangd.arguments` ; `cmake.copyCompileCommands` | dérivé (position du rootstock) |
| Fichiers du BSP (`configFiles`, `svdFile`, `-f`) | manifestes, par le trunk | `launch`, tâche « flasher » | projet (chemin relatif au trunk) |
| cmake, ctest | `require_tool` (PATH) | `tasks[].command` | poste |
| arm-none-eabi-gcc | `require_tool` (PATH) | `--query-driver`, `armToolchainPath` | poste |
| gdb | `find_gdb` (PATH, gdb avec Python) | `gdbPath` (réglage et lancements) | poste |
| clangd | `find_clangd` (`--clangd`, sinon PATH) | `clangd.path` | poste |
| qemu-system-arm, openocd | `require_tool` (PATH) | tâches, `serverpath`, `openocdPath` | poste |
| lepton | `shutil.which("lepton")` | tâches « regreffer », « vérifier » | poste |
| Schémas (`greffon`, `graine`, `mklepton.xsd`) | `schemas_dir()` (paquet installé) | `json.schemas`, `xml.fileAssociations` | dérivé (installation de lepton) |
| Série de sonde | `--probe-serial`, sinon espace existant | `lepton.probeSerial`, `adapter serial` | poste (EP-6) |
| Presets (`CMakeUserPresets.json`) | graine | — | projet ; **aucun chemin absolu** (`LEPTON_MKCONF` relatif au trunk) |

`prime_active`, `write_api_queries`, `touch_link` : n'écrivent rien dans l'espace ; la base
`build/.active/compile_commands.json` porte des chemins absolus produits par CMake (sous `build/`,
hors de l'espace, hors de l'essai « copie »).

### 1.3 Consommateurs de l'espace
- Extension : `clangd.ts` lit `clangd.arguments` **sans développer les variables**
  (`batch.ts` `compileCommandsDir`) pour surveiller `compile_commands.json` et relancer clangd ;
  avec `${workspaceFolder}/…`, la surveillance s'éteindrait sans message. `diagnostics.ts` lit
  les seuls `pattern` de `xml.fileAssociations`. `runner.ts` `cwd()` : répertoire du fichier
  d'espace, inchangé (espace à la racine).
- lepton : `probe_serial` relit `lepton.probeSerial` de l'espace existant.
- Tests : `tests/test_generate.py` (chemins absolus attendus : l. 201-232, 351-357, 516),
  `test_project_scion.py`, `test_reference_seed.py`.

### 1.4 Résolution des variables (faits d'EP-0, et ce qui reste à prouver)
| Réglage visé | Forme proposée | Preuve |
| --- | --- | --- |
| `tasks` (`cwd`, `args`, `command`), `launch` (tous champs) | `${workspaceFolder:trunk}`, `${config:…}` | EP-0 pour `cwd`, `args`, `executable`, `gdbPath` ; `command`, `serverpath`, `configFiles`, `svdFile`, champs CodeLLDB : même résolveur (VSCodium), non essayés |
| `problemMatcher.fileLocation` | `${workspaceFolder:trunk}` | documenté par VSCodium, non essayé |
| `cmake.copyCompileCommands` | `${workspaceFolder:trunk}/../build/.active/…` | EP-0 |
| `clangd.arguments` | `${workspaceFolder}/../build/.active`, `${config:…}` | EP-0 |
| `clangd.path` | `${config:…}` | même substitution que `clangd.arguments` d'après le code de vscode-clangd, non essayé |
| `cortex-debug.gdbPath`, `armToolchainPath` | `${config:…}` | EP-0 |
| `cortex-debug.openocdPath` | `${config:…}` | non essayé (EP-5, PA-E1 « openocdPath ») |
| `xml.fileAssociations[].systemId` | `${workspaceFolder}/../…` | EP-0 |
| `json.schemas[].url` | chemin relatif `./…` | non essayé ; d'après le code de l'extension JSON de VSCodium, une valeur d'espace relative est jointe au répertoire du fichier d'espace (cohérent avec l'échec d'EP-0 : fichier d'espace alors dans le clone) |

## 2. Propositions pour le PA-E8 (non validées)

Recommandation de la session en tête de chaque point ; variantes ensuite.

**(1) Mécanisme par valeur.**
- Chemins du rootstock → **relatifs par variable** : `${workspaceFolder:trunk}` dans `tasks` et
  `launch` (`cwd`, `-C ${workspaceFolder:trunk}/..`, ELF, sorties mklepton, cfg OpenOCD, SVD,
  `fileLocation`) et `cmake.copyCompileCommands` ; `${workspaceFolder}` (= `trunk`, PA-1) dans
  `clangd.arguments` et `xml.fileAssociations`.
- Outils du poste → **un bloc unique de réglages d'espace `lepton.poste.*`**, écrit par `generate`
  depuis le fichier de poste (ou le PATH, point 5), et cité partout ailleurs par `${config:lepton.poste.<outil>}`
  (`tasks[].command`, `gdbPath`, `serverpath`, `clangd.path`, `--query-driver`,
  `armToolchainPath`, `openocdPath`). Clés : `chaine` (répertoire `bin` de la chaîne croisée),
  `gdb`, `cmake`, `ctest`, `clangd`, `qemu`, `openocd`, `lepton`. Le reste de l'espace ne cite plus
  aucun outil. Variante : valeurs recopiées à chaque endroit (pas d'indirection, ~110 occurrences).
- `${input:…}` servi par l'extension : **non retenu** ici (aucune valeur à choisir au lancement
  avant EP-6).

**(2) Schémas hors du venv.** `generate` copie les trois schémas dans
**`<rootstock>/.lepton/schemas/`** (écriture si changé ; non versionné, copié avec le rootstock) ;
`xml.fileAssociations` → `${workspaceFolder}/../.lepton/schemas/mklepton.xsd` (prouvé) ;
`json.schemas` → `./.lepton/schemas/<schéma>` relatif au fichier d'espace (non prouvé, essai
VSCodium) ; repli si l'essai échoue : contribution `jsonValidation` de l'extension (schémas JSON
embarqués dans le `.vsix`). À vérifier à l'implémentation : un répertoire `.lepton/` à la racine
n'est relevé ni par `lepton check` ni par scion. `json.validate.enable: false` **inchangé**.

**(3) Fichier de poste.**
- Nom `lepton-poste.json`, format JSON, schéma `lepton/schemas/poste.schema.json` (validé par
  `scripts/valider-schemas.sh` et par `lepton check` quand il est présent).
- Contenu EP-4 : `{"version": 1, "outils": {chaine, gdb, cmake, ctest, clangd, qemu, openocd,
  lepton}}` ; chemins absolus ou commençant par `~` (développés par lepton). Autres clés refusées ;
  `sondes` ajouté en EP-6.
- Emplacement (C5 (a)) : `scion/sys/user/<nom>/lepton-poste.json` du greffon projet, à côté du
  manifeste → trunk `sys/user/<nom>/lepton-poste.json`.
- Règle git : ligne `/scion/sys/user/<nom>/lepton-poste.json` dans le `.gitignore` racine du
  greffon projet ; déclaration scion : ligne `sys/user/<nom>/lepton-poste.json` dans
  `scion/.scion/.scion.ignored.grafted`.
- Création : `seed new` écrit `.gitignore` et déclaration dans le greffon projet qu'il crée ;
  `generate`, s'il manque, **crée le fichier par détection** (`require_tool`, `find_gdb`,
  `find_clangd`, comme aujourd'hui), ajoute `.gitignore` et déclaration s'ils manquent (rappel de
  commit, modification versionnée), puis regreffe le greffon projet (fichier créé après la
  greffe : EP-2) ; nouvelle commande **`lepton poste init [--force] [--clangd …]`** pour
  re-détecter. `generate --clangd` gardé : met à jour `outils.clangd` du fichier.
- Lecture : `generate` lit le fichier ; outil absent ou valeur invalide : erreur, remède
  `lepton poste init --force` ou édition du fichier.
- `SCION_MIN_VERSION` → **(0, 6, 4, 0)** (lepton compte sur la greffe des ignorés déclarés).
- Variante : pas de création automatique ; `generate` refuse et renvoie à `lepton poste init`.

**(4) T1 — portée du fichier de poste.** **Rootstock et projet (C5 (a), tel que décidé)** : un
fichier par rootstock, créé automatiquement par détection, donc une saisie seulement quand la
détection se trompe ; une copie de rootstock l'emporte (juste sur le même poste ; sur un autre poste,
`lepton poste init --force`). Le risque consigné à « EP-2 (C5) » ne se réalise pas : l'évolution
de scion a son consommateur. Variantes : (b) fichier machine (`~/.config/lepton/poste.json`),
contraire à C5, décision de l'utilisateur ; (c) les deux en couches (machine par défaut, projet en
surcharge).

**(5) T11 — aucun greffon projet greffé.** Outils **détectés par le PATH à chaque génération**
(comportement actuel), écrits dans le même bloc `lepton.poste.*` ; aucun fichier de poste ; message
INFO. `<ROOTSTOCK>` (graine de référence avec `lepton-basic` greffé) relève du cas « greffon
projet » : fichier dans le clone `project-lepton-basic`, `.gitignore` et déclaration commités dans
`lepton-original-tree-project` (branche `espace-projet/ep-4`, publication au PA-E9). Variante :
fichier de poste machine pour ce seul cas (variante (b) du point 4).

**(6) Contenu d'équipe (C2 révisée).** **Rien au-delà de ce que le greffon projet porte déjà**
(manifeste, XML, `.boot`/`.init`, presets) : les préférences de débogage sont d'EP-5, qui dira s'il
leur faut une couche versionnée. D2 d'ENV-9 et T9 non touchés. Variante : couche
`lepton-espace.json` (réglages, tâches propres au projet) fusionnée par clé dans l'espace.

**(7) Retouche par l'interface.** **Écrasée** par `generate` (état actuel, commentaire « ne pas
éditer ») ; `lepton.probeSerial` toujours conservé (O8) jusqu'à EP-6 ; la sortie de `generate`
rappelle que les outils se règlent dans le fichier de poste. Variante : clés non générées
conservées.

**(8) Nom de l'espace.** **Inchangé** : `<rootstock>/<projet>.code-workspace` (graine de projet :
`projet.nom` ; référence : répertoire de la graine, `original-tree`). L'espace existant est
réécrit en place : ni suppression, ni état VSCodium perdu.

**(9) `trunk` premier dossier, seul chemin d'ouverture (PA-1)** : maintenu ; `${workspaceFolder}`
en dépend.

**(10) Exceptions au critère « aucun chemin absolu ».** Valeurs du bloc `lepton.poste.*` ;
`lepton.probeSerial` (série, pas un chemin) ; dossier d'un dépôt hors du rootstock (repli actuel
de `_folder_path`, aucun cas connu). Test pytest dédié.

**(11) Hors plan repris.** H8 : `project/scion` retiré de `files.exclude`. D45 d'ENV : levé si
l'essai « copie » réussit (proposé au PA-E9).

**(12) Extension.** `clangd.ts`/`batch.ts` : développer `${workspaceFolder}` (et `${config:…}`)
dans `--compile-commands-dir` ; déclaration des réglages `lepton.poste.*` (portée fenêtre, pour
qu'ils ne paraissent pas inconnus) ; `runner.ts` inchangé ; `jsonValidation` seulement en repli du
point 2. **Extension 0.5.6.**

**(13) Versions.** **lepton 0.3.0** (format et commande nouveaux) ; extension 0.5.6 ;
`SCION_MIN_VERSION` (0, 6, 4, 0) ; greffon `lepton-original-tree-project` : `.gitignore` et
déclaration, manifeste en `1.0.1`.

**(14) Essais.** Ceux de l'étape, sur `essais/ep-4/` : rootstock d'essai à graine de projet
(`seed new`), copie de `<ROOTSTOCK>` (greffon projet en `file://`). Presets du noyau et presets
générés inchangés → pas d'oracle binaire (raisonnement à consigner) ; `CMakeUserPresets.json`
comparé avant/après.

## 3. Décisions du PA-E8 (2026-12-03, utilisateur)
Propositions recommandées du §2 retenues toutes, sans variante.

## 4. Implémentation (lepton-tools, `espace-projet/ep-4`)

- `schemas/poste.schema.json` (+ exemple valide, 2 invalides ; `valider-schemas.sh` : préfixe
  `poste*`) ; paquet : schéma copié (`pyproject.toml`) ; `validation.py` : type `poste`
  (`lepton-poste.json` ou `$schema`) ; `checks.py` : fichier de poste du greffon projet validé,
  désigné par le trunk.
- `lepton/poste.py` (nouveau) : détection des outils déplacée de `generate.py` (`require_tool`,
  `find_gdb`, `find_clangd`, réexportés par `generate`) ; `Poste` (lecture validée, `~` développé,
  écriture si changé, `.gitignore` et `scion/.scion/.scion.ignored.grafted` complétés) ;
  `resolve_tools` (fichier, puis PATH pour les nécessaires absents ; création : tous les outils
  trouvés, facultatifs absents omis ; détection avant toute écriture) ; `lepton poste init
  [--force] [--clangd]`.
- `generate.py` : `_ws` (chemin du rootstock → `${workspaceFolder:trunk}[/..]/…`), `_tool`
  (`${config:lepton.poste.<clé>}`), bloc `poste_settings`, `write_schemas`
  (`<rootstock>/.lepton/schemas/`), `json.schemas` relatif, XML par `${workspaceFolder}`,
  `files.exclude` sans `project/scion` (H8) ; une seule regreffe du greffon projet (presets et
  fichier de poste) ; rappel de commit seulement pour un fichier versionné.
- `seed.py` : `seed new` écrit `.gitignore` et la déclaration dans le greffon projet créé (commit
  initial) ; `_project_links_missing` ignore `scion/.scion/` (sinon regreffe à chaque génération).
- `cli.py` : `lepton poste init` ; aide de `generate --clangd`. `__init__.py` : 0.3.0,
  `SCION_MIN_VERSION` (0, 6, 4, 0).
- Tests : `tests/test_poste.py` (10), `conftest.expand_workspace` (espace développé comme par
  VSCodium, pour garder le sens des assertions existantes), `test_generate.py`,
  `test_reference_seed.py`, `test_project_scion.py` (T8 : déclarations nouvelles dans le greffon
  projet, rien dans la graine) adaptés. Sur le code de `main` (worktree du bloc-notes) : 12 des 13
  tests nouveaux ou modifiés échouent ; le 13ᵉ (`test_outil_manquant_rien_ecrit`, NF-3) est un
  comportement conservé.
- Extension 0.5.6 : `batch.ts` `expandFolders` (`${workspaceFolder}`, `${workspaceFolder:<nom>}`),
  appelé par `clangd.ts` ; réglages `lepton.poste.*` déclarés (FR, EN) ; test `node:test` ;
  `dist/lepton-0.5.6.vsix`.
- Documentation : `README.md` (espace portable, fichier de poste), `EXIGENCES.md` §EP-4.

Écarts au plan et à la décision :
1. Code écrit avant les tests (comme en EP-1), puis tests vérifiés en échec sur `main`.
2. Commits non découpés comme prévu (lecture par `generate`, chemins relatifs et variables dans un
   même commit : `generate.py` les mêle) ; aucun commit « contenu d'équipe » (PA-E8 (6)) ni
   « `build/.active` » (aucun changement nécessaire : la base reste sous `build/`, hors de l'espace).
3. PA-E8 (3) « créé par `seed new` » : `seed new` écrit `.gitignore` et la déclaration, le
   **fichier** est créé au premier `generate` (que `seed new` annonce). Motif : `seed new` ne détecte
   aujourd'hui aucun outil ; une détection à ce moment figerait dans le fichier les outils du PATH
   de la création, y compris dans les tests (outils factices posés après la fixture).

Commits : 7e557d7 (schéma, validation, check), 4d75990 (lepton 0.3.0 et tests), fd5f9bf
(extension 0.5.6), b6d8091 (README, EXIGENCES). `pytest` : **661 verts** (648 + 10 de
`test_poste.py` + 3 exemples de schéma) ; extension `npm test` : 30 verts ; `valider-schemas.sh`
conforme.

## 5. Essais de la session (`~/lepton-tools-dev/essais/ep-4/`, lepton de la branche)

| Essai | Rootstock | Résultat |
| --- | --- | --- |
| Premier `generate` | `rs` (copie de `<ROOTSTOCK>` sans `build/`) | fichier de poste créé dans `project-lepton-basic` (8 outils), greffé (« 1 fichier ignoré greffé sur déclaration »), ignoré par git ; `.gitignore` et déclaration ajoutés, commités sur la branche `espace-projet/ep-4` du greffon de la copie avec le manifeste en 1.0.1 (b26f4b5) |
| Chemins absolus | `rs` | 8 chaînes, toutes dans le bloc `lepton.poste.*` (avant : ≈ 313, §1.1) ; 0 occurrence du chemin du rootstock ; 0 du venv pipx |
| Régénération | `rs`, `projet/rootstock` | deux `generate` : espace, fichier de poste (et presets) identiques à l'octet, dates inchangées ; greffon projet propre |
| `lepton check` | `rs`, `projet/rootstock`, `autre/chemin/copie` | code 0 (21, 7, 21 fichiers conformes) ; fichier de poste contrôlé, non étranger |
| Changement de chaîne | `rs` | `outils.chaine` → `/opt/local/bin`, `generate` : une ligne de l'espace change (`lepton.poste.chaine`) ; greffon, graine, noyau : aucun fichier modifié ; rétabli |
| Copie | `rs` copié sans `build/` vers `autre/chemin/copie` (autre profondeur), non régénéré | espace identique à celui de l'original, 0 mention de l'original ; `cmake --preset host`, mklepton, `qemu-mps2-an386-freertos` configuré et construit, `ctest -L smoke` vert ; `compile_commands.json` sans mention de l'original |
| Réinstallation de lepton | — | l'espace ne cite ni le venv ni les schémas du paquet ; `lepton` par le lanceur pipx (`~/.local/bin/lepton`, stable) ; réinstallation réelle au PA-E9 |
| Graine de projet | `projet/rootstock` (`bout-en-bout.sh` avec lepton 0.3.0 : succès) | `seed new` : `.gitignore` et déclaration dans le commit initial du greffon projet ; premier `generate` : fichier créé et greffé, 8 chaînes absolues (bloc) |
| Référence sans greffon projet (T11) | `pytest` (`test_reference_sans_greffon_projet`) | outils du PATH, aucun fichier de poste, même bloc |
| Contenu d'équipe | — | sans objet (PA-E8 (6)) |

Binaires : pas d'oracle. Les presets ne changent pas (noyau non touché ; `render_presets` inchangé,
`CMakeUserPresets.json` de la graine de projet identique d'une génération à l'autre) ; seul l'espace
de l'éditeur change, et la construction de la copie le confirme.

## 6. Essai VSCodium (utilisateur, 2026-12-03)

Extension 0.5.6 et lepton 0.3.0 (pipx, branche) installés pour l'essai (PA-E9 (installation)).
Espace : `essais/ep-4/autre/chemin/copie/original-tree.code-workspace` (copie à un autre chemin,
non régénérée). Résultats rapportés par l'utilisateur, tous **conformes** :

1. Ouverture par `codium <espace>`, par le Finder et par « Fichier > Ouvrir l'espace de travail à
   partir d'un fichier » : dossiers résolus.
2. CMake Tools (palette : preset `qemu-mps2-an386-freertos`, *Configure*, *Build*) :
   `build/.active/compile_commands.json` de la copie créé par `cmake.copyCompileCommands`
   (`${workspaceFolder:trunk}/../build/.active/…`), chemins de la copie seulement.
3. clangd : surveillance de l'extension sur la base de la copie (`${workspaceFolder}` développé),
   base chargée, navigation.
4. Débogage QEMU (Cortex-Debug) : ELF de la copie, gdb par `${config:lepton.poste.gdb}`, arrêt dans
   `main`.
5. Tâche « lepton : vérifier » : commande `${config:lepton.poste.lepton}` et `-C
   ${workspaceFolder:trunk}/..` développés, conforme.
6. Schémas : info-bulles sur `lepton-greffon.json` et `lepton-poste.json` (`json.schemas` relatif
   au fichier d'espace : **prouvé**, repli `jsonValidation` inutile) et sur le XML mklepton.
7. Retouche par l'interface (`editor.tabSize`) écrite dans l'espace, puis effacée par `lepton
   generate` (PA-E8 (7)).

## 7. Décisions du PA-E9 (2026-12-03, utilisateur)
Propositions recommandées retenues toutes : écarts du §4 acceptés ; publication dans l'ordre
greffon `lepton-original-tree-project` (b26f4b5 rapatrié de la copie par `fetch`, fusion `--no-ff`
2d7ed5b, push de `master`), puis lepton-tools (fusion `--no-ff` d'`espace-projet/ep-4` dans `main`
après le commit de fin de session, push) ; `<ROOTSTOCK>` : `lepton generate` (fichier de poste créé
dans `project-lepton-basic`, espace réécrit, 8 chaînes absolues, toutes du bloc), `lepton check` 0,
trunk propre ; lepton réinstallé par pipx depuis `main`, extension 0.5.6 gardée ; `essais/ep-4/`
supprimé (`supprimer-essai.sh`, rc 0) ; D45 d'ENV levé (`doc/devenv/HORS-PLAN.md` annoté) ; H8 fait.
