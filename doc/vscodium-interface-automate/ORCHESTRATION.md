# Orchestration du chantier « vscodium-interface-automate »

Fichier de référence de toute session Claude Code de ce chantier. À lire en entier au début de
chaque session, avec `STATUS.md`, le fichier de l'étape courante et la dernière passation.
Chantier distinct des chantiers « environnement de développement Lepton » (`doc/devenv/`, étapes
ENV-N, en pause) et « espace-projet » (`doc/espace-projet/`, étapes EP-N, plan terminé le
2026-12-11).

## 1. Objet et principes

- Objet : `CADRAGE.md` §1. Les essais de l'extension Lepton et de l'espace généré, joués à la main
  dans VSCodium, deviennent des scénarios exécutables qui pilotent l'interface réelle.
- Archétype : infrastructure et outillage. **L'outillage n'a pas de feuille de route propre** : le
  chantier convertit les essais manuels qui existent (`CADRAGE.md` §2.3). Tout scénario nouveau,
  sans essai manuel d'origine ni défaut relevé, est une question pour l'utilisateur.
- Décisions de départ : `CADRAGE.md` §5 (V1 à V4) et `STATUS.md` §Décisions (P1 à P7). Elles ne se
  rediscutent pas dans une étape ; une étape qui les contredit s'arrête et le signale.
- `CADRAGE.md` §6 est une liste de propositions. Les §6.1 à §6.3 sont validées dans leur principe
  (P1) sous réserve du prototype (VIA-0) ; les autres sont présentées au point d'arrêt de
  conception de l'étape concernée, jamais appliquées d'office.
- **Rien n'a été exécuté avant VIA-0.** Tant que le PA-V2 n'est pas clos, les étapes VIA-1 à VIA-5,
  VIA-8 et VIA-9 sont des hypothèses de travail. VIA-6 et VIA-7 ne dépendent pas du prototype.
- Un verdict est calculé (journal, instantané, texte de la fenêtre), jamais jugé à l'œil par un
  utilisateur (P1). Une capture d'écran est une pièce jointe. Qu'un agent ne rende pas non plus de
  verdict est une proposition, tranchée au PA-V17 (T4).
- **Profil réel de VSCodium.** Il a deux moitiés (`STATUS.md` §Emplacements) : les extensions et
  `argv.json` sous `~/.vscode-oss`, et le répertoire de données (réglages, état). Tout appel à
  VSCodium fait par une session de ce chantier passe `--user-data-dir` **et** `--extensions-dir`
  sous le répertoire d'essais, ainsi que `--shared-data-dir` et `--logsPath` (RVIA1-1, 2026-12-15 :
  VSCodium écrit aussi sous `~/.vscode-oss-shared`, et sous Linux ses journaux sous
  `~/.local/state/VSCodium`). Seule exception possible : `scripts/install-vscodium.sh`, qui vise
  le profil réel, sur décision d'un point d'arrêt. `<ROOTSTOCK>` n'est jamais la cible d'un
  scénario.
- **Relevé du profil réel**, à faire avant et après toute exécution qui lance VSCodium, et à
  comparer : `ls ~/.vscode-oss/extensions` ; empreinte de `User/settings.json` du répertoire de
  données réel ; liste datée de ce répertoire (`ls -l`), de `~/.vscode-oss-shared/sharedStorage`,
  de `~/.local/state/VSCodium`, de `~/.local/share/CMakeTools`, de `~/.lemminx` et de `~/.redhat`
  (PA-V5 : les extensions tierces écrivent aussi hors du profil).
