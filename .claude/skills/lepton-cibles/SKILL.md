---
name: lepton-cibles
description: Construire Lepton, l'exécuter sous QEMU (mps2-an386, mps2-an500), le flasher et le déboguer sur NUCLEO-F429ZI, NUCLEO-WL55JC1 (cœur M4), STM32F746G-DISCO et SAMD21 Xplained Pro depuis l'hôte macOS Intel ou Debian ; choisir la sonde quand plusieurs cartes sont branchées (lepton probe). Utiliser pour toute construction, test de fumée, lancement du banc KAL, écriture flash ou session GDB.
---

# Construire, exécuter, flasher, déboguer

Les commandes de ce fichier reprennent celles du portage, relevées en ENV-2
(`doc/devenv/rapports/env-2-outillage.md`, `env-2-cartes.md`). Chemins de source relatifs à
`scion/` du clone noyau. Toute valeur absente : la relever dans le dépôt, ne jamais la deviner.

## Construire

```bash
cmake -S <ROOTSTOCK>/trunk --list-presets
cmake -S <ROOTSTOCK>/trunk -B <ROOTSTOCK>/build/<preset> --preset <preset>
cmake --build <ROOTSTOCK>/build/<preset>
```
Les presets fixent eux-mêmes le répertoire `${sourceDir}/../build/<preset>` = `<ROOTSTOCK>/build/<preset>`
(`CMakePresets.json:13`). Le preset `host` (mklepton hôte, `<ROOTSTOCK>/build/host/mklepton`) est
prérequis de tout preset croisé (`CMakePresets.json:37`). embOS : `source <clone>/scripts/lepton-env.sh`
(exporte `LEPTON_EMBOS_ROOT` ; sans variable définie, défaut silencieux
`<rootstock>/third_party/embos/cortexm-gcc/5.20.0.0` : pour un rootstock d'essai, la définir d'abord,
par exemple `~/lepton/third_party/embos/cortexm-gcc/5.20.0.0` ; VM : ORCHESTRATION §2bis, « Variables
d'environnement »). Avant tout `ctest` à la main : `export PYTHONDONTWRITEBYTECODE=1`.
Répertoire de construction neuf pour un oracle : `scripts/supprimer-essai.sh ~/lepton/build/<preset>`
avant (enveloppe autorisée par `.claude/settings.json`, ENV-54 ; `rm -rf` direct reste jugé par le
classifieur ; `rejouer-oracle.sh` vide lui-même ses répertoires).
Jamais de répertoire de construction dans le trunk.

| Cible | Preset | Exécutable |
| --- | --- | --- |
| QEMU `mps2-an386` | `qemu-mps2-an386-embos`, `-embos-soft`, `-freertos`, `-freertos-soft` | `<ROOTSTOCK>/build/<preset>/lepton.elf` |
| QEMU `mps2-an500` | `qemu-mps2-an500-embos`, `qemu-mps2-an500-freertos` | `<ROOTSTOCK>/build/<preset>/lepton.elf` |
| NUCLEO-F429ZI | `nucleo-f429zi-embos`, `nucleo-f429zi-freertos` (BSP `nucleo-f429zi`, ENV-6) ; `nucleo-f439zi-*` (même carte) | `<ROOTSTOCK>/build/<preset>/lepton.elf` |
| NUCLEO-WL55JC1 (M4) | `nucleo-wl55jc1-embos`, `nucleo-wl55jc1-freertos` (ABI soft) | `<ROOTSTOCK>/build/<preset>/lepton.elf` |
| STM32F746G-DISCO | `stm32f746g-disco-embos`, `stm32f746g-disco-freertos` | `<ROOTSTOCK>/build/<preset>/lepton.elf` |
| SAMD21 Xplained Pro | `samd21-xplained-pro-embos`, `samd21-xplained-pro-freertos` | `<ROOTSTOCK>/build/<preset>/lepton.elf` |

<!-- Sources : CMakePresets.json (presets par nom) ; cmake/components/firmware.cmake (lepton.elf,
     lepton.bin et lepton.hex par objcopy, lepton.map, lepton.occupation.txt : flash/RAM par
     bibliothèque ; tests/kal/kal_bench.elf) ; cibles kernel, lib, sbin, bin, bsp. -->

## QEMU

```bash
qemu-system-arm -M mps2-an386 -kernel <ROOTSTOCK>/build/<preset>/lepton.elf -nographic -monitor none -serial stdio -serial file:<tmp>/uart1.log
```
<!-- Source : tests/smoke_lsh.py (commande QEMU de --transport qemu) ; qemu-system-arm = /opt/local/bin (MacPorts). -->
Test de fumée : attendre l'invite `lepton#<n>$ `, taper `uname -a` (doit contenir
`cortexM4-qemu-mps2-an386`), conserver la console complète. Automatisé :
`ctest --preset <preset> -L smoke` (test `smoke.lsh` de `cmake/components/firmware.cmake`).
Banc KAL : `ctest --preset <preset> -L kal` (`tests/kal/CMakeLists.txt`, `ci/run.sh`, étape « banc
KAL »). Nombre de tests relevé en EP-3 et EP-8 : macOS an386 19 (hard), 15 (soft), an500 18 ;
Debian un de plus (`net.ping_ftpd`, Linux seulement) : 20, 16, 19. Un test isolé :
`qemu-system-arm -M mps2-an386 -kernel <build>/tests/kal/kal_bench.elf -nographic -monitor none -serial null -semihosting-config enable=on,target=native,arg=kal_bench,arg=<T>`
(variable `kal_run` de `tests/kal/CMakeLists.txt`).
Débogage : QEMU avec `-s -S`, puis `arm-none-eabi-gdb <elf>` (Debian : `gdb-multiarch`) et
`target remote :1234`.

