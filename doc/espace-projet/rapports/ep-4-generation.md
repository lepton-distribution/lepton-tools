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
