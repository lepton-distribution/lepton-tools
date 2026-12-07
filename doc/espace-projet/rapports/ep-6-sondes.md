# EP-6 — Sondes par carte : audit, propositions, validation

Session du 2026-12-07. Départ : lepton-tools `main` 98afad1, noyau `master` 4b908d2, greffon projet
`master` 2d7ed5b, lepton 0.4.0, extension 0.5.6, OpenOCD 0.12.0, scion 0.6.4.0.

## 1. Audit (lecture seule)

### 1.1 Lecteurs du numéro de série

| Lecteur | Emplacement | Ce qu'il fait |
| --- | --- | --- |
| `lepton generate --probe-serial <n°>` | `lepton/cli.py` l. 284 ; `lepton/generate.py` `probe_serial()` l. 585 | Option ; sans option, relit `lepton.probeSerial` de l'espace existant ; `""` le retire ; refus d'une valeur à espace, guillemet, barre oblique inverse |
| Réglage `lepton.probeSerial` | `generate.py` l. 40, `workspace_settings()` l. 372 | Mémoire du numéro dans l'espace (non versionné) ; **un seul numéro pour toutes les configurations carte** |
| Lancements carte | `launch_configurations()` l. 454 | `openOCDLaunchCommands: ["adapter serial <n°>"]` (Cortex-Debug n'applique pas `serialNumber` à OpenOCD, O8 d'ENV-9) |
| Tâches « flasher » | `tasks()` l. 539 | `-c "adapter serial <n°>"` après les `-f` |
| Avertissement | `generate()` l. 671 | « configuration carte sans --probe-serial : OpenOCD prend la première sonde » |
| `lepton/configs.py` l. 23 | régénération par `seed configs` | `probe_serial=None` → numéro de l'espace conservé |
| Tests | `tests/test_generate.py` l. 203, 387-417 ; `tests/test_poste.py` l. 22, 43, 60-64 | numéro conservé, retiré, refusé ; `lepton.probeSerial` exception de portabilité (PA-E8 (10)) |
| Extension 0.5.6 | `extension/src`, `package.json` | **aucun** : ni lecture du numéro, ni liste des sondes, ni commande de choix |
| Lecteur CMake du noyau | `scion/cmake/lepton_greffons.cmake` `_lepton_sonde_cfg` l. 317-346 | Cache `LEPTON_BOARD_PROBE_SERIAL` (vide : cfg sans numéro, première sonde) ; posé : `<build>/openocd-<bsp>.cfg` = `echo` « sonde demandée », `source` de la cfg composée (EP-5) ou du champ `openocd`, `adapter serial` ; alias `LEPTON_BOARD_STLINK_SERIAL` (DEPRECATION) |
| | `_lepton_sonde_composee` l. 348-388 | Cache `LEPTON_BOARD_PROBE` (type de sonde ; défaut : la première du BSP) ; indépendant du numéro |
| Consommateurs de `LEPTON_BOARD_OPENOCD_CFG` | `cmake/components/firmware.cmake` l. 182-210 (cible `flash`, fumée, réseau) ; `tests/kal/CMakeLists.txt` l. 55 (banc KAL carte) ; variables offertes aux tests de greffon | reçoivent la cfg à numéro sans le connaître |
| Carte paire (radio) | BSP `nucleo-wl55jc1`, `tests/CMakeLists.txt` l. 13-25 | `LEPTON_RADIO_PEER_STLINK_SERIAL` (cache du BSP) + `LEPTON_BOARD_OPENOCD_CFG_BSP` → `openocd-nucleo-wl55jc1-paire.cfg` ; second numéro, propre au BSP |
| Bancs d'ENV (historiques) | `doc/devenv/rapports/env-45-sonde/banc-sonde.sh`, `env-42-core-cm4/banc-wl55.sh`, consigne `env-50-debian.md` | `-DLEPTON_BOARD_PROBE_SERIAL=…` en ligne de commande ; non rejoués |
| Skill `lepton-cibles` | l. 69-76, 104, 141 | décrit les deux réglages séparés (construction, éditeur) |

Constats :
- **Deux réglages** sans lien : `lepton.probeSerial` (espace, un numéro pour toutes les cartes) et
  `LEPTON_BOARD_PROBE_SERIAL` (cache CMake de chaque `build/<preset>`, à redonner par `-D`).
