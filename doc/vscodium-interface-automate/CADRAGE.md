# Cadrage du chantier « vscodium-interface-automate »

Document autonome, écrit le 2026-12-11 à l'issue d'une session de réflexion (claude.ai, du
2026-12-08 au 2026-12-11, dossier `~/lepton-tools-dev/lepton-tools` connecté et lu seulement),
entrée du plan du chantier établi avec la skill `lepton-portage-instructions`.
Note (plan, 2026-12-11) : le plan a été établi dans la même session claude.ai (`STATUS.md` P6),
puis déposé dans ce dossier (ORCHESTRATION, STATUS, HORS-PLAN, `etapes/`, `rapports/`) ; il se
lance dans une session Claude Code. Rien n'est commité et rien n'est modifié hors de ce dossier.
**Rien n'a été exécuté** : toute affirmation sur le comportement de VSCodium ou des outils cités
est à prouver par l'étape de prototype (§6.7).

Chantier distinct des chantiers « environnement de développement Lepton » (`doc/devenv/`, étapes
ENV-N, en pause depuis le 2026-11-24) et « espace-projet » (`doc/espace-projet/`, étapes EP-N, plan
terminé le 2026-12-11). Le terme « chantier » est générique ; il ne désigne aucun plugin.

## 1. Objet

Automatiser les essais de l'extension Lepton dans VSCodium qui sont aujourd'hui joués à la main :
les grilles d'essai des rapports d'étape (§2.3), exécutées par l'utilisateur dans VSCodium, sur le
Mac puis sur la VM Debian, à chaque point d'arrêt qui touche l'extension ou l'espace généré.

Deux gênes à supprimer (utilisateur, 2026-12-08) :

1. **La durée des essais manuels.**
2. **Les erreurs du testeur humain à la lecture des scénarios d'essai.**

La durée d'exécution des essais automatiques n'est pas un critère (§5, V2).

## 2. État de départ (relevé le 2026-12-11)

Tête : lepton-tools `main` 009c144, aucun fichier suivi modifié (`.claude/settings.local.json`
non suivi). Versions : extension 0.6.1
(`extension/dist/lepton-0.6.1.vsix`), lepton 0.5.1, VSCodium 1.135.06055 (Electron 42.8.1, Node du
runtime 24.18.1, relevé R66-1), Node du Mac v22.15.0, Node de la VM v20.19.2 et npm 9.2.0 (EP-10).
Emplacements, versions épinglées et décisions antérieures : `doc/devenv/DEVENV-STATUS.md` et
`doc/espace-projet/STATUS.md` (§Emplacements, §Versions, §Décisions), lus par section.

### 2.1 Extension Lepton 0.6.1 (`extension/`)

- 2 081 lignes de TypeScript en 12 modules ; 24 commandes, 18 réglages, une vue arborescente
  (`lepton.architecture`). **Aucune Webview.**
- Couche mince : toute action appelle `lepton` en sous-processus par un point unique
  (`runLepton`, `src/lepton.ts`) ; l'exécutable est choisi par le réglage `lepton.path`.
