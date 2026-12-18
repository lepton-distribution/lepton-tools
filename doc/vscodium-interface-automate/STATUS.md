# État du chantier « vscodium-interface-automate »

Source unique de l'état. Mis à jour en fin de chaque session (ORCHESTRATION §3).
Dernière mise à jour : 2026-12-18 — VIA-4 terminée : essais d'ENV-64, d'ENV-69 et d'espace-projet convertis en 12 scénarios ;
un défaut de l'extension trouvé (H17).

## Prochaine action

VIA-5 (`etapes/VIA-5-espace-genere.md`, prérequis VIA-2 et VIA-3 terminés), depuis `main` : inventaire des essais de l'espace
généré pour le PA-V11. Lire `handoff/via-4.md` §Reprise. VIA-6 à VIA-8 sont possibles aussi (ORCHESTRATION §6) ;
VIA-9 attend VIA-5. Défaut H17 (aucune sonde : lancement non annulé) : `ep6/aucune` reste en échec dans la suite.

## Étapes

| Étape | Titre | Statut | Branche(s) | Passation |
| --- | --- | --- | --- | --- |
| plan | Plan du chantier (skill `lepton-portage-instructions`) | terminée (2026-12-15) ; PA-V0 clos | lepton-tools `vscodium-interface-automate/plan` (depuis `main` 009c144) : 39a5429 (skill de session), fb6ae61 (`importer-skills.sh` et tests), puis ce dossier et `CLAUDE.md` (2026-12-15) | — |
| VIA-0 | Prototype : un point de grille rejoué par Playwright attaché à VSCodium | terminée (2026-12-15) | lepton-tools `vscodium-interface-automate/via-0` (depuis `main` 97c6c78), fusionnée dans `main` | `handoff/via-0.md` |
| VSCodium 1.143 | Relèvement de l'épinglage de VSCodium, hors étape (PA-V2) | terminée (2026-12-15) | lepton-tools `vscodium-interface-automate/vscodium-1.143` (depuis `main` 6baeae4), fusionnée dans `main` | `handoff/vscodium-1.143.md` |
| VIA-1 | Socle : lanceur, profil et rootstock d'essai, outils de preuve, forme d'un scénario | terminée (2026-12-15) | lepton-tools `vscodium-interface-automate/via-1` (depuis `main` 7aec7c6), fusionnée dans `main` | `handoff/via-1.md` |
| VIA-1, Debian | A4 et grille `socle` sur la VM, hors étape (T12, PA-V4) ; correction du socle (59ac947) | terminée (2026-12-15) | lepton-tools `vscodium-interface-automate/via-1` et `via-1-debian` (VM), fusionnées dans `main` | `handoff/via-1.md` |
| VIA-2 | Conversion des grilles de l'extension : lots 3 à 6 (hors débogage et cartes) | terminée (2026-12-15) ; 30 scénarios | lepton-tools `vscodium-interface-automate/via-2` (depuis `main` 6572cae), fusionnée dans `main` | `handoff/via-2.md` |
| VIA-3 | Scénarios de débogage sous QEMU (F8) | terminée (2026-12-16) ; 3 scénarios | lepton-tools `vscodium-interface-automate/via-3` (depuis `main` 797e0b3), fusionnée dans `main` | `handoff/via-3.md` |
| VIA-4 | Conversion des essais de l'extension : ENV-64, ENV-69, espace-projet | terminée (2026-12-18) ; 12 scénarios ; défaut H17 | lepton-tools `vscodium-interface-automate/via-4` (depuis `main` 0c5b448), fusionnée dans `main` | `handoff/via-4.md` |
| VIA-5 | Scénarios de l'espace généré | à faire | | |
| VIA-6 | Tests dans l'éditeur : courses de temps, F8 avec adaptateur factice | à faire | | |
| VIA-7 | Contrôles statiques et contrat JSON | à faire | | |
| VIA-8 | Agent qui regarde l'écran, en appoint | à faire | | |
| VIA-9 | Essais avec cartes | à faire | | |
| VIA-10 | Validation Debian groupée | à faire | | |
| VIA-11 | Entrée dans le cycle des chantiers | à faire | | |

Statuts possibles : à faire, en cours, bloquée (raison), terminée (date), abandonnée (décision).

## Emplacements

Valeurs recopiées de `doc/espace-projet/STATUS.md` §Emplacements et de
`scripts/install-vscodium.sh` le 2026-12-11. Le reste s'y lit par section, ainsi que dans
`doc/devenv/DEVENV-STATUS.md` §Emplacements.

