# Plan — relecture indépendante (2026-12-11)

Relecture du plan par un agent indépendant (étape 8 de la skill `lepton-portage-instructions` :
agent `general-purpose`, effort `xhigh`, lecture seule), avant tout commit. Le §1 reproduit son
rapport. Le §2 dit ce que la session principale a contrôlé elle-même. Le §3 dit ce qui a été
appliqué : **les 21 constats, sur décision de l'utilisateur du 2026-12-11** ; les
suggestions ont été présentées au PA-V0 le 2026-12-15 (fin du §3).

Chemins du dépôt relatifs à `lepton-tools/` ; fichiers du plan relatifs à
`doc/vscodium-interface-automate/`. Les numéros de ligne sont ceux des fichiers au moment de la
relecture.

## 1. Rapport de l'agent

Aucun constat bloquant ; 21 constats à corriger avant commit et 11 suggestions. Lecture seule :
aucun fichier modifié. Dépôt réel contrôlé à la tête `main` 009c144 (`origin/main` local
identique).

### A. À corriger, graves (verdicts faux, règle du chantier, décision de l'utilisateur)

**1. `lepton.path` posé dans l'espace d'essai est effacé à chaque régénération : l'enveloppe est
contournée sans signal.**
- Où : `etapes/VIA-0-prototype.md:50-51` ; `CADRAGE.md:184` ; `etapes/VIA-1-socle.md:60-61` (ne
  dit pas où se règle `lepton.path`).
- Preuve : `lepton/generate.py:351-379`, `workspace_settings()` reconstruit tous les réglages.
  Seul `lepton.probeSerial` est repris de l'espace existant (`generate.py:660-668`). `generate`
  est rappelé par `seed config add/remove` (`lepton/configs.py:18-23`) et par `probe set/unset`
  (`lepton/probes.py:271, 282`). `ep-4-generation.md` §6 n° 7 : « Retouche par l'interface …
  effacée par `lepton generate` ».
- Effet : après B2-B3 et les points 7-8 du §5 du lot 6 (F7), après « mémoriser » une sonde
  (VIA-4) et après la retouche puis `generate` (VIA-5), l'extension revient à
  `~/.local/bin/lepton`. Le journal, preuve principale du verdict, ne voit plus rien ; un
  scénario d'absence (« aucun appel ») passe à tort. A4 ne régénère pas : le prototype ne le
  montrera pas.
- Correction : régler `lepton.path` et les réglages de témoin dans `User/settings.json` du profil
  d'essai. Ajouter un piège en VIA-1, VIA-2, VIA-4, VIA-5 et un point au PA-V3. Ajouter au socle
  un contrôle « dernier appel du journal postérieur au dernier geste ».

**2. Le choix de sonde « simulé » de VIA-4 passe forcément par un lancement « carte » ou une tâche
« flasher », sans garde contre l'écriture flash.**
- Où : `etapes/VIA-4-conversion-extension-env-ep.md:35-37, 50-54` ; critères `:64-74`.
- Preuve : `lepton.choisirSonde` est masquée de la palette (`extension/package.json`,
  `commandPalette`, `when: false`). Elle n'est appelée que par les `inputs` des lancements carte
  et des tâches « flasher » (`lepton/generate.py:454-458, 513-517, 602-604`). Un lancement carte a
  `preLaunchTask` « lepton : construire <preset> » puis OpenOCD ; Cortex-Debug écrit par `load`
  (L6-10). La tâche « flasher » fait `program … verify reset exit`.
- Contradiction interne : `etapes/VIA-5-espace-genere.md:82-83` a le critère « aucune tâche
  flasher, aucun lancement carte » ; VIA-4 n'a rien, alors que l'écriture flash n'est accordée
  qu'au PA-V19.
- Correction, au PA-V9 : dire comment la commande est déclenchée ; exiger un rootstock d'essai à
  configuration `carte` construite (skill `lepton-cibles`, durée) ; exiger des numéros de série
  fictifs ; vérifier en tête que le vrai `lepton probe list` est vide, sinon arrêt ; ajouter le
  critère « aucune écriture flash, aucun OpenOCD atteignant une sonde réelle ».

**3. Le « profil réel » est réduit à `~/.vscode-oss` ; la garde mécanique ne couvre que les
extensions.**
- Où : `ORCHESTRATION.md:25-27` ; `STATUS.md:48` ; garde `ls ~/.vscode-oss/extensions` dans
  `VIA-0:48-49, 97`, `VIA-1:58-59, 82`, `VIA-2:72`, `VIA-6:84`, `VIA-8:68`, `VIA-10:43-44, 85`.