- Surface d'interface à piloter : palette de commandes ; saisies (`showInputBox`) et listes de
  choix (`showQuickPick`) ; notifications avec boutons ; confirmations modales ; vue
  « Architecture » (nœuds, boutons en ligne, menu contextuel) ; menu contextuel de l'explorateur ;
  panneau *Problèmes* ; message de la barre d'état ; canal de sortie « Lepton » ; session de
  débogage (sources de l'arrêt ouvertes par le trunk).

### 2.2 Tests automatiques existants

- `npm test` (`tsc`, puis `node --test`) : 35 tests, 6 fichiers, 461 lignes. Ils couvrent les quatre
  modules sans API de l'éditeur (`lepton.ts`, `batch.ts`, `srcmap.ts`, `layout.ts` : 583 lignes) et
  la cohérence du paquet (`package.test.ts`, `l10n.test.ts`).
- `pytest` (`tests/`) : l'outil `lepton`, dont les sorties `--json` que lit l'extension.
- **Sans test automatique** : les huit modules qui importent `vscode`, 1 498 lignes, 72 % du code.

| Module | Lignes | Fonction |
| --- | --- | --- |
| `commands.ts` | 352 | Commandes de palette et de menu, saisies, choix de la sonde |
| `tree.ts` | 323 | Vue « Architecture » et ses actions |
| `watch.ts` | 276 | Regreffe automatique (F2), redirection des créations du trunk (F3), lien supprimé (L3-4), liste greffée (D36) |
| `diagnostics.ts` | 203 | Anomalies dans *Problèmes*, à la saisie et à l'enregistrement (F5) |
| `runner.ts` | 124 | File unique des appels de `lepton`, progression, notifications de résultat |
| `clangd.ts` | 121 | Relance de clangd (F4) |
| `debug.ts` | 71 | Sources de l'arrêt ramenées au trunk (F8) |
| `extension.ts` | 28 | Activation |

### 2.3 Essais manuels existants (matière à convertir)

| Rapport | Section | Objet |
| --- | --- | --- |
| `doc/devenv/rapports/env-9-validation.md` | §2 | Espace généré : construction, débogage, clangd |
| `doc/devenv/rapports/env-12-lot3.md` | §2 | F2, F3, F4, bilinguisme |
| `doc/devenv/rapports/env-12-lot4.md` | §4 | F5 (8 points) |
| `doc/devenv/rapports/env-12-lot5.md` | §4 | F6, L3-4 (8 points) |
| `doc/devenv/rapports/env-12-lot6.md` | §5, §9, §10 | F7, F8 ; grille QEMU A1 à B7 ; cartes NUCLEO-F429ZI et NUCLEO-WL55JC1 |
| `doc/devenv/rapports/env-64-extension.md` | §5 | D23, D31, D24 |
| `doc/devenv/rapports/env-69-extension.md` | §4 | D36 (T3), U4, cas au terminal |
| `doc/espace-projet/rapports/ep-0-essai-lien.md` | — | Espace ouvert par un lien du trunk, plusieurs rootstocks |
| `doc/espace-projet/rapports/ep-1-type-projet.md` | §6.6 | Extension et greffon projet |
| `doc/espace-projet/rapports/ep-4-generation.md` | §6 | Espace portable, fichier de poste |
| `doc/espace-projet/rapports/ep-6-sondes.md` | §6.2 | Choix de la sonde au lancement |
| `doc/espace-projet/rapports/ep-7-lepton.md` | §6 | Trunk déjà incohérent |
| `doc/espace-projet/rapports/ep-8-debian.md` | §7 | Extension et espace sur la VM |
| `doc/espace-projet/rapports/ep-10-debian.md` | §3 | `lepton.probeSerial` dans l'éditeur des Paramètres |

### 2.4 Instruments déjà écrits, à réutiliser

| Instrument | Emplacement | Rôle |
| --- | --- | --- |
| Enveloppe de `lepton` | `doc/devenv/rapports/env-69-extension/lepton-horodate.sh` | Branchée par `lepton.path` : journal horodaté de chaque appel (arguments, code de retour) |
| Instantané d'un rootstock | `doc/devenv/rapports/env-69-extension/instantane.py` | Fichiers, liens et répertoires, pour relever ce qu'une opération change |
| Cas au terminal | `doc/devenv/rapports/env-69-extension/cas.sh` | Séquence horodatée, compte des liens et des liens cassés |
| Comparaison de relevés | `scripts/comparer-releves.py` | Écarts entre deux relevés, traductions Mac / VM |
| Runtime de VSCodium en Node | `ELECTRON_RUN_AS_NODE=1 /usr/share/codium/codium` (VM, `doc/devenv/consignes/env-66-debian.md`) | Exécuter un script sans Node installé ; donne aussi le chemin de l'exécutable Electron sur Debian |
| Rootstock jetable | `scripts/bout-en-bout.sh` | `lepton seed new` depuis le rootstock de référence, lu seulement |
| Profil d'essai | règle d'EP-9 (`doc/espace-projet/etapes/EP-9-outillage-h14-h16.md` l. 43) | Tout appel à `codium` passe `--extensions-dir` et `--user-data-dir` sous `essais/` |
| Suppression d'un essai | `scripts/supprimer-essai.sh` | Seule voie de suppression admise |

### 2.5 Défauts déjà trouvés à la frontière de l'éditeur

Tous trouvés par essai manuel ; aucun test automatique actuel ne les aurait vus.

| ID | Défaut |
| --- | --- |
| L6-4 | F8 repose sur la modification en place d'un message de l'adaptateur de débogage ; « à revérifier à chaque changement de version de VSCodium » |
| L6-5 | L'observateur de fichiers de VSCodium ne suit pas les liens (presets invisibles de CMake Tools) |
| L6-6 | Traceur de débogage rendu après 1 s : abandonné par VSCodium sans signal |
| D24 | Avertissement de regreffe après `seed remove --purge` |
| D36 | Greffons observés non rafraîchis après un changement fait au terminal |
| D44 | Notification visible dans le centre de notifications seulement, d'abord relevée absente à tort |
| H14 | Réglage `lepton.probeSerial` lu mais non déclaré |

## 3. Besoins détaillés

| N° | Besoin | Origine |
| --- | --- | --- |
| B1 | Les grilles du §2.3 se rejouent sans l'utilisateur, sur le Mac et sur la VM Debian | formulation de la session, d'après les gênes dites par l'utilisateur (2026-12-08) ; confirmé par l'utilisateur (PA-V0, 2026-12-15). Exception : essais avec cartes (VIA-9), qui demandent sa présence |
| B2 | Un scénario ne se relit pas à chaque exécution : il s'exécute | utilisateur (erreurs de lecture), 2026-12-08 |
| B3 | L'essai passe par l'interface réelle de VSCodium : souris, clavier, lecture de l'écran | question de l'utilisateur (2026-12-08) et nom qu'il a donné au chantier ; confirmé par l'utilisateur (PA-V0, 2026-12-15) |
| B4 | Le verdict d'un essai est une preuve conservée (journal, instantané, capture), pas un jugement à l'œil | session (D44) ; validé dans son principe par P1 (`STATUS.md`) |
| B5 | L'essai porte sur le `.vsix` versionné, dans un profil et un rootstock d'essai, jamais sur le profil réel ni sur `<ROOTSTOCK>` | règles existantes (EP-9, hook) |

## 4. Analyse de la proposition initiale

Source : `sources/proposition_tests_extension_vscodium_agent_ia.md` (document de l'utilisateur,
copié tel quel).

| Élément de la proposition | Sort proposé | Raison |
| --- | --- | --- |
| Profil et répertoire d'extensions isolés, `.vsix` installé | gardé | Déjà la règle d'EP-9 |
| Assertions avant la vision de l'agent ; mode déterministe d'abord | gardé | B2, B4 |
| Anomalie trouvée par l'agent → test permanent après validation humaine | gardé | Même principe que le testeur de `lepton-ticket-traiter` |
| Rapport JSON et HTML, dossier de preuves | gardé, forme à fixer | Les relevés `.tsv` et `comparer-releves.py` existent |
| ExTester (Selenium) pour les essais d'interface | écarté | VSCodium non pris en charge au 2026-12-04 (tickets #2744 et #2747 du projet, ouverts) |
| `@vscode/test-cli` | écarté comme socle | Sert d'abord à télécharger VS Code ; VSCodium est épinglé et installé |
| Orchestrateur Python | partiel | pytest reste l'outil de `lepton` ; le pilotage de l'interface se fait en Node (Playwright) |
| Serveur MCP sur mesure (15 outils) | écarté | Un produit à maintenir ; un agent sait déjà lancer des scripts et s'attacher à VSCodium (§6.5) |
| PyAutoGUI, OpenCV, Tesseract, AT-SPI, API Accessibility | écartés comme socle | VSCodium est une application Electron : sa fenêtre se lit et se pilote sans coordonnées ni OCR |
| Images de référence comparées | écarté | Fragile ; les captures restent des pièces jointes |
| Playwright pour les Webviews | sans objet | L'extension n'a pas de Webview ; Playwright sert à toute la fenêtre |
| Mode exploratoire autonome | repoussé | Aucun besoin identifié ; à essayer en dernier (§7) |

## 5. Décisions prises (utilisateur)

| N° | Date | Décision |
| --- | --- | --- |
| V1 | 2026-12-11 | Chantier propre ; ses fichiers dans `doc/vscodium-interface-automate/`, comme `doc/devenv/` et `doc/espace-projet/` |
| V2 | 2026-12-08 | La durée d'exécution des essais automatiques n'est pas une gêne |
| V3 | 2026-12-08 | Buts : supprimer la durée des essais manuels et les erreurs de lecture des scénarios par le testeur humain |
| V4 | 2026-12-08 | Node peut être installé sur la VM (constaté installé en EP-10 : v20.19.2, npm 9.2.0) |

## 6. Directions techniques (propositions de la session, non validées une à une)

### 6.1 Un scénario est un script

Chaque grille du §2.3 devient un fichier exécutable. Il est lu une fois, à sa rédaction et à sa
relecture, puis rejoué à l'identique. Un agent qui relirait la prose à chaque exécution déplacerait
l'erreur de lecture du testeur vers le modèle, sans la supprimer.

### 6.2 Pilote : Playwright attaché à VSCodium

- VSCodium lancé avec `--remote-debugging-port=<port>` ; le script s'y attache (protocole CDP) par
  `playwright-core`, en version épinglée. `playwright-core` ne télécharge aucun navigateur.
- Le script produit de vrais événements de souris et de clavier dans la fenêtre, trouve ses cibles
  par leur texte ou leur rôle, lit le contenu de la fenêtre et prend des captures.
- Variante : `_electron.launch` de Playwright, qui lance VSCodium lui-même. Elle exige que le
  fusible Electron `nodeCliInspect` ne soit pas désactivé (`npx @electron/fuses read --app …`).
- L'extension n'est pas modifiée pour être testée.

### 6.3 Verdict calculé

Chaque étape d'un scénario déclare sa preuve, comparée par programme :

- lignes attendues du journal de l'enveloppe (arguments et code de retour de chaque `lepton`) ;
- écart attendu de l'instantané du rootstock (lien ajouté, fichier déplacé, rien d'autre) ;
- texte présent ou absent dans la fenêtre (notification, nœud de la vue, entrée de *Problèmes*) ;
- capture d'écran jointe à chaque étape, comme pièce, jamais comme verdict.