- **Un numéro pour toutes les configurations carte** : avec plusieurs cartes branchées, le
  réglage de l'espace est juste pour une seule ; les autres lancements prennent ce numéro et
  échouent (« open failed ») ou atteignent la mauvaise carte s'il est vide.
- Le numéro de série est une valeur de poste ; aucun fichier versionné n'en porte (presets,
  manifestes, graines) ; `doc/migration/` du noyau et les rapports d'ENV en portent (texte).
- Une carte physique peut servir **plusieurs BSP** : la NUCLEO-F429ZI porte aussi l'image
  `nucleo-f439zi` (ENV-35, EP-5 §6) ; **un BSP peut avoir plusieurs cartes** : NUCLEO-WL55JC1 A et
  B (T7), et le test radio en utilise deux à la fois.
- Presets du noyau (`CMakePresets.json`) : `binaryDir` = `${sourceDir}/../build/${presetName}` ;
  le noyau suppose déjà `build/` à côté du trunk.
- 10 configurations carte dans l'espace de `<ROOTSTOCK>` (5 BSP × embOS/FreeRTOS), une sonde
  admise chacune (sonde intégrée, PA-E10 (1)) : 10 lancements, 10 tâches « flasher ».

### 1.2 Lister les sondes connectées

| Moyen | Hôte | Rend | Constat |
| --- | --- | --- | --- |
| `ioreg -a -r -l -c IOUSBHostDevice` (plist, `plistlib`) | macOS, natif | VID, PID, nom, numéro, `bcdDevice`, port console (`IOCalloutDevice` d'un descendant) | 0,13 s ; arbre à parcourir récursivement (sondes derrière un concentrateur) ; **seul moyen qui donne le port** |
| `system_profiler SPUSBDataType -json` | macOS, natif | nom, VID, PID, numéro, `location_id` ; pas de port | 0,2 s ; écrit sur stderr `IOCreatePlugInInterfaceForService failed` (sans effet) |
| `lsusb` | Debian (`usbutils`) ; absent du Mac | VID:PID, nom ; numéro par `-v` seulement (droits) | non retenu |
| `/sys/bus/usb/devices/*/{idVendor,idProduct,serial,product}`, port par `*/tty*` | Linux, sans paquet | mêmes champs que `ioreg` | à prouver en EP-8 (VM) |
| OpenOCD 0.12.0 | les deux | rien : aucune commande d'énumération ; le pilote ST-LINK essaie ses PID (`-d3` : 3744, 3748, 374b, 374d, 374e, 374f, 3752, 3753, 3754) et **n'affiche pas le numéro de la sonde prise** ; CMSIS-DAP affiche `Serial# = …` | ne sert pas à lister |

Identification du type (`sonde` du schéma) par VID:PID : `0483:{3744,3748,374b,374d,374e,374f,3752,3753,3754}`
→ `stlink` (liste du pilote d'OpenOCD) ; `03eb:2111` et tout produit dont le nom contient
`CMSIS-DAP` → `cmsis-dap` ; `1366:*` → `jlink`.

### 1.3 OpenOCD avec plusieurs sondes sans numéro

Relevé d'ENV-45 (`doc/devenv/rapports/env-45-sonde.md` §1.7, §4.3), à confirmer au banc (§1.4) :
- sans numéro, chaque pilote prend la première sonde de son type : la cfg F429 prend le ST-LINK
  du F746 et échoue sur l'IDCODE (code 1) ; la cfg F746 tombe juste par hasard ;
- numéro faux : code 1, aucune autre sonde prise ; ST-LINK `Error: open failed` (ne nomme pas le
  numéro), CMSIS-DAP `unable to find a matching CMSIS-DAP device` ;
- `adapter serial` accepté par les pilotes ST-LINK (hla/dapdirect) et CMSIS-DAP d'OpenOCD 0.12.0.
- OpenOCD n'a **aucune commande d'énumération** des sondes : il ne sert pas à les lister.

### 1.4 Relevé au banc (2026-12-07, cinq cartes branchées ensemble)

`ioreg` (script de relevé du scratchpad de session, non conservé) ; numéros identiques à ceux
d'ENV-45 (2026-11-10), **ports différents** (topologie USB). Numéros abrégés dans ce rapport (critère « aucun
numéro ajouté à un fichier versionné ») ; complets : `doc/devenv/DEVENV-STATUS.md` §Emplacements :

| Carte | Sonde (nom USB) | VID:PID | Numéro | Port console |
| --- | --- | --- | --- | --- |
| NUCLEO-F429ZI | `STM32 STLink` (ST-LINK/V2-1, V2J27M15) | 0483:374B | 0672FF…3842 | `/dev/cu.usbmodem14303` |
| STM32F746G-DISCO | `STM32 STLink` (ST-LINK/V2-1, V2J24M11) | 0483:374B | 0671FF…1231 | `/dev/cu.usbmodem1454303` |
| NUCLEO-WL55JC1 A | `STLINK_V3` (V3J7M3) | 0483:374E | 0027…3937 | `/dev/cu.usbmodem14603` |
| NUCLEO-WL55JC1 B | `STLINK_V3` (V3J7M3) | 0483:374E | 004F…3937 | `/dev/cu.usbmodem1454403` |
| SAMD21 Xplained Pro | `EDBG CMSIS_DAP` (FW 01.1A.00FB) | 03EB:2111 | ATML…3505 | `/dev/cu.usbmodem145102` |

Le nom USB diffère de celui de `system_profiler` (`STLINK_V3` / `STLINK-V3`, `EDBG CMSIS_DAP` /
`EDBG CMSIS-DAP`) : identifier par VID:PID, jamais par le nom.

OpenOCD, cfg composée du trunk (`debug/openocd/sonde-<s>.cfg` + cible du BSP), `-c init -c shutdown`
(connexion seule : ni reset demandé, ni flash) :

| Cas | Code | Relevé |
| --- | --- | --- |
| F429ZI, sans numéro | 1 | prend un **STLINK-V3** (WL55), `expected 1 of 1: 0x2ba01477` |
| F746G-DISCO, sans numéro | 1 | prend un STLINK-V3, `expected 1 of 1: 0x5ba02477` |
| WL55JC1, sans numéro | 0 | un STLINK-V3, lequel (A ou B) **non affiché** |
| SAMD21, sans numéro | 0 | seule sonde CMSIS-DAP, `Serial# = ATML…3505` |
| Chaque carte avec son numéro (F429ZI, image F439ZI sur la F429ZI, F746G, WL55 A, WL55 B, SAMD21) | 0 | bon cœur détecté (M4, M7, M4, M0+) |
| F429ZI, numéro faux | 1 | `No device matches the serial string`, `Error: open failed` |
| SAMD21, numéro faux | 1 | `unable to find a matching CMSIS-DAP device` |
| Cfg F429ZI avec le numéro de WL55 A | 1 | `expected 1 of 1: 0x2ba01477` (mauvaise carte refusée par l'IDCODE) |

Le défaut d'ENV-45 (B4) est reproduit, aggravé : avec les STLINK-V3 branchés, **aucune** des cfg
F429ZI et F746G ne tombe juste sans numéro.

## 2. Propositions pour le PA-E12 (non validées)

### 2.1 Clé du réglage (T7)
Faits : une carte sert plusieurs BSP (F429ZI : `nucleo-f429zi`, `nucleo-f439zi`) ; un BSP a
plusieurs cartes (WL55 A et B). Ni le BSP ni le preset ne désignent une carte physique.

**Recommandé : la carte, nommée.** Dans `lepton-poste.json`, bloc `cartes` :
```json
"cartes": {
  "f429zi":   {"serie": "0672FF…3842", "bsp": ["nucleo-f429zi", "nucleo-f439zi"]},
  "wl55-a":   {"serie": "0027…3937",   "bsp": ["nucleo-wl55jc1"]},
  "wl55-b":   {"serie": "004F…3937",   "bsp": ["nucleo-wl55jc1"]},
  "samd21":   {"serie": "ATML…3505",   "bsp": ["samd21-xplained-pro"], "sonde": "cmsis-dap"}
}
```
Nom : `^[a-z0-9][a-z0-9-]*$`, affiché dans les libellés. `sonde` facultatif (défaut : la première
admise par le BSP, la sonde intégrée) ; sert à une sonde externe (J-Link) posée sur une carte.
Un numéro par carte, saisi une fois. Rejetées : `sondes: {<bsp>: <série>}` (T7, et F429ZI saisie
deux fois) ; clé par preset (même défaut).

### 2.2 Ce que `generate` émet
Pour une configuration carte de BSP `b` et une sonde `s` admise, cartes retenues = celles dont
`bsp` contient `b` et dont la sonde est `s` :
- **une carte** : lancement et tâche d'EP-5, libellés « Déboguer <preset> (<carte>, OpenOCD,
  ST-LINK) », « lepton : flasher <preset> (<carte>, ST-LINK) » ; `openOCDLaunchCommands` /
  `-c` : `echo "Lepton : carte <carte>, sonde <n°>"` puis `adapter serial <n°>` ;
- **plusieurs cartes** (WL55 A et B) : un lancement et une tâche par carte, sans question ;
- **aucune carte** : choix au lancement (§2.6), `adapter serial ${input:lepton-sonde-<s>}`.
Carte mémorisée absente : OpenOCD s'arrête (`open failed`, code 1), précédé de la ligne `echo`
qui nomme la carte et le numéro.

### 2.3 Source unique pour CMake
**Recommandé** : `generate` écrit, à côté des schémas, `<rootstock>/.lepton/sondes.cmake`
(non versionné, « ne pas éditer »), dérivé du bloc `cartes` : par BSP, la liste ordonnée
`<sonde>|<n°>|<carte>`. Le lecteur du noyau (`_lepton_sonde_cfg`) :
1. `LEPTON_BOARD_PROBE_SERIAL` posée (`-D`) : inchangé, prioritaire (noyau utilisable sans
   lepton, bancs) ;
2. sinon, cache `LEPTON_POSTE_SONDES` (défaut `${CMAKE_SOURCE_DIR}/../.lepton/sondes.cmake`) : si
   le fichier existe, `include`, première carte du BSP pour la sonde `LEPTON_BOARD_PROBE` ;
   `CMAKE_CONFIGURE_DEPENDS` sur le fichier (reconfiguration quand il change) ; message
   `STATUS` « sonde : carte <carte>, <n°> (fichier de sondes du poste) » ;
3. sinon : première sonde trouvée (comportement d'EP-5).
Le noyau ne connaît que ce fichier, de forme définie par lui (documentée dans le lecteur), pas le
greffon projet ni `lepton-poste.json`. Cfg générée et consommateurs (`flash`, fumée, KAL, tests de
greffon) inchangés. Plusieurs cartes pour un BSP : la construction prend la première ;
`-DLEPTON_BOARD_PROBE_SERIAL` pour l'autre ; l'éditeur a une tâche par carte.
Rejetées : lecture de `lepton-poste.json` par le noyau (dépendance à la forme du projet) ;
numéro dans `CMakeUserPresets.json` (versionné) ; variable d'environnement (aucune mémoire).
Variante : `<rootstock>/build/sondes.cmake` (le noyau suppose déjà `build/`, mais un
`rm -rf build` l'efface).

### 2.4 Sort des réglages existants
- `-DLEPTON_BOARD_PROBE_SERIAL` : **conservé**, surcharge explicite ; alias
  `LEPTON_BOARD_STLINK_SERIAL` inchangé.
- `lepton generate --probe-serial` et `lepton.probeSerial` : **retirés** (second endroit de
  saisie). Option refusée avec renvoi à `lepton probe set` ; réglage trouvé dans l'espace
  existant : avertissement unique « réglage retiré, à reporter par `lepton probe set` », non
  repris ; `lepton.probeSerial` retiré des exceptions de portabilité (`tests/test_poste.py`).
- Sans greffon projet greffé (T11, pas de fichier de poste) : `lepton probe set` refusé ; restent
  `-DLEPTON_BOARD_PROBE_SERIAL` et le choix au lancement.

### 2.5 `lepton probe`
- `lepton probe list [--json]` : une ligne par sonde connectée : numéro, type (`stlink`,
  `cmsis-dap`, `jlink`), modèle, VID:PID, port console, carte du fichier de poste qui la nomme ;
  puis les cartes du fichier de poste absentes. macOS `ioreg` (plist) ; Linux `/sys/bus/usb` ;
  autre : erreur. Code 0 (même sans sonde : « aucune sonde connectée ») ; 1 : hôte non pris en
  charge, `ioreg` en échec. `--json` : pour l'extension.
- `lepton probe set <carte> --serie <n°> --bsp <bsp>[,<bsp>…] [--sonde <s>]` : crée ou remplace
  la carte ; `--serie` facultatif si une seule sonde compatible est connectée (relevée) ; contrôles :
  numéro `^[A-Za-z0-9._:-]+$` (celui du noyau), BSP connu de la graine, sonde admise ; puis
  regénère l'espace et `.lepton/sondes.cmake`. `lepton probe unset <carte>`. Code 0 / 1.
- Tests : listes simulées (`ioreg` et `/sys` factices) ; aucun test ne dépend d'une sonde.

### 2.6 Choix au lancement (extension)
- Commande `lepton.choisirSonde`, servie par `inputs` de type `command` (`args` : BSP, sonde,
  preset), émise seulement pour une configuration **sans carte** (§2.2) ;
- appelle `lepton probe list --json`, filtre le type : **aucune** → message d'erreur, lancement
  annulé ; **une** → rendue sans question (cas d'EP-5 : une carte branchée) ; **plusieurs** →
  liste (modèle, numéro, port, carte connue), puis « Mémoriser pour <BSP> ? » : nom demandé,
  `lepton probe set`, l'espace est régénéré (le lancement en cours utilise le choix) ;
- sonde mémorisée absente : pas de question (OpenOCD échoue, §2.2).
Option plus légère : pas de commande ; sans carte, comportement d'EP-5 et avertissement de
`generate`. Le choix au lancement de `CADRAGE.md` §6 n'est alors pas fait.

### 2.7 Hors de l'étape
- Carte paire du test radio WL55 (`LEPTON_RADIO_PEER_STLINK_SERIAL`, BSP `nucleo-wl55jc1`) : pourrait
  prendre la seconde carte du BSP dans `.lepton/sondes.cmake` ; code du BSP → **ticket** ou hors
  plan (question).
- Preuve Linux de `lepton probe list` (`/sys/bus/usb`) : EP-8.
- Skill `lepton-cibles` (§ sonde par numéro) : à réviser sur le compte après publication.

### 2.8 Versions
lepton **0.5.0** (commande nouvelle, option retirée) ; schéma `poste` : bloc `cartes` facultatif,
`version` reste 1 (ajout compatible) ; extension **0.6.0** (si §2.6 retenu) ; noyau sans version ;
greffon projet inchangé (fichier de poste ignoré par git) ; BSP inchangés.

### 2.9 Validation (PA-E13), forme proposée
Cinq cartes branchées ensemble, cartes saisies par `lepton probe set` : `lepton probe list` ;
pour chaque carte, tâche « flasher » et lancement de débogage (arrêt sur `main`) depuis VSCodium,
numéro relevé dans la ligne `echo` ; WL55 A et B chacune par son lancement ; cible CMake `flash`
par `.lepton/sondes.cmake` sans `-D` ; une carte retirée du fichier : choix au lancement, puis
mémorisation ; non-régression : une seule carte branchée, fichier sans carte. Oracle avant et
après sur la copie (binaires identiques en sections et symboles).

## 3. Décisions du PA-E12 (2026-12-07, utilisateur)

1. T7 : cartes nommées (§2.1), retenu.
2. Source CMake : `<rootstock>/.lepton/sondes.cmake` (§2.3), retenu.
3. Choix au lancement : commande `lepton.choisirSonde`, extension 0.6.0 (§2.6), retenu.
4. `--probe-serial` et `lepton.probeSerial` : **gardés en surcharge** (contre la recommandation
   du §2.4 : retrait). Portée : les seules configurations sans carte mémorisée, à la place du choix
   au lancement ; les cartes du fichier de poste gardent leur numéro.
5. Carte paire du test radio WL55 : **dans EP-6** (contre la recommandation du §2.7 : ticket). Le
   test du BSP `nucleo-wl55jc1` prend la seconde carte du BSP dans `.lepton/sondes.cmake` quand
   `LEPTON_RADIO_PEER_STLINK_SERIAL` est vide. Le BSP est touché et publié.
6. Reste du §2 (§2.2, §2.5, §2.8, §2.9) tel quel.

## 4. Implémentation

### 4.1 lepton-tools (`espace-projet/ep-6`)
- Schéma `poste` : bloc `cartes` (`propertyNames` `^[a-z0-9][a-z0-9-]*$` ; `serie`, `bsp` liste non
  vide, `sonde` facultative), exemple valide complété, 3 exemples invalides (nom, numéro, BSP vide) ;
  numéros factices.
- `lepton/probes.py` (nouveau) : énumération `ioreg` (plist, arbre entier, port du descendant) et
  `/sys/bus/usb/devices` ; type par VID:PID ; cartes, `render_cmake` ; commandes `probe list`, `set`,
  `unset` (`set` et `unset` régénèrent).
- `lepton/poste.py` : lecture brute validée (`read_data`), bloc `cartes` conservé par toute réécriture
  des outils, `set_card`.
- `lepton/generate.py` : `board_targets` (par sonde admise : une cible par carte ; sans carte :
  `--probe-serial`, sinon `${input:…}`), `inputs` de `launch` et `tasks`, `.lepton/sondes.cmake`
  écrit à chaque génération (en-tête seul sans carte), messages par carte.
- lepton **0.5.0** ; `--probe-serial` et `lepton.probeSerial` gardés (PA-E12 (4)).
- Extension **0.6.0** : `lepton.choisirSonde` (`src/commands.ts`), fonctions pures `probeListArgs`,
  `soleProbe`, `suggestCardName`, `probeSetArgs` (`src/lepton.ts`, 4 tests `node:test`), commande
  masquée de la palette, traductions ; `dist/lepton-0.6.0.vsix`.
- Tests : `tests/test_probes.py` (10 tests : énumération simulée, cartes, surcharge, choix au
  lancement, `probe set/list/unset`, aucun numéro versionné) ; `test_probe_serial_kept_in_workspace`
  adapté (sans numéro : choix au lancement au lieu de l'avertissement).

### 4.2 Noyau et BSP (copie d'essai `essais/ep-6-copie`, branches `espace-projet/ep-6`)
| Dépôt | Commit |
| --- | --- |
| noyau | 601f89e `_lepton_sonde_cfg` : `LEPTON_POSTE_SONDES`, `LEPTON_BOARD_PROBE_SERIALS` (3495f9e corrigé par `--amend`, §5) |
| `nucleo-wl55jc1` | c7b0dad test radio : carte paire = seconde carte (manifeste inchangé, 1.1.0) |

### 4.3 Essais sans flash sur la copie
Cinq cartes déclarées par `lepton probe set` (samd21 sans `--serie` : seule sonde CMSIS-DAP
connectée) ; `lepton probe list` : chaque sonde avec sa carte. Configuration (`cmake --preset`) :
| Preset | Relevé |
| --- | --- |
| `nucleo-f439zi-embos` | carte f429zi (même carte que `nucleo-f429zi`), cfg à numéro « carte f429zi, fichier de sondes du poste » |
| `stm32f746g-disco-embos` | carte f746g |
| `samd21-xplained-pro-freertos` | carte samd21, interface `sonde-cmsis-dap.cfg` |
| `nucleo-wl55jc1-embos` | carte wl55-a ; test radio : paire wl55-b (cfg `openocd-nucleo-wl55jc1-paire.cfg`) |
| idem, `-DLEPTON_BOARD_PROBE_SERIAL=<B>` | B retenue (« LEPTON_BOARD_PROBE_SERIAL ») ; paire A |
| idem, `-DLEPTON_POSTE_SONDES=/nonexistent` | cfg composée sans numéro (comportement d'EP-5) |
`sondes.cmake` figure dans les dépendances de reconfiguration de `build.ninja`.

## 5. Oracle (skill `lepton-oracle`, `scripts/oracle/rejouer-oracle.sh` sur la copie)
`oracles/ep-6-avant/` (avant toute écriture dans les clones de la copie) et `oracles/ep-6-apres/`,
mêmes arguments qu'en EP-5 (6 presets `--qemu`, 10 `--carte`).

Premier passage après : **10 presets carte en échec de construction** — `ninja: error: build.ninja:2023:
…/.lepton/sondes.cmake is defined as an output multiple times`. Cause : le lecteur ajoutait le fichier à
`CMAKE_CONFIGURE_DEPENDS` alors que `include()` l'inscrit déjà aux dépendances de configuration ; le
doublon est refusé par ninja. Les essais du §4.3 n'avaient fait que configurer. Correction : ligne
retirée (commit de la copie modifié, 3495f9e → 601f89e, branche non publiée) ; construction de
`nucleo-f429zi-embos` verte, `touch .lepton/sondes.cmake` relance CMake (« Re-running CMake »).

Second passage après : **tout a réussi**.

| Preset | Sections/symboles | Empreinte | Fumée | Banc KAL | Écarts expliqués |
| --- | --- | --- | --- | --- | --- |
| 10 presets carte | identiques (`comparer-oracle.py` code 0) | non comparée | — | — | — |
| 6 presets QEMU | identiques (code 0) | non comparée | verte | vert | — |
| host | — | empreintes de mklepton identiques | — | ctest hôte vert | — |

Les journaux `construction.log` des presets carte d'après portent le message « sonde de la carte » :
numéros abrégés après coup (`sed`, numéros seulement) pour le critère « aucun numéro versionné ».

## 6. Validation à plusieurs sondes (PA-E13, 2026-12-07)
Écriture flash autorisée (`STATUS.md` §Décisions, PA-E13 (flash)). Cinq cartes branchées ensemble ;
binaires de `essais/ep-6-copie` (oracle après) ; lepton 0.5.0 (pipx, branche), extension 0.6.0.
Cartes déclarées par `lepton probe set` (§4.3).

### 6.1 Ligne de commande (session)
- `lepton probe list` : 5 sondes, chacune avec son type, son port et sa carte.
- Les 12 tâches « lepton : flasher … » de l'espace, arguments développés comme par VSCodium : code 0,
  `** Verified OK **` ; chaque tâche annonce « Lepton : carte <carte>, sonde <n°> » et OpenOCD détecte
  le cœur attendu (f429zi ×4 dont les 2 images `nucleo-f439zi` : Cortex-M4 `stm32f4x` ; f746g ×2 :
  Cortex-M7 ; samd21 ×2 : `Serial# = ATML…3505`, Cortex-M0+ ; wl55-a ×2 et wl55-b ×2 : `stm32wlx.cpu0`).
- Cible CMake `flash`, cache sans `-DLEPTON_BOARD_PROBE_SERIAL` : `nucleo-f429zi-embos`,
  `stm32f746g-disco-freertos`, `samd21-xplained-pro-embos`, `nucleo-wl55jc1-freertos` : « sonde demandée
  <n°> (carte <carte>, fichier de sondes du poste) », bon cœur, `Verified OK`.
- Test radio `nucleo-wl55jc1.radio` (embOS), ports console seuls en `-D` : carte paire wl55-b tirée
  du fichier de sondes ; **Passed** (81 s).

### 6.2 VSCodium (utilisateur)
Espace `essais/ep-6-copie/original-tree.code-workspace`, cinq cartes branchées (tests 1 à 3) :
1. Lancements « Déboguer … (f429zi | wl55-a | wl55-b | samd21, OpenOCD, …) » : sans question, arrêt
   sur `main`, ligne « Lepton : carte …, sonde … » ; wl55-a et wl55-b sur deux numéros distincts. **OK.**
2. Tâche « lepton : flasher nucleo-wl55jc1-embos (wl55-b, ST-LINK) » : `Verified OK`. **OK.**
3. Carte f746g retirée (`lepton probe unset`) : le lancement « Déboguer stm32f746g-disco-embos (carte,
   …) » propose les 4 sondes ST-LINK ; choix de 0671FF…1231, « Mémoriser pour stm32f746g-disco », nom
   proposé accepté ; arrêt sur `main` ; lancement « (stm32f746g-disco, OpenOCD, ST-LINK) » apparu,
   relancé sans question. **OK.**

Non-régression (test 4), seule la NUCLEO-F429ZI branchée, toutes les cartes retirées du fichier de
poste (`sondes.cmake` réduit à son en-tête) :
4. « Déboguer nucleo-f429zi-embos (carte, OpenOCD, ST-LINK) » : sans question (seule sonde du type),
   arrêt sur `main`. **OK.** L'utilisateur a relevé dans la ligne « Launching gdb-server » de
   Cortex-Debug `…(choisie au lancement)\\\"" -c "adapter serial …"` : c'est l'échappement des guillemets
   à l'affichage de la commande ; rejouées hors de l'éditeur (`init`/`shutdown`, sans flash), les mêmes
   commandes font afficher par OpenOCD « Lepton : sonde 0672FF…3842 (choisie au lancement) ».
5. Cible CMake `flash` de `nucleo-f429zi-embos` : cfg composée sans numéro
   (`openocd-nucleo-f429zi-stlink.cfg`, comportement d'EP-5), `Verified OK`.