## Cartes réelles

Écriture flash : uniquement après autorisation de l'utilisateur pour la session (PA-11 ou point
d'arrêt de l'étape). Vérifier d'abord quelle carte est branchée :
```bash
openocd -f <cfg> -c "init; targets; shutdown"
```

Fichiers OpenOCD (EP-5) : une cfg d'**interface** par famille de sonde, dans le noyau
(`<trunk>/debug/openocd/sonde-stlink.cfg`, `sonde-cmsis-dap.cfg`, `sonde-jlink.cfg` — ce dernier non
validé) ; une cfg de **cible** par BSP (champ `openocd_cible` du manifeste,
`<BSP>/debug/openocd-<bsp>-cible.cfg`). La forme composée est la règle :
`openocd -f <trunk>/debug/openocd/sonde-<sonde>.cfg -f <BSP>/debug/openocd-<bsp>-cible.cfg`.
La cfg complète du champ `openocd` (`openocd-<bsp>.cfg`, sonde intégrée + `source` de la cible)
reste pour les lecteurs anciens. Champ `sonde` du BSP : une famille ou une liste, la première étant
la sonde intégrée.

| Carte | Sonde, cfg de cible | Console série (relevée en EP-6, 2026-12-07, cinq cartes branchées) |
| --- | --- | --- |
| NUCLEO-F429ZI | ST-LINK/V2-1 ; `<BSP>/debug/openocd-nucleo-f429zi-cible.cfg` | `/dev/cu.usbmodem14303`, 115200 8N1 |
| STM32F746G-DISCO | ST-LINK/V2-1 ; `…/stm32f746g-disco/debug/openocd-stm32f746g-disco-cible.cfg` | `/dev/cu.usbmodem1454303` |
| NUCLEO-WL55JC1 (cœur M4 uniquement) | STLINK-V3 ; `<BSP-WL>/debug/openocd-nucleo-wl55jc1-cible.cfg` | carte A `/dev/cu.usbmodem14603`, carte B `/dev/cu.usbmodem1454403` |
| SAMD21 Xplained Pro | EDBG (CMSIS-DAP) ; `…/samd21-xplained-pro/debug/openocd-samd21-xplained-pro-cible.cfg` | `/dev/cu.usbmodem145102` |

Les ports suivent la topologie USB : les relever à chaque banc (`lepton probe list`).

### Choisir la sonde (EP-5, EP-6)