### 6.4 Environnement d'un essai

- Profil isolé (`--user-data-dir`, `--extensions-dir`) sous `~/lepton-tools-dev/essais/`.
- `.vsix` de `extension/dist/` installé dans ce profil ; extensions tierces nécessaires au scénario
  prises dans `scripts/extensions.lst` (clangd, CMake Tools, Cortex-Debug : Open VSX ou cache local).
- Rootstock d'essai jetable ; `lepton.path` réglé sur l'enveloppe, **dans `User/settings.json` du
  profil d'essai et non dans l'espace de travail** : `lepton generate` réécrit les réglages de
  l'espace (correction de la relecture du 2026-12-11).
- Réglages du profil : dialogues internes à la fenêtre (`files.simpleDialog.enable`,
  `window.dialogStyle: custom`), confiance de l'espace coupée (`--disable-workspace-trust`), locale
  fixée.

### 6.5 Agent qui regarde l'écran, en appoint

Un agent peut lire une capture, cliquer et recommencer. Usage proposé : écrire et mettre au point
les scripts, analyser un échec, couvrir ce qu'un script n'atteint pas. Pas de verdict par l'agent.
Outils sur étagère, sans serveur à écrire : `playwright-cli attach --cdp=…` ou Playwright MCP
(`--cdp-endpoint`).

