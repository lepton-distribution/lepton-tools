# État du chantier « espace-projet »

Source unique de l'état. Mis à jour en fin de chaque session (ORCHESTRATION §3).
Dernière mise à jour : 2026-12-11 — EP-10 terminée (validation Debian d'EP-9, ordre `REP10-1`,
`FIN-SUCCÈS`) ; PA-E20 et PA-E21 clos ; fin du plan (révision 3 comprise).

## Prochaine action

Aucune : plan terminé (révision 3 comprise). Une révision du plan ne se fait que sur demande de
l'utilisateur, en partant de `doc/espace-projet/HORS-PLAN.md` (points ouverts : H1 à H6, H10, H11,
H13, H18, H19).

## Étapes

| Étape | Titre | Statut | Branche(s) | Passation |
| --- | --- | --- | --- | --- |
| plan | Plan du chantier (skill `lepton-portage-instructions`) | terminée (2026-11-25) | lepton-tools `espace-projet/plan` (depuis `main` e25a414 ; fusionnée `--no-ff` dans `main`) | — |
| EP-0 | Essai VSCodium : espace ouvert par un lien du trunk ; plusieurs rootstocks | terminée (2026-11-26) | lepton-tools `espace-projet/ep-0` (depuis `main` cf34908 ; fusionnée `--no-ff` dans `main`, poussée) | `handoff/ep-0.md` |
| EP-1 | Greffon de type `projet` dans lepton | terminée (2026-11-27) | lepton-tools `espace-projet/ep-1` (depuis `main` c76612d ; fusionnée `--no-ff` dans `main`, poussée) | `handoff/ep-1.md` |
| EP-2 | scion : fichiers ignorés greffables déclarés par le greffon | terminée (2026-12-03) | lepton-tools `espace-projet/ep-2` (depuis `main` 6c02a20) ; `<SEED_SCIONS>` `espace-projet/ep-2` (depuis `master` 929c01a) ; clone noyau `espace-projet/ep-2` (depuis `master` 0c2e43e) ; toutes fusionnées `--no-ff`, poussées | `handoff/ep-2.md` |
| EP-3 | Greffon `lepton-original-tree-project` (extraction de `lepton-basic`) | terminée (2026-12-03) | lepton-tools `espace-projet/ep-3` (depuis `main` 8c725c1 ; fusionnée `--no-ff` dans `main`, poussée) ; noyau, graine `original-tree`, 5 BSP : `espace-projet/ep-3` (faite dans la copie d'essai, rapatriée par `fetch`) fusionnée `--no-ff`, poussée ; greffon : dépôt neuf, `master` | `handoff/ep-3.md` |
| EP-4 | `lepton generate` portable et fichier de poste | terminée (2026-12-03) | lepton-tools `espace-projet/ep-4` (depuis `main` f8ac507 ; fusionnée `--no-ff` dans `main`, poussée) ; greffon `lepton-original-tree-project` : `espace-projet/ep-4` (faite dans la copie d'essai, rapatriée par `fetch`) fusionnée `--no-ff` dans `master` (2d7ed5b), poussée | `handoff/ep-4.md` |
| EP-5 | Débogage : serveur et interface par configuration | terminée (2026-12-07) | lepton-tools `espace-projet/ep-5` (depuis `main` 3eb3592 ; fusionnée `--no-ff` dans `main`, poussée) ; noyau et 7 BSP : `espace-projet/ep-5` (faite dans la copie d'essai, rapatriée par `fetch`) fusionnée `--no-ff` dans `master`, poussée | `handoff/ep-5.md` |
| EP-6 | Sondes par carte | terminée (2026-12-07) | lepton-tools `espace-projet/ep-6` (depuis `main` 98afad1 ; fusionnée `--no-ff` dans `main`, poussée) ; noyau et BSP `nucleo-wl55jc1` : `espace-projet/ep-6` (faite dans la copie d'essai, rapatriée par `fetch`) fusionnée `--no-ff` dans `master`, poussée | `handoff/ep-6.md` |
| EP-7 | lepton : trunk déjà incohérent, répertoire vide (D41, D42) | terminée (2026-12-08) | lepton-tools `espace-projet/ep-7` (depuis `main` 1319fa1 ; fusionnée `--no-ff` dans `main`, poussée) | `handoff/ep-7.md` |
| EP-8 | Validation Debian groupée | terminée (2026-12-08) | lepton-tools `espace-projet/ep-8` (depuis `main` 5edea40) et `espace-projet/ep-8-debian` (VM, 9cb7437) ; fusionnées `--no-ff` dans `main`, poussées | `handoff/ep-8.md` |
| plan-2 | Révision 2 du plan : H14, H15, H16 (skill `lepton-portage-instructions`) | terminée (2026-12-08) | lepton-tools `espace-projet/plan-2` (depuis `main` 6f6ebd2 ; fusionnée `--no-ff` dans `main`, poussée) | — |
| EP-9 | Outillage : `lepton.probeSerial`, `comparer-releves.py`, ancien répertoire de l'extension (H14, H15, H16) | terminée (2026-12-11) | lepton-tools `espace-projet/ep-9` (depuis `main` 57f976f ; fusionnée `--no-ff` dans `main`, poussée) | `handoff/ep-9.md` |
| plan-3 | Révision 3 du plan : H17 (skill `lepton-portage-instructions`) | terminée (2026-12-11) | lepton-tools `espace-projet/plan-3` (depuis `main` 5a3ae25 ; fusionnée `--no-ff` dans `main`, poussée) | — |
| EP-10 | Validation Debian d'EP-9 (H17) | terminée (2026-12-11) | lepton-tools `espace-projet/ep-10` (depuis `main` 91d35fe) et `espace-projet/ep-10-debian` (VM, 3482f33, fusionnée en avance rapide dans `ep-10`) ; `ep-10` fusionnée `--no-ff` dans `main`, poussées | `handoff/ep-10.md` |

Statuts possibles : à faire, en cours, bloquée (raison), terminée (date), abandonnée (décision).

## Emplacements

Valeurs recopiées de `doc/devenv/DEVENV-STATUS.md` §Emplacements le 2026-11-25. Le reste (greffons
famille et BSP, graine de référence, sondes des cartes, SVD, clones de code tiers) s'y lit par
section.

| Clé | Valeur |
| --- | --- |
| `<LEPTON_TOOLS>` | `/Users/cle_d_anton/lepton-tools-dev/lepton-tools` |
| `<ROOTSTOCK>` | `/Users/cle_d_anton/lepton` |
| `<SEED_SCIONS>` | `/Users/cle_d_anton/lepton-tools-dev/seed.scions` |
| Clone noyau | `<ROOTSTOCK>/depots/lepton/original/master`, branche `master` |
| Graine de référence | `<ROOTSTOCK>/depots/lepton-seed.scions/original-tree`, branche `original-tree` |
| Essais du chantier | `~/lepton-tools-dev/essais/ep-<N>…` |
| Espace de travail (EP-4) | `<ROOTSTOCK>/original-tree.code-workspace` (nom inchangé) ; schémas copiés dans `<ROOTSTOCK>/.lepton/schemas/` |
| Fichier de poste (EP-4) | `<ROOTSTOCK>/depots/lepton/project-lepton-basic/master/scion/sys/user/lepton-basic/lepton-poste.json`, greffé à `trunk/sys/user/lepton-basic/lepton-poste.json`, ignoré par git |
| Greffon projet de la graine de référence (EP-3) | `lepton-distribution/lepton-original-tree-project`, clé `project-lepton-basic`, clone `<ROOTSTOCK>/depots/lepton/project-lepton-basic/master`, branche `master` ; arbre `scion/sys/user/lepton-basic/` |

## Versions

État de départ (`CADRAGE.md` §2, relevé le 2026-11-25). Les autres versions épinglées :
`doc/devenv/DEVENV-STATUS.md` §Versions épinglées. Une étape qui change une version l'écrit ici.

| Élément | Valeur de départ | Changé par |
| --- | --- | --- |
| lepton-tools | `main` e25a414 = `origin/main` | |
| seed.scions | `master` 929c01a, tag 0.6.3.4 | EP-2 : `master` **c445a8f**, tag **0.6.4.0** (422facd), poussés le 2026-12-03 |
| Graine `original-tree` | 15740f9 (14 entrées) | EP-3 : **057c0e5** (15 entrées, + `project-lepton-basic`), poussée le 2026-12-03 |
| BSP (7) | an386 10a8889, an500 e98a482, f429zi b9fe2bf, f439zi 314f91b, f746g 6266908 ; wl55jc1 4d7cf80, samd21 f3cffa2 | EP-6 : wl55jc1 **deb2da4** (test radio : carte paire du fichier de sondes ; manifeste 1.2.0), poussé le 2026-12-07. EP-5 : f429zi **6619f84**, f439zi **8617061**, wl55jc1 **0e4d3d7**, f746g **e367b0a**, samd21 **d615d55** (cible OpenOCD seule, `openocd_cible`, manifestes 1.1.0), an386 **6e205f0**, an500 **bbe4392** (H9), poussés le 2026-12-07. EP-3 : an386 **8d751c7**, an500 **c5f067a**, f429zi **3110154**, f439zi **2ba6c2c**, f746g **a5985dd** (`LEPTON_NET_TEST_FTP_REFERENCE`), poussés le 2026-12-03 |
| Greffon `lepton-original-tree-project` | — | EP-3 : `master` **4e48148**, créé et poussé le 2026-12-03 (public, MPL-2.0) ; EP-4 : `master` **2d7ed5b** (manifeste 1.0.1, `.gitignore`, `.scion.ignored.grafted`), poussé le 2026-12-03 |
| Clone noyau | `master` 0c2e43e | EP-6 : `master` **4665d75** (`LEPTON_POSTE_SONDES`, `LEPTON_BOARD_PROBE_SERIALS`), poussé le 2026-12-07 ; EP-5 : `master` **4b908d2** (interfaces `debug/openocd/sonde-*.cfg`, `openocd_cible` et `LEPTON_BOARD_PROBE` dans le lecteur, H9), poussé le 2026-12-07 ; EP-2 : `master` **8195cfd** (`SCION_REF` 0.6.4.0), poussé le 2026-12-03 ; EP-3 : `master` **aaf650f** (15 fichiers repris, `tauon-basic` à 36 fichiers), poussé le 2026-12-03 ; aucun tag, `ver.h` 4.10.0.2 |
| scion | 0.6.3.4 (Mac) | EP-2 : **0.6.4.0** ; pipx réinstallé depuis le tag le 2026-12-03, 10 modules identiques ; `SCION_REF` 0.6.4.0 (lepton-tools, noyau) ; `SCION_MIN_VERSION` (0, 6, 2, 0), relevé en EP-4 à **(0, 6, 4, 0)** ; VM : **0.6.4.0** (EP-8, `install-debian.sh` depuis le tag, 2026-12-08) |
| lepton | 0.1.0 | EP-7 : **0.5.1** (trunk déjà incohérent : avis de fin de commande, D41 ; répertoire vide retiré, D42) ; pipx réinstallé depuis `main` le 2026-12-08. EP-6 : **0.5.0** (cartes du fichier de poste, `lepton probe`, `.lepton/sondes.cmake`, choix au lancement) ; pipx réinstallé depuis `main` le 2026-12-07. EP-5 : **0.4.0** (`openocd_cible`, `sonde` en liste, lancement et tâche par sonde) ; pipx réinstallé depuis `main` le 2026-12-07. EP-4 : **0.3.0** (espace portable, fichier de poste, `lepton poste init`) ; pipx réinstallé depuis `main` le 2026-12-03. EP-3 : **0.2.1** (`--mkconf` et `seed mkconf import` depuis le trunk d'un autre rootstock) ; pipx réinstallé depuis `main` le 2026-12-03. EP-1 : **0.2.0** (greffon de type `projet`, ancien format refusé) ; pipx réinstallé depuis `espace-projet/ep-1` c1aa189 le 2026-11-27, 18 modules, modèles et schémas identiques au dépôt ; VM : **0.5.1** (EP-8, pipx depuis `espace-projet/ep-8` ca1a57c, 20 modules identiques ; `venv-test` réinstallé de 0.1.0 à 0.5.1 éditable, 2026-12-08) |
| Extension Lepton | 0.5.4 | EP-9 : **0.6.1** (`lepton.probeSerial` déclaré, portée `window`) ; `extension/dist/lepton-0.6.1.vsix`, installé par `codium --install-extension … --force` le 2026-12-11 (répertoire 0.6.0 retiré par VSCodium au lancement). EP-6 : **0.6.0** (`lepton.choisirSonde`) ; `extension/dist/lepton-0.6.0.vsix`, installé le 2026-12-07. EP-4 : **0.5.6** (`${workspaceFolder}` de `--compile-commands-dir` développé, réglages `lepton.poste.*`) ; `extension/dist/lepton-0.5.6.vsix`, installé le 2026-12-03. EP-1 : **0.5.5** (libellé de `seed mkconf import`, PA-E3) ; `extension/dist/lepton-0.5.5.vsix`, installé par `codium --install-extension … --force` le 2026-11-27 ; VM : **0.6.0** (EP-8, `install-vscodium.sh`, 0.5.4 → 0.6.0, 2026-12-08) ; VM : **0.6.1** (EP-10, `install-vscodium.sh --skip-toolchain`, 0.6.0 → 0.6.1, 0.6.0 retiré au premier lancement, 2026-12-11) |
| `scripts/comparer-releves.py` | sha256 `2bd102cd…5d8c` (ENV-66) | EP-9 : **`f746c5ee37d06b343cec54486b091ff685ba158c982b75dcae45d0c8296436aa`** (H15 ; à citer par toute consigne future) ; VM : identique (EP-10) |
| git | Mac 2.50.1 ; VM Debian 2.47.3 | EP-8 : inchangés (relevés le 2026-12-08) |
| Node.js | Mac v22.15.0 (EP-9) | EP-10 : VM **v20.19.2**, npm 9.2.0 (absents en EP-8) ; `npm test` de l'extension vert sur la VM (35) |
| Claude Code | Mac 2.1.331 (`CADRAGE.md`) ; `claude --version` : 2.1.332 le 2026-11-25 | EP-8 : Mac **2.1.339** ; VM 2.1.339 installé, 2.1.331 au journal de la session (2026-12-08). EP-10 : Mac **2.1.345** ; VM **2.1.345** (journal de la session, 2026-12-11) |

## Décisions

C1 à C10 (utilisateur, 2026-11-25) : `CADRAGE.md` §5, non recopiées.

| ID | Date | Décision | Auteur |
| --- | --- | --- | --- |
| P1 | 2026-11-25 | Découpage EP-0 à EP-8. Écarts avec `CADRAGE.md` §7 : essai VSCodium du lien avancé en étape EP-0 (était la tâche 1 d'E-C) ; E-D scindée en EP-5 (serveur et interface) et EP-6 (sondes) ; E-E (EP-3) placée avant E-C (EP-4). | utilisateur, sur proposition de la session |
| P2 | 2026-11-25 | État propre sous `doc/espace-projet/` (ORCHESTRATION, STATUS, HORS-PLAN, `etapes/`, `handoff/`, `rapports/`, `consignes/`) ; skill de session dérivée de `devenv-session`, préparée dans `~/Downloads/` pour import sur le compte (forme d'ENV-67). | utilisateur, sur proposition de la session |
| P3 | 2026-11-25 | Branches `espace-projet/plan` pour le plan, puis `espace-projet/ep-<N>` par dépôt touché. | utilisateur, sur proposition de la session |
| P4 | 2026-11-25 | D41 et D42 du hors-plan d'ENV repris par ce chantier, en EP-7. | utilisateur, sur proposition de la session |
| P5 | 2026-11-25 | Nom et format du fichier de poste, nom de la déclaration de scion, sort des graines d'essai à `project/` : décidés au point d'arrêt de l'étape concernée (PA-E8, PA-E4, PA-E2). | utilisateur, sur proposition de la session |
| P6 | 2026-11-25 | J-Link, option (ii) du résidu `tauon-basic`, graine multi-BSP et publication sur Open VSX : consignés dans `HORS-PLAN.md`. | utilisateur, sur proposition de la session |
| PA-E0 (relecture) | 2026-11-25 | Constats 1 à 11 de la relecture indépendante, constats mineurs et suggestion d'un essai sur la VM avant EP-4 : retenus et appliqués. | utilisateur |
| PA-E0 (clôture) | 2026-11-25 | Fusion d'`espace-projet/plan` dans `main` et push de `main` accordés (PA-P). Skill `espace-projet-session` importée sur le compte par l'utilisateur, puis copiée dans le dépôt. | utilisateur |
| PA-E1 (C2) | 2026-11-26 | **C2 révisée, piste P-a** : l'espace reste un fichier régulier à la racine du rootstock (emplacement actuel, D2 d'ENV-9 ; nom décidé au PA-E8), généré depuis le contenu versionné du greffon projet ; il n'est plus placé derrière un lien du trunk. **C3 maintenue.** **C8** : la branche « espace dans le greffon projet s'il y en a un de greffé » devient sans objet ; l'espace est à la racine dans les deux régimes. Motif (`rapports/ep-0-essai-lien.md` §2) : derrière un lien, les `folders` relatifs ne sont justes que pour un groupe de modes d'ouverture (`codium <lien>` et récents ; ou Finder et menu, qui résolvent le lien — menu essayé sur `V-lien` seulement). | utilisateur, sur recommandation de la session |
| PA-E1 (révision du plan) | 2026-11-26 | Plan révisé dans la session d'EP-0, relu par un agent indépendant avant commit (journal). Fichiers révisés : EP-4 (décisions, faits d'EP-0, §1, essais, critères, pièges), ORCHESTRATION §4 (PA-E1 clos, PA-E8) et §5 (en-tête, T2 sans objet, T9, T11 reformulée), `CADRAGE.md` §5 (C2 et C8 annotées), §4, §6 et §7 (notes de renvoi), EP-1 (contexte, piège), EP-2 (prérequis), EP-3 (piège), EP-5 (contenu d'équipe, `openocdPath`), EP-8 (critère C7). Retouches d'EP-1, d'EP-2 et du §4 du cadrage, hors de la liste approuvée d'abord : gardées. | utilisateur, sur recommandation de la session |
| PA-E1 (Debian) | 2026-11-26 | Essais d'EP-0 non refaits sur la VM Debian avant EP-4 ; preuve Debian laissée à EP-8, critère C7 : espace généré à la racine ouvert par la ligne de commande et par le gestionnaire de fichiers (dossiers résolus), retouche par l'interface puis `generate` selon le PA-E8. | utilisateur, sur recommandation de la session |
| PA-E1 (relevé QEMU) | 2026-11-26 | Relevé incident du constat du besoin 2 (QEMU lancé par Cortex-Debug à l'écoute sur toutes les interfaces) : hors plan, H6. Le besoin 2 est constaté sans défaut (rapport §5). | utilisateur |
| PA-E1 (essais) | 2026-11-26 | `essais/ep-0/` (copies `a` et `b`, relevés `*.out` et journaux de construction) à supprimer en fin de session par `scripts/supprimer-essai.sh`. | utilisateur |
| PA-P (EP-0) | 2026-11-26 | Fusion `--no-ff` d'`espace-projet/ep-0` dans `main` et push de `main` accordés. | utilisateur |
| PA-E2 | 2026-11-27 | Propositions recommandées du rapport `rapports/ep-1-type-projet.md` §3 retenues toutes : (1) manifeste `lepton-greffon.json` de type `projet` à `scion/sys/user/<nom>/`, champs `nom` (= nom du projet), `type`, `version`, `description`, autres refusés ; `find_manifest` étendu ; **noyau non modifié** ; (2) greffon projet désigné par `projet.nom`, sans nouvelle clé de graine ; (3) `seed new` : créé par défaut (`--project-repo`, défaut `<rootstock>/depots/lepton-project/<nom>`, version `*`, clé `lepton@project-<nom>`) ou désigné par `--origin <nom>=…` ; (4) graines à `project/` : refus explicite (« ancien format »), essais abandonnés (hors plan), `essais/env-53-c5` de la VM en EP-8 ; critère « graine migrée » sans objet ; (5) T8 : en régime de référence rien n'est écrit, refus PA-23 inchangés ; (6) T9 : `doc/espace-projet/EXIGENCES.md`, `doc/devenv/` non modifié ; (7) §3.4-§3.5 tels quels (critère « pas de `lepton-graine.json` », dossier « git · <nom> », `files.exclude` inchangé) ; (8) lepton 0.2.0, extension 0.5.4 non touchée. | utilisateur, sur recommandation de la session |
| PA-E3 (essai) | 2026-11-27 | Essai VSCodium par l'utilisateur sur `essais/ep-1/neuf/rootstock` (lepton de la branche par `lepton.path`) : `lepton.seedStatus` (rôle « projet », origine `depots/lepton-project/bout-en-bout`), vue Architecture, dossier « git · bout-en-bout », `lepton.seedMkconfImport` (XML, `.boot`, `.init` copiés et regreffés par l'extension), `lepton.generate` (`LEPTON_MKCONF` = XML du projet) : conformes. | utilisateur |
| PA-E3 (libellé) | 2026-11-27 | Libellé de `lepton.seedMkconfImport` (« … dans la graine ») corrigé maintenant : extension 0.5.5, `.vsix` reconstruit et installé ; **revient sur le point (8) du PA-E2** (extension non touchée). | utilisateur, contre la recommandation de la session (hors plan) |
| PA-E3 (essais) | 2026-11-27 | `essais/ep-1/` (`ref`, `neuf`, `ancien`) supprimé en fin de session par `scripts/supprimer-essai.sh`. | utilisateur, sur recommandation de la session |
| PA-E3 (pipx) | 2026-11-27 | lepton 0.2.0 réinstallé par `pipx install --force <LEPTON_TOOLS>` depuis `espace-projet/ep-1` ; réglage `lepton.path` de l'essai à retirer par l'utilisateur. | utilisateur, sur recommandation de la session |
| PA-P (EP-1) | 2026-11-27 | Fusion `--no-ff` d'`espace-projet/ep-1` dans `main` et push de `main` accordés. | utilisateur, sur recommandation de la session |
| PA-E1 (openocdPath) | 2026-11-26 | Forme portable de `cortex-debug.openocdPath`, non essayée en EP-0 (BSP QEMU) : vérifiée en EP-5. | utilisateur, sur recommandation de la session |
| EP-2 (C5) | 2026-12-03 | Relecture de C5 au prérequis d'EP-2 : **C5 (a) maintenue**, EP-2 faite maintenant. Risque consigné : si le PA-E8 (T1) place le fichier de poste hors du greffon projet, l'évolution de scion reste sans consommateur (générique, sans effet en l'absence de déclaration) ; à rappeler au PA-E8. | utilisateur, sur recommandation de la session |
| PA-E4 | 2026-12-03 | Propositions recommandées de `rapports/ep-2-scion.md` §2 retenues toutes : (1) déclaration `scion/.scion/.scion.ignored.grafted` du greffon, lue sur le disque ; (2) portée : le `scion/` de ce greffon (clé projetée non concernée ; source hors git : même règle) ; (3) un chemin par ligne relatif à `scion/`, jokers `*`, `?`, `[…]` au dernier segment seulement, absolu, `.`, `..`, `**`, `.scion`, segment vide refusés, ligne refusée = erreur ; (4) fichiers et liens seulement, jamais un répertoire ; fichier déclaré dans un répertoire ignoré greffé seul ; (5) cas limites du §2 ; **`graft-remove --purge` refusé** si un ignoré déclaré est présent ; (6) messages INFO et `-v` ; (7) README et `CHANGELOG.md`, pas de fichier dans `doc/` ; (8) scion **0.6.4.0**, `SCION_MIN_VERSION` inchangé (relevé en EP-4), **`SCION_REF` 0.6.4.0** dans lepton-tools et le clone noyau (branche `espace-projet/ep-2`) ; (9) lepton : aucun code ; (10) tests `tests/test_ignored_grafted.py`. | utilisateur, sur recommandation de la session |
| PA-E5 (limite) | 2026-12-03 | Limite du rapport `rapports/ep-2-scion.md` §4 (après suppression d'un fichier déclaré dans un répertoire ignoré, `graft --scion` laisse le répertoire vide dans le trunk) : **corrigée dans EP-2**, avant publication ; tag local 0.6.4.0 reposé sur la correction (jamais poussé). | utilisateur, contre la recommandation de la session (hors plan H9) |
| PA-E5 (essais) | 2026-12-03 | `essais/ep-2-copie`, `ep-2-fixture`, `ep-2-releves`, `ep-2-venv` supprimés en fin de session par `scripts/supprimer-essai.sh`. | utilisateur, sur recommandation de la session |
| PA-P (EP-2) | 2026-12-03 | Publication accordée, dans l'ordre : (1) seed.scions, fusion `--no-ff` d'`espace-projet/ep-2` dans `master`, push de `master` et du tag `0.6.4.0` ; (2) clone noyau, fusion `--no-ff` dans `master`, push de `master`, clone laissé sur `master` ; (3) lepton-tools, fusion `--no-ff` dans `main` après le commit de fin de session, push de `main`. | utilisateur, sur recommandation de la session |
| PA-E6 | 2026-12-03 | Propositions recommandées de `rapports/ep-3-lepton-basic.md` §2 retenues toutes : (1) dépôt `lepton-distribution/lepton-original-tree-project`, branche `master`, clé `project-lepton-basic`, clone `depots/lepton/project-lepton-basic/master`, manifeste `scion/sys/user/lepton-basic/lepton-greffon.json` (`lepton-basic`, `projet`, `1.0.0`) ; (2) arborescence `scion/sys/user/lepton-basic/etc/…` (`etc/` conservé) ; (3) copie simple, public, MPL-2.0, `README.md` ; (4) T4 : presets du noyau → `sys/user/lepton-basic/…` ; **lepton 0.2.1** : `--mkconf` et `seed mkconf import` acceptent un XML sous le trunk d'un autre rootstock (revient sur le refus de D29, amendement dans `EXIGENCES.md`), `bout-en-bout.sh` et README en conséquence ; `test_milestone2.py` et `schemas/exemples/` inchangés ; (5) T10 : `host.mklepton_format` sur le XML Olimex, `mklepton_empreintes.sha256` régénéré (7 lignes `kernel_mkconf.h`), `LEPTON_NET_TEST_FTP_REFERENCE` des 5 BSP → `sys/user/lepton-basic/etc/<carte>/.boot` et H9 au hors-plan, docstrings de `board_net.py`, `net_qemu.py` et `doc/BUILDING.md` mises à jour ; (6) ordre : greffon, graine, BSP, noyau, lepton-tools ; `<ROOTSTOCK>` par `seed-update` puis `graft-update` ; (7) aucun tag, `ver.h` et manifeste noyau inchangés. | utilisateur, sur recommandation de la session |
| PA-E7 et PA-P (EP-3) | 2026-12-03 | Propositions de `rapports/ep-3-lepton-basic.md` §7 retenues toutes : création de `lepton-distribution/lepton-original-tree-project` par `gh` (public) et push ; report des commits d'essai dans les clones de `<ROOTSTOCK>` (fusions `--no-ff`) ; pushs dans l'ordre greffon, graine, 5 BSP, noyau, lepton-tools (`main`) ; application à `<ROOTSTOCK>` (`seed-clone`, `graft`, `check`, `generate`) ; lepton 0.2.1 réinstallé par pipx depuis `main` ; essais d'EP-3 supprimés en fin de session. | utilisateur, sur recommandation de la session |
| PA-E8 | 2026-12-03 | Propositions recommandées de `rapports/ep-4-generation.md` §2 retenues toutes : (1) chemins du rootstock par `${workspaceFolder:trunk}` (tâches, `launch`, CMake Tools) et `${workspaceFolder}` (clangd, XML) ; outils du poste dans un bloc de réglages d'espace `lepton.poste.*` écrit par `generate`, cités ailleurs par `${config:lepton.poste.<outil>}` ; (2) schémas copiés dans `<rootstock>/.lepton/schemas/`, XML par `${workspaceFolder}/..`, JSON relatif au fichier d'espace (repli : `jsonValidation` de l'extension), `json.validate.enable` inchangé ; (3) fichier de poste `lepton-poste.json` (JSON, schéma `poste.schema.json`, `version` 1, `outils`), dans `scion/sys/user/<nom>/` du greffon projet, `.gitignore` et `scion/.scion/.scion.ignored.grafted`, créé par détection par `seed new` ou `generate` s'il manque, `lepton poste init [--force] [--clangd]`, `SCION_MIN_VERSION` (0, 6, 4, 0) ; (4) T1 : par rootstock et projet (C5 (a)) ; (5) T11 : sans greffon projet, outils détectés par le PATH à chaque génération ; `<ROOTSTOCK>` : fichier dans `project-lepton-basic`, greffon modifié (publication au PA-E9) ; (6) aucun contenu d'équipe nouveau (débogage : EP-5 ; D2 et T9 non touchés) ; (7) retouche par l'interface écrasée, `lepton.probeSerial` conservé ; (8) nom de l'espace inchangé ; (9) `trunk` premier dossier ; (10) exceptions : bloc `lepton.poste.*`, `lepton.probeSerial`, dépôt hors du rootstock ; (11) H8 traité, D45 proposé levé au PA-E9 ; (12) extension 0.5.6 (variables de `--compile-commands-dir`, réglages `lepton.poste.*` déclarés) ; (13) lepton 0.3.0, greffon projet 1.0.1 ; (14) essais de l'étape, pas d'oracle binaire si les presets sont inchangés. | utilisateur, sur recommandation de la session |
| PA-E9 (installation) | 2026-12-03 | Pour l'essai VSCodium : extension 0.5.6 installée (`codium --install-extension extension/dist/lepton-0.5.6.vsix --force`) et lepton 0.3.0 réinstallé par `pipx install --force <LEPTON_TOOLS>` depuis `espace-projet/ep-4` ; réinstallation depuis `main` après fusion. | utilisateur, sur recommandation de la session |
| PA-E9 et PA-P (EP-4) | 2026-12-03 | Propositions de `rapports/ep-4-generation.md` §7 retenues toutes : écarts du §4 acceptés (code avant tests ; découpage des commits ; fichier de poste créé au premier `generate` et non par `seed new`) ; essai VSCodium conforme (7 points, §6) ; publication du greffon `lepton-original-tree-project` (fusion `--no-ff` 2d7ed5b, push) puis de lepton-tools (fusion `--no-ff`, push de `main`) ; `<ROOTSTOCK>` régénéré ; pipx depuis `main`, extension 0.5.6 gardée ; `essais/ep-4/` supprimé ; **D45 d'ENV levé** (`doc/devenv/HORS-PLAN.md` annoté, ORCHESTRATION §3) ; H8 fait. | utilisateur, sur recommandation de la session |
| PA-E10 (premier temps) | 2026-12-07 | Sur `rapports/ep-5-debogage.md` §2 : périmètre **(b) complet** (cfg de cible des BSP, `sonde` en liste, interface composée par lepton et par le lecteur du noyau ; contre la recommandation (a)) ; T6 : sonde `jlink` → configuration OpenOCD libellée « J-Link », jamais `servertype: jlink` ; serveurs autres qu'OpenOCD hors plan (H10) ; **H9 traité dans EP-5** (contre la recommandation). Conception détaillée de (b) et H9 : rapport §4, au second temps du PA-E10. | utilisateur |
| PA-E10 (second temps) | 2026-12-07 | Conception de `rapports/ep-5-debogage.md` §4 retenue toute : (1) BSP : seule la sonde intégrée est listée ; dès qu'`openocd_cible` existe, lepton et le noyau composent toujours `sonde-<sonde>.cfg` + cible, sonde intégrée comprise ; (2) STM32F746G-DISCO : cible sans QSPI ni `reset-init` (rien de copié d'OpenOCD ; durée du flash mesurée au PA-E11) ; (3) H9 : référence FTP dérivée du XML par le noyau quand le BSP ne la pose pas, ligne `set(LEPTON_NET_TEST_FTP_REFERENCE …)` retirée des 5 BSP ; (4) fichiers de sonde du noyau `scion/debug/openocd/sonde-<s>.cfg` (`stlink`, `cmsis-dap`, `jlink`) ; champ BSP `openocd_cible` ; `sonde` chaîne ou liste (première = sonde du cfg `openocd`) ; cfg `openocd` réécrit (interface intégrée + `source` de la cible) ; un lancement et une tâche « flasher » par sonde ; `LEPTON_BOARD_PROBE` dans `_lepton_sonde_cfg` ; ordre lepton-tools → noyau → 5 BSP → `<ROOTSTOCK>` ; travail dans `essais/ep-5-copie`, oracle avant/après ; lepton 0.4.0, manifestes BSP 1.1.0, noyau sans version, extension inchangée. | utilisateur, sur recommandation de la session |
| PA-E11 (flash) | 2026-12-07 | Écriture flash autorisée (flash interne, OpenOCD `program … verify reset`) sur NUCLEO-F429ZI, STM32F746G-DISCO, NUCLEO-WL55JC1 et SAMD21 Xplained Pro, une carte branchée à la fois, binaires de `essais/ep-5-copie`. | utilisateur |
| PA-E11 (installation) | 2026-12-07 | lepton 0.4.0 réinstallé par `pipx install --force <LEPTON_TOOLS>` depuis `espace-projet/ep-5` pour l'essai VSCodium sur la copie ; réinstallation depuis `main` après fusion. | utilisateur, sur recommandation de la session |
| PA-E11 et PA-P (EP-5) | 2026-12-07 | Propositions de `rapports/ep-5-debogage.md` §7 retenues toutes : rapport et écarts acceptés (code avant tests ; 7 BSP touchés et non 5 ; fichiers de sonde du noyau par `git add -f` ; F439ZI validée par un lancement fait par erreur sur la F429ZI) ; publication dans l'ordre lepton-tools (fusion `--no-ff`, push de `main`), noyau, 7 BSP (branches rapatriées de la copie par `fetch`, fusions `--no-ff`, push), `<ROOTSTOCK>` (`scion graft`, `lepton generate`, `lepton check`), pipx depuis `main` ; `essais/ep-5-copie` supprimé ; hors-plan : H1 mis à jour, H9 fait, H10 ajouté. | utilisateur, sur recommandation de la session |
| PA-E12 | 2026-12-07 | Sur `rapports/ep-6-sondes.md` §2 : (1) T7 : **cartes nommées** dans `lepton-poste.json` (`cartes: {<carte>: {serie, bsp: […], sonde?}}`) ; (2) source CMake : **`<rootstock>/.lepton/sondes.cmake`** écrit par `generate`, lu par le lecteur du noyau (cache `LEPTON_POSTE_SONDES`), `-DLEPTON_BOARD_PROBE_SERIAL` prioritaire, sans fichier : EP-5 ; (3) choix au lancement : commande `lepton.choisirSonde` de l'extension (**0.6.0**) pour les configurations sans carte ; (4) `--probe-serial` et `lepton.probeSerial` **gardés en surcharge** (contre la recommandation : retrait), appliqués aux seules configurations sans carte mémorisée, à la place du choix au lancement ; (5) carte paire du test radio WL55 tirée de la seconde carte du BSP **dans EP-6** (contre la recommandation : ticket) : BSP `nucleo-wl55jc1` touché et publié ; (6) reste du §2 tel quel : `lepton probe list [--json]`, `set`, `unset`, ligne `echo` avant `adapter serial`, lepton 0.5.0, schéma `poste` à bloc `cartes` facultatif (`version` 1), noyau sans version, greffon projet inchangé, validation du §2.9. | utilisateur |
| PA-E13 (flash) | 2026-12-07 | Écriture flash autorisée (flash interne, OpenOCD `program … verify reset exit`) des binaires de `essais/ep-6-copie` sur NUCLEO-F429ZI, STM32F746G-DISCO, NUCLEO-WL55JC1 A et B, SAMD21 Xplained Pro, branchées ensemble. Installation pour l'essai : lepton 0.5.0 par `pipx install --force` depuis `espace-projet/ep-6` (depuis `main` après fusion), extension 0.6.0 (`codium --install-extension … --force`). Validation partagée : ligne de commande par la session (liste, tâches « flasher », cible `flash`, radio), VSCodium par l'utilisateur (un lancement par carte, choix au lancement et mémorisation). | utilisateur, sur recommandation de la session |
| PA-E13 (publication) | 2026-12-07 | Validation réussie (rapport §6). Publication autorisée : branches `espace-projet/ep-6` de la copie rapatriées (fetch) dans les clones réels du noyau et du BSP `nucleo-wl55jc1`, fusion `--no-ff` dans `master`, fusion `--no-ff` dans `main` de lepton-tools, push des trois ; lepton réinstallé par pipx depuis `main`. Manifeste `nucleo-wl55jc1` 1.2.0. Copie `essais/ep-6-copie` supprimée après rapatriement. Espace du rootstock réel régénéré par lepton 0.5.0, sans carte déclarée. | utilisateur, sur recommandation de la session |
| PA-E14 | 2026-12-08 | Propositions recommandées de `rapports/ep-7-lepton.md` §2 retenues toutes : (1) D41, option (b) : relevé du trunk au début de chaque commande qui passe par `finish`, avertissement s'il est incohérent, opération menée à son terme si elle n'ajoute aucune anomalie, puis dernière ligne « opération faite ; trunk déjà incohérent avant elle » et **code 1** ; anomalie nouvelle : erreur « opération faite, mais elle a rendu le trunk incohérent », code 1, suite sautée ; réparation : « trunk de nouveau cohérent », code 0 ; action selon l'anomalie (greffon sans clone → `lepton seed remove`), aussi dans `check` ; trunk cohérent : messages et codes inchangés ; (2) D42 : `seed remove` d'un greffon sans clone retire, par `rmdir` seul, le répertoire attendu du clone et ses parents vides jusqu'à `depots/` exclu, et le dit ; non vide : laissé, dit ; (3) `seed lock --restore` sans clone : hors plan H13 ; (4) lepton **0.5.1**, extension inchangée. | utilisateur, sur recommandation de la session |
| PA-E15 | 2026-12-08 | Propositions de `rapports/ep-7-lepton.md` (§4, §5) retenues : essai VSCodium par l'utilisateur avant publication (lepton 0.5.1 installé par `pipx install --force` depuis `espace-projet/ep-7`, depuis `main` après fusion ; copie `essais/ep-7/vscodium/rs`, cas d'ENV-68) ; essais de l'étape (`essais/ep-7`, journaux, `~/tmp-pytest/ep-7*`) supprimés en fin de session par `scripts/supprimer-essai.sh` ; publication (PA-P) : fusion `--no-ff` d'`espace-projet/ep-7` dans `main` après le commit de fin de session, push de `main` ; `doc/devenv/HORS-PLAN.md` D41 et D42 annotés. | utilisateur, sur recommandation de la session |
| PA-E16 (préparation) | 2026-12-08 | Avant la rédaction de la consigne : (1) PA-P, `essais/env-13-vierge` regreffé pendant la préparation (`scion seed-update` puis `scion graft-update`), relevés = attendu de C3 ; (2) C5 : scripts des étapes rejoués sur la VM (`bout-en-bout.sh`, essai portable d'EP-4, `audit.sh` d'EP-7 adapté : `tar`, rootstock de référence en paramètre), attendus du Mac comparés par `comparer-releves.py` ; (3) C8 écarté (ni sonde ni flash ; H11 au PA-E17) ; (4) C7 : l'utilisateur a accès à l'interface de la VM. | utilisateur, sur recommandation de la session |
| PA-E16 | 2026-12-08 | Propositions de `rapports/ep-8-mac.md` §2 retenues toutes : consigne `consignes/ep-8-debian.md` validée (C1 à C7, C9 ; C8 écarté ; §0) ; C9 : suppression d'`essais/ep-8-essai`, `essais/ep-8-fixture`, `~/tmp-pytest/ep-8`, `~/env-72-journaux`, `~/tmp-pytest/env-72`, conservation de `$U`, `$E13`, `$R53`, `~/ep-8-journaux` ; `$C5` (VM), `env-9` et `env-11/*` (Mac), graines à l'ancien format et références protégées de l'enveloppe, laissés en l'état, sort au PA-E17 avec H7 ; tâche 3 réduite à `env-13-vierge` (fait) ; PA-P : commit de la préparation et push d'`espace-projet/ep-8` ; ordre `REP8-1` envoyé à la session VM que l'utilisateur désigne après le §0. | utilisateur, sur recommandation de la session |
| PA-E16 (VM) | 2026-12-08 | Pendant `REP8-1`, sur questions de la VM : (1) session VM ouverte avant l'étape 1 du §0 : poursuite ; (2) C3 : variante git « point de montage » (D34) au résumé du `graft-update`, ×3 : admise ; (3) C4 : `pip show` 0.1.0 dans `venv-test` : lepton 0.5.1 réinstallé en éditable, pytest relancé (699) ; (4) C7 : diff de l'espace élargi par la surcharge PA-E12 (4) : admis, défaut de la consigne. | utilisateur |
| PA-E17 | 2026-12-08 | Clôture : (1) `FIN-SUCCÈS REP8-1` vérifié (`rapports/ep-8-mac.md` §3bis) ; fusion d'`espace-projet/ep-8-debian` dans `espace-projet/ep-8`, puis `--no-ff` dans `main`, push de `main` et d'`espace-projet/ep-8` ; (2) hors-plan : H1 à H6, H8 à H10, H13 confirmés tels quels ; H7 : graines à l'ancien format abandonnées, répertoires laissés en place (Mac `env-9`, `env-11/*`, `env-72-essai` ; VM `env-53-c5`) ; H11, H12 gardés hors plan ; H14 (`lepton.probeSerial` non déclaré par l'extension), H15 (`comparer-releves.py` et UTF-8 coupé), H16 (ancien répertoire de l'extension) ajoutés, hors plan ; (3) tensions T1 à T11 : toutes arbitrées à leur point d'arrêt (§5 d'ORCHESTRATION) ; fin du plan. | utilisateur, sur recommandation de la session |
| Révision 2 (analyse) | 2026-12-08 | Reprise de H14, H15, H16 : (1) une étape **EP-9** (archétype infrastructure, lepton-tools seul), trois tâches commitées séparément : H14 déclaration de `lepton.probeSerial` dans l'extension (0.6.1), H15 `comparer-releves.py` tolérant aux octets UTF-8 invalides (test de non-régression), H16 audit d'abord (mécanisme `.obsolete` de VSCodium : peut-être sans objet) ; PA-E18 (conception, après l'audit, avant tout code) et PA-E19 (publication) ; dépend d'EP-8 ; (2) validation au Mac seul ; validation Debian ajoutée au hors-plan, au prochain ordre VM ; (3) branche `espace-projet/plan-2` ; (4) rédaction dans une nouvelle session. Manques à cadrer dans l'étape : portée et libellé du réglage (H14), forme du rendu d'un octet invalide et empreinte du script dans les consignes futures (H15), suppression hors de `supprimer-essai.sh` (H16). | utilisateur, sur recommandation de la session |
| PA-P (plan-2) | 2026-12-08 | Fusion `--no-ff` d'`espace-projet/plan-2` dans `main` et push de `main` accordés. | utilisateur |
| PA-E18 | 2026-12-11 | Propositions recommandées de `rapports/ep-9-outillage.md` §2 retenues toutes : (1) H14 : `lepton.probeSerial` déclaré (`string`, défaut `""`, `scope: window`, motif `^[^\s"'\\]*$` et message traduit, libellé « onglet Espace de travail, lu par `lepton generate` dans le fichier d'espace seulement »), test dans `package.test.ts`, extension 0.6.1, README : `lepton.probeSerial` et les huit `lepton.poste.*` ; skill `lepton-cibles` révisée dans l'étape (tâche 5) ; (2) H15 : comparaison inchangée, octet invalide affiché `\xNN` (sortie UTF-8 valide), exception imprévue → code 2, deux tests sans locale imposée (rejoués en `LC_ALL=C`), nouvelle empreinte consignée (rapport, §Versions, H17), consignes passées inchangées ; (3) H16 : sans objet (VSCodium retire l'ancien répertoire à son premier lancement), aucun code. | utilisateur, sur recommandation de la session |
| PA-E19 | 2026-12-11 | Recommandations retenues : (1) pièces citées des essais copiées dans `rapports/ep-9-outillage/`, puis `essais/ep-9` et `~/tmp-pytest/ep-9` supprimés par `scripts/supprimer-essai.sh` ; (2) PA-P : fusion `--no-ff` d'`espace-projet/ep-9` dans `main` après le commit de fin de session, push de `main` ; (3) fin du plan : H1, H2, H6, H10, H11, H13, H17 gardés hors plan tels quels. | utilisateur, sur recommandation de la session |
| Révision 3 (analyse) | 2026-12-11 | Reprise de H17 (validation Debian d'EP-9) : (1) une étape **EP-10** « Validation Debian d'EP-9 » (archétype infrastructure, modèle d'EP-8, lepton-tools seul) : préparation au Mac, consigne `consignes/ep-10-debian.md`, **PA-E20** (consigne, préalable de l'utilisateur, push, envoi de l'ordre `REP10-1`), exécution VM (branche `espace-projet/ep-10-debian`, rapport `rapports/ep-10-debian.md`), contrôle au Mac, **PA-E21** (clôture, fusions, push, hors-plan, fin du plan) ; dépend d'EP-9 ; (2) preuves : H14 (extension 0.6.1, `lepton.probeSerial` dans l'éditeur des Paramètres, conservé par `generate`, gestes de l'utilisateur dans l'interface de la VM), H15 (empreinte `f746c5ee…36aa`, cas réel `resume.tsv`), H16 (répertoire 0.6.0 présent après l'installation, retiré au premier lancement) ; (3) **`pytest` complet** sur la VM, `test_comparer_releves.py` rejoué en `LC_ALL=C` ; (4) **`npm test` si Node.js est présent** sur la VM (relevé de `node --version`), sinon constat ; (5) extension installée par **`install-vscodium.sh`** (options et attendus fixés par la consigne) ; (6) rédaction dans une nouvelle session (branche `espace-projet/plan-3`), EP-10 dans une autre. Manques à cadrer dans l'étape : options d'`install-vscodium.sh`, rootstock de l'essai H14 sur la VM, récupération de `main` par le clone de la VM (resté sur `espace-projet/ep-8-debian`), nettoyage de la VM, décisions à relire (PA-E12 (4), PA-E18). | utilisateur, sur recommandation de la session |
| PA-P (plan-3) | 2026-12-11 | Fusion `--no-ff` d'`espace-projet/plan-3` dans `main` et push de `main` accordés. | utilisateur |
| PA-E20 | 2026-12-11 | Propositions recommandées de `rapports/ep-10-mac.md` §2 retenues toutes : (1) `ep-8-mac/ls-remote.sh` réutilisé tel quel ; (2) `install-vscodium.sh --skip-toolchain` ; (3) essai H14 sur une copie par `tar` de `$U` (`essais/env-28-debian`) dans `essais/ep-10-essai/rs` ; (4) rejeu en `LC_ALL=C` par `env LC_ALL=C …/venv-test/bin/pytest`, lancé par la session (refus : l'utilisateur) ; (5) `npm ci` admis si Node.js est présent, sinon C5 sans objet ; (6) branches locales `espace-projet/ep-8-debian` et `main` de la VM laissées ; (7) nettoyage VM : `essais/ep-10-essai`, `~/tmp-pytest/ep-10`, `~/tmp-pytest/ep-10-c`, journaux `~/ep-10-journaux` conservés ; (8) essai Mac `essais/ep-10-mac` et `~/tmp-pytest/ep-10-mac*` supprimés en fin d'étape. Consigne `consignes/ep-10-debian.md` (C1 à C6, §0) validée ; PA-P : commit et push d'`espace-projet/ep-10`, puis envoi de `REP10-1` à la session VM désignée après le §0. | utilisateur, sur recommandation de la session |
| PA-E20 (VM) | 2026-12-11 | Pendant `REP10-1`, écart 1 de l'`ACCUSÉ` (session VM ouverte avant le `switch` du §0 ; seuls la skill `lepton-cibles` et `comparer-releves.py` diffèrent d'`ep-8-debian`) : (a) poursuite avec cette session. Node.js v20.19.2 présent sur la VM : C5 s'applique (§8). | utilisateur, sur recommandation de la session |
| PA-E21 | 2026-12-11 | Clôture : (1) `FIN-SUCCÈS REP10-1` vérifié au Mac (`rapports/ep-10-mac.md` §3 : C1 à C6 conformes, écarts 1 à 7 du rapport VM sans effet sur une preuve) ; fusion d'`espace-projet/ep-10-debian` dans `espace-projet/ep-10` (avance rapide), puis `--no-ff` dans `main` après le commit de fin de session, push de `main` et d'`espace-projet/ep-10` (PA-P) ; essais Mac supprimés (PA-E20 (8)) ; (2) hors-plan : H17 fait ; **H18** (`install-vscodium.sh` lit la version de lepton avec le commentaire de `__version__` : réinstallation à chaque passage) et **H19** (`@vscode/vsce` 4.0.0 et `@azure/*` exigent Node ≥ 22, Debian 13 a Node 20 ; `npm audit` 4 vulnérabilités) ajoutés, hors plan ; (3) H1 à H7, H10, H11, H13 gardés tels quels ; fin du plan. | utilisateur, sur recommandation de la session |

## Journal

- 2026-11-25 — `CADRAGE.md` écrit (claude.ai, deux sessions de réflexion). Session Claude Code :
  analyse de faisabilité validée par l'utilisateur (P1 à P6) ; plan écrit sur
  `espace-projet/plan` (ORCHESTRATION, STATUS, HORS-PLAN, EP-0 à EP-8) ; skill
  `espace-projet-session` préparée dans `~/Downloads/`. `devenv-session` non appliquée : session de
  plan d'un chantier distinct (`CADRAGE.md` §8).
- 2026-11-25 — Relecture du plan par un agent indépendant (effort `xhigh`, lecture seule), règle
  de `doc/devenv/ORCHESTRATION.md` §5bis. Constats appliqués sur décision de l'utilisateur :
  (1) T10, trois consommateurs des fichiers repris contre C7 et `CADRAGE.md` §2.5 ; (2) préfixe
  `scion/` des chemins du clone noyau ; (3) fusion dans `main` au PA-E0 ; (4) lecteurs de
  manifeste et type inconnu de CMake en EP-1 ; (5) lecture des skills du dépôt, oracles,
  règle sur `doc/devenv/` ; (6) ordre des essais d'EP-0, copies sans `build/`, hook ; (7) T11,
  dépôt du greffon projet en EP-4 ; (8) critère des numéros de série et propositions du §6 en
  EP-6 ; (9) critères d'EP-1 ; (10) tâche 3 d'EP-3 ; (11) `CLAUDE.md` ; mineurs (version de
  Claude Code, 5 BSP sur 7 à `openocd`, D12, état gardé par VSCodium) ; essai Debian proposé au
  PA-E1. Écartés : aucun. Vérifiés par la session dans les dépôts : 1, 2, 4, 5, 6, 8, 9 ; 3 et
  11 lus dans les fichiers ; 7, 10 et le cache CMake d'un `build/` copié non rejoués. Suggestions
  non présentées à l'utilisateur, non appliquées : liste attendue du grep d'EP-3, carte absente
  en EP-5, formulations d'EP-2, forme de `pipx install` en EP-1, description de `devenv-session`.
  Ajouts hors source de la session : essai (c) d'EP-0, critères d'oracle d'EP-1.
- 2026-11-25 — Plan commité sur `espace-projet/plan` (764974f, c09e7d6). Skill
  `espace-projet-session` : copie synchronisée du compte identique à la version préparée
  (SHA-256 0fa50811…), copiée par `scripts/importer-skills.sh espace-projet-session`, commit
  dédié. PA-E0 clos : fusion `--no-ff` dans `main`, push de `main` accordé par l'utilisateur.
- 2026-11-26 — EP-0. Copies sans `build/` de `essais/env-9` (`ep-0/a`) et `essais/env-11/qemu`
  (`ep-0/b`) ; variantes de l'espace déposées dans le clone de la graine, greffées par lien
  (`scion graft`). Essai (a) : `folders` résolus depuis le chemin d'ouverture (lien par `codium`,
  cible par Finder et menu). Essai (c) : variables selon le consommateur (clangd et vscode-xml
  refusent `${workspaceFolder:trunk}`, `json.schemas` absolu seulement). Essai (b) : écriture à
  travers le lien, sur place. Besoin 2 constaté sans défaut. Rapport
  `rapports/ep-0-essai-lien.md`. PA-E1 clos (décisions ci-dessus) ; H6 ajouté au hors-plan.
  Écart à la consigne de l'étape : essai (c) par un remplacement par consommateur, et non un
  chemin à la fois (rapport §3).
- 2026-11-26 — Révision du plan (PA-E1) relue par un agent indépendant (effort `xhigh`, lecture
  seule ; règle de `doc/devenv/ORCHESTRATION.md` §5bis). 23 constats, aucun bloquant ; constats
  1 à 4 et 23 vérifiés par la session dans les fichiers, 9 à 22 contre le rapport. Appliqués sur
  décision de l'utilisateur : tous (faits d'EP-0 ramenés au prouvé dans EP-4, nom de l'espace
  laissé au PA-E8, signalement des retouches non imposé, option « rien de plus » et essai du
  contenu d'équipe, T9, EP-1, EP-3, EP-5, EP-8 C7, notes du cadrage §6 et §7, mentions
  anticipées de STATUS) ; retouches d'EP-1, d'EP-2 et du §4 du cadrage, hors de la liste approuvée
  d'abord : gardées. Écartés : aucun. Non confirmés : aucun.
- 2026-11-26 — `essais/ep-0/` supprimé par `scripts/supprimer-essai.sh` (rc 0). Restent dans
  VSCodium les états `workspaceStorage` des chemins d'essai (sans effet).
- 2026-11-26 — Fusion `--no-ff` d'`espace-projet/ep-0` dans `main` et push de `main` (PA-P,
  accord de l'utilisateur).
- 2026-11-27 — EP-1. Audit (`rapports/ep-1-type-projet.md` §1 à §4 ; pytest de départ 616) ;
  PA-E2 : propositions recommandées toutes retenues. Schémas (type `projet`) ; lepton 0.2.0
  (lecteur `sys/user/<nom>/`, `seed new` crée ou désigne le greffon projet, critère de référence
  « pas de `lepton-graine.json` », ancien format refusé) ; 23 tests nouveaux (échouent sur `main`),
  tests adaptés ; pytest 642 verts. Défaut trouvé et corrigé : manifeste du greffon projet désigné
  par le clone dans `check`. Non-régression : bout-en-bout et fumée QEMU du preset généré verts ;
  copie de `<ROOTSTOCK>` : `check` 0, espace de `main` et de la branche identiques ; procédure
  manuelle de l'ancien format essayée (`seed-clone` ajouté au README). `EXIGENCES.md` (T9) ; H7,
  H8. Écart : code avant tests, un commit pour toutes les commandes (rapport §6.1). PA-E3 : essai
  VSCodium conforme ; libellé de l'extension corrigé (0.5.5, contre la recommandation) ; pipx
  0.2.0 ; `essais/ep-1/` supprimé (`supprimer-essai.sh`, rc 0) ; fusion et push accordés.
- 2026-12-03 — EP-2. C5 relue, maintenue. Audit et propositions (`rapports/ep-2-scion.md` §1-§2 ;
  scion 359 tests ; fixture avant, 18 cas) ; PA-E4 : propositions retenues toutes. seed.scions
  `espace-projet/ep-2` : 702a8e9 (évolution, 22 tests), 852a4f1 (README), 0eec84a (0.6.4.0). Essais :
  fixture après (écarts dans les seuls cas avec déclaration), copie de `<ROOTSTOCK>` regreffée à
  l'identique (3889 liens). `SCION_REF` 0.6.4.0 : lepton-tools a99d6b4, noyau 990bb12 ; pytest
  642. PA-E5 : limite (répertoire ignoré laissé vide par `graft --scion`) corrigée dans l'étape,
  contre la recommandation : 422facd (24 tests, suite 383), tag local reposé, essais et pytest
  rejoués ; essais supprimés (`supprimer-essai.sh`, rc 0) ; publication : seed.scions `master`
  c445a8f et tag 0.6.4.0, noyau `master` 8195cfd, lepton-tools `main`. Écart : correction après le
  commit de version (rapport §4).
- 2026-12-03 — EP-3. Audit (`rapports/ep-3-lepton-basic.md` §1 ; copie `essais/ep-3-copie` ; oracle
  avant vert ; T4 : plus aucun XML de carte portée dans une graine de projet après amputation ; T10
  confirmée ; mklepton : seule la ligne 1 de `kernel_mkconf.h` dépend du chemin du XML). PA-E6 :
  propositions recommandées toutes retenues (lepton 0.2.1 pour T4 ; H9). Greffon (3 commits), graine,
  5 BSP, noyau (5 commits) dans la copie ; lepton-tools 067dcc7 (0.2.1, 6 tests, 4 en échec sur 0.2.0),
  c3da373 (`bout-en-bout.sh`, README) ; pytest **648** ; bout en bout vert. Oracle après : sections et
  symboles identiques ×16, banc KAL identique ; **binaires identiques à l'octet** à date figée
  (`SOURCE_DATE_EPOCH=0`, même chemin) ; trunk : 15 liens retirés, 16 ajoutés ; témoin à graine de
  projet regreffé, fumée verte. PA-E7 : dépôt créé par `gh`, pushs (greffon, graine 057c0e5, 5 BSP,
  noyau aaf650f), `<ROOTSTOCK>` : `seed-clone`, `graft` (3890 liens, trunk = copie), `check` 0,
  `generate` ; essais supprimés (`supprimer-essai.sh`, rc 0). Erreurs de la session : preuve à date
  figée rejouée deux fois (presets non découpés sous zsh, `build/host` absent) ; `__pycache__` créé
  dans la copie par `py_compile`, supprimé.
- 2026-12-03 — EP-3, clôture : `espace-projet/ep-3` fusionnée dans `main` (be243ae), poussée ; lepton
  0.2.1 réinstallé par pipx ; tous les dépôts touchés égaux à leur distant ; passation mise à jour
  (commit local sur `main`, non poussé).
- 2026-12-03 — EP-4. Audit (`rapports/ep-4-generation.md` §1 : ≈ 313 chaînes absolues dans l'espace
  de `<ROOTSTOCK>` ; `clangd.arguments` lu sans variables par l'extension) ; PA-E8 : propositions
  recommandées toutes retenues. lepton-tools : 7e557d7 (schéma `poste`, validation, check), 4d75990
  (lepton 0.3.0 : variables, bloc `lepton.poste.*`, schémas dans `.lepton/schemas/`, fichier de
  poste, `lepton poste init`, `SCION_MIN_VERSION` 0.6.4.0, H8), fd5f9bf (extension 0.5.6), b6d8091
  (README, EXIGENCES §EP-4) ; pytest **661** ; 12 tests sur 13 en échec sur `main`. Essais
  (`essais/ep-4/`, §5) : copie de `<ROOTSTOCK>` (8 chaînes absolues, toutes du bloc ; deux
  générations identiques ; `check` 0 ; changement de chaîne : une ligne de l'espace ; copie à un
  autre chemin non régénérée : construction et fumée vertes), graine de projet (`bout-en-bout.sh`
  vert). PA-E9 : essai VSCodium conforme (7 points, `json.schemas` relatif prouvé) ; greffon publié
  (2d7ed5b) ; `<ROOTSTOCK>` régénéré, `check` 0 ; essais supprimés (`supprimer-essai.sh`, rc 0) ;
  D45 levé ; fusion et push de lepton-tools ; pipx depuis `main`. Écarts : §4 du rapport. Erreurs de
  la session : exemples de schéma sans `$schema` (4 tests en échec, corrigé avant commit) ; double
  regreffe du greffon projet (corrigée).
- 2026-12-07 — EP-5. Audit (`rapports/ep-5-debogage.md` §1 ; un seul couple serveur/sonde réalisable par carte) ;
  PA-E10 : option (b) complète et H9 dans l'étape (contre la recommandation), T6 et H10 recommandés ; conception §4
  retenue toute. lepton-tools 1677e03 (schéma), e17c9da (0.4.0), 1daf64d (doc) ; pytest **667** ; tests nouveaux
  en échec sur `main`. Copie `essais/ep-5-copie` : oracle avant vert ; noyau cc9a942, cad7376 ; 7 BSP (10 commits) ;
  `debug/` ignoré par le `.gitignore` du noyau (`git add -f`) ; essais sans matériel conformes ; oracle après :
  sections et symboles identiques ×16. PA-E11 : flash autorisé ; F429ZI, F746G-DISCO, WL55JC1 (B), SAMD21 validées
  depuis VSCodium (tâche, débogage, SVD) et par la cible CMake `flash` ; F746G sans ralentissement ;
  `openocdPath` `${config:…}` développé ; session QEMU verte. Publication : lepton-tools `main`, noyau 4b908d2,
  7 BSP ; `<ROOTSTOCK>` regreffé (3899 liens), régénéré, `check` 0 ; pipx 0.4.0 depuis `main` ; essais
  supprimés (`supprimer-essai.sh`, rc 0). Écarts : §7 du rapport.
- 2026-12-07 — EP-6 terminée (`rapports/ep-6-sondes.md`, `handoff/ep-6.md`). PA-E12 : cartes
  nommées dans le fichier de poste, `.lepton/sondes.cmake` lu par le noyau, `lepton.choisirSonde`
  (extension 0.6.0), surcharge `--probe-serial` gardée pour les configurations sans carte, test radio
  WL55 dans l'étape. lepton 0.5.0 ; `pytest` 680 verts, schémas conformes ; oracle : 16 presets et
  host identiques (second passage, après correction d'un doublon de dépendance qui faisait échouer
  ninja). Validation à 5 sondes simultanées : 12 tâches « flasher », cible `flash` sans `-D`, test
  radio A→B, lancements par carte, choix au lancement et mémorisation, non-régression une carte.
  Publication : lepton-tools `main` 1fc6d11, noyau 4665d75, BSP wl55jc1 deb2da4 ; pipx 0.5.0 depuis
  `main` ; espace réel régénéré (sans carte), `check` 0 ; copie supprimée. Hors-plan H11, H12.
- 2026-12-08 — EP-7. Audit (`rapports/ep-7-lepton.md` §1 ; script `ep-7-lepton/audit.sh`, rootstock de
  projet `ep7` créé par `seed new` depuis `~/lepton`, modèles cohérent et incohérent, 32 cas) : D41
  confirmé sur 9 commandes (opération faite, code 1, suite sautée, action fausse), `seed add` et
  `seed replace` réparent par reclonage ; D42 : parent créé par `scion seed-clone`, laissé par un
  retrait sans `--purge` ; constat `seed lock --restore` sans clone (code 2) → H13. PA-E14 :
  recommandations retenues. Tests d'abord (13 échecs), puis D41 (03b3da7), D42 (fc33b58), lepton 0.5.1
  et `EXIGENCES.md` §EP-7 (a1ae0eb). Essai après : trunk cohérent 45/45 relevés identiques, incohérent :
  messages attendus, codes et états inchangés hors D42. Essai VSCodium (utilisateur) conforme ; constat
  d'ordre dans le canal de sortie corrigé (c5937ed, PA-E15). `pytest` 699 verts (680 + 19) ; `valider-schemas.sh`
  conforme. Publication : fusion `--no-ff` dans `main`, push, pipx depuis `main` ; essais supprimés ;
  `doc/devenv/HORS-PLAN.md` D41, D42 annotés.
- 2026-12-08 — EP-8. Préparation au Mac (`rapports/ep-8-mac.md` §1) : têtes publiées ; attendus de C3
  (`essais/env-13-vierge` regreffé, PA-P, 3899 liens = `<ROOTSTOCK>`), C4 (fixture d'EP-2), C5 (scripts
  `projet.sh`, `portable.sh`, `audit-ep7.sh`) ; contrôle sur une origine distincte (classes d'écart) ;
  pytest 699. Consigne `consignes/ep-8-debian.md` (PA-E16, ca1a57c poussé). Ordre `REP8-1` à la VM :
  `FIN-SUCCÈS` (rapport `rapports/ep-8-debian.md`, 9cb7437) ; scion 0.6.4.0, lepton 0.5.1, extension
  0.6.0 installés ; `$U`, `$E13`, `$R53` regreffés (3899 liens = Mac) ; fixture 0 écart, pytest 699 ;
  C5 aux seules classes « hôte » et « commit local » ; oracle : 16 presets, sections et symboles = 
  `env-72-debian`, mklepton = `ep-6-apres` ; VSCodium conforme. Quatre décisions en cours d'ordre
  (PA-E16 (VM)), dont trois défauts de consigne. Comparaisons refaites au Mac. PA-E17 : fusions, push,
  hors-plan H14 à H16 ; fin du plan.
- 2026-12-08 — Après la fin du plan (hors étape) : H12 traité. Skill `lepton-cibles` révisée par la
  session, téléversée sur le compte claude.ai par l'utilisateur, synchronisée (`claude -p` hors du
  dépôt), importée par `scripts/importer-skills.sh lepton-cibles` (copie = fichier téléversé,
  sha256 `b5d67922…5ae9`).
- 2026-12-08 — Révision du plan demandée (H14, H15, H16) : analyse de faisabilité (skill
  `lepton-portage-instructions`, étape 1) validée ; rédaction reportée à une nouvelle session.
- 2026-12-08 — Révision 2 du plan (skill `lepton-portage-instructions`, étapes 2 à 9), branche
  `espace-projet/plan-2` : `etapes/EP-9-outillage-h14-h16.md` ; ORCHESTRATION §4 (PA-E16, PA-E17 clos ;
  PA-E18, PA-E19) et §6 (EP-9, dépend d'EP-8) ; `HORS-PLAN.md` H14 à H16 repris en EP-9, H17 (validation
  Debian d'EP-9). Relecture indépendante (effort `xhigh`, lecture seule ; l'agent a aussi lancé `iconv`, `od`, `ls` du profil VSCodium et lu
  `.claude/settings.json`, sans écriture) : 8 constats à corriger, 5 suggestions, aucun bloquant ;
  1, 2, 4, 5 vérifiés par la session (décision H14/H15 rouverte ; `resume.tsv` invalides : ceux
  d'EP-7, pas d'EP-8 ; `$HOME/.vscode-oss` en dur et « déjà installée » dans `install-vscodium.sh` ;
  en-tête du hors-plan). Appliqués sur décision de l'utilisateur : tous (1 à 13, dont PA-E2 à PA-E15
  passés à « clos »). Écartés : aucun. 3, 6 à 13 non rejoués par la session ;
  faits cités relus (skill `lepton-cibles` l. 120-128, `install-vscodium.sh` l. 355-358 et 524-536,
  `fd5f9bf:extension/dist/lepton-0.5.6.vsix`).
- 2026-12-08 — `espace-projet/plan-2` fusionnée `--no-ff` dans `main` (417444e) et `main` poussé (PA-P,
  accord de l'utilisateur) ; branche `plan-2` laissée locale. Fin de la session de révision.
- 2026-12-11 — EP-9. Audit (`rapports/ep-9-outillage.md` §1) : H14, aucun réglage ne déclare de portée, réglage
  utilisateur non lu par `generate` ; H15 reproduit en `fr_FR.UTF-8` (exception en code 1, confondue
  avec un écart ; en `C`, `lancer()` échoue) ; H16, VSCodium retire l'ancien répertoire à son premier
  lancement (`sharedprocess.log`, profil isolé, ouverture par l'utilisateur). Incident : premier essai
  H16 passé par une variable non découpée par zsh, extension 0.6.0 du profil réel réinstallée à
  l'identique (rapport §0). PA-E18 : recommandations toutes retenues. Commits 9b3ac8e (H14, extension
  0.6.1), 9364e6b (H15, trois tests au lieu de deux), 54ca661 (skill `lepton-cibles` : livrée dans
  `~/Downloads`, téléversée par l'utilisateur, synchronisée, importée, sha256 `fa650914…a3b3`).
  Validation : `pytest` 702, `npm test` 35 ; essai VSCodium de l'utilisateur sur une copie par `tar`
  conforme (réglage dans *Utilisateur* et *Espace de travail*, pas par dossier ; `ESSAI0961` conservé
  par `generate`, 20 lignes `adapter serial`) ; cas réel H15 : code 1, `écart`, sans exception.
  PA-E19 : preuves copiées, essais supprimés (rc 0), fusion et push accordés ; fin du plan.
- 2026-12-11 — Après la fin d'EP-9 : révision 3 du plan demandée (H17) ; analyse de faisabilité (skill
  `lepton-portage-instructions`, étape 1) validée ; rédaction reportée à une nouvelle session.
- 2026-12-11 — Révision 3 du plan (skill `lepton-portage-instructions`, étapes 2 à 9), branche
  `espace-projet/plan-3` : `etapes/EP-10-validation-debian-ep9.md` ; ORCHESTRATION §2 (VM), §4
  (PA-E20, PA-E21) et §6 (EP-10, dépend d'EP-9) ; `HORS-PLAN.md` H17 repris en EP-10. Relecture
  indépendante (effort `xhigh`, lecture seule, aucune écriture) : 0 bloquant, 7 constats à corriger,
  9 suggestions ; 1, 2, 3, 5, 6, 9 vérifiés par la session (bornes de `supprimer-essai.sh` pour les
  journaux ; affectation en tête hors règle `allow` ; `npm test` exige `npm ci` ; `install-vscodium.sh`
  décidé par le classifieur en EP-8, seul le push à invite ; numérotation des écarts d'EP-8 ; règles
  relues à chaud). Appliqués sur décision de l'utilisateur : tous (1 à 16) ; écartés : aucun ;
  4, 7, 8, 10 à 16 non rejoués par la session.
- 2026-12-11 — `espace-projet/plan-3` fusionnée `--no-ff` dans `main` et `main` poussé (PA-P, accord de
  l'utilisateur) ; branche `plan-3` laissée locale. Fin de la session de révision.
- 2026-12-11 — EP-10 : branche `espace-projet/ep-10` (depuis `main` 91d35fe) ; préparation au Mac
  (`rapports/ep-10-mac.md` §1 : têtes, pytest 702, `npm test` 35, cas réel H15, attendus de C2 sur une
  copie de `~/lepton`) ; consigne `consignes/ep-10-debian.md` (PA-E20), 80a397d poussé ; ordre
  `REP10-1` à `debian-linux-vm` : `ACCUSÉ` (écart 1, session ouverte avant le `switch` : poursuite),
  `AVANCEMENT` ×6, `FIN-SUCCÈS` (rapport 3482f33 poussé, C1 à C6 atteints) ; contrôle Mac conforme
  (§3) ; PA-E21 : fusions, push, H17 fait, H18 et H19 hors plan ; fin du plan.
