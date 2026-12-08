# Exigences modifiées par le chantier « espace-projet »

Décision T9 (PA-E2, 2026-11-27) : les exigences et l'interface du chantier ENV que ce chantier
amende sont consignées ici ; `doc/devenv/` n'est pas modifié. Références : `doc/devenv/SPECIFICATION.md`
(exigences), `doc/devenv/rapports/env-8-interface.md` (interface de lepton, sections d'amendements),
`doc/devenv/DEVENV-STATUS.md` §Décisions. Une ligne par amendement : décision, avant, après.

## EP-1 — Greffon de type `projet` (lepton 0.2.0)

Rapport : `rapports/ep-1-type-projet.md`. Décision : PA-E2 (`STATUS.md` §Décisions).

| Réf. amendée | Avant | Après |
| --- | --- | --- |
| GRF-2, `schemas/greffon.schema.json` | types `noyau`, `famille`, `bsp`, `application`, `bibliotheque` ; manifeste sous `sys/root/src/<destination>/` | type `projet` ajouté : manifeste `scion/sys/user/<nom>/lepton-greffon.json`, champs `nom`, `type`, `version`, `description` seuls ; non lu par le lecteur CMake du noyau (son `GLOB` ne couvre que `sys/root/src/`) |
| GRA-1, interface §3.2 (`seed new`) | graine `depots/lepton-seed/<nom>` ou `--seed-repo` ; greffon local `lepton@project-<projet>` (version `*`) = `project/` du dépôt de la graine ; `--mkconf` requis | greffon projet **créé** (dépôt git propre `--project-repo DIR`, défaut `<rootstock>/depots/lepton-project/<nom>`, version `*`, clé `lepton@project-<nom>`, commit initial) ou **désigné** (`--origin <nom>=LOCATION[@VERSION][:PATH]`, type `projet` et nom `<nom>` exigés) ; `--mkconf` requis sauf greffon désigné qui fournit `sys/user/<nom>/etc/mkconf_<nom>.xml` ; `--project-repo` et `--origin <nom>` exclusifs ; nom du projet distinct du noyau et du BSP |
| GRA-2, `schemas/graine.schema.json` | aucun champ ne désigne le porteur des fichiers du projet | le greffon projet est le greffon de type `projet` de nom `projet.nom` (pas de nouvelle clé) ; `check` : absent → « greffon projet « <nom> » non greffé (GRA-2) » ; autre greffon `projet` greffé → anomalie |
| CFG-1, O5, interface §11 (XML du projet) | `<graine>/project/scion/sys/user/<projet>/etc/mkconf_<projet>.xml` | `<greffon projet>/scion/sys/user/<projet>/etc/mkconf_<projet>.xml` ; chemin dans le trunk inchangé ; avertissement de `check` « XML fourni par un greffon partagé, pas par le greffon projet » |
| CFG-6, interface §3.10 (`generate`) | `CMakeUserPresets.json` dans `project/scion/` de la graine ; clé du projet omise des dossiers « git · … » | `CMakeUserPresets.json` à la racine `scion/` du greffon projet, rappel de commit dans son dépôt ; dossier « git · <nom> » ajouté (dépôt distinct, IDE-2) ; `files.exclude` inchangé (`project/scion` retiré à EP-4) |
| GRA-5, interface §3.5 (`seed lock`) | clé du projet exclue du verrou (dépôt de la graine) | greffon projet figé comme les autres (son commit) ; un greffon projet modifié non commité rend la graine non figeable |
| GRA-4, interface §3.4 (`seed remove`) | noyau et BSP refusés | greffon projet refusé aussi (« est le greffon projet de la graine ») |
| GRA-6, interface §3.3 (`seed status`) | rôle « projet » par égalité de clé avec `lepton@project-<projet>` ; nom affiché `project-<projet>` | rôle « projet » d'après le type du manifeste ; nom affiché = nom du manifeste ; `stem` = racine `scion/` du greffon projet |
| PA-19 C d'ENV-16, interface §3.9 et §16 (graine de référence) | « ni `lepton-graine.json` ni `project/` » ; graine avec `project/` sans manifeste : anomalie « manifeste de graine absent » | « pas de `lepton-graine.json` » (C4) ; messages « (pas de lepton-graine.json) » |
| T8 (régime de référence avec greffon projet) | — | `generate` n'écrit aucun `CMakeUserPresets.json` ; refus de PA-23 inchangés (dont `seed mkconf import`) ; `seed status` : rôle « projet » |
| Ancien format | — | graine dont le dépôt contient `project/` : refusée par toute commande qui découvre le rootstock, code 1, « graine à l'ancien format » ; procédure manuelle au `README.md` |
| INS-6 (`lepton --version`) | 0.1.0 | 0.2.0 |

## EP-3 — Greffon `lepton-original-tree-project` (lepton 0.2.1)

Rapport : `rapports/ep-3-lepton-basic.md`. Décision : PA-E6 (`STATUS.md` §Décisions).

| Réf. amendée | Avant | Après |
| --- | --- | --- |
| GRA-1, interface §3.2 (`seed new --mkconf`), D29 de PA-123 d'ENV-68 | relatif au trunk, ou absolu sous le trunk du rootstock créé (ramené au trunk) ; ailleurs : refus « hors du trunk » | en plus : absolu (ou `~/…`) sous le `trunk/` d'un **autre rootstock scion** (ancêtre `trunk` dont le parent porte `.scion.rootstock.signature`, chemin non résolu) : XML et `src_file` lus dans ce trunk, copiés dans le greffon projet comme avant ; manifeste de graine contrôlé avec `sys/user/<nom>/etc/mkconf_<nom>.xml` ; ailleurs (dont un clone) : refus « hors du trunk … et du trunk de tout autre rootstock » |
| CFG-1, O5, interface §11 et §15 (`seed mkconf import PATH`) | relatif au trunk, ou absolu sous le trunk ; sinon refus | même règle que `seed new --mkconf` ; message « copie de <chemin absolu> » quand le XML vient d'un autre rootstock |
| XML de référence des cartes portées | `sys/user/tauon-basic/etc/mkconf_tauon_basic_<carte>.xml` du noyau | `sys/user/lepton-basic/etc/mkconf_tauon_basic_<carte>.xml`, greffon projet `lepton-basic` de la graine de référence (`lepton-distribution/lepton-original-tree-project`, clé `project-lepton-basic`) ; presets du noyau en conséquence |
| INS-6 (`lepton --version`) | 0.2.0 | 0.2.1 |

## EP-4 — `lepton generate` portable et fichier de poste (lepton 0.3.0, extension 0.5.6)

Rapport : `rapports/ep-4-generation.md`. Décision : PA-E8 (`STATUS.md` §Décisions).

| Réf. amendée | Avant | Après |
| --- | --- | --- |
| NF-3, interface §3.10 (`generate`) | outils hôtes résolus par le PATH à chaque génération, figés en chemins absolus dans les réglages, `tasks` et `launch` | outils lus dans le fichier de poste du greffon projet (`lepton-poste.json`), les nécessaires absents détectés dans le PATH et ajoutés ; sans greffon projet greffé : PATH à chaque génération (T11) ; valeurs dans le seul bloc `lepton.poste.<outil>`, citées par `${config:lepton.poste.<outil>}` ; outil introuvable : code 2, rien d'écrit |
| IDE-2 à IDE-4, DBG-1 à DBG-5, TST-1 (contenu de l'espace) | chemins absolus du rootstock (`cwd`, ELF, cfg OpenOCD, SVD, sorties mklepton, `-C`, `fileLocation`, `cmake.copyCompileCommands`, `clangd.arguments`) | `${workspaceFolder:trunk}` (tâches, `launch`, CMake Tools), `${workspaceFolder}` (clangd, vscode-xml) ; chemins absolus restants : bloc `lepton.poste.*`, `lepton.probeSerial`, dossier d'un dépôt hors du rootstock |
| CFG-7 (schémas de l'espace) | `json.schemas` et `xml.fileAssociations` vers les schémas du paquet installé (venv) | schémas copiés dans `<rootstock>/.lepton/schemas/` ; `json.schemas` relatif au fichier d'espace (`./.lepton/schemas/…`), `lepton-poste.json` associé à `poste.schema.json` ; XML par `${workspaceFolder}/../.lepton/schemas/mklepton.xsd` ; `json.validate.enable: false` inchangé |
| Fichier de poste (nouveau, C5 (a), T1) | — | `scion/sys/user/<nom>/lepton-poste.json` du greffon projet ; schéma `schemas/poste.schema.json` (`version` 1, `outils` : `chaine`, `gdb`, `cmake`, `ctest`, `clangd`, `qemu`, `openocd`, `lepton`, chemins absolus ou `~/…`) ; `.gitignore` du greffon et `scion/.scion/.scion.ignored.grafted` (écrits par `seed new` pour le greffon créé, par `generate` s'ils manquent) ; un fichier par rootstock et par projet |
| GRA-1, interface §3.2 (`seed new`) | greffon projet créé : manifeste | en plus : `.gitignore` et déclaration de scion du fichier de poste, dans le commit initial ; le fichier lui-même est créé au premier `generate` |
| GRF-5, interface §3.9 (`check`) | manifestes, graine, XML | en plus : fichier de poste du greffon projet, s'il existe, validé par son schéma, désigné par le trunk |
| Interface (nouvelle commande) | — | `lepton poste init [--force] [--clangd PATH]` : crée le fichier de poste par détection ; existant : refus sans `--force` ; aucun greffon projet : refus |
| `generate --clangd` | clangd de l'espace pour cette génération | écrit dans le fichier de poste (`outils.clangd`) |
| CFG-6, `files.exclude` | `project/scion` (ancien format) | retiré (H8) |
| `SCION_MIN_VERSION` | (0, 6, 2, 0) | (0, 6, 4, 0) (déclaration des ignorés greffés, EP-2) |
| INS-6 (`lepton --version`) | 0.2.1 | 0.3.0 |
| Extension | `clangd.arguments` lu tel quel (`--compile-commands-dir`) ; 0.5.5 | `${workspaceFolder}` et `${workspaceFolder:<nom>}` développés pour la relance de clangd ; réglages `lepton.poste.*` déclarés ; 0.5.6 |

## EP-5 — Débogage : sonde et cible OpenOCD composées (lepton 0.4.0)
Rapport : `rapports/ep-5-debogage.md`. Décisions : PA-E10 (`STATUS.md` §Décisions).

| Réf. amendée | Avant | Après |
| --- | --- | --- |
| GRF-3 (champ `sonde`) | une famille (`stlink`, `jlink`, `cmsis-dap`), jamais lue par `generate` | une famille ou la liste des familles admises, la première étant la sonde du cfg `openocd` (sonde intégrée) ; plus d'une sonde : `openocd_cible` obligatoire |
| GRF-3 (configuration OpenOCD) | `openocd` : cfg complet de la carte (interface et cible) | en plus, `openocd_cible` (facultatif) : cfg de la cible seule ; `openocd` reste le cfg complet, lu par les lecteurs antérieurs ; interface d'une sonde : `debug/openocd/sonde-<famille>.cfg` du noyau |
| DBG-3, IDE-3 (contenu de l'espace) | un lancement « Déboguer <preset> (carte, OpenOCD) » et une tâche « lepton : flasher <preset> » par configuration carte, cfg `openocd` | un lancement « Déboguer <preset> (carte, OpenOCD, <sonde>) » et une tâche « lepton : flasher <preset> (<sonde>) » par sonde admise ; BSP à `openocd_cible` : interface du noyau puis cible, sonde intégrée comprise ; interface absente du trunk : avertissement, première sonde par le cfg `openocd` ; sonde `jlink` : serveur OpenOCD (jamais `servertype: jlink`, H1) ; choix de la sonde : liste de lancement ou de tâches de VSCodium |
| Construction (lecteur CMake du noyau) | `LEPTON_BOARD_OPENOCD_CFG` = cfg `openocd`, ou cfg générée avec `adapter serial` | `LEPTON_BOARD_PROBE` (défaut : première sonde du BSP) ; BSP à `openocd_cible` : cfg composée générée (interface + cible) dans `LEPTON_BOARD_OPENOCD_CFG_BSP`, base de `LEPTON_BOARD_OPENOCD_CFG` |
| Tests réseau (`board.net`, `net.ping_ftpd`) | référence FTP posée par le BSP (`LEPTON_NET_TEST_FTP_REFERENCE`, chemin du greffon projet de la graine de référence) | dérivée par le noyau du XML utilisé (`src_file` de l'entrée de `LEPTON_NET_TEST_FTP_FILE`) quand le BSP ne la pose pas ; lignes retirées des BSP (H9) |
| INS-6 (`lepton --version`) | 0.3.0 | 0.4.0 |

## EP-6 — Sondes par carte (lepton 0.5.0, extension 0.6.0)

Décisions : `STATUS.md` §Décisions, PA-E12 ; rapport `rapports/ep-6-sondes.md`.

| Réf. amendée | Avant | Après |
| --- | --- | --- |
| Fichier de poste (`poste.schema.json`) | `version`, `outils` | en plus, `cartes` (facultatif) : `{<carte>: {serie, bsp: [...], sonde?}}` ; `version` reste 1 |
| DBG-3, IDE-3 (contenu de l'espace) | numéro de série unique de l'espace (`lepton.probeSerial`, `--probe-serial`) pour toutes les configurations carte | par sonde admise, un lancement et une tâche « flasher » par carte du fichier de poste, numéro fixé (`echo` puis `adapter serial`) ; sans carte : `--probe-serial` de l'espace (surcharge gardée), sinon `adapter serial ${input:lepton-sonde-<bsp>-<sonde>}` servi par la commande `lepton.choisirSonde` de l'extension (`inputs` de `launch` et `tasks`) |
| Construction (lecteur CMake du noyau) | numéro par `-DLEPTON_BOARD_PROBE_SERIAL` seulement | `LEPTON_BOARD_PROBE_SERIAL` prioritaire ; sinon première carte du BSP pour la sonde retenue dans `LEPTON_POSTE_SONDES` (défaut `<trunk>/../.lepton/sondes.cmake`, écrit par `lepton generate`, dépendance de configuration) ; sinon première sonde trouvée ; `LEPTON_BOARD_PROBE_SERIALS` (numéro retenu, puis les autres cartes du BSP) offert aux tests |
| Test radio du BSP `nucleo-wl55jc1` | carte paire par `LEPTON_RADIO_PEER_STLINK_SERIAL` | vide : seconde carte de `LEPTON_BOARD_PROBE_SERIALS` |
| Commandes (NF-1) | — | `lepton probe list [--json] [--sonde S]`, `lepton probe set CARTE --bsp B[,B…] [--serie N] [--sonde S]`, `lepton probe unset CARTE` ; codes 0 / 1 (2 : hôte non pris en charge, `ioreg` en échec) |
| INS-6 (`lepton --version`) | 0.4.0 | 0.5.0 |

## EP-7 — Trunk déjà incohérent, répertoire vide (lepton 0.5.1)

Décisions : `STATUS.md` §Décisions, PA-E14 ; rapport `rapports/ep-7-lepton.md`.

| Réf. amendée | Avant | Après |
| --- | --- | --- |
| FIC-3 (contrôle final des commandes qui écrivent : `seed add`, `remove`, `replace`, `mkconf import`, `lock --restore`, `file …`, `dir …`, `graft`, `generate`) | contrôle après l'opération seulement ; trunk incohérent : erreur « trunk incohérent après l'opération », code 1, suite sautée, que l'incohérence soit antérieure ou non | relevé avant l'opération, avertissement s'il est incohérent ; anomalie nouvelle : erreur « opération faite, mais elle a rendu le trunk incohérent » (nouvelles, puis antérieures), code 1, suite sautée ; antérieures seules : commande menée à son terme, dernière ligne `lepton: attention: opération faite ; trunk déjà incohérent avant elle, sans anomalie nouvelle`, code 1 ; trunk réparé : « trunk de nouveau cohérent », code 0 ; trunk cohérent : inchangé |
| Action d'un lien cassé (contrôle final, `lepton check`) | `lepton graft` | lien vers le clone absent d'un greffon : `lepton seed remove <nom>, puis lepton seed add <nom> LOCATION` ; autre lien cassé : `lepton graft` |
| `seed remove` d'un greffon déclaré sans clone (D37) | répertoire `depots/<shelf>/<préfixe>-<nom>/` vide laissé | clone attendu et parents vides retirés par `rmdir` jusqu'à `depots/` exclu (« répertoire vide retiré : … ») ; non vide : laissé (« … laissé : non vide ») |
| INS-6 (`lepton --version`) | 0.5.0 | 0.5.1 |