### 6.6 Compléments

- Tests exécutés dans VSCodium (`--extensionDevelopmentPath`, `--extensionTestsPath`, sans
  dépendance nouvelle) pour les courses de temps (L6-6) et F8 avec un adaptateur de débogage
  factice (L6-4), sans QEMU.
- Contrôles statiques dans le style de `package.test.ts` : tout réglage lu est déclaré (H14) ; les
  `when` des menus correspondent aux `contextValue` de `tree.ts`.
- Contrat JSON : sorties réelles de `lepton … --json` produites par pytest et relues par
  `node --test` contre les interfaces de `src/lepton.ts`, aujourd'hui recopiées à la main.

### 6.7 À prouver par le prototype (rien n'a été exécuté)

1. Playwright s'attache à VSCodium 1.135 par `--remote-debugging-port` et pilote la palette,
   l'explorateur et la vue « Architecture ».
2. L'exécutable à lancer sur le Mac (celui de l'application, pas le lanceur `codium`) et sur
   Debian (`/usr/share/codium/codium`).
3. Les menus contextuels sont dans la fenêtre sur macOS, et non dessinés par le système.
4. Fiabilité : un même point de grille rejoué dix fois donne dix fois le même verdict.
5. Node v20.19.2 de la VM suffit à la version de `playwright-core` retenue.

