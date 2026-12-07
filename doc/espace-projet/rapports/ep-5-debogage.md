# EP-5 — Débogage : serveur et interface par configuration

Session du 2026-12-07, branche `espace-projet/ep-5` de lepton-tools (depuis `main` 3eb3592).
Versions : lepton 0.3.0, scion 0.6.4.0, extension Lepton 0.5.6, OpenOCD 0.12.0 (MacPorts),
Cortex-Debug 1.13.0-pre6. Cartes disponibles (utilisateur) : NUCLEO-F429ZI, STM32F746G-DISCO,
NUCLEO-WL55JC1, SAMD21 Xplained Pro ; NUCLEO-F439ZI absente.

## 1. Audit (lecture seule)

### 1.1 BSP (clones `<ROOTSTOCK>/depots/lepton/bsp-*/master`, tous sur `master` = `origin/master`)

| BSP | Commit | `sonde` | `openocd` | Contenu du cfg (hors commentaires) | SVD |
| --- | --- | --- | --- | --- | --- |
| nucleo-f429zi | 3110154 | `stlink` | `debug/openocd-nucleo-f439zi.cfg` | `source [find board/st_nucleo_f4.cfg]` | famille `STM32F429.svd` |
| nucleo-f439zi | 2ba6c2c | `stlink` | `debug/openocd-nucleo-f439zi.cfg` | `source [find board/st_nucleo_f4.cfg]` | famille `STM32F439.svd` |
| nucleo-wl55jc1 | 4d7cf80 | `stlink` | `debug/openocd-nucleo-wl55jc1.cfg` | `source [find interface/stlink.cfg]` ; `transport select hla_swd` ; `source [find target/stm32wlx.cfg]` ; `reset_config srst_only srst_nogate` | famille `STM32WL5x_CM4.svd` |
| stm32f746g-disco | a5985dd | `stlink` | `debug/openocd-stm32f746g-disco.cfg` | `source [find board/stm32f746g-disco.cfg]` | famille `STM32F746.svd` |
| samd21-xplained-pro | f3cffa2 | `cmsis-dap` | `debug/openocd-samd21-xplained-pro.cfg` | `source [find board/atmel_samd21_xplained_pro.cfg]` | famille `ATSAMD21J18A.svd` |
| qemu-mps2-an386 | 8d751c7 | — | — (`qemu.machine` `mps2-an386`) | — | — |
| qemu-mps2-an500 | c5f067a | — | — (`qemu.machine` `mps2-an500`) | — | — |

Cfg de carte d'OpenOCD 0.12.0 sourcées (`/opt/local/share/openocd/scripts/board/`) :

| Cfg de carte | Lignes d'interface | Lignes de cible |
| --- | --- | --- |
| `st_nucleo_f4.cfg` | `source [find interface/stlink.cfg]`, `transport select hla_swd` | `source [find target/stm32f4x.cfg]`, `reset_config srst_only` |
| `stm32f746g-disco.cfg` | idem | `WORKAREASIZE`, `QUADSPI`, `target/stm32f7x.cfg`, `reset_config srst_only`, `proc qspi_init`, évènement `reset-init` (horloge 192 MHz, `adapter speed 4000`, QSPI) |
| `atmel_samd21_xplained_pro.cfg` | `source [find interface/cmsis-dap.cfg]` | `set CHIPNAME at91samd21j18`, `target/at91samdXX.cfg` |

Constats :
- Les 5 cfg mêlent interface et cible ; 4 sur 5 n'ont aucune ligne propre (une seule `source` d'une
  cfg de carte d'OpenOCD). Le cfg de la WL55 est le seul écrit à plat.
- Chaque `sonde` déclarée est la sonde **intégrée** de la carte ; aucun BSP ne déclare `jlink`.
- Le cfg de nucleo-f429zi s'appelle `openocd-nucleo-f439zi.cfg` (reprise d'ENV-20 ; sans effet).

### 1.2 Lecteur CMake du noyau (clone `master` aaf650f, `scion/cmake/`)
- `lepton_greffons.cmake` garde le champ `openocd` (un seul fichier, sinon erreur) ; **le champ
  `sonde` n'est pas lu** (liste des champs gardés, l. 257).
- `_lepton_sonde_cfg` (l. 308-338) : `LEPTON_BOARD_PROBE_SERIAL` vide → cfg du BSP ; posée →
  `<build>/openocd-<bsp>.cfg` générée (`echo`, `source {<cfg du BSP>}`, `adapter serial <n°>`).
- `components/firmware.cmake` l. 145-183 : cible `flash` (`openocd -f ${LEPTON_BOARD_OPENOCD_CFG}
  -c "program … verify reset exit"`), tests `board.smoke_lsh`, `board.net` et banc KAL sur carte
  (`tests/kal/CMakeLists.txt` l. 55) : même cfg.
- Le flash par CMake et la tâche « flasher » de l'espace partent donc du même cfg du BSP ; seul le
  numéro de série a deux réglages (CMake, `lepton.probeSerial`) : EP-6.