- Preuve : `scripts/install-vscodium.sh:143` (Mac :
  `~/Library/Application Support/VSCodium/User/settings.json`) et `:150` (Debian :
  `${XDG_CONFIG_HOME:-$HOME/.config}/VSCodium/…`) ; `ep-0-essai-lien.md:231`. `~/.vscode-oss` ne
  porte que `extensions/` et `argv.json`.
- Effet : un appel qui perd `--user-data-dir` seul écrit dans les réglages et l'état réels sans
  que la garde le voie. En VIA-0 il n'y a pas encore de lanceur ; les options sont tapées.
- Correction : `STATUS.md` §Emplacements liste les deux moitiés du profil réel, Mac et VM. La
  garde relève aussi le répertoire de données réel avant et après.

**4. VIA-10 se contredit sur le profil réel de la VM.**
- Où : `etapes/VIA-10-validation-debian.md:37-39` (C1 : extension « par
  `scripts/install-vscodium.sh` ») contre `:43-44` (C3) et `:85` (« Profil réel de la VM
  inchangé »).
- Preuve : `install-vscodium.sh` n'a aucune option de profil. Piège déjà écrit dans
  `doc/espace-projet/etapes/EP-10-validation-debian-ep9.md` : « vise `$HOME/.vscode-oss` en
  dur ».
- Correction : ou bien C1 n'installe rien dans le profil réel (le socle installe le `.vsix` de
  `dist/` dans le profil d'essai), ou bien « inchangé » se mesure après C1, et C1 est annoncé
  comme la seule écriture admise. Même réserve sur `ORCHESTRATION.md:25`.

**5. Fidélité : la restriction des cartes à NUCLEO-F429ZI et NUCLEO-WL55JC1 est perdue.**
- Où : `STATUS.md:74` (P3 : « essais avec cartes », sans nom) ; `etapes/VIA-9-cartes.md:16-21,
  41-43`.
- Preuve : les sources de VIA-9 portent quatre cartes. `ep-5-debogage.md` §6.2
  (STM32F746G-DISCO) et §6.4 (SAMD21 Xplained Pro) ; `ep-6-sondes.md` §6.2 (cinq cartes) ;
  `env-26-dbg4.md` §4 (quatre cartes).
- « En fin de plan » n'est pas respecté à la lettre non plus : VIA-9 précède VIA-10 et VIA-11, et
  T11 ne le dit pas.
- Correction : P3 reprend les deux cartes et les précisions des trois autres options. VIA-9 classe
  les essais des autres cartes « hors décision, à confirmer au PA-V19 ». T11 et P5 mentionnent la
  place de VIA-9.

**6. VIA-0 : le témoin faux (tâche 4) laisse un fichier régulier dans le trunk d'essai avant les
dix rejeux (tâche 5).**
- Où : `etapes/VIA-0-prototype.md:70-77` ; `ORCHESTRATION.md:155` (T1 arbitrée au PA-V3
  seulement, donc en VIA-1).
- Preuve : `extension/src/watch.ts:121`. La session ne peut pas retirer le fichier : hook
  (`.claude/hooks/proteger-trunk.py:115-129, 137-147`) et `scripts/supprimer-essai.sh:113`. Un
  fichier régulier bloque la regreffe. Le modèle donnait la parade :
  `doc/espace-projet/etapes/EP-0-essai-vscodium-lien.md:76-79`.
- Correction : écrire la parade (rootstock propre au témoin, supprimé entier par
  `supprimer-essai.sh`, ou témoin après les dix rejeux). Ajouter T1 au PA-V1.

**7. VIA-0 : installation et exécution avant le PA-V1 ; version non épinglée.**
- Où : `etapes/VIA-0-prototype.md:27` (« Sans rien installer ni lancer ») contre `:37-38`
  (`npx @electron/fuses read --app …`).
- Preuve : `npx` télécharge et exécute un paquet du registre, sans version. La lecture ne sert
  qu'à la variante `_electron.launch`, que P1 ne retient pas.
- Correction : déplacer cette lecture après le PA-V1, version exacte comprise, ou la retirer.

**8. VIA-0 : le geste d'A4 dépend de T9, non prouvé.**
- Où : `etapes/VIA-0-prototype.md:61-62` (« clic droit …, Nouveau fichier ») ; T9 n'est examinée
  qu'en tâche 6.