Plusieurs cartes branchées : une cfg sans numéro prend la première sonde trouvée, d'un autre modèle
compris (relevé EP-6 : avec les STLINK-V3 branchés, les cfg F429ZI et F746G tombent toujours sur un
WL55 et échouent sur l'IDCODE). Toujours désigner la carte.

**Cartes du poste** (source unique des numéros) : bloc `cartes` du fichier de poste
`scion/sys/user/<projet>/lepton-poste.json` du greffon projet (non versionné), tenu par `lepton probe` :
```bash
lepton probe list [--json] [--sonde stlink|cmsis-dap|jlink]  # sondes connectées : type, numéro, port, carte
lepton probe set <carte> --bsp <bsp>[,<bsp>…] [--serie <n°>] [--sonde <s>]   # puis régénère
lepton probe unset <carte>                                                    # puis régénère
```
`<carte>` : minuscules, chiffres, tirets (ex. `f429zi`, `wl55-a`, `wl55-b`, `f746g`, `samd21`) ;
`--serie` par défaut : la seule sonde compatible connectée ; identification par VID:PID, jamais par
le nom USB. Codes 0 / 1 (2 : hôte non pris en charge, `ioreg` en échec). `lepton generate` écrit
`<rootstock>/.lepton/sondes.cmake` (en-tête seul sans carte), lu par le noyau.

**Construction** (lecteur `_lepton_sonde_cfg` du noyau), numéro par ordre de priorité :
1. `-DLEPTON_BOARD_PROBE_SERIAL=<n°>` (bancs, noyau sans lepton ; ancien nom
   `LEPTON_BOARD_STLINK_SERIAL` du WL55 accepté avec avertissement `DEPRECATION`) ;
2. première carte du BSP pour la sonde retenue dans `LEPTON_POSTE_SONDES` (défaut
   `<trunk>/../.lepton/sondes.cmake` ; le fichier change : reconfiguration) ;
3. aucun : cfg sans numéro, première sonde trouvée.
Sonde : `-DLEPTON_BOARD_PROBE=<famille>` (défaut : première du champ `sonde` ; hors de la liste :
erreur). Cfg générées : `<build>/openocd-<bsp>-<sonde>.cfg` (composée, interface + cible) et, avec
un numéro, `<build>/openocd-<bsp>.cfg` (annonce « Lepton : sonde demandée <n°> (carte <carte>,
fichier de sondes du poste) », `source` de la composée, `adapter serial <n°>`), utilisées par la cible
`flash`, la fumée, le banc KAL et les tests de greffon. `LEPTON_BOARD_PROBE_SERIALS` : numéro retenu,
puis les autres cartes du BSP (tests à deux cartes). Numéro faux : OpenOCD s'arrête (code 1 ;
ST-LINK `Error: open failed`, CMSIS-DAP `unable to find a matching CMSIS-DAP device`), sans prendre
une autre sonde.