- Une session = une étape (ou un lot borné d'une étape). Jamais deux étapes dans une session.
- `STATUS.md` est la source unique de l'état du chantier. Ce qui n'y est pas consigné n'existe pas
  pour la session suivante.
- Toute décision non actée dans `CADRAGE.md` §5, dans `STATUS.md` §Décisions ou au §4 ci-dessous
  est une question pour l'utilisateur, jamais une hypothèse.
- Numérotation `VIA-N` ; points d'arrêt `PA-Vn`. Les identifiants `ENV-N`, `PA-n`, `Dn`, `An`,
  `L<lot>-n` renvoient au chantier ENV ; `EP-N`, `PA-En`, `Hn` au chantier espace-projet. Les `Hn`
  de ce chantier sont ceux de son propre `HORS-PLAN.md`.

## 2. Dépôts, emplacements, hôtes

| Élément | Emplacement | Rôle dans ce chantier |
| --- | --- | --- |
| `<LEPTON_TOOLS>` | `STATUS.md` §Emplacements | Extension, outil `lepton`, scripts, tests, ce dossier ; seul dépôt modifié |
| `<ROOTSTOCK>` | `STATUS.md` §Emplacements | Rootstock de référence : **lu seulement** (source d'un rootstock d'essai) |
| Essais | `~/lepton-tools-dev/essais/via-<N>…` | Rootstocks d'essai, profils d'essai, journaux ; suppression par `scripts/supprimer-essai.sh` |
| VSCodium (Mac) | `/Applications/VSCodium.app` ; lanceur `Contents/Resources/app/bin/codium` (`scripts/install-vscodium.sh`) | Exécutable Electron : `Contents/MacOS/VSCodium` (`doc/devenv/rapports/env-66-mac.md`) |
| VSCodium (VM) | `/usr/share/codium/codium` (`doc/devenv/consignes/env-66-debian.md`) | Exécutable Electron |
| Profil réel de VSCodium | `STATUS.md` §Emplacements (Mac et VM) | Jamais la cible d'un scénario ; relevé avant et après (§1) |
| VM Debian | `doc/devenv/ORCHESTRATION.md` §2 | Validation groupée (VIA-10), session Claude Code distincte |

Emplacements et versions des autres chantiers : `doc/devenv/DEVENV-STATUS.md` et
`doc/espace-projet/STATUS.md`, lus **par section** (`grep -n '^## '` puis `sed -n`), jamais en
entier. `STATUS.md` de ce chantier ne recopie que ce qu'il ajoute ou change.

Règles reprises par référence, sans recopie (`CADRAGE.md` §8) :

| Règle | Source |
| --- | --- |
| Parallélisme Mac / VM | `doc/devenv/ORCHESTRATION.md` §2 ; branche VM `vscodium-interface-automate/via-<N>-debian`, rapport `rapports/via-<N>-debian.md` |
| Protocole entre sessions, formes des commandes, variables d'environnement, contrôle Mac d'une consigne, invites simultanées | `doc/devenv/ORCHESTRATION.md` §2bis ; ID d'ordre `RVIA<N>-<n>` |
| PA-P : tout `git push`, toute action `scion seed-update` / `graft-update` | `doc/devenv/ORCHESTRATION.md` §4 |
| Règles de travail (où éditer, git, build, push) | `doc/devenv/ORCHESTRATION.md` §5 |
| Skills du dépôt, hook `proteger-trunk.py`, skills édités sur le compte, relecture d'une révision du plan | `doc/devenv/ORCHESTRATION.md` §5bis ; `CLAUDE.md` |
| Règles de permission | `.claude/settings.json` |
| Ticket ou hors plan pour un point écarté | en-tête de `doc/devenv/HORS-PLAN.md` ; la ligne s'ajoute à `HORS-PLAN.md` de ce dossier |
| Profil d'essai et incident du profil réel | `doc/espace-projet/etapes/EP-9-outillage-h14-h16.md` ; `doc/espace-projet/rapports/ep-9-outillage.md` §0 |

## 3. Cycle d'une session

Skill `vscodium-interface-automate-session`, dérivée d'`espace-projet-session`, importée dans
`.claude/skills/` le 2026-12-11 (39a5429). Elle déroule cette section, qui l'emporte en cas d'écart.

### Début de session (obligatoire, dans cet ordre)

1. Lire `CLAUDE.md`, ce fichier, `STATUS.md`.
2. Identifier l'étape : la « Prochaine action » de `STATUS.md`. Si l'utilisateur en désigne une
   autre, vérifier au §6 que ses prérequis sont terminés ; sinon le signaler et s'arrêter.
3. Lire la dernière passation : `handoff/via-<N>.md` si l'étape est en cours, sinon celle de la
   dernière étape terminée.
4. Lire `etapes/VIA-<N>-*.md`, les sections de `CADRAGE.md` qu'il cite, et les sections des
   documents des autres chantiers qu'il cite (par section).
5. Vérifier l'état réel de `<LEPTON_TOOLS>` : `git status --short`, `git branch --show-current`,
   `git log --oneline -3`. Tout écart avec la passation : le signaler et attendre.
6. Vérifier les versions utiles à l'étape (`STATUS.md` §Versions).
7. Passer en mode plan ; présenter étape, état constaté, tâches de la session, points d'arrêt du
   §4 qui seront rencontrés ; attendre l'accord.
8. Après accord : créer ou extraire la branche `vscodium-interface-automate/via-<N>` (depuis la
   branche indiquée dans `STATUS.md`) ; passer l'étape à « en cours ».

### Pendant la session

- Point d'arrêt atteint : s'arrêter, exposer la question, attendre ; consigner la réponse dans
  `STATUS.md` §Décisions avec la date et l'identifiant `PA-Vn`.
- Point écarté : proposer hors plan ou ticket (règle citée au §2) ; ligne dans `HORS-PLAN.md`.
- Résultats volumineux (journaux, instantanés, captures) dans `rapports/via-<N>-<sujet>/`,
  référencés, jamais recopiés dans `STATUS.md`.
- Rootstock d'essai : skill `lepton-rootstock`. Construction, QEMU, flash, débogage : skill
  `lepton-cibles`. Ces skills sont écrites pour le chantier ENV : y lire
  `vscodium-interface-automate/via-<N>` pour `devenv/env-N`, `rapports/` de ce dossier pour
  `doc/devenv/rapports/`, `STATUS.md` pour `DEVENV-STATUS.md`.
- Toute modification de `extension/` suit `extension/README.md` (version, `.vsix` de `dist/`,
  `npm test`).
- `doc/devenv/` et `doc/espace-projet/` ne sont modifiés que sur décision consignée (VIA-11).
- Sous-agents : uniquement sur des ensembles de fichiers disjoints ; `STATUS.md`,
  `ORCHESTRATION.md` et `CADRAGE.md` sont réservés à la session principale.

### Fin de session (obligatoire, même si l'étape n'est pas terminée)

1. Mettre à jour `STATUS.md` : statut de l'étape, branches, passation, ligne de journal,
   « Prochaine action » (une phrase exécutable), versions relevées, décisions.
2. Écrire `handoff/via-<N>.md` d'après `doc/devenv/handoff/TEMPLATE.md` (lire « VIA » pour
   « ENV », `STATUS.md` pour `DEVENV-STATUS`), en remplaçant le précédent. Distinguer les
   décisions de l'utilisateur des propositions non validées.