- Supposition de l'agent, non vérifiée sur VSCodium 1.135 : sur macOS, les menus contextuels sont
  natifs par défaut, donc hors de portée de l'attache ; un réglage `window.menuStyle: custom`
  existe peut-être.
- Correction : faire A4 par un geste dans la fenêtre (bouton « Nouveau fichier… » de la barre de
  l'explorateur, ou palette). Garder le menu contextuel pour la tâche 6, avec essai du réglage.

**9. Le risque Debian n'est levé qu'en VIA-10, après neuf étapes, sans question à l'utilisateur.**
- Où : `etapes/VIA-0-prototype.md:14, 120` ; `ORCHESTRATION.md:124` (PA-V2) ;
  `CADRAGE.md:208-214`.
- Précédent : PA-E1 d'espace-projet contient « essais (a) et (b) sur la VM Debian avant EP-4, ou
  non ».
- Non prouvé : session Claude Code de la VM capable d'ouvrir une fenêtre ; attache sous Debian ;
  menus et raccourcis.
- Correction : ajouter au PA-V2 (ou au PA-V4) la question « A4 rejoué sur la VM avant VIA-2, ou
  preuve laissée à VIA-10 », et une tension T12.

### B. À corriger, cohérence et critères

**10. Dépendance manquante : VIA-9 dépend de VIA-4.** `etapes/VIA-9-cartes.md:52-53`
(« comparaison avec le scénario simulé de VIA-4 ») contre `:15` et `ORCHESTRATION.md:180` et le
graphe. Correction : ajouter VIA-4, ou rendre la comparaison conditionnelle.

**11. Le PA-V2 n'a ni fusion ni push.** `ORCHESTRATION.md:124` et
`etapes/VIA-0-prototype.md:90-92`, alors que VIA-1 lit `rapports/via-0-prototype.md` et part de
`main`. Correction : l'ajouter.

**12. Critère inexécutable : `git -C <ROOTSTOCK> status --short`.** `VIA-0:102` ; `VIA-1:85`.
Supposition (rootstock non monté) : `~/lepton` n'est pas un dépôt git. Correction : relever tête
et `status --porcelain` de chaque clone lu, forme d'`etat_ref` de `scripts/bout-en-bout.sh`.

**13. T5 est arbitrée après ses premières rencontres.** `ORCHESTRATION.md:159` (PA-V11) ; T5 est
rencontrée en VIA-2 (B1 à B3) et en VIA-3 (Cortex-Debug). Correction : Arbitrage « PA-V5, PA-V7,
PA-V11 ». De même T6 : ajouter PA-V7 et PA-V11.

**14. VIA-3 fixe un ordre que le code actuel ne garantit pas.**
`etapes/VIA-3-debogage-qemu.md:49-50`. Preuve : `extension/src/debug.ts:42` (`void this.load()`,
non attendu) puis `:61-63`. L'ordre du point 6 du §5 du lot 6 date de la 0.5.0. Correction :
constater les deux lignes, sans ordre.

**15. VIA-6 : le verdict du cas L6-6 est indéterminé tel qu'écrit.**
`etapes/VIA-6-tests-dans-editeur.md:58, 67-68`. En 0.6.1 le traceur est rendu aussitôt, mais la
réécriture exige la table (`debug.ts:46-49`), chargée par un `seed status` d'environ 1 s (L6-3).
Un adaptateur factice instantané peut envoyer sa pile avant. Correction : l'enveloppe retarde
`seed status --json` d'une durée paramétrée ; l'adaptateur factice attend un signal ; dire comment
obtenir la 0.5.0 (`git show 27e697f:extension/dist/lepton-0.5.0.vsix`). Même fichier, `:82-83` :
le critère ne couvre que `extension/src`, alors qu'un script ajouté à `extension/package.json`
change le `.vsix`. Aligner sur `VIA-7:83-84`.

**16. La commande de lancement de la suite n'est pas confrontée aux règles de permission.**
`etapes/VIA-1-socle.md:51` ; `etapes/VIA-11-…md:39-40`. Preuve : `.claude/settings.json`
n'autorise que `supprimer-essai.sh`, `pipx install`, `git clone`, `pytest` par deux chemins.
B1 (« sans l'utilisateur ») en dépend. Correction : ajouter au PA-V3 (règle `allow` ou non, forme
exacte) et au PA-V23.

**17. Profils et rootstocks « neufs par exécution » : suppression et volume non traités.**
`etapes/VIA-1-socle.md:55, 91`. Preuve : `CLAUDE.md` (suppressions par
`scripts/supprimer-essai.sh`) ; `ep-9-outillage.md` §5 (`essais/ep-9` : 633 Mo). Correction :
point du PA-V3 (qui supprime, par quelle voie, budget disque).

**18. PA-V0 : la skill `vscodium-interface-automate-session` n'a ni auteur ni texte.**
`ORCHESTRATION.md:67-68, 122` ; `STATUS.md:13-14`. Correction : dire qui la rédige, où le texte
est déposé (hors `.claude/skills/`), et que l'utilisateur l'importe.

**19. VIA-11 : prémisse non étayée et commande d'audit inadaptée.** `:5` : aucune règle
permanente ne dit « essai VSCodium par l'utilisateur » ; les occurrences sont des points d'arrêt
clos. `:30` : la commande rend 616 lignes ; « hors rapports » n'y est pas. Supposition : le vrai
levier est la skill de planification `lepton-portage-instructions`. Correction : reformuler le
contexte, borner la commande, nommer la skill de planification.

**20. `CADRAGE.md` : en-tête périmé et attributions.** `:3-9` contredit P6 (plan établi en session
claude.ai). `:117, 119` : B1 et B3 attribués à « utilisateur, 2026-12-08 » ; B3 n'est pas dans les
décisions données au relecteur. `:120` : B4 reste « à confirmer » alors que P1 valide le verdict
calculé. `:96`, `:94` : chemins `etapes/EP-9-…` et `consignes/env-66-debian.md` sans leur dossier.
`:30` : « arbre propre », alors que `.claude/settings.local.json` est non suivi.

**21. `ORCHESTRATION.md:23-24` préjuge T4.** « Jamais jugé … par un agent » est posé en principe,
alors que T4 est tranchée au PA-V17. À marquer proposition.

### C. Suggestions

- Exécutable du Mac déjà consigné : `doc/devenv/rapports/env-66-mac.md:130-131` donne
  `/Applications/VSCodium.app/Contents/MacOS/VSCodium`. Le citer, à confirmer.
- `VIA-0:67-68`, « rien d'autre » : `instantane.py` écrit aussi une ligne par répertoire hors
  trunk ; celle du répertoire du clone change.
- `VIA-0:44-55`, montage incomplet : création du rootstock d'essai et `lepton generate` ; le
  script rangé dans `rapports/` ne résoudra pas `playwright-core` installé sous `essais/via-0/` ;
  commande d'installation du `.vsix` ; `node` vu par la session (`DEVENV-STATUS.md:153` signale un
  `/usr/local/bin/node` 24.13.1 à côté du Node 22.15.0 de nvm).