### 1.3 Ce que `lepton generate` émet (`lepton/generate.py`, lepton 0.3.0)
- `launch_configurations` (l. 383-409), exécution `carte` : une configuration par preset,
  « Déboguer <preset> (carte, OpenOCD) », `servertype: openocd`,
  `serverpath: ${config:lepton.poste.openocd}`, `configFiles` = champ `openocd` du BSP sous
  `${workspaceFolder:trunk}`, `svdFile`, `gdbPath: ${config:lepton.poste.gdb}`,
  `runToEntryPoint: main`, `preLaunchTask` construire ; `openOCDLaunchCommands: ["adapter serial
  <n°>"]` si `lepton.probeSerial`.
- `tasks` (l. 484-491) : « lepton : flasher <preset> » = `openocd -f <cfg du BSP> [-c "adapter serial
  <n°>"] -c "program <elf> verify reset exit"`, dépend de « construire ».
- `workspace_settings` (l. 348-377) : `cortex-debug.armToolchainPath`, `gdbPath`, `openocdPath` en
  `${config:lepton.poste.<outil>}`.
- Le champ `sonde` n'est lu nulle part ; `configs.py` n'exige que `openocd` pour l'exécution carte.
- Espace de `<ROOTSTOCK>` : 10 configurations carte (f429zi, f439zi, f746g, samd21, wl55 ×
  embos/freertos), 10 tâches « flasher », 6 lancements QEMU, 7 lancements mklepton.