**Éditeur** (`lepton generate`, extension 0.6.1) : par configuration carte et par sonde admise, un
lancement « Déboguer <preset> (<carte>, OpenOCD, <sonde>) » et une tâche « lepton : flasher <preset>
(<carte>, <sonde>) » par carte du poste, numéro fixé (`echo` puis `adapter serial`). Sans carte : le
lancement « (carte, OpenOCD, <sonde>) » demande la sonde au lancement (commande
`lepton.choisirSonde`, sans question s'il n'y en a qu'une du type ; « Mémoriser pour <bsp> » appelle
`lepton probe set`). Surcharge (PA-E12 (4)) : `lepton generate --probe-serial <n°>` ou
`lepton.probeSerial` de l'espace remplacent ce choix pour les seules configurations sans carte ;
`lepton.probeSerial` est déclaré par l'extension depuis 0.6.1 (portée `window`) : il se pose dans
l'onglet *Espace de travail* de l'éditeur des Paramètres (ou dans le JSON de l'espace), jamais dans
*Utilisateur* (`lepton generate` ne le lit que dans le fichier d'espace), puis `lepton generate`.
Les cartes du poste gardent leur numéro.

Sondes du banc (numéros relevés en ENV-45, inchangés en EP-6 ; `doc/devenv/DEVENV-STATUS.md`
§Emplacements) :

| Carte | Sonde | N° |
| --- | --- | --- |
| NUCLEO-F429ZI | ST-LINK/V2-1 | 0672FF495252717267243842 |
| STM32F746G-DISCO | ST-LINK/V2-1 | 0671FF495351885087181231 |
| SAMD21 Xplained Pro | EDBG (CMSIS-DAP) | ATML2130021800003505 |
| NUCLEO-WL55JC1 A | STLINK-V3 | 002700253431510837393937 |
| NUCLEO-WL55JC1 B | STLINK-V3 | 004F003E3431510937393937 |

<!-- <BSP> = sys/root/src/kernel/dev/bsp/nucleo-f429zi, <BSP-WL> = sys/root/src/kernel/dev/bsp/nucleo-wl55jc1,
     relatifs au trunk (champs openocd et openocd_cible du manifeste, ENV-6, EP-5). Sources :
     doc/espace-projet/rapports/ep-5-debogage.md §4, §6 ; ep-6-sondes.md §1.4, §4, §6 ;
     doc/espace-projet/EXIGENCES.md §EP-5, §EP-6 ;
     cmake/lepton_greffons.cmake du noyau (_lepton_sonde_cfg, cfg générées, ENV-45, EP-5, EP-6) ;
     doc/migration/validation-macos.md:26-30 (ports relevés en étape 10, à revérifier : ils
     dépendent du port USB) ; tests/smoke_lsh.py:126 (débit). Sondes : F429 ST-LINK/V2-1
     n° 0672FF495252717267243842 ; WL55 A 002700253431510837393937, B 004F003E3431510937393937
     (doc/migration/validation-nucleo-wl55jc1.md:7-10). Cible CMake équivalente : `cmake --build <build> --target flash`
     (cible flash de cmake/components/firmware.cmake). -->

Test radio entre les deux NUCLEO-WL55JC1 : `nucleo-wl55jc1.radio`, fourni par le
BSP (`<BSP-WL>/tests/`, champ `tests` ; `board.radio` du noyau jusqu'à ENV-32). Créé si
`LEPTON_BOARD_SERIAL_PORT` et `LEPTON_RADIO_PEER_SERIAL_PORT` sont posés et qu'une carte paire est
connue ; la même image est flashée sur B (`<build>/openocd-nucleo-wl55jc1-paire.cfg`, qui source la
cfg composée). Carte paire (EP-6) : `LEPTON_RADIO_PEER_STLINK_SERIAL` s'il est posé, sinon la seconde
carte du BSP dans le fichier de sondes du poste (`wl55-a` et `wl55-b` déclarées par `lepton probe set`).
Forme courante, cartes déclarées :
```bash
cmake --preset nucleo-wl55jc1-<embos|freertos> -DLEPTON_BOARD_SERIAL_PORT=<console A> \
    -DLEPTON_RADIO_PEER_SERIAL_PORT=<console B>
caffeinate -i ctest --preset nucleo-wl55jc1-<embos|freertos> -L board   # 16 tests, radio en dernier
ctest --preset nucleo-wl55jc1-<embos|freertos> -L radio                 # test radio seul
```
Sans fichier de poste : ajouter `-DLEPTON_BOARD_PROBE_SERIAL=<n° A>
-DLEPTON_RADIO_PEER_STLINK_SERIAL=<n° B>`. Journal : `<build>/board_radio.log`. Consoles : relever
par `lepton probe list` (EP-6 : A `/dev/cu.usbmodem14603`, B `/dev/cu.usbmodem1454403`).

Plusieurs sondes branchées, OpenOCD lancé à la main : une cfg sans numéro prend la première sonde
trouvée ; toujours ajouter `-c "adapter serial <n°>"` après les `-f` (ENV-11 S2, O8), ou passer
la cfg générée à numéro `<build>/openocd-<bsp>.cfg`. Console série en test :
`tests/smoke_lsh.py --transport serial --port <port> --reset-command "openocd -f <cfg> -c 'adapter serial <n°>' -c 'init; reset run; shutdown'" --expect-machine <machine>`.

Flash puis vérification :
```bash
openocd -f <cfg> -c "program <elf> verify reset exit"
```
Débogage par l'éditeur (Cortex-Debug) : l'image est écrite par `load` de gdb, sans « verified »
dans la console. Preuve du flash, en lecture seule :
`openocd -f <cfg> -c "init; reset halt; verify_image <elf>; shutdown"`. NUCLEO-F429ZI : 4 octets
`0x080001ac-af` diffèrent (bourrage d'alignement entre `.isr_vector` et `.text`, non écrit par
`load`) — attendu ; NUCLEO-WL55JC1 : aucun écart (`doc/devenv/rapports/env-12-lot6.md` §10, L6-10).
Débogage : `openocd -f <cfg>` dans un terminal, puis
depuis la racine du trunk, `arm-none-eabi-gdb -x <gdbinit de la carte> <elf> -ex "target extended-remote :3333" -ex "monitor reset halt"`
(`doc/migration/debug-gcc.md:18-19` ; ce document figé cite les chemins `debug/…` de la migration :
remplacer par ceux du BSP). gdbinit de carte : F429ZI `<BSP>/debug/gdbinit-nucleo-f439zi` ;
WL55JC1 `<BSP-WL>/debug/gdbinit-nucleo-wl55jc1` ; tous sourcent `debug/gdbinit-lepton`
(commandes communes, ENV-6 Q8).

## Vues des périphériques et des tâches (DBG-4, ENV-26)

- Périphériques : vue *XPERIPHERALS* (peripheral-viewer), SVD désigné par le BSP
  (`"svd": {"famille": "svd/<MCU>.svd"}`, fichiers dans `svd/` du greffon famille), écrit en
  `svdFile` par `lepton generate` ; pas de SVD pour QEMU.
- Tâches : onglet *xRTOS* du panneau inférieur (rtos-views), relu à chaque arrêt ; faire une
  *Pause* après le démarrage du RTOS (l'arrêt initial dans `main` précède `OS_Start`).
- FreeRTOS : taille, usage et pic de pile affichés depuis ENV-31 (`configRECORD_STACK_HIGH_ADDRESS`
  1 dans `FreeRTOSConfig.h`) ; colonne ID « ?? » attendue (`configUSE_TRACE_FACILITY` reste 0, PA-49).
- Deux sondes ou plus branchées : déclarer les cartes (`lepton probe set`) ; sinon le lancement
  sans carte demande la sonde au lancement, et une cfg sans numéro prend la première
  sonde trouvée, d'un autre modèle compris (ENV-45, EP-6 : échec sur l'IDCODE). Un OpenOCD de
  Cortex-Debug resté actif tient la sonde : l'arrêter d'abord.
- embOS : avec rtos-views 0.0.16, la liste reste vide (« No embOS threads detected ») tant que les
  variables sont au format naturel : `OS_Global.IsRunning` (`unsigned char`) est rendu `1 '\001'`
  et refusé par `isNaN`. Contournement : bouton « Enable Hex mode » de la vue VARIABLES (à l'arrêt),
  puis un nouvel arrêt (`rapports/env-26-dbg4.md` §4).

## Pièges

- NUCLEO-WL55JC1 : Lepton tourne sur le cœur M4 ; ne jamais modifier les octets d'option ni le
  démarrage du M0+.
- Hôte Mac Intel : les outils viennent de MacPorts (pas de binaires Homebrew sur Intel) ; utiliser
  ceux qui répondent à `command -v` et consignés dans `DEVENV-STATUS.md` §Versions.
- Un échec de connexion de la sonde : relever le message OpenOCD complet avant toute autre action ;
  ne pas tenter de déverrouillage ni d'effacement de masse sans accord.
- NUCLEO-F429ZI revenue de la VM (ENV-44) : Cortex-Debug échoue sur « Protocol error with Rcmd:
  FC » (`monitor reset halt`). Il arrive aussi qu'OpenOCD 0.12.0 s'arrête au `load` sur l'assertion
  `stm32f2x.c:1221`, quand la taille de flash est lue alors que le programme de flashage est encore
  en RAM.
  - Cause constatée : le `reset halt` par NRST (`srst_only`) expire (« timed out while waiting for
    target halted »), alors que le reset logiciel marche :
    `openocd -f <cfg> -c "reset_config none" -c init -c "reset halt" -c shutdown`.
  - Parade : couper l'alimentation de la carte (USB débranché 10 s), puis remesurer
    `openocd -f <cfg> -c init -c "reset halt" -c shutdown` avant de relancer l'éditeur. Ensuite,
    contrôler l'image par `verify_image`.
  - Détails : `doc/devenv/rapports/env-44-residus.md` §4.3.