- `VIA-7:4-7`, « aucun test ne les cherche » : inexact pour H14
  (`extension/test/package.test.ts:24-41` le contrôle depuis EP-9). `probe list` n'est pas dans
  `env-8-interface.md` ; la source est `ep-6-sondes.md`. Dire « une session par lot ».
- VIA-4 : le nombre et l'ordre des `seed status --json` varient d'un essai à l'autre : ne pas
  constater un compte exact.
- Sources : `ep-9-outillage.md` §4 et `ep-8-debian.md` §7 ne sont dans aucune étape. Sections « à
  relever » déjà connues : `ep-5-debogage.md` §6.1 à §6.5, `env-25-dbg5.md` §3.3,
  `env-26-dbg4.md` §4, `env-30-taches.md` §8.3. Essais non listés : `env-9-r4.md` §5,
  `env-42-core-cm4.md` §4.3, `env-53-debian.md` §5.3, `env-68-lepton.md` §4.5, `env-11-mac.md`
  §2bis.
- `VIA-9:50` : le nom « (carte, OpenOCD) » n'est qu'une des formes ; avec une carte nommée :
  « (<carte>, OpenOCD, <sonde>) ».
- VIA-10 : reprendre le piège « session VM ouverte avant le `switch` ». `VIA-11:79` : écrire
  « verdicts égaux aux attendus » plutôt que « verts ».
- VIA-8 : conseillée juste après VIA-2. VIA-3 : ajouter la contre-épreuve de L6-6 avec le `.vsix`
  0.5.0.