### 6.8 Pièges connus

- Le lanceur `codium` démarre l'éditeur en arrière-plan et rend 0 aussitôt : une suite lancée par
  lui peut « passer » sans avoir tourné. Viser l'exécutable Electron et garder un essai
  volontairement faux qui doit échouer.
- zsh ne découpe pas une variable non citée : des options de profil passées par `$O` visent le
  profil réel (`doc/espace-projet/rapports/ep-9-outillage.md` §0).
- Le port de débogage donne le contrôle de l'éditeur à tout processus local : instance d'essai
  seulement.
- Les repères dans la fenêtre dépendent de la version de VSCodium (épinglée) et de la langue
  affichée.
- Attendre une condition (ligne du journal, lien présent), jamais une durée : regroupements de
  300 ms à 2 s dans l'extension (`Batcher`).
- L'observateur de fichiers de VSCodium ne suit pas les liens (L6-5).

## 7. Étapes candidates et dépendances (entrée de `lepton-portage-instructions`)

Note (plan, 2026-12-11) : texte historique, entrée du plan. Découpage retenu : VIA-0 à VIA-11
(`STATUS.md` §Décisions P1 à P5, `ORCHESTRATION.md` §6).

Préfixe et numérotation à fixer par le plan. Ordre des dépendances :

| Étape | Objet | Hôte | Dépend de |
| --- | --- | --- | --- |
| E-A | Prototype : un point de grille de bout en bout (A4 du lot 6 : fichier créé dans le trunk par l'explorateur, déplacé dans le clone), rejoué dix fois ; réponses aux cinq points du §6.7 ; arrêt et décision sur les §6.1 à §6.4 | Mac | — |
| E-B | Socle : lanceur de VSCodium en profil isolé, rootstock d'essai, enveloppe et instantané repris en outils, forme d'un scénario, forme du rapport, essai témoin faux | Mac | E-A |
| E-C | Conversion de la grille QEMU du lot 6 (A1 à A7, B1 à B4) et des grilles des lots 3 à 5 | Mac | E-B |
| E-D | Débogage sous QEMU : B5 à B7, F8, L6-4, L6-6 | Mac | E-B |
| E-E | Conversion des essais d'ENV-64, d'ENV-69 et du chantier espace-projet (EP-0 à EP-10) ; choix de la sonde sans carte (`lepton probe list` simulé par l'enveloppe) | Mac | E-C |
| E-F | VM Debian : mêmes scénarios, écarts Mac / VM | VM | E-C |
| E-G | Entrée dans le cycle des chantiers : les essais VSCodium des points d'arrêt deviennent une commande ; règles d'orchestration, skills de session, consignes VM | Mac | E-F |
| E-H | Compléments du §6.6 et agent du §6.5, si retenus | Mac | E-B |

Points d'arrêt attendus : fin du prototype (E-A) ; forme d'un scénario et du rapport (E-B) ; ajout
d'une dépendance ; avant tout push (PA-P) ; installation sur la VM ; essai avec carte.

## 8. Cadre du chantier

- Dépôt : lepton-tools seul (`extension/`, `scripts/`, `tests/`, ce dossier). Rootstocks d'essai
  sous `~/lepton-tools-dev/essais/` ; `<ROOTSTOCK>` lu seulement. VM Debian pour la validation.
- Règles reprises **par référence** des chantiers ENV et espace-projet (ne pas recopier) :
  `doc/devenv/ORCHESTRATION.md` §2bis (protocole Mac / VM, formes des commandes), §4 PA-P, §5
  règles de travail ; hook `.claude/hooks/proteger-trunk.py` ; règles de permission
  `.claude/settings.json` ; skills `lepton-rootstock`, `lepton-cibles`.
- Skill de session : `devenv-session` et `espace-projet-session` sont liées à leur dossier ; ce
  chantier demande une skill dérivée (écrite sur le compte claude.ai, importée par
  `scripts/importer-skills.sh`) ou, en attendant, le §3 de son `ORCHESTRATION.md`. `CLAUDE.md` est
  à compléter (liste des chantiers, table des skills, branches).
- Suivi de l'état : fichiers propres dans ce dossier (ORCHESTRATION, STATUS, HORS-PLAN, `etapes/`,
  `handoff/`, `rapports/`, `consignes/`), créés par la session de plan.
- Relecture du plan par un agent indépendant, constats présentés à l'utilisateur (règle du
  2026-11-09).