### 1.4 Cortex-Debug 1.13.0-pre6 (paquet installé, `package.json`, `dist/extension.js`)
- `servertype` : `jlink`, `openocd`, `pyocd`, `stutil`, `stlink`, `bmp`, `pe`, `qemu`, `external`.
- OpenOCD : `configFiles` (`-f`), `searchDir` (`-s`), `openOCDPreConfigLaunchCommands`,
  `openOCDLaunchCommands` (`-c`), `serverArgs`. `serialNumber` : J-Link et ST-LINK (serveurs
  Segger et ST) seulement, pas OpenOCD (O8 d'ENV).
- Chemins de serveur : `serverpath` du lancement, sinon le réglage `cortex-debug.<serveur>Path`
  (`openocdPath`, `JLinkGDBServerPath`, `stlinkPath`, `pyocdPath`, `stutilPath`), copié par
  `setOsSpecficConfigSetting` dans `resolveDebugConfiguration`, **avant** la substitution des
  variables (`resolveDebugConfigurationWithSubstitutedVariables`), comme `armToolchainPath` et
  `gdbPath`. EP-0 a prouvé le développement de `${config:…}` pour ces deux derniers
  (`rapports/ep-0-essai-lien.md` §3) ; `openocdPath` suit le même chemin de code, mais il est masqué
  aujourd'hui par `serverpath`, toujours émis : il n'est jamais lu.
- Outils présents sur le poste : OpenOCD 0.12.0 ; `JLinkGDBServer` (`/usr/local/bin`, paquet
  SEGGER) ; absents : `st-util`, `ST-LINK_gdbserver`, `STM32_Programmer_CLI`, `pyocd`.

### 1.5 Extension Lepton 0.5.6
Aucune commande de débogage ; `debug.ts` réécrit les chemins de sources (F8). Réglages :
`lepton.debug.trunkPaths`, bloc `lepton.poste.*` (EP-4). Aucun `inputs` dans l'espace.

### 1.6 Bilan
Avec les cartes du banc, **chaque BSP n'admet qu'un couple réalisable** : OpenOCD et sa sonde
intégrée, déjà émis. Un second couple demande soit une sonde externe (cfg de cible seule, donc
BSP modifiés : T3), soit un autre serveur (`pyocd`, `stlink` : non installés ; `jlink` : différé,
C9). Le choix « comme IAR » n'a donc, aujourd'hui, rien à choisir sur le banc.

## 2. Propositions pour le PA-E10 (non validées)

« (recommandé) » marque la proposition de la session.

### 2.1 Périmètre de l'axe 3 dans EP-5
- **(a) Minimal (recommandé)** : `sonde` lu et affiché ; règle `jlink` (T6) ; forme portable
  d'`openocdPath` essayée ; aucun BSP ni noyau touché. Le mécanisme de sonde externe (b) attend son
  premier consommateur réel : J-Link sur une autre carte (H1), à qui il est rattaché au hors-plan.
- (b) Complet : sonde externe possible. Champ BSP nouveau (ex. `openocd_cible`, cfg de cible seule)
  et `sonde` en liste ; lepton compose `-f interface/<sonde>.cfg -c "transport select …" -f <cible>` ;
  lecteur CMake du noyau aligné (cible `flash`, tests carte). T3 : schéma (lepton-tools), 5 BSP
  publiés, noyau ; compatibilité : champs facultatifs, ancien BSP lu comme aujourd'hui ; ordre :
  lepton-tools (schéma) → BSP → noyau → `<ROOTSTOCK>` (`seed-update`/`graft-update`, PA-P).
  Validation possible seulement avec les sondes intégrées par la voie composée (équivalence avec la
  cfg de carte), plus l'oracle binaire (cfg sans effet sur les binaires attendu).

### 2.2 Où se règlent serveur et interface ; comment se fait le choix
- **Recommandé** : le couple (serveur, sonde) est dérivé du BSP (`sonde`, `openocd`) ; `generate`
  émet **une configuration `launch` et une tâche « flasher » par couple admis** ; le choix dans
  VSCodium est celui de la liste de lancement (et de la liste des tâches). Aujourd'hui : un couple
  par BSP, donc une configuration par preset, comme avant. Ni la graine (`configurations[].debug`),
  ni le greffon projet, ni le fichier de poste ne reçoivent de réglage de serveur ou de sonde dans
  EP-5.
- Réponse à la question de la passation d'EP-4 : choix de serveur et de sonde = contenu d'équipe
  (BSP, et préférence de graine si (b) un jour) ; fichier de poste = chemins des serveurs
  (`outils.<serveur>`, déjà `openocd`) et numéros de série par carte (EP-6). Aucun changement du
  schéma `poste.schema.json` dans EP-5.
- Écartés : une configuration unique paramétrée par `${input:…}` (`configFiles`, `serverpath` et les
  champs propres au serveur varient ensemble : il faudrait une commande d'extension qui rende toute
  une configuration) ; préférence dans le fichier de poste (le choix est d'équipe, pas de machine).

### 2.3 Ce que `generate` émet (option (a))
- Nom : « Déboguer <preset> (carte, OpenOCD, <sonde>) », sonde en clair (`ST-LINK`, `CMSIS-DAP`,
  `J-Link`). Tâche « lepton : flasher <preset> » inchangée (un couple par BSP).
- Contenu des configurations carte et des tâches : inchangé.
- Configurations QEMU et mklepton, tâches QEMU : inchangées (critère de l'étape).

### 2.4 `sonde` du BSP
Reste une chaîne (`stlink` | `jlink` | `cmsis-dap`), sans changement de schéma : aucun BSP ni
rootstock d'essai à l'ancienne version ne casse (piège de la fiche). Sens précisé dans la
description du schéma : « sonde intégrée ou de référence de la carte, celle que le cfg `openocd`
désigne ». En (b) seulement : chaîne ou liste.

### 2.5 T3
Option (a) : aucun manifeste ni cfg de BSP changé, lecteur du noyau inchangé, aucun oracle binaire
nécessaire. Option (b) : §2.1.

### 2.6 Serveurs autres qu'OpenOCD (`stlink`, `pyocd`, `stutil`, `bmp`, `pe`)
**Hors plan (recommandé)** : aucun n'est installé, aucun n'est demandé par une carte du banc ; ligne
H10 au hors-plan. Variante : `pyocd` (installé par pipx) pour SAMD21 et ST-LINK, ce qui donnerait un
vrai second couple sans toucher aux BSP, au prix d'un outil de poste nouveau (`outils.pyocd`) et
d'une validation de plus.

### 2.7 T6 — `jlink`
**Recommandé** : pour un BSP à `sonde: jlink`, `generate` émet la configuration OpenOCD comme pour
les autres sondes (le cfg du BSP choisit le pilote `jlink` d'OpenOCD), libellée « J-Link » ; jamais
`servertype: jlink` (serveur Segger, non validé : H1). Pas de marque « non validé » : le couple
OpenOCD + cfg du BSP est le même mécanisme que celui validé. Variantes : configuration
`servertype: jlink` émise avec une marque « (non validé) » ; rien d'émis.

### 2.8 Forme portable de `cortex-debug.openocdPath` (PA-E1)
Le réglage `${config:lepton.poste.openocd}` n'est jamais lu tant que `serverpath` est émis (§1.4).
Proposition : **essai sur une carte** (NUCLEO-F429ZI) au PA-E11, avec une configuration de lancement
d'essai sans `serverpath` (copie dans l'espace, retirée après), comme EP-0 l'a fait pour
`gdbPath` : la console « gdb-server » doit montrer `/opt/local/bin/openocd`. Développé : la forme
reste telle quelle (le `serverpath` du lancement reste émis, redondant mais explicite). Non
développé : retirer le réglage `cortex-debug.openocdPath` de l'espace. `generate` n'est pas changé
pour l'essai.

### 2.9 Versions
lepton **0.3.1** (libellé des lancements carte, description du schéma ; aucune option ni format
nouveau) ; extension **inchangée** (0.5.6) ; noyau, BSP, greffon projet inchangés.

### 2.10 Rappels demandés par la passation d'EP-4
- **H9** (`LEPTON_NET_TEST_FTP_REFERENCE` des BSP vers le greffon projet de la graine de
  référence) : sans lien avec le débogage ; **reste hors plan (recommandé)**, pour une étape qui
  touche les tests réseau ou les BSP. Le traiter ici obligerait à toucher 5 BSP et le noyau (T3) pour
  un point étranger à l'étape.
- `openocdPath` : §2.8.
- Fichier de poste ou contenu d'équipe : §2.2.

### 2.11 Validation sur cartes (PA-E11), forme proposée
Une carte branchée à la fois, `lepton.probeSerial` absent (pas de série : une seule sonde).
Par carte (F429ZI, F746G-DISCO, WL55JC1 : ST-LINK ; SAMD21 : CMSIS-DAP), depuis VSCodium, preset
`embos` : tâche « flasher », puis « Déboguer … » (arrêt sur `main`, registres d'un périphérique par
le SVD). Relevés : configuration effective, commande du serveur (console « gdb-server »), résultat.
Non-régression : session QEMU `qemu-mps2-an386-embos` ; `diff` des `launch` et `tasks` QEMU avant et
après (`jq`). La F439ZI n'est pas validée sur carte (absente) ; sa configuration ne diffère de la
F429ZI que par le libellé.

## 3. Décisions du PA-E10 (2026-12-07, utilisateur) — premier temps
- Périmètre : **(b) complet** (contre la recommandation (a)).
- T6 : sonde `jlink` → configuration OpenOCD libellée « J-Link », jamais `servertype: jlink`
  (recommandation).
- Serveurs autres qu'OpenOCD : hors plan, H10 (recommandation).
- H9 : **traité dans EP-5** (contre la recommandation).

Conséquence : la conception de (b) et de H9 est détaillée au §4 et soumise au second temps du
PA-E10 ; aucune modification avant.

Second temps (2026-12-07, utilisateur) : §4 retenu tout, aux recommandations — sondes intégrées
seules et composition toujours (§4.4) ; F746G sans QSPI ni `reset-init` (§4.7, option (i)) ; lignes H9
retirées des BSP (§4.5) ; le reste du §4 tel quel.

## 4. Conception de (b) et de H9 (propositions pour le second temps du PA-E10, non validées)

### 4.1 Faits complémentaires
- Le lecteur CMake du noyau n'extrait que les champs qu'il nomme : un champ BSP nouveau est ignoré
  par un noyau ancien. lepton, lui, refuse un champ inconnu (`additionalProperties: false`, schéma
  `greffon`) : un lepton ancien (VM, rootstocks d'essai) échoue au `check` d'un BSP nouveau.
- `LEPTON_BOARD_OPENOCD_CFG_BSP` (cfg sans numéro de série) est lue par le test radio de la WL55
  (`tests/CMakeLists.txt` du BSP, cfg de la carte paire : `source <cfg BSP>` + `adapter serial`).
- Le noyau porte déjà `scion/debug/` (greffé à `trunk/debug/`, `gdbinit-lepton`).
- Cfg de cible d'OpenOCD : `at91samdXX.cfg` fixe SWD lui-même ; F4, F7, WL passent par
  `swj-dp.tcl` (transport choisi par la cfg d'interface).
- `board/stm32f746g-disco.cfg` d'OpenOCD (GPL-2.0-or-later) contient, en plus de la cible, une
  procédure `qspi_init` et un évènement `reset-init` (PLL à 192 MHz, `adapter speed 4000`, QSPI
  externe), soit une trentaine de lignes.
- H9 : `LEPTON_NET_TEST_FTP_FILE` vaut `/usr/etc/.boot` pour les 5 BSP concernés ; le système de
  fichiers de l'image est monté sous `/usr` ; l'entrée du XML est
  `<file name=".boot" src_file="sys/user/lepton-basic/etc/<carte>/.boot" dest_path="etc" />`.
  Consommateurs de la référence : `firmware.cmake` l. 176 (`board.net`) et l. 214
  (`net.ping_ftpd`, Linux seulement).

### 4.2 Interface (sonde) : fichiers du noyau
`scion/debug/openocd/sonde-<sonde>.cfg` dans le clone noyau, donc `trunk/debug/openocd/…`, seule
source pour lepton et pour CMake. Contenu repris des cfg de carte validées :

| Fichier | Contenu |
| --- | --- |
| `sonde-stlink.cfg` | `source [find interface/stlink.cfg]` ; `transport select hla_swd` |
| `sonde-cmsis-dap.cfg` | `source [find interface/cmsis-dap.cfg]` |
| `sonde-jlink.cfg` | `source [find interface/jlink.cfg]` ; `transport select swd` (non validé : H1) |

### 4.3 Cible : fichiers et manifestes des BSP
- Fichier nouveau `debug/openocd-<bsp>-cible.cfg` : lignes de cible seules (F4 :
  `source [find target/stm32f4x.cfg]`, `reset_config srst_only` ; WL : `target/stm32wlx.cfg`,
  `reset_config srst_only srst_nogate` ; SAMD21 : `set CHIPNAME at91samd21j18`,
  `target/at91samdXX.cfg` ; F7 : §4.7).
- Le fichier `openocd` existant garde son nom ; il devient `source` de la sonde intégrée (lignes
  d'interface en clair) puis `source [file dirname [info script]]/openocd-<bsp>-cible.cfg` : une
  seule description de la cible par BSP, et un lecteur ancien (noyau, lepton) lit toujours un cfg
  complet.
- Manifeste : champ nouveau **`openocd_cible`** (liste de fichiers, comme `openocd`) ; `sonde` :
  chaîne **ou** liste sans doublon, première = sonde du cfg `openocd` ; version du manifeste
  1.0.0 → **1.1.0**.
- Schéma `greffon` : `openocd_cible` admis pour un BSP seulement ; `sonde` chaîne ou liste ;
  une liste de plus d'une sonde exige `openocd_cible`.

### 4.4 Composition et choix
- Dès qu'un BSP déclare `openocd_cible`, lepton et le noyau **composent** toujours
  `sonde-<sonde>.cfg` + cible, sonde intégrée comprise (§5, question 1) ; sans `openocd_cible`,
  comportement actuel (cfg `openocd`).
- `lepton generate` : par configuration carte, un lancement et une tâche « flasher » par sonde
  admise : « Déboguer <preset> (carte, OpenOCD, ST-LINK) », « lepton : flasher <preset>
  (ST-LINK) » ; `configFiles` = `[${workspaceFolder:trunk}/debug/openocd/sonde-<s>.cfg, <cible>]`.
  Le choix dans VSCodium est celui de la liste de lancement ou de tâches. Fichier de sonde absent
  du trunk (noyau ancien) : avertissement, repli sur le cfg `openocd` pour la première sonde, autres
  sondes non émises.
- Noyau (`_lepton_sonde_cfg`) : variable de cache **`LEPTON_BOARD_PROBE`** (défaut : première sonde ;
  hors de la liste : erreur). Avec `openocd_cible` : `LEPTON_BOARD_OPENOCD_CFG_BSP` =
  `<build>/openocd-<bsp>-<sonde>.cfg` générée (`source` sonde + cible), `LEPTON_BOARD_OPENOCD_CFG` =
  celle-ci, ou la cfg à numéro de série qui la source. Cible `flash`, tests carte et test radio
  suivent sans changement.
- Aucun réglage nouveau dans la graine, le greffon projet ou le fichier de poste (source unique du
  choix de sonde et des numéros : EP-6, PA-E12).

### 4.5 H9
- Noyau : si `LEPTON_NET_TEST_FTP_REFERENCE` n'est pas posée et que `LEPTON_NET_TEST_FTP_FILE`
  l'est, la référence est le `src_file` de l'entrée `<file>` du XML (`LEPTON_MKCONF`) dont `name` =
  nom du fichier et `dest_path` = répertoire sous `/usr` (`/usr/etc/.boot` → `.boot`, `etc`) ; aucune
  entrée : erreur de configuration nommant le XML. Référence posée par le BSP : gardée (BSP ancien).
- BSP : la ligne `set(LEPTON_NET_TEST_FTP_REFERENCE …)` est retirée des 5 BSP (§5, question 3).
- Docstrings de `tests/board_net.py` et `tests/net_qemu.py`, `doc/BUILDING.md` : mis à jour.
- Preuve sur le Mac : pour les 16 presets, référence dérivée = référence d'avant (`cmake -N -L` ou
  message de configuration), et graine de projet d'essai (`bout-en-bout.sh`) : référence sous le
  greffon projet de l'essai. `net.ping_ftpd` : Linux seulement (EP-8). `board.net` sur F429ZI :
  câble Ethernet et `LEPTON_NET_TEST_HOST_IP` (D12 d'ENV possible), facultatif.

### 4.6 T3 : dépôts, compatibilité, ordre
- Dépôts : lepton-tools (schéma, `generate`, tests, README, `EXIGENCES.md`) ; noyau (fichiers de
  sonde, `_lepton_sonde_cfg`, H9 dans `firmware.cmake` ou `mklepton.cmake`, docstrings) ; 5 BSP
  (cible, cfg `openocd`, manifeste 1.1.0, ligne H9). Graine, greffon projet, extension : inchangés.
- Compatibilité : noyau ancien + BSP nouveau → cfg `openocd` complet (sonde intégrée) : correct, mais
  la référence H9 manque → `board.net` et `net.ping_ftpd` cassés ; lepton ancien + BSP nouveau →
  `check` en échec (champ inconnu) ; noyau nouveau + BSP ancien → comportement actuel.
- Ordre de publication : **lepton-tools → noyau → 5 BSP**, puis `<ROOTSTOCK>` (`graft-update`,
  `generate`, `check`). Travail fait dans une copie d'essai de `<ROOTSTOCK>`
  (`essais/ep-5-copie`, skill `lepton-rootstock`), branches `espace-projet/ep-5` dans le noyau et
  les 5 BSP, rapatriées par `fetch` comme en EP-3.
- Oracle (skill `lepton-oracle`) : avant/après sur les 16 presets ; binaires identiques attendus
  (cfg et référence sans effet sur la construction).

### 4.7 STM32F746G-DISCO
Le fichier de cible ne peut pas `source` la carte d'OpenOCD (elle charge l'interface). Choix (§5,
question 2) : (i) **cible sans QSPI ni `reset-init`** (`WORKAREASIZE`, `target/stm32f7x.cfg`,
`reset_config srst_only`) : rien de copié d'OpenOCD ; la QSPI externe n'est pas utilisée par Lepton ;
le flash interne se fait à l'horloge de reset (`adapter speed 2000` de `stm32f7x.cfg` au lieu de
4000 après PLL) : plus lent, à mesurer ; (ii) copie des lignes d'OpenOCD (GPL-2.0-or-later) dans un
dépôt MPL-2.0 ; (iii) F7 sans `openocd_cible` (cfg de carte gardée, pas de sonde externe pour cette
carte).

### 4.8 Versions
lepton **0.4.0** (champ de schéma, lancements et tâches par sonde) ; noyau : aucune version
(`ver.h` inchangé, comme EP-3) ; BSP : manifestes 1.1.0 ; extension inchangée (0.5.6).

### 4.9 Validation (PA-E11), ajouts à §2.11
Par carte : flash et débogage par la voie composée (sonde intégrée) depuis VSCodium, et cible CMake
`flash` (`cmake --build --preset <preset> --target flash`) ; F746G : durée du flash avant/après.
Non-régression : `launch` et tâches QEMU identiques ; oracle binaire ; `lepton check` 0.

## 5. Implémentation

### 5.1 lepton-tools (`espace-projet/ep-5`)
- Schéma `greffon` : `openocd_cible` (BSP seulement ; exige `openocd` et `sonde`) ; `sonde` texte ou
  liste sans doublon (`$defs/famille_sonde`) ; liste de plus d'une sonde → `openocd_cible` exigé.
  Exemples : `greffon-bsp-nucleo-f429zi-cible.json` (valide), `invalides/bsp-sondes-sans-cible.json`,
  `invalides/bsp-cible-sans-openocd.json`. `dependentRequired` écarté au profit de `if`/`then` : le
  test des mots-clés traduits (`test_diagnostics.py`) le refusait.
- `generate.py` : `bsp_probes`, `board_runs`, `missing_probe_files` ; un lancement « Déboguer <preset>
  (carte, OpenOCD, <sonde>) » et une tâche « lepton : flasher <preset> (<sonde>) » par sonde ;
  avertissement si une interface manque au trunk. `checks.py` : `openocd_cible` contrôlé comme
  `openocd` (fichier présent). Gabarit BSP et `scion new --from` : `openocd_cible` repris.
- lepton **0.4.0** ; README, `EXIGENCES.md` §EP-5.
- Tests : 3 nouveaux dans `test_generate.py` (composition, noyau antérieur, forme antérieure) ;
  libellés mis à jour dans 3 fichiers. Rejoués sur `main` : les 3 nouveaux et les 4 adaptés échouent.
- Écart : code écrit avant les tests (comme en EP-4) ; preuve d'échec sur `main` faite ensuite.

### 5.2 Noyau et BSP (copie d'essai `essais/ep-5-copie`, branches `espace-projet/ep-5`)
Faits relevés à l'implémentation :
- Le `.gitignore` racine du noyau ignore tout répertoire `debug/` (`[Dd]ebug/`, l. 426) :
  `gdbinit-lepton` y est suivi par ajout forcé ; les 3 fichiers de sonde aussi (`git add -f`). Sans
  cela scion ne les greffe pas (filtre E1).
- H9 touche aussi les BSP QEMU an386 et an500 (ils posent la référence FTP) : **7 BSP** modifiés au
  total, et non 5 comme écrit au §4.6 (5 pour la cible, 5 pour H9, 3 pour les deux).
- OpenOCD 0.12 (Jim Tcl) : `[file dirname [info script]]` donne le répertoire du fichier en cours, chemin
  du trunk ; le `source` relatif de la cible marche (essai sans matériel).

| Dépôt | Commits |
| --- | --- |
| noyau | cc9a942 interfaces de sonde, lecteur (`openocd_cible`, `sonde`, `LEPTON_BOARD_PROBE`, `_lepton_sonde_composee`) ; cad7376 H9 (`firmware.cmake`) |
| nucleo-f429zi, nucleo-f439zi, stm32f746g-disco | cible + cfg `openocd` + manifeste 1.1.0 ; H9 |
| nucleo-wl55jc1, samd21-xplained-pro | cible + cfg `openocd` + manifeste 1.1.0 |
| qemu-mps2-an386, qemu-mps2-an500 | H9 |

### 5.3 Essais sur la copie (sans matériel)
- Configuration (5 presets carte et QEMU) : cible `flash` = `openocd -f <build>/openocd-<bsp>-<sonde>.cfg`
  (interface du trunk + cible du BSP) ; avec `LEPTON_BOARD_PROBE_SERIAL` : cfg à numéro qui source la
  cfg composée ; `LEPTON_BOARD_PROBE=jlink` sur nucleo-f429zi : erreur « sonde non admise ». Avant :
  `oracles/ep-5-avant/flash-commandes.txt`.
- H9 : références dérivées = références d'avant (f429zi → `etc/nucleo-f439zi/.boot`, f746g, qemu-mps2).
- OpenOCD sans matériel (`-c shutdown`) : 4 cfg composées et 7 cfg `openocd` réécrites lues sans
  erreur ; composition `sonde-jlink.cfg` + cible F4 lue sans erreur.
- `lepton check` (0.4.0) : code 0. `lepton generate` : lancements et tâches hors carte identiques à
  ceux de lepton 0.3.0 (13 lancements, 59 tâches), réglages et dossiers identiques ; 10 lancements et
  10 tâches carte par la voie composée.

### 5.4 Oracle (skill `lepton-oracle`, `scripts/oracle/rejouer-oracle.sh` sur la copie)
`oracles/ep-5-avant/` (avant toute écriture dans les clones de la copie) et `oracles/ep-5-apres/`,
mêmes arguments (6 presets `--qemu`, 10 `--carte`) : **tout a réussi** les deux fois.

| Preset | Sections/symboles | Empreinte | Fumée | Banc KAL | Écarts expliqués |
| --- | --- | --- | --- | --- | --- |
| 10 presets carte | identiques (`comparer-oracle.py` code 0) | différente | — | — | date de construction (comme EP-3 §5, hors date figée) |
| 6 presets QEMU | identiques (code 0) | différente | verte | an386 19/19 (embos, freertos), `-soft` 15/15, an500 18/18 | idem |
| host | — | empreintes de mklepton identiques | — | ctest hôte vert | — |

Aucun écart de section ni de symbole : la cfg OpenOCD et la référence FTP n'entrent pas dans la
construction.

## 6. Validation sur cartes (PA-E11, 2026-12-07)
Copie `essais/ep-5-copie` (noyau et BSP des branches `espace-projet/ep-5`), lepton 0.4.0 (pipx, branche),
extension 0.5.6, Cortex-Debug 1.13.0-pre6, OpenOCD 0.12.0 ; espace ouvert dans VSCodium par
l'utilisateur ; une carte branchée à la fois, sans `lepton.probeSerial`. Presets `embos`.

### 6.1 NUCLEO-F429ZI (ST-LINK/V2-1 0672FF495252717267243842, `/dev/cu.usbmodem1454303`)
- Cible CMake `flash` (session) : `openocd -f <build>/openocd-nucleo-f429zi-stlink.cfg -c "program …
  verify reset exit"` → `** Verified OK **`, 7,0 s.
- Tâche « lepton : flasher nucleo-f429zi-embos (ST-LINK) » (utilisateur) : conforme.
- « Déboguer nucleo-f429zi-embos (carte, OpenOCD, ST-LINK) » (utilisateur) : arrêt sur `main`,
  périphériques lisibles (SVD) ; serveur : `/opt/local/bin/openocd -c "gdb_port 50000" … -s <trunk>
  -f …/openocd-helpers.tcl -f <trunk>/debug/openocd/sonde-stlink.cfg
  -f <trunk>/sys/root/src/kernel/dev/bsp/nucleo-f429zi/debug/openocd-nucleo-f429zi-cible.cfg` ;
  objdump et nm de la chaîne (`armToolchainPath`), gdb `/opt/local/bin/arm-none-eabi-gdb`.
- Premier lancement de l'utilisateur fait par erreur sur « Déboguer nucleo-f439zi-embos » : conforme
  aussi sur cette carte (cible `nucleo-f439zi/…/openocd-nucleo-f439zi-cible.cfg`) ; la F439ZI n'a pas
  d'autre validation sur carte.
- Essai `openocdPath` (§2.8) : lancement d'essai sans `serverpath` →
  `Launching gdb-server: /opt/local/bin/openocd …` : `cortex-debug.openocdPath` =
  `${config:lepton.poste.openocd}` **développé** ; la forme reste telle quelle (PA-E1 « openocdPath »
  clos). Lancement d'essai retiré à la prochaine génération.

### 6.2 STM32F746G-DISCO (ST-LINK/V2-1 0671FF495351885087181231)
- Durée du flash (§4.7) : ancienne cfg de `<ROOTSTOCK>` (`board/stm32f746g-disco.cfg`) 4,8 s, adaptateur
  à 1800 kHz tout du long (le `reset-init` de la carte remplace celui de la cible) ; nouvelle, cible
  CMake `flash` (cfg composée) 5,0 s, cmake et ninja compris, adaptateur monté à 4000 kHz par le
  `reset-init` de `target/stm32f7x.cfg`. Les deux `** Verified OK **`. **Pas de ralentissement** :
  la réserve du §4.7 tombe.
- Tâche « lepton : flasher stm32f746g-disco-embos (ST-LINK) » (utilisateur) : conforme.
- « Déboguer stm32f746g-disco-embos (carte, OpenOCD, ST-LINK) » (utilisateur) : arrêt sur `main`,
  périphériques lisibles ; serveur `… -f <trunk>/debug/openocd/sonde-stlink.cfg
  -f <trunk>/sys/root/src/kernel/dev/bsp/stm32f746g-disco/debug/openocd-stm32f746g-disco-cible.cfg`.

### 6.3 NUCLEO-WL55JC1, carte B (STLINK-V3 004F003E3431510937393937)
- Cible CMake `flash` (session) : cfg composée `openocd-nucleo-wl55jc1-stlink.cfg` → `** Verified OK **`, 6,4 s.
- Tâche « lepton : flasher nucleo-wl55jc1-embos (ST-LINK) » (utilisateur) : conforme.
- « Déboguer nucleo-wl55jc1-embos (carte, OpenOCD, ST-LINK) » (utilisateur) : arrêt sur `main`,
  périphériques lisibles ; serveur `… -f <trunk>/debug/openocd/sonde-stlink.cfg
  -f <trunk>/sys/root/src/kernel/dev/bsp/nucleo-wl55jc1/debug/openocd-nucleo-wl55jc1-cible.cfg`.
- Test radio à deux cartes (cfg de la carte paire sur `LEPTON_BOARD_OPENOCD_CFG_BSP`) : non rejoué
  (une carte à la fois) ; la cfg paire source désormais la cfg composée (§4.4).

### 6.4 SAMD21 Xplained Pro (EDBG CMSIS-DAP ATML2130021800003505)
- Cible CMake `flash` (session) : cfg composée `openocd-samd21-xplained-pro-cmsis-dap.cfg`, SWD (transport
  fixé par la cible) → `** Verified OK **`, 23,0 s (EDBG, CMSIS-DAP v1 par HID).
- Tâche « lepton : flasher samd21-xplained-pro-embos (CMSIS-DAP) » (utilisateur) : conforme.
- « Déboguer samd21-xplained-pro-embos (carte, OpenOCD, CMSIS-DAP) » (utilisateur) : arrêt sur `main`,
  périphériques lisibles ; serveur `… -f <trunk>/debug/openocd/sonde-cmsis-dap.cfg
  -f <trunk>/sys/root/src/kernel/dev/bsp/samd21-xplained-pro/debug/openocd-samd21-xplained-pro-cible.cfg`.

ST-LINK (3 cartes) et CMSIS-DAP (1 carte) couverts.

### 6.5 Non-régression QEMU
- « Déboguer qemu-mps2-an386-embos (QEMU mps2-an386) » (utilisateur) : arrêt sur `main` ; serveur
  `/opt/local/bin/qemu-system-arm -cpu cortex-m4 -machine mps2-an386 … -kernel <build>/qemu-mps2-an386-embos/lepton.elf`.
- Lancements et tâches QEMU de l'espace : identiques à ceux de lepton 0.3.0 (§5.3) ; fumée et banc KAL
  verts (§5.4).

## 7. Propositions pour le PA-E11, second temps (non validées)
1. Rapport accepté : critères de l'étape atteints (§5 et §6). Écarts : code avant tests (§5.1) ;
   7 BSP touchés et non 5 (§5.2) ; fichiers de sonde du noyau ajoutés par `git add -f` (§5.2) ;
   F439ZI validée par un lancement fait par erreur sur la carte F429ZI (§6.1).
2. Publication (PA-P), dans l'ordre du §4.6 :
   (a) lepton-tools : commit de fin de session, fusion `--no-ff` d'`espace-projet/ep-5` dans `main`,
   push de `main` ;
   (b) noyau : branche `espace-projet/ep-5` rapatriée de la copie par `fetch` dans le clone de
   `<ROOTSTOCK>`, fusion `--no-ff` dans `master`, push ;
   (c) 7 BSP : idem, un par un ;
   (d) `<ROOTSTOCK>` : `scion graft` (fichiers nouveaux), `lepton generate`, `lepton check` 0 ;
   pipx depuis `main`.
3. Essais : `essais/ep-5-copie` supprimé par `scripts/supprimer-essai.sh` après la publication.
4. Hors-plan : H1 mis à jour (sonde `jlink` = OpenOCD libellé J-Link ; interface `sonde-jlink.cfg`
   prête, non validée ; ajout de `jlink` à la liste `sonde` d'un BSP quand une sonde sera validée) ;
   H9 fait ; H10 ajouté (serveurs `stlink`, `pyocd`, `stutil`, `bmp`, `pe`).