- `HORS-PLAN.md` : le §10 de la proposition (instrumentation dans l'extension) et
  `@vscode/test-cli` n'y sont pas.
- Perte de focus (supposition) : la palette se ferme si la fenêtre perd le focus pendant la suite.
  À relever en VIA-0.
- Forme : les contextes de VIA-3, 5, 6, 7, 9 et 10 dépassent cinq phrases.

### Vérifié conforme par l'agent

Comptes de `CADRAGE.md` §2 ; versions ; sections et points cités des rapports des lots 3 à 6 et
des rapports ENV et EP ; identifiants L6-3 à L6-10, D12, D23, D24, D31, D36, D44, D45, H14, H19 ;
délais et réglages du code de l'extension ; `.vsix` de 0.5.0 (27e697f) à 0.6.1 (9b3ac8e) dans
l'historique ; hook et `supprimer-essai.sh` ; `bout-en-bout.sh` l. 62 à 65 ; cohérence de PA-V0 à
PA-V24 et des dépendances (sauf constat 10) ; gabarit, moins de 200 lignes, un point d'arrêt avant
tout code dans chaque étape ; fidélité de P1, P2, P4, P5, P7 et de V1 à V4.

### Non vérifié par l'agent

`<ROOTSTOCK>`, `/Applications/VSCodium.app`, `~/.vscode-oss`, la VM (non montés) ; tout ce qui
touche Playwright, l'attache, les fusibles Electron et le comportement de VSCodium 1.135 (aucune
exécution) ; sources externes de `CADRAGE.md` ; égalité de `main` avec le distant réel (sans
`fetch`) ; contenu de la skill `lepton-portage-instructions` ; conformité de `sources/` à
l'original.

## 2. Contrôles de la session principale

| Constat | Contrôle | Résultat |
| --- | --- | --- |
| 1 | `lepton/generate.py` (`workspace_settings`, `probe_serial`), `lepton/configs.py` l. 18 à 23, `ep-4-generation.md` l. 259 | confirmé |
| 2 | `lepton/generate.py` l. 43, 418, 602-603 (`program … verify reset exit`) | confirmé |
| 3, 4 | `scripts/install-vscodium.sh` l. 141 à 151 ; aucune occurrence de `user-data-dir` ni d'`extensions-dir` | confirmés |
| 14 | `extension/src/debug.ts` l. 42 et 61 à 63 | confirmé |
| 16 | `.claude/settings.json`, bloc `permissions` | confirmé |
| 5, 6, 7, 10, 11, 20, 21 | relecture des fichiers du plan | confirmés |
| Exécutable du Mac | `doc/devenv/rapports/env-66-mac.md` l. 130-131 | confirmé |
| H14 déjà contrôlé | `extension/test/package.test.ts` l. 24 et suivantes | confirmé |
| 8, 9, 12, 13, 15, 17, 18, 19 et les autres suggestions | non rejoués | à juger sur pièces |

## 3. Application (2026-12-11, décision de l'utilisateur : « applique les 21 constats »)

Les numéros de ligne du §1 ne valent plus après application.