## 9. Points ouverts pour la session de plan

Note (plan, 2026-12-11) : points 1, 2, 3, 7 et 9 tranchés par l'utilisateur (`STATUS.md`
§Décisions P1 à P4) ; points 4, 5, 6 et 8 portés aux points d'arrêt PA-V1, PA-V3 et PA-V21
(`ORCHESTRATION.md` §4, tensions T1 et T7) ; point 10 : `STATUS.md` §Prochaine action.

1. Préfixe des étapes et des points d'arrêt.
2. Confirmation des directions §6.1 à §6.3 (scénarios en scripts, Playwright attaché, verdict
   calculé) ; B4 à confirmer.
3. Périmètre : l'extension seule, ou aussi l'espace généré par `lepton generate` (tâches,
   lancements, CMake Tools, clangd), que testent les grilles d'ENV-9 et d'EP-4 à EP-6.
4. Rootstock d'essai : fixtures de pytest, `lepton seed new` à la manière de `bout-en-bout.sh`, ou
   copie d'un rootstock d'essai existant.
5. Dépendance `playwright-core` (cinquième dépendance de développement) et emplacement des
   scénarios dans le dépôt.
6. VM : Node v20.19.2 d'apt gardé, ou version alignée sur le Mac (H19 : `vsce` exige Node ≥ 22).
7. Cartes (NUCLEO-F429ZI, NUCLEO-WL55JC1) : hors automatisation, ou banc à part.
8. Hook `proteger-trunk.py` : un scénario écrit dans le trunk d'un rootstock d'essai par
   VSCodium (F3) ; portée du hook pour les scripts de ce chantier.
9. Compléments du §6.6 et agent du §6.5 : retenus ou hors plan.
10. Lancement : `claude` à la racine de `~/lepton-tools-dev/lepton-tools`, lire ce fichier, puis
    `lepton-portage-instructions` ; aucune branche ni aucun commit n'existe encore pour ce
    chantier.

## Sources externes (relevées le 2026-12-08, à revérifier)

- ExTester et VSCodium : `https://github.com/redhat-developer/vscode-extension-tester/issues/2744`,
  `…/issues/2747`.
- Lanceur `codium` et exécutable Electron : `https://github.com/UnstoppableMango/tdl/pull/845`.
- Playwright et Electron, fusible `nodeCliInspect` : `https://playwright.dev/docs/api/class-electron`,
  `https://www.electronjs.org/docs/latest/tutorial/fuses`.
- Attache par CDP : `https://playwright.dev/agent-cli/commands/attach`,
  `https://playwright.dev/mcp/configuration/options`.
- Serveur MCP d'automatisation du dépôt de VS Code : `test/mcp/README.md` de `microsoft/vscode`.