3. Commiter sur la branche de l'étape : `git add doc/vscodium-interface-automate && git commit -m
   "vscodium-interface-automate(via-N): état et passation"`.
4. Ne rien pousser. Annoncer à l'utilisateur ce qui est fait, ce qui reste, la prochaine action.

## 4. Points d'arrêt humains

La session s'arrête, expose la question et attend la réponse. La réponse est consignée dans
`STATUS.md` §Décisions avant de continuer. PA-P (§2) s'applique à toutes les étapes.

| ID | Étape | Question ou validation | État |
| --- | --- | --- | --- |
| PA-V0 | plan | Suggestions de la relecture indépendante retenues ou écartées (les 21 constats sont appliqués, `STATUS.md`) ; besoins B1 et B3 de `CADRAGE.md` §3 confirmés ; découpage VIA-0 à VIA-11 confirmé (T11) ; `HORS-PLAN.md` H1 à H4 confirmés ; branche `vscodium-interface-automate/plan`, commit ; `CLAUDE.md` (chantier, skill, branches) ; fusion dans `main` et push (PA-P) ; skill `vscodium-interface-automate-session` : qui la rédige, où son texte est déposé, import par l'utilisateur, puis `scripts/importer-skills.sh` et commit dédié | clos (2026-12-15) : `STATUS.md` §Décisions |
| PA-V1 | VIA-0 | Avant toute installation et toute exécution : version de `playwright-core`, répertoire d'installation hors du dépôt, rootstock d'essai, exécutable et port, point de grille rejoué ; conduite du témoin faux et de son rootstock (T1) ; lecture du fusible Electron ou non, et par quel paquet en version exacte | clos (2026-12-15) : `STATUS.md` §Décisions |
| PA-V2 | VIA-0 | Résultats du prototype : §6.1 à §6.3 de `CADRAGE.md` maintenues ou révisées ; effets sur VIA-1 à VIA-5, VIA-8, VIA-9 ; T9 ; A4 rejoué sur la VM avant VIA-2, ou preuve Debian laissée à VIA-10 (T12) ; révision du plan s'il y a lieu ; sort des essais ; fusion dans `main` et push (PA-P) | clos (2026-12-15) : `STATUS.md` §Décisions |
| PA-V3 | VIA-1 | Conception du socle avant tout code : emplacement des scénarios et des outils, emplacement de la dépendance `playwright-core`, forme d'un scénario, forme du rapport, source du rootstock d'essai, **où se posent les réglages d'essai** (`lepton.path`, réglages de témoin), langue de l'interface, extensions tierces du profil, hook et trunk d'essai (T1), équivalence avec l'essai manuel (T2), commande de lancement et règles de permission, suppression des profils et rootstocks d'essai et budget disque | clos (2026-12-15) : `STATUS.md` §Décisions |
| PA-V4 | VIA-1 | Rapport, essai témoin faux, sort des essais, publication | clos (2026-12-15) : `STATUS.md` §Décisions |
| PA-V5 | VIA-2 | Inventaire point par point des grilles des lots 3 à 6 : converti, caduc, non convertible (T6) ; constats produits par CMake Tools et clangd, B1 à B3 (T5) ; rootstock d'essai | clos (2026-12-15) : `STATUS.md` §Décisions |
| PA-V6 | VIA-2 | Rapport, écarts avec les essais manuels consignés, publication | clos (2026-12-15) : `STATUS.md` §Décisions |
| PA-V7 | VIA-3 | Conception des scénarios de débogage : construction préalable, extensions du profil, preuves, témoin `lepton.debug.trunkPaths` ; points caducs (T6) ; part de Cortex-Debug (T5) | clos (2026-12-16) : `STATUS.md` §Décisions |
| PA-V8 | VIA-3 | Rapport, publication | clos (2026-12-16) : `STATUS.md` §Décisions |
| PA-V9 | VIA-4 | Inventaire des essais d'ENV-64, d'ENV-69 et d'espace-projet : converti, caduc, non convertible (T6) ; choix de la sonde : déclenchement de `lepton.choisirSonde`, simulation de `lepton probe list`, **garde contre toute écriture flash** | clos (2026-12-18) : `STATUS.md` §Décisions |
| PA-V10 | VIA-4 | Rapport, publication | clos (2026-12-18) : `STATUS.md` §Décisions |
| PA-V11 | VIA-5 | Inventaire des essais de l'espace généré ; points caducs (T6) ; part des extensions tierces (T5) ; ce qu'un échec signale | ouvert |
| PA-V12 | VIA-5 | Rapport, publication | ouvert |
| PA-V13 | VIA-6 | Conception des tests dans l'éditeur : lancement, lanceur de tests, retouche ou non de l'extension (T3), sources ou `.vsix` (T10) | ouvert |
| PA-V14 | VIA-6 | Rapport, publication | ouvert |
| PA-V15 | VIA-7 | Liste des contrôles statiques ; forme du contrat JSON (sorties produites, lues, versionnées ou non) | ouvert |
| PA-V16 | VIA-7 | Rapport, publication | ouvert |
| PA-V17 | VIA-8 | Outil de l'agent et son installation ; usages retenus ; règle « pas de verdict par l'agent » (T4) | ouvert |
| PA-V18 | VIA-8 | Rapport, règle d'usage, publication | ouvert |
| PA-V19 | VIA-9 | NUCLEO-F429ZI et NUCLEO-WL55JC1 (P3) : cartes et sondes branchées ; essais retenus ; essais des autres cartes, hors décision : repris ou non ; **autorisation d'écriture flash** | ouvert |
| PA-V20 | VIA-9 | Rapport, publication | ouvert |
| PA-V21 | VIA-10 | Consigne Debian et critères ; session graphique de la VM ; Node (T7) ; mise à jour ou non du profil réel de la VM par `install-vscodium.sh` ; préalable de l'utilisateur ; push ; envoi de l'ordre `RVIA10-1` | ouvert |
| PA-V22 | VIA-10 | Clôture : fusion du rapport VM, push | ouvert |
| PA-V23 | VIA-11 | Ce qui change dans les règles, les skills (dont la skill de planification), les consignes et les règles de permission, avant toute modification | ouvert |
| PA-V24 | VIA-11 | Clôture ; fin du plan, présentation de `HORS-PLAN.md` | ouvert |

## 5. Tensions relevées au plan, à arbitrer

Relevées à l'analyse et à la relecture du 2026-12-11, non tranchées. Chacune est présentée au
point d'arrêt indiqué, avec les faits de l'audit de l'étape.

| ID | Tension | Arbitrage |
| --- | --- | --- |
| T1 | Le hook `proteger-trunk.py` protège le `trunk/` de tout rootstock, essais compris, et `scripts/supprimer-essai.sh` refuse un chemin `*/trunk/*` (`doc/espace-projet/etapes/EP-0-essai-vscodium-lien.md`). Or l'essai F3 crée un fichier régulier dans le trunk d'un rootstock d'essai, par VSCodium ; un scénario en échec, ou un témoin faux, peut l'y laisser, et un fichier régulier bloque la regreffe. | **arbitrée** (PA-V3, 2026-12-15) : rootstock d'essai jeté en entier |
| T2 | Rien ne dit quand un scénario vaut l'essai manuel qu'il remplace. Proposition : il échoue sur un défaut connu, en installant le `.vsix` d'avant la correction (`git show <commit>:extension/dist/lepton-<version>.vsix`, forme d'EP-9). Un ancien `.vsix` peut exiger un ancien `lepton`. | **arbitrée** (PA-V3, 2026-12-15) : preuve d'échec graduée, à la mise au point |
| T3 | `CADRAGE.md` §6.2 : l'extension n'est pas modifiée pour être testée. Les tests dans l'éditeur (P3) peuvent demander de remplacer les dialogues ou d'exposer la vue. | PA-V13 |
| T4 | B2 (`CADRAGE.md` §3) : un scénario s'exécute, il ne se relit pas. Un agent qui regarde l'écran (P3) relit et interprète. | PA-V17 |
| T5 | P2 inclut l'espace généré : tâches, lancements, CMake Tools, clangd, Cortex-Debug. Leur comportement ne dépend pas de ce dépôt ; un échec n'est pas forcément un défaut de lepton-tools. Rencontrée dès VIA-2 (B1 à B3) et VIA-3 (Cortex-Debug). | PA-V5, PA-V7, PA-V11 |
| T6 | Les grilles datent des extensions 0.2.0 à 0.6.1 et de rootstocks d'essai d'alors (`essais/env-11/qemu`, graines à `project/`). Des points sont caducs. | PA-V5, PA-V7, PA-V9, PA-V11 |
| T7 | Node : Mac v22.15.0, VM v20.19.2 ; `@vscode/vsce` exige Node ≥ 22 (H19 d'espace-projet). `playwright-core` doit convenir aux deux. | PA-V1, PA-V21 |
| T8 | L'archétype borne l'outillage ; P2 et P3 portent le plan à douze étapes. | règle du §1 |
| T9 | Menus contextuels dessinés par le système sur macOS : non prouvé. Si c'est le cas, une part des grilles ne se convertit pas sur le Mac. | **arbitrée** (PA-V2, 2026-12-15) : `window.menuStyle: custom` dans le profil d'essai (dessinés par le système par défaut : VIA-0) |
| T10 | B5 (`CADRAGE.md` §3) : l'essai porte sur le `.vsix` versionné. Un test dans l'éditeur lancé par `--extensionDevelopmentPath` porte sur les sources compilées. | PA-V13 |
| T11 | L'utilisateur a validé sept étapes (VIA-0 à VIA-6 de l'analyse). P2 et P3 en ajoutent cinq ; la session a renuméroté en VIA-0 à VIA-11, validation Debian et entrée dans le cycle en dernier. Les essais avec cartes, retenus « en fin de plan », sont en VIA-9 : dernière étape de conversion, avant VIA-10 et VIA-11. | **arbitrée** (PA-V0, 2026-12-15) : VIA-0 à VIA-11 confirmées, cartes en VIA-9 |
| T12 | Tout ce qui précède VIA-10 ne se prouve que sur le Mac. Sur Debian, rien n'est prouvé avant la dixième étape : session Claude Code de la VM capable d'ouvrir une fenêtre, attache de Playwright, menus et raccourcis. | **arbitrée** (PA-V2, 2026-12-15) : A4 rejoué sur la VM avant VIA-2, une fois le socle de VIA-1 écrit ; **prouvé** (RVIA1-2, 2026-12-15, X11) : `rapports/via-1-socle.md` §7 |

## 6. Graphe des étapes

| Étape | Titre | Hôte | Dépend de |
| --- | --- | --- | --- |
| VIA-0 | Prototype : un point de grille rejoué par Playwright attaché à VSCodium | Mac | — |
| VIA-1 | Socle : lanceur, profil et rootstock d'essai, outils de preuve, forme d'un scénario | Mac | VIA-0 |
| VIA-2 | Conversion des grilles de l'extension : lots 3 à 6 (hors débogage et cartes) | Mac | VIA-1 |
| VIA-3 | Scénarios de débogage sous QEMU (F8) | Mac | VIA-1 (conseillée après VIA-2) |
| VIA-4 | Conversion des essais de l'extension : ENV-64, ENV-69, espace-projet | Mac | VIA-2 |
| VIA-5 | Scénarios de l'espace généré | Mac | VIA-2, VIA-3 |
| VIA-6 | Tests dans l'éditeur : courses de temps, F8 avec adaptateur factice | Mac | — (conseillée après VIA-1) |
| VIA-7 | Contrôles statiques et contrat JSON | Mac | — |
| VIA-8 | Agent qui regarde l'écran, en appoint | Mac | VIA-2 (conseillée juste après) |
| VIA-9 | Essais avec cartes | Mac | VIA-3, VIA-4, VIA-5 |
| VIA-10 | Validation Debian groupée | VM, Mac | VIA-1 à VIA-9 |
| VIA-11 | Entrée dans le cycle des chantiers | Mac | VIA-10 |

```
VIA-0 ──► VIA-1 ──► VIA-2 ──► VIA-4 ──┐
              │         │             │
              │         ├──► VIA-5 ───┼──► VIA-9 ──┐
              │         │      ▲      │            │
              └──► VIA-3 ──────┴──────┘            ├──► VIA-10 ──► VIA-11
                        └──► VIA-8 ────────────────┤
VIA-6 ─────────────────────────────────────────────┤
VIA-7 ─────────────────────────────────────────────┘
```

Lecture du graphe : VIA-5 dépend de VIA-2 et de VIA-3 ; VIA-9 de VIA-3, VIA-4 et VIA-5 ; VIA-8 de
VIA-2. VIA-6 et VIA-7 restent valables si le prototype échoue. VIA-7 se place à tout moment après
le PA-V0.