| Constat | Appliqué dans |
| --- | --- |
| 1 | `CADRAGE.md` §6.4 ; VIA-0 tâches 2 et 5 ; VIA-1 (audit, PA-V3 point 10, réalisation : réglages dans le profil et garde de l'enveloppe, critère, piège) ; pièges et critères de VIA-2, VIA-4, VIA-5 ; ORCHESTRATION §4 PA-V3 |
| 2 | VIA-4 (inventaire, PA-V9, garde de tête, critère, pièges) ; ORCHESTRATION §4 PA-V9 |
| 3 | ORCHESTRATION §1 (profil réel en deux moitiés, relevé) et §2 ; `STATUS.md` §Emplacements ; critères de VIA-0, 1, 2, 4, 5, 6, 8, 10 |
| 4 | VIA-10 (C1, C3, critère, PA-V21) ; ORCHESTRATION §1 (exception) et §4 PA-V21 |
| 5 | `STATUS.md` P3 et P5 ; VIA-9 (contexte, classement « hors décision », PA-V19, critère) ; ORCHESTRATION §4 PA-V19, §5 T11 |
| 6 | VIA-0 : dix rejeux avant le témoin faux, parade écrite ; ORCHESTRATION §4 PA-V1, §5 T1 |
| 7 | VIA-0 tâche 1 (ni `npm` ni `npx`) et PA-V1 ; ORCHESTRATION §4 PA-V1 |
| 8 | VIA-0 tâche 3 (bouton de la barre de l'explorateur) et tâche 6 (menu contextuel, réglage à chercher) ; prémisse non prouvée |
| 9 | ORCHESTRATION §5 T12, §4 PA-V2 ; VIA-0 (prérequis, rapport, PA-V2) |
| 10 | ORCHESTRATION §6 (tableau, graphe) ; VIA-9 prérequis |
| 11 | ORCHESTRATION §4 PA-V2 ; VIA-0 PA-V2 |
| 12 | VIA-0 (tâche 1, critère) ; VIA-1 (critère) ; prémisse « `<ROOTSTOCK>` n'est pas un dépôt git » non vérifiée : formulé sans la supposer |
| 13 | ORCHESTRATION §5 T5 et T6, §4 PA-V5, PA-V7, PA-V11 ; VIA-2 (inventaire, PA-V5) ; VIA-3 (PA-V7) |
| 14 | VIA-3 tâche 3 (canal « Lepton », sans ordre imposé) |
| 15 | VIA-6 (cas L6-6 avec retard de l'enveloppe et signal, contre-épreuve sur 0.5.0 à 27e697f, critère sur `package.json`) ; commit 27e697f contrôlé par la session |
| 16 | VIA-1 (audit, PA-V3 point 9) ; VIA-11 (audit, PA-V23 point 6) ; ORCHESTRATION §4 PA-V3, PA-V23 |
| 17 | VIA-1 (audit, PA-V3 point 11, piège) ; ORCHESTRATION §4 PA-V3 |
| 18 | ORCHESTRATION §3 et §4 PA-V0 ; `STATUS.md` §Prochaine action |
| 19 | VIA-11 (contexte, audit borné, PA-V23 point 6, critère) ; ORCHESTRATION §4 PA-V23 |
| 20 | `CADRAGE.md` (en-tête, §2, §2.4, §3 B1, B3, B4) ; ORCHESTRATION §4 PA-V0 (B1 et B3 à confirmer) |
| 21 | ORCHESTRATION §1 (verdict par un agent : proposition, PA-V17) |

Suggestions du §1 C : non appliquées à cette date. Deux portent sur des faits et sont à traiter en premier au
PA-V0 : l'exécutable du Mac est déjà consigné (`doc/devenv/rapports/env-66-mac.md` l. 130-131 :
`/Applications/VSCodium.app/Contents/MacOS/VSCodium`) alors que le plan dit « à relever » ;
VIA-7 écrit qu'aucun test ne cherche H14, alors que `extension/test/package.test.ts` le contrôle
depuis EP-9.

### Suggestions (2026-12-15, PA-V0, décision de l'utilisateur)

Le §1 C compte 12 puces, et non 11. Elles sont numérotées S1 à S12 dans leur ordre ; S9 se divise en
(a) place de VIA-8 et (b) contre-épreuve de L6-6 en VIA-3.

| N° | Contrôle de la session du 2026-12-15 | Sort |
| --- | --- | --- |
| S1 | `Contents/MacOS/` ne contient que `VSCodium` | appliquée : `STATUS.md` §Emplacements, ORCHESTRATION §2, VIA-0 |
| S2 | `instantane.py` : une ligne `d` par répertoire hors du trunk | appliquée : VIA-0 tâche 3 |
| S3 | `lepton seed new` n'appelle pas `lepton generate` ; deux Node sur le Mac ; résolution de `playwright-core` non essayée | appliquée : VIA-0 tâches 1 et 2, PA-V1 |
| S4 | `package.test.ts` contrôle `lepton.probeSerial` seul ; `probe list` absent d'`env-8-interface.md` | appliquée : VIA-7 |
| S5 | non rejoué ; `env-53-debian.md` §5.3 montre des `seed status` lancés par l'extension autour des actions | appliquée : VIA-4, pièges |
| S6 | les sections existent toutes et ont été lues | appliquée : sources de VIA-3, VIA-4, VIA-5, VIA-9 |
| S7 | `lepton/generate.py`, `launch_configurations` | appliquée : VIA-9 |
| S8 | `EP-10-validation-debian-ep9.md`, préalable et pièges | appliquée : VIA-10, VIA-11 |
| S9 | (b) déjà en VIA-6 tâche 4 ; T2 au PA-V3 | (a) appliquée : VIA-8, ORCHESTRATION §6 ; **(b) écartée** |
| S10 | proposition §10 et §4.1, absents de `HORS-PLAN.md` | appliquée : H5, H6 |
| S11 | supposition, non vérifiée | appliquée : VIA-0 tâche 6, à observer |
| S12 | forme seule | **écartée** |

Pas de nouvelle relecture indépendante pour ces retouches : elles sont issues de celle du 2026-12-11
(plan de session accepté par l'utilisateur).