| Clé | Valeur |
| --- | --- |
| `<LEPTON_TOOLS>` | `/Users/cle_d_anton/lepton-tools-dev/lepton-tools` |
| `<ROOTSTOCK>` | `/Users/cle_d_anton/lepton` (lu seulement) |
| Essais du chantier | `~/lepton-tools-dev/essais/via-<N>…` ; exécutions des scénarios : `~/lepton-tools-dev/essais/vscodium/<date-heure>/` (VIA-1) |
| Scénarios et socle | `<LEPTON_TOOLS>/essais-vscodium/` (`README.md` : mode d'emploi) |
| VSCodium (Mac) | `/Applications/VSCodium.app` ; lanceur `Contents/Resources/app/bin/codium` ; exécutable Electron `Contents/MacOS/VSCodium` (`doc/devenv/rapports/env-66-mac.md` ; lancement et attache prouvés en VIA-0, 2026-12-15) |
| VSCodium (VM) | `/usr/share/codium/codium` ; lanceur `codium` du `PATH` |
| Profil réel, extensions (Mac et VM) | `~/.vscode-oss/extensions/` ; `~/.vscode-oss/argv.json` (locale) |
| Profil réel, stockage partagé (Mac et VM) | `~/.vscode-oss-shared/sharedStorage/` (espaces récents) ; détourné par `--shared-data-dir` |
| Profil réel, journaux (VM) | `${XDG_STATE_HOME:-~/.local/state}/VSCodium/` ; détournés par `--logsPath` |
| Rootstock de référence des scénarios (VM) | `~/lepton-tools-dev/essais/env-28-debian`, par `LEPTON_REF_ROOTSTOCK` : `~/lepton` n'a pas les quatre clones (RVIA1-1) |
| Profil réel, données (Mac) | `~/Library/Application Support/VSCodium/` (réglages : `User/settings.json`) |
| Profil réel, données (VM) | `${XDG_CONFIG_HOME:-$HOME/.config}/VSCodium/` (réglages : `User/settings.json`) |

Le profil réel n'est jamais la cible d'un scénario ; relevé avant et après : ORCHESTRATION §1.

## Versions

État de départ (`CADRAGE.md` §2, relevé le 2026-12-11). Les autres versions épinglées :
`doc/espace-projet/STATUS.md` §Versions et `doc/devenv/DEVENV-STATUS.md` §Versions épinglées. Une
étape qui change une version l'écrit ici.

| Élément | Valeur de départ | Changé par |
| --- | --- | --- |
| lepton-tools | `main` 009c144 = distant (`git ls-remote`, 2026-12-15) | |
| Extension Lepton | 0.6.1 (`extension/dist/lepton-0.6.1.vsix`) ; `npm test` : 35 tests | |
| lepton | 0.5.1 | |
| VSCodium | 1.135.06055 (`scripts/install-vscodium.sh`) ; Electron 42.8.1, Node du runtime 24.18.1 (R66-1) | **Mac : 1.143.17232, Electron 43.7.7**, constaté au début de VIA-0 (2026-12-15) ; origine non établie. **Dépôt, Mac et VM : 1.143.17232** (commit c072cf64 ; Mac : Electron 43.7.7, Node du runtime 24.21.0) depuis le 2026-12-15, `rapports/vscodium-1.143.md` |
| Node.js | Mac v22.15.0 ; VM v20.19.2, npm 9.2.0 (EP-10) | inchangé ; `playwright-core` 1.66.0 fonctionne avec v20.19.2 (T7, RVIA1-2) |
| VM Debian | 13.7, X11, MATE | relevé le 2026-12-15 (RVIA1-1) |
| `playwright-core` | non installé ; version à fixer au PA-V1 | 1.66.0 (PA-V1, 2026-12-15) ; depuis VIA-1 : `essais-vscodium/package.json`, `npm ci` |
| Claude Code | 2.1.347 (Mac, 2026-12-15) | |

## Décisions

V1 à V4 (utilisateur, 2026-12-08 et 2026-12-11) : `CADRAGE.md` §5, non recopiées.

| ID | Date | Décision | Auteur |
| --- | --- | --- | --- |
| P1 | 2026-12-11 | Direction validée : scénarios écrits en scripts Playwright attachés à VSCodium, verdict calculé (`CADRAGE.md` §6.1 à §6.3) ; le plan commence par un prototype suivi d'un arrêt. | utilisateur (question posée) |
| P2 | 2026-12-11 | Périmètre : l'extension **et** l'espace généré par `lepton generate` ; les grilles d'ENV-9 et d'EP-4 à EP-6 sont converties aussi. | utilisateur (question posée) |
| P3 | 2026-12-11 | Inclus au plan, en plus de la conversion des grilles sous QEMU : (a) tests dans l'éditeur : courses de temps (L6-6), F8 avec un adaptateur de débogage factice ; (b) contrôles statiques et contrat JSON ; (c) agent qui regarde l'écran, pour mettre au point les scripts et couvrir ce qu'ils n'atteignent pas ; (d) essais avec cartes : **NUCLEO-F429ZI et NUCLEO-WL55JC1**, en fin de plan, avec autorisation d'écriture flash. | utilisateur (question posée) |
| P4 | 2026-12-11 | Préfixe `VIA-N`, points d'arrêt `PA-Vn` ; branches `vscodium-interface-automate/via-<N>`. | utilisateur (question posée) |
| P5 | 2026-12-11 | Découpage VIA-0 à VIA-11. L'utilisateur a validé sept étapes (prototype ; socle ; grilles des lots 3 à 6 ; débogage sous QEMU ; essais d'ENV-64, d'ENV-69 et d'espace-projet ; validation Debian ; entrée dans le cycle). P2 et P3 ajoutent VIA-5 à VIA-9 ; validation Debian et entrée dans le cycle renumérotées VIA-10 et VIA-11. Les essais avec cartes (« en fin de plan ») sont en VIA-9 : dernière étape de conversion, avant VIA-10 et VIA-11. | proposition de la session ; **confirmé par l'utilisateur** (PA-V0, 2026-12-15 ; T11) |
| P6 | 2026-12-11 | Plan établi dans la session claude.ai, puis lancé dans une session Claude Code. État propre dans ce dossier (ORCHESTRATION, STATUS, HORS-PLAN, `etapes/`, `handoff/`, `rapports/`, `consignes/`). | utilisateur |
| P7 | 2026-12-11 | H1 à H4 consignés dans `HORS-PLAN.md`. | proposition de la session ; **confirmé par l'utilisateur** (PA-V0, 2026-12-15) |
| PA-V0 (relecture) | 2026-12-11 | Les 21 constats de la relecture indépendante (`rapports/plan-relecture.md` §1 A et B) : retenus et appliqués. Les suggestions (§1 C) : présentées le 2026-12-15, ligne suivante. | utilisateur |
| PA-V0 (suggestions) | 2026-12-15 | Le §1 C du rapport compte 12 suggestions (S1 à S12), et non 11. Appliquées : S1 à S8, S9(a), S10, S11. Écartées : S9(b), contre-épreuve de L6-6 avec la 0.5.0 en VIA-3 (déjà en VIA-6) ; S12, longueur des contextes. Détail : `rapports/plan-relecture.md` §3. | utilisateur (question posée) |
| PA-V0 (besoins) | 2026-12-15 | B1 et B3 de `CADRAGE.md` §3 confirmés. Les essais avec cartes (VIA-9) restent une exception à B1 : ils demandent la présence de l'utilisateur. | utilisateur (question posée) |
| PA-V0 (découpage) | 2026-12-15 | VIA-0 à VIA-11 confirmées, cartes en VIA-9 (P5, T11). | utilisateur (question posée) |
| PA-V0 (hors plan) | 2026-12-15 | H1 à H4 gardés hors plan (P7) ; H5 et H6 ajoutés par S10. | utilisateur (question posée) |
| PA-V0 (clôture, PA-P) | 2026-12-15 | Fusion `--no-ff` de `vscodium-interface-automate/plan` dans `main` et push de `main` accordés (« oui fusionne et pousse »). La branche n'est pas poussée. | utilisateur |
| VIA-0 (VSCodium) | 2026-12-15 | VIA-0 se joue sur le VSCodium présent sur le Mac, 1.143.17232, et non sur la version épinglée 1.135.06055. Résultats valables pour macOS et 1.143 seulement ; version à épingler : au PA-V2. | utilisateur (question posée) |
| PA-V1 | 2026-12-15 | `playwright-core` 1.66.0 (Node ≥ 20), installé par `npm` dans `~/lepton-tools-dev/essais/via-0/` ; le script reste dans `rapports/via-0-prototype/` et charge le paquet par son chemin explicite. Rootstock d'essai neuf (`lepton seed new`, qemu-mps2-an386, greffons clonés depuis `<ROOTSTOCK>`), puis `lepton generate` ; remise à l'état entre deux rejeux par `lepton file remove`, contrôlée par instantané. Exécutable `/Applications/VSCodium.app/Contents/MacOS/VSCodium`, port 9333. Témoin faux joué en dernier sur un second rootstock neuf, supprimé en entier par `scripts/supprimer-essai.sh` (suppression accordée). Fusible `nodeCliInspect` non lu. | utilisateur (questions posées) |
| PA-V2 (direction) | 2026-12-15 | `CADRAGE.md` §6.1 à §6.3 maintenues ; VIA-1 à VIA-9 non révisées. T9 : `window.menuStyle: custom` dans le profil d'essai. | utilisateur (question posée) |
| PA-V2 (Debian) | 2026-12-15 | T12 : A4 rejoué sur la VM avant VIA-2, une fois le socle de VIA-1 écrit. | utilisateur (question posée) |
| PA-V2 (VSCodium) | 2026-12-15 | Épinglage à relever à 1.143.17232 (dépôt et VM), dans une session dédiée avant VIA-1. | utilisateur (question posée) |
| PA-V2 (observation O1) | 2026-12-15 | Fichier créé dans le trunk avant la pose de l'observateur : hors plan, H7. | utilisateur (question posée) |
| PA-V2 (essais) | 2026-12-15 | `essais/via-0/` gardé jusqu'à VIA-1 ; suppression à proposer en fin de VIA-1. | utilisateur (question posée) |
| PA-V2 (clôture, PA-P) | 2026-12-15 | Fusion `--no-ff` de `vscodium-interface-automate/via-0` dans `main` et push de `main` accordés. La branche n'est pas poussée. | utilisateur (question posée) |
| VSCodium 1.143 (rattachement) | 2026-12-15 | Session hors étape du chantier VIA : branche `vscodium-interface-automate/vscodium-1.143`, passation `handoff/vscodium-1.143.md` ; aucune étape renumérotée. | utilisateur (question posée) |
| VSCodium 1.143 (F8) | 2026-12-15 | Contrôle demandé par L6-4 : lecture du code de l'hôte d'extensions de 1.143 seule ; preuve par exécution laissée à VIA-3. | utilisateur (question posée) |
| VSCodium 1.143 (VM) | 2026-12-15 | Commandes lancées sur la VM par l'utilisateur, sorties collées et contrôlées par la session ; ni consigne ni ordre. | utilisateur (question posée) |
| VSCodium 1.143 (Mac) | 2026-12-15 | Réinstallation par `scripts/install-vscodium.sh`, l'application présente étant mise à la corbeille par l'utilisateur. | utilisateur (question posée) |
| VSCodium 1.143 (documentation) | 2026-12-15 | Ligne VSCodium de `doc/devenv/DEVENV-STATUS.md` §Versions épinglées mise à jour ; `extension/` non modifiée (ses commentaires citent 1.135 ; y toucher imposerait une nouvelle version du `.vsix`). | utilisateur (accord sur le plan de session) |
| VSCodium 1.143 (script) | 2026-12-15 | Défaut de `version_vscodium()` sur Debian (codium retiré, vu comme installé) corrigé dans cette session ; commit 3046571 et push de la branche accordés. | utilisateur (question posée) |
| VSCodium 1.143 (clôture, PA-P) | 2026-12-15 | Fusion `--no-ff` de `vscodium-interface-automate/vscodium-1.143` dans `main` et push de `main` accordés. | utilisateur |
| PA-V3 (emplacement) | 2026-12-15 | `essais-vscodium/` à la racine du dépôt, avec son propre `package.json` ; `playwright-core` 1.66.0 exact, seule dépendance, `package-lock.json` versionné, `node_modules/` ignoré ; installation par npm accordée. `extension/` inchangée. | utilisateur (questions posées) |
| PA-V3 (scénario) | 2026-12-15 | Un module `.mjs` par point de grille : source, extensions et réglages déclarés, étapes (geste ; preuves : journal, écart de l'instantané, texte de la fenêtre) ; le socle calcule le verdict. Réglages d'essai dans `User/settings.json` du profil d'essai. | utilisateur (question posée) |
| PA-V3 (rapport) | 2026-12-15 | Sous `~/lepton-tools-dev/essais/vscodium/<date-heure>/` : un JSON par scénario, une synthèse TSV, les pièces ; seul ce qu'une étape cite va dans `rapports/`. `scripts/comparer-releves.py` réservé à VIA-10. | utilisateur (question posée) |
| PA-V3 (rootstock, T1) | 2026-12-15 | Modèle créé par `lepton seed new` à chaque exécution, copie et profil neufs par scénario ; supprimés si le verdict est celui attendu, gardés sinon jusqu'à l'exécution suivante ; toute suppression par `scripts/supprimer-essai.sh`, lancé par le lanceur. Un trunk n'est jamais réparé. | utilisateur (question posée) |
| PA-V3 (langue, extensions) | 2026-12-15 | Interface en anglais, sans pack. Extensions tierces (pack français compris) déclarées par scénario, copiées du profil réel, lu seulement, à la version de `scripts/extensions.lst`. | utilisateur (question posée) |
| PA-V3 (équivalence, T2) | 2026-12-15 | Un scénario doit échouer une fois, à sa mise au point : avec l'ancien `.vsix` si le point a un défaut connu et que ce `.vsix` fonctionne avec lepton 0.5.1 ; sinon fonction coupée par son réglage ; sinon geste omis. Preuve notée au rapport. | utilisateur (question posée) |
| PA-V3 (permission) | 2026-12-15 | Règle `allow` de `.claude/settings.json` pour `essais-vscodium/lancer.mjs`, deux formes : `Bash(essais-vscodium/lancer.mjs:*)` et `Bash(~/lepton-tools-dev/lepton-tools/essais-vscodium/lancer.mjs:*)`. | utilisateur (question posée) |
| PA-V4 (rapport) | 2026-12-15 | Rapport accepté, y compris la garde de l'enveloppe par le canal « Lepton » au lieu des heures. | utilisateur (question posée) |
| PA-V4 (essais) | 2026-12-15 | `essais/via-0/`, `essais/via-1/` et `essais/vscodium/` supprimés par `scripts/supprimer-essai.sh`. | utilisateur (question posée) |
| PA-V4 (Debian, T12) | 2026-12-15 | A4 rejoué sur la VM par un ordre `RVIA1-1` à la session Claude Code de la VM, dans une session hors étape, avant VIA-2. | utilisateur (question posée) |
| PA-V4 (clôture, PA-P) | 2026-12-15 | Fusion `--no-ff` de `vscodium-interface-automate/via-1` dans `main` et push de `main` accordés. La branche n'est pas poussée. | utilisateur (question posée) |
| RVIA1-1 (consigne, PA-P) | 2026-12-15 | Consigne `consignes/via-1-debian.md` validée (dérogation du §4.4 comprise), push de `vscodium-interface-automate/via-1`, envoi de l'ordre. | utilisateur |
| RVIA1-1 (correction) | 2026-12-15 | Le socle est corrigé dans la session hors étape, avant VIA-2, puis rejoué sur la VM par un second ordre, `RVIA1-2`. | utilisateur (question posée) |
| RVIA1-1 (isolation) | 2026-12-15 | Périmètre : `--logsPath` et `--shared-data-dir` vers le profil d'essai ; `~/.vscode-oss-shared/sharedStorage` et `~/.local/state/VSCodium` entrent dans le relevé du profil réel. | utilisateur (question posée) |
| RVIA1-1 (espaces récents) | 2026-12-15 | Les 30 espaces d'essai de la liste réelle des récents du Mac sont laissés en l'état. | utilisateur (question posée) |
| RVIA1-2 (consigne, PA-P) | 2026-12-15 | Consigne `consignes/via-1-debian-2.md` validée, push de `vscodium-interface-automate/via-1`, envoi de l'ordre. | utilisateur |
| RVIA1-2 (clôture, PA-P) | 2026-12-15 | Fusion de `via-1-debian` dans `via-1`, puis `--no-ff` dans `main` ; push de `main` ; suppression d'`essais/vscodium/` du Mac par `scripts/supprimer-essai.sh`. | utilisateur |
| PA-V5 (classement) | 2026-12-15 | Inventaire des 45 points validé (`rapports/via-2-conversion.md` §1) : 42 convertis, 2 en partie, 1 caduc ; 30 scénarios. Lot 3 n° 14 abandonné. Installation sur le profil réel (lot 3 n° 1) et Finder (lot 5 n° 7) : hors plan, H8 et H9. | utilisateur (question posée) |
| PA-V5 (extensions tierces, T5) | 2026-12-15 | Constats de CMake Tools, clangd et XML inclus dans la suite ; un échec fait échouer le scénario et sa raison nomme l'extension tierce ; il est présenté à l'utilisateur, rien n'est corrigé d'office. | utilisateur (question posée) |
| PA-V5 (rootstock, socle) | 2026-12-15 | Rootstock `essai` du socle gardé (T6). Trois ajouts au socle : préparation avant l'ouverture de VSCodium ; preuve lue dans le canal « Lepton » ; nombre exact d'appels d'une forme, zéro compris. Complète la forme du PA-V3. | utilisateur (question posée) |
| PA-V5 (isolation) | 2026-12-15 | `XDG_DATA_HOME` et cache XML détournés vers le profil d'essai, télémétrie Red Hat et corbeille coupées ; `~/.local/share/CMakeTools`, `~/.lemminx` et `~/.redhat` entrent dans le relevé du profil réel. | utilisateur (question posée) |
| PA-V6 (rapport, 1re présentation) | 2026-12-15 | Renforcer d'abord : contre-épreuves à compléter pour les étapes non éprouvées, avant validation ; l'étape reste en cours. | utilisateur (question posée) |
| PA-V6 (écarts) | 2026-12-15 | E1 à E7 : aucune suite ; expliqués au rapport §4, sans ligne hors plan. | utilisateur (question posée) |
| PA-V6 (essais) | 2026-12-15 | `essais/vscodium` et `essais/via-2` supprimés par `scripts/supprimer-essai.sh`, une fois le rapport accepté. | utilisateur (question posée) |
| PA-P (VIA-2) | 2026-12-15 | Une fois le rapport accepté : fusion `--no-ff` de `via-2` dans `main` et push de `main` ; branche d'étape non poussée. | utilisateur (question posée) |
| PA-V6 (rapport, 2e présentation) | 2026-12-15 | Rapport accepté ; VIA-2 close. Suppression des essais, fusion et push confirmés. | utilisateur (question posée) |
| PA-V7 (classement) | 2026-12-16 | Inventaire des 16 points validé (`rapports/via-3-debogage.md` §1.7) : 14 convertis, 1 en partie (lancement embOS joué avec FreeRTOS), 1 caduc (L6-3). Trois scénarios dans la grille `lot6` : première session dès l'ouverture, grille complète, témoin. | utilisateur (question posée) |
| PA-V7 (preuve) | 2026-12-16 | Fichier ouvert par chaque cadre de la pile, et non le texte des cadres, qui montre `trunk/` même F8 coupé ; un seul onglet et point rouge visible ; témoin : mêmes lectures, sous le clone. | utilisateur (question posée) |
| PA-V7 (préparation, T5) | 2026-12-16 | Construction dans chaque scénario, avant l'ouverture de VSCodium ; Cortex-Debug et ses dépendances seules dans le profil. Un échec de session fait échouer le scénario et sa raison nomme Cortex-Debug, comme au PA-V5. | utilisateur (question posée) |
| PA-V7 (socle) | 2026-12-16 | Deux ajouts : lancement sans attendre l'observateur, déclaré par le scénario ; relevé des processus de débogage descendants du VSCodium lancé. Un processus restant est arrêté et le scénario n'est pas conforme ; aucun autre processus n'est touché. | utilisateur (question posée) |
| PA-V8 (rapport) | 2026-12-16 | Rapport accepté, limites comprises (0.5.0 non rejouée, 9 preuves non éprouvées, Mac seulement) ; VIA-3 close. | utilisateur (question posée) |
| PA-V8 (essais) | 2026-12-16 | `essais/vscodium` supprimé par `scripts/supprimer-essai.sh`. | utilisateur (question posée) |
| PA-P (VIA-3) | 2026-12-16 | Fusion `--no-ff` de `via-3` dans `main` et push de `main` ; branche d'étape non poussée. | utilisateur (question posée) |
| PA-V9 (classement) | 2026-12-18 | Inventaire des 42 points validé (`rapports/via-4-conversion.md` §1) : 24 convertis, 1 en partie, 5 doublons, 3 caducs ou hors champ, 5 renvoyés à VIA-9 (cartes), 4 cas de choix de sonde simulés ; 11 scénarios. Caducs et non convertibles : H13 à H16. | utilisateur (question posée) |
| PA-V9 (tiers) | 2026-12-18 | Rootstocks « carte » (NUCLEO-F429ZI) et « famille F7 » : dépôts tiers clonés par le réseau (miroirs GitHub `lepton-distribution`), une fois par exécution ; la suite VIA-4 dépend du réseau pour ces scénarios. | utilisateur (question posée) |
| PA-V9 (absences) | 2026-12-18 | Deux ajouts au socle : option d'étape `absence` (pause de 5 s après le geste, puis `CALME`), délai écrit dans chaque scénario d'absence ; lecteur du centre de notifications (D44). | utilisateur (question posée) |
| PA-V9 (sonde) | 2026-12-18 | Déclenchement par la tâche « lepton : flasher … (ST-LINK) », par le lancement F5 pour le cas « une sonde » ; `lepton probe list` simulé dans l'enveloppe (fichier `sondes-simulees.json`, appel marqué « simulé ») ; `probe set` réel, sur le rootstock d'essai. Garde : vrai `probe list` vide sinon arrêt ; numéros `VIA4-FICTIF-<n>` ; OpenOCD factice (arguments notés, code 1) et aucun `openocd` restant. Quatre cas, « aucune sonde » compris. | utilisateur (question posée) |
| PA-V10 (rapport) | 2026-12-18 | Rapport accepté (`rapports/via-4-conversion.md`) : 12 scénarios, 11 conformes sur trois exécutions, 39 contre-épreuves tenues, suite de 48 scénarios aux mêmes verdicts dans les deux ordres (33 min chacun) ; VIA-4 close. | utilisateur (question posée) |
| PA-V10 (E1) | 2026-12-18 | Défaut E1 (aucune sonde : la tâche « flasher » et F5 partent avec `${input:…}` littéral ; VSCodium 1.143 ne tient pas un `undefined` d'entrée `command` pour une annulation) : ligne H17 de `HORS-PLAN.md`, correction de l'extension dans une étape ultérieure ; `ep6/aucune` gardé dans la suite, en échec, jusqu'à la correction. | utilisateur (question posée) |
| PA-V10 (essais) | 2026-12-18 | `essais/via-4` et `essais/vscodium` supprimés par `scripts/supprimer-essai.sh`. | utilisateur (question posée) |
| PA-P (VIA-4) | 2026-12-18 | Fusion `--no-ff` de `via-4` dans `main` et push de `main` ; branche d'étape non poussée. | utilisateur (question posée) |

## Journal

- 2026-12-08 au 2026-12-11 — Session claude.ai (dossier `<LEPTON_TOOLS>` connecté). Analyse d'un
  document de propositions (`sources/`), lecture de `extension/` et des rapports d'essai, sans
  rien exécuter. `CADRAGE.md` écrit le 2026-12-11. Analyse de faisabilité de la skill
  `lepton-portage-instructions` validée par l'utilisateur (P1 à P4) ; plan écrit (ORCHESTRATION,
  STATUS, HORS-PLAN, VIA-0 à VIA-11). Aucune skill de session appliquée : session de plan d'un
  chantier nouveau. Aucun commit, aucune branche.
- 2026-12-11 — Relecture du plan par un agent indépendant (effort `xhigh`, lecture seule), étape 8
  de la skill. Rapport : `rapports/plan-relecture.md`. Aucun constat bloquant ; 21 constats à
  corriger (9 graves), 11 suggestions. Contrôlés par la session dans le dépôt : 1, 2, 3, 4, 14,
  16 ; lus dans les fichiers du plan : 5, 6, 7, 10, 11, 20, 21 ; non rejoués par la session : 8,
  9, 12, 13, 15, 17, 18, 19.
- 2026-12-11 — Les 21 constats appliqués sur décision de l'utilisateur. Principaux effets :
  réglages d'essai dans le profil d'essai et non dans l'espace (1) ; garde contre l'écriture flash
  en VIA-4 (2) ; profil réel défini en deux moitiés et relevé avant et après (3, 4) ; cartes de
  P3 nommées (5) ; VIA-0 réordonnée, sans installation avant le PA-V1, geste d'A4 hors menu
  contextuel (6, 7, 8) ; tension T12 et question Debian au PA-V2 (9) ; VIA-9 dépend de VIA-4
  (10) ; cas L6-6 de VIA-6 rendu déterministe (15) ; règles de permission et volume disque au
  PA-V3 (16, 17) ; VIA-11 recentrée sur les modèles et la skill de planification (19). Constats
  8, 12 et 15 : appliqués sous leur forme prudente, leurs prémisses restant à prouver en VIA-0 et
  en VIA-6. Suggestions non appliquées, dont deux portent sur des faits : exécutable du Mac déjà
  consigné (`doc/devenv/rapports/env-66-mac.md`), contrôle de H14 déjà présent dans
  `extension/test/package.test.ts`.
- 2026-12-11 — Skill `vscodium-interface-automate-session` proposée à l'utilisateur dans la
  session claude.ai (texte dérivé d'`espace-projet-session`, adapté aux règles de ce chantier :
  profil réel, verdict calculé, écriture flash, réglages d'essai). Enregistrée sur le compte par
  l'utilisateur (présente dans la copie synchronisée de la session claude.ai).
- 2026-12-11 — **`scripts/importer-skills.sh` refuse l'import sur le Mac** (« absent de la copie
  synchronisée »), pour la skill nouvelle comme pour `devenv-session`. Constat de l'utilisateur
  (Claude Code 2.1.345) : les skills du compte ne sont plus sous
  `~/.claude/skills/synced/<bucket>/<nom>/` (il n'y reste que les skills fournies par Anthropic),
  mais sous `~/.claude/plugins/synced/<bucket>/<nom>/skills/<nom>/SKILL.md`, chacune emballée en
  plugin ; sept d'entre elles existent en deux répertoires, `<nom>` et `<nom>~g2`, dont le sens
  n'est pas établi. Le script, les tests `tests/test_importer_skills.py`, `CLAUDE.md` et
  `doc/devenv/ORCHESTRATION.md` §5bis citent l'ancien emplacement : correction d'outillage à
  décider (hors étape). Les cinq skills du dépôt sont identiques à celles du compte : rien à
  réimporter pour elles.
- 2026-12-11 — Suites du constat. (1) `~g2` : génération plus récente du même plugin (même
  `server_plugin_id`, une entrée au manifeste) ; seule `lepton-cibles`, modifiée le jour même,
  diffère entre ses générations, et c'est `~g2` qui égale le dépôt et le compte. (2) Skill
  `vscodium-interface-automate-session` copiée par l'utilisateur de `plugins/synced/` vers
  `.claude/skills/` (empreinte égale à celle du compte) : **non suivie, commit dédié à faire**.
  (3) Correctif préparé par la session claude.ai sur demande de l'utilisateur, **non commité** :
  `scripts/importer-skills.sh` cherche d'abord sous `plugins/synced/<bucket>/<nom>[~gN]/skills/<nom>/`
  (génération la plus haute, identifiant du `.meta.json` associé au nom dans `manifest.json`),
  puis à l'ancien emplacement ; `tests/test_importer_skills.py` : 35 tests (19 d'origine
  inchangés, 16 nouveaux). Joués dans la session claude.ai seulement (bash 5.2, Linux) : **à
  rejouer sur le Mac** (bash, awk et sed de macOS) avant commit. `CLAUDE.md` l. 17 cite encore
  l'ancien emplacement.
- 2026-12-11 — Tests du correctif rejoués sur le Mac par l'utilisateur : verts. Sur son
  autorisation (« je t'autorise à le faire à ma place »), la session claude.ai a créé la branche
  `vscodium-interface-automate/plan` depuis `main` 009c144 et fait deux commits, à l'identité git
  de l'utilisateur : 39a5429 (import de la skill de session) et fb6ae61 (`importer-skills.sh` et
  tests). `main` inchangé ; rien de poussé ; ce dossier et `.claude/settings.local.json` restent
  non suivis. Droit de suppression accordé à la session pour les verrous de git. Essai à blanc
  `scripts/importer-skills.sh -n` sur le Mac : non fait par la session (elle n'a pas accès à
  `~/.claude`).
- 2026-12-11 — Essai à blanc `scripts/importer-skills.sh -n` joué sur le Mac par l'utilisateur, à
  fb6ae61 : six skills « identique » (cinq en génération 2, `vscodium-interface-automate-session`
  en génération 1), avis « génération 1 (lepton-cibles) : contenu différent, ignorée ». Conforme
  à l'attendu : le correctif fonctionne avec bash, awk et sed de macOS.
- 2026-12-15 — PA-V0, session Claude Code (2.1.347) sur le Mac. État conforme à ce fichier ; `main`
  égal au distant (009c144). Prémisses des suggestions contrôlées dans le dépôt, sauf S5 (non
  rejouée) et S11 (à observer en VIA-0). Décisions de l'utilisateur : §Décisions, lignes PA-V0.
  Suggestions retenues appliquées ; `tests/test_importer_skills.py` : 35 verts. `CLAUDE.md` complété
  (chantier, skill, branches, copie synchronisée sous `~/.claude/plugins/synced/`). Pas de nouvelle
  relecture indépendante : retouches issues de celle du 2026-12-11. Aucun VSCodium lancé, rien
  d'installé. Deux commits sur `vscodium-interface-automate/plan` : ce dossier, puis `CLAUDE.md`.
- 2026-12-15 — VIA-0 (Mac). VSCodium 1.143.17232 constaté au lieu de 1.135.06055 ; étape jouée sur
  cette version par décision de l'utilisateur. Playwright attaché, A4 conforme dix fois sur dix,
  témoin faux en échec, palette et vue « Architecture » pilotées, menus contextuels dans la fenêtre
  avec `window.menuStyle: custom` seulement. Profil réel et clones lus de `<ROOTSTOCK>` inchangés.
  Debian et Node 20.19.2 : non conclus. Rapport : `rapports/via-0-prototype.md`.
- 2026-12-15 — Session hors étape, VSCodium 1.143.17232. Script relevé (88debd3) ; Mac réinstallé par
  le script, application d'origine de même signature ; VM passée à 1.143 par l'utilisateur, après
  correction d'un défaut du script (3046571). Réglages et extensions inchangés sur les deux hôtes.
  F8 : code lu, non exécuté (VIA-3). Rapport : `rapports/vscodium-1.143.md`.
- 2026-12-15 — VIA-1 (Mac). Audit, PA-V3, socle `essais-vscodium/` (6aa9d8b), règle de permission
  (e4ae081). A4 conforme dix fois sur dix, témoin faux en échec, enveloppe contournée détectée, causes
  d'arrêt dites avec un code non nul. `npm test` 35 et `pytest` 718, avant et après. Profil réel et
  clones lus de `<ROOTSTOCK>` inchangés. Rien de joué sur Debian. Rapport : `rapports/via-1-socle.md`.
- 2026-12-15 — Session hors étape, Debian (T12). `RVIA1-1` : `FIN-ÉCHEC`, treize scénarios en erreur ; sous
  Linux, VSCodium écrit ses journaux hors du profil d'essai. Constat joint : le stockage partagé réel était
  modifié par les essais, au Mac aussi ; les relevés « identique » de VIA-0 et VIA-1 ne le couvraient pas.
  Socle corrigé (59ac947), rejoué au Mac (quatre verdicts tenus, A4 10 sur 10). `RVIA1-2` : `FIN-SUCCÈS`,
  A4 10 sur 10, grille `socle` tenue. Rapports : `rapports/via-1-socle.md` §7, `rapports/via-1-debian.md`.
- 2026-12-15 — VIA-2 (Mac). 45 points inventoriés, 44 convertis en 30 scénarios, un caduc (lot 3 n° 14). Trois
  rejeux et ordre inverse : mêmes verdicts. PA-V6 en deux temps : contre-épreuves renforcées à la demande de
  l'utilisateur (70 pour 63 étapes), suite complète rejouée (33 sur 33, 18 min), rapport accepté. Aucun défaut
  de l'extension ; `extension/` et `lepton/` inchangés. `npm test` 35 ; `pytest` non joué. Profil réel et
  clones lus de `<ROOTSTOCK>` inchangés. Rapport : `rapports/via-2-conversion.md`.
- 2026-12-16 — VIA-3 (Mac). 16 points inventoriés : 14 convertis, 1 en partie, 1 caduc (L6-3) ; trois scénarios
  (`lot6/l6-6`, `lot6/b5-b7`, `lot6/temoin-b`). F8 prouvé par exécution sur VSCodium 1.143 (L6-4). Constat : le texte
  de la pile d'appels montre `trunk/` même F8 coupé ; la preuve est le fichier ouvert. Cinq passages de suite
  conformes, 18 contre-épreuves sur 18, suite complète 36 sur 36 (21 min). Aucun défaut de l'extension ; `extension/`
  et `lepton/` inchangés ; `npm test` et `pytest` non joués. Profil réel et clones lus de `<ROOTSTOCK>` inchangés.
  Rapport : `rapports/via-3-debogage.md`.
- 2026-12-18 — VIA-4 (Mac). 42 points inventoriés (PA-V9) ; 12 scénarios : `env64/` (4), `env69/d36`, `ep1/` (2),
  `ep7/incoherent`, `ep9/h14`, `env53/relais`, `ep6/sonde` et `ep6/aucune` (liste de sondes simulée, OpenOCD factice,
  aucune carte). Socle : absences (5 s), centre de notifications, modèles « carte » et « f7 » (tiers par le réseau),
  sondes simulées, contre-épreuve seule (`#n`). Trois exécutions : mêmes verdicts ; 39 contre-épreuves tenues ; suite
  de 48 scénarios dans les deux ordres, 47 au verdict attendu (33 min). **Défaut de l'extension** : sans sonde, le
  lancement n'est pas annulé (E1, H17). `extension/` et `lepton/` inchangés ; `npm test` et `pytest` non joués.
  Profil réel et clones lus de `<ROOTSTOCK>` inchangés. Rapport : `rapports/via-4-conversion.md`.
