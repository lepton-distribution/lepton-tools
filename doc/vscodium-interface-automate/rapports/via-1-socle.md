# VIA-1 — Socle : audit, conception, preuves

Session du 2026-12-15, Mac (VSCodium 1.143.17232, Node v22.15.0, lepton 0.5.1, extension 0.6.1).
Mesures et exécutions supprimées au PA-V4 ; pièces gardées : `via-1-socle/`.

## 1. Audit (avant toute modification)

### 1.1 Contenu du `.vsix`
`extension/.vscodeignore` exclut `src/`, `test/`, `out/test/`, `node_modules/`, `dist/`, mais ni
`package.json` ni `package-lock.json`. Une dépendance de développement ajoutée à `extension/` change
donc le contenu du `.vsix`, et la règle d'`extension/README.md` s'applique. Le test « dist/ : un seul
.vsix » ne contrôle que le nom du fichier : il ne verrait pas l'écart.

### 1.2 Sources d'un rootstock d'essai

| Source | Coût mesuré | Contenu |
| --- | --- | --- |
| `lepton seed new` + `lepton generate` (forme de `bout-en-bout.sh`) | 7 s + 5 s ; 74 Mo | vrais greffons (noyau, famille, BSP an386), greffon projet, configuration `debug-qemu` ; pas de `build/` |
| Copie `cp -RP` d'un rootstock (skill `lepton-rootstock`) | 3 s (`cp -cRP`, clone APFS : 2 s) | identique ; `seed status`, `generate`, `check` : code 0 dans la copie |
| Fixtures de `tests/conftest.py` | non mesuré | greffons factices ; ni construction, ni débogage |

- Les 3049 liens du trunk sont relatifs. Un seul fichier porte le chemin du rootstock,
  `.lepton/sondes.cmake` ; `lepton generate` (1 s) le réécrit dans la copie.
- **Un `build/` ne se copie pas** : `CMakeCache.txt`, `build.ninja` et `compile_commands.json`,
  entre autres, portent le chemin absolu.
- Construction sur place : preset `host` (fournit `mklepton`, 1 s) **avant** le preset QEMU (7 s),
  sinon échec « `build/host/mklepton` … missing ». 89 Mo construit.

### 1.3 T1 : hook et suppression
- `proteger-trunk.py` juge la commande écrite par la session, pas les écritures faites par un script
  ni par VSCodium : un scénario n'est pas gêné.
- `supprimer-essai.sh` refuse un chemin sous `trunk/`, mais accepte le rootstock d'essai entier.
- Un scénario en échec peut laisser un fichier régulier dans le trunk (témoin faux de VIA-0), ce qui
  bloque la regreffe. `file add --adopt` puis `file remove` le retirent (VIA-0, O3), mais avec
  l'outil même que l'on éprouve.

### 1.4 Extensions tierces
- Nécessaires : clangd, CMake Tools (VIA-2 B1 à B3, VIA-5) ; `redhat.vscode-xml` (VIA-2 A7 et lot 4
  point 4 : erreur de lemminx) ; Cortex-Debug et ses quatre dépendances (VIA-3). CodeLLDB (149 Mo) :
  seulement si VIA-5 retient le débogage de l'hôte. Claude Code (259 Mo) : jamais.
- **Essai** : sept répertoires copiés du profil réel (lu seulement) dans un `--extensions-dir` neuf
  sans `extensions.json` : `--list-extensions` les rend aux versions épinglées, puis le `.vsix` de
  Lepton s'installe. Sans réseau, 1 s. Leur fonctionnement dans la fenêtre n'a pas été essayé.

### 1.5 Volumes

| Élément | Taille |
| --- | --- |
| Données d'un profil | 19 Mo (VIA-0, dont 14 Mo de `CachedData`) |
| Extensions : Lepton seule / clangd, CMake Tools, Cortex-Debug / avec XML | 0,2 / 50 / environ 119 Mo |
| Rootstock sans / avec construction | 74 / 89 Mo |

Un profil et un rootstock par scénario : 93 à 227 Mo, moins en clone APFS. Disque libre : 109 Go.

### 1.6 Ce que `lepton generate` réécrit
`workspace_settings` reconstruit tout le bloc `settings` de l'espace ; seul `lepton.probeSerial` est
relu. Rappelé par `seed config add/remove` (sauf `--no-generate`) et par `probe set/unset`. Un
`lepton.path` posé dans l'espace disparaît donc ; posé dans `User/settings.json` du profil, il reste.

### 1.7 Permissions
- Aucune règle actuelle ne couvre le lancement d'une suite.
- En mode auto, une règle à joker sur un interpréteur est écartée
  (`doc/devenv/rapports/env-62-claude-code.md` §1) : `Bash(node …:*)` serait sans effet. La commande
  doit être un **exécutable du dépôt**, comme `scripts/supprimer-essai.sh`.
- Portée d'une telle règle : elle couvre le code des scénarios, que la session peut modifier ; même
  portée que la règle existante sur `pytest`.

### 1.8 Langue
- Profil neuf sans pack : interface en anglais (VIA-0). Les textes anglais de l'extension sont ceux
  du code source (`l10n.t("…")`), donc retrouvables.
- `~/.vscode-oss/argv.json` (`locale: fr`) est lu malgré les deux options de profil : le pack de
  langue ajouté au profil d'essai devrait suffire à passer en français (non essayé). Les sorties de
  `lepton` sont en français dans les deux cas.

### 1.9 T2 : `.vsix` antérieurs
Tous atteignables par `git show <commit>:extension/dist/lepton-<version>.vsix`, de 0.5.0 à 0.6.1 ;
tous déclarent `^1.135.0`. La colonne « lepton » est la version du dépôt à ce commit ; leur
fonctionnement avec lepton 0.5.1 n'est pas prouvé.

| Version | Commit | lepton | Défaut encore présent (corrigé dans la suivante) |
| --- | --- | --- | --- |
| 0.5.0 | 27e697f | 0.1.0 | L6-6 (traceur F8) |
| 0.5.1 | 009a049 | 0.1.0 | fichiers d'un dépôt projeté |
| 0.5.2 | c27fc54 | 0.1.0 | D23, D24, D31 |
| 0.5.3 | 56cd33f | 0.1.0 | D36 |
| 0.5.5 | c1aa189 | 0.2.0 | `${workspaceFolder}` pour clangd |
| 0.6.0 | b7ea392 | 0.5.0 | H14 |

**Conséquence** : un ancien `.vsix` ne couvre que ces défauts-là. Pour les autres points (A1 à A7,
A4 compris), aucun `.vsix` défectueux n'existe. Les réglages de l'extension en tiennent lieu quand la
fonction en a un : `autoGraft.enabled` (F2), `redirectTrunkCreations` (F3), `confirmTrunkDeletions`
(L3-4), `restartClangd` (F4), `diagnostics.enabled` (F5), `debug.trunkPaths` (F8).

### 1.10 Autres faits utiles
- Le canal « Lepton » est écrit sur disque, dans `logs/<date>/window1/exthost/output_logging_…/
  1-Lepton.log` du répertoire de données. « Watching … and the trunk … » s'y lit sans toucher à la
  fenêtre (H7).
- `scripts/comparer-releves.py` compare deux répertoires de relevés Mac / VM ; il ne calcule pas de
  verdict. Son usage relève de VIA-10.

### 1.11 Contrôles
- Relevé du profil réel avant et après les deux appels à `codium` : identique.
- Quatre clones lus de `<ROOTSTOCK>` : mêmes têtes, aucun fichier modifié.
- `npm test` : 35 réussis. `pytest` : 718 réussis (12 min 54).

## 2. Réalisé (selon le PA-V3, `STATUS.md` §Décisions)

`essais-vscodium/` ; mode d'emploi : `essais-vscodium/README.md` (lancer, lire le rapport, écrire un
scénario). Commits 6aa9d8b (socle) et e4ae081 (règle de permission).

| Fichier | Rôle | Repris de |
| --- | --- | --- |
| `lancer.mjs` | Choix des scénarios, exécution, synthèse, code de retour, suppressions | — |
| `socle/vscodium.mjs` | Relevé du profil réel, profil d'essai, lancement, attache, fermeture | `pilote.mjs`, `relever-profil-reel.sh` (VIA-0) |
| `socle/rootstock.mjs` | Modèle, copie, instantané et écarts, état de `<ROOTSTOCK>` | `bout-en-bout.sh`, `a4.mjs` |
| `socle/moteur.mjs` | Étapes, preuves, verdict, contre-épreuve | `a4.mjs` |
| `socle/fenetre.mjs`, `socle/hote.mjs` | Gestes partagés ; emplacements par hôte | `a4.mjs`, `pilote.mjs` |
| `outils/` | Enveloppe de `lepton`, instantané | `env-69-extension/` (originaux intacts) |
| `scenarios/lot6/a4.mjs` | Point A4 | `a4.mjs` |
| `scenarios/socle/` | Témoin faux, témoin de l'enveloppe, espace régénéré | — |

## 3. Preuves

Pièces : `via-1-socle/`.

| Critère | Résultat | Pièce |
| --- | --- | --- |
| A4, dix exécutions | 10 « conforme » sur 10 (24,8 à 26,2 s) | `rejeux-a4.tsv` |
| Témoin faux (redirection coupée) | « échec », parce que `file owner` manque au journal | `tout.tsv` |
| Témoin faux qui passerait (scénario provisoire : même attente, redirection active) | signalé « ÉCART », code 1 | `provisoires.tsv` |
| Enveloppe contournée (`lepton.path` sur le vrai `lepton`) | « enveloppe contournée » | `temoin-enveloppe.json` |
| Espace régénéré en cours de scénario (`seed config add`, qui appelle `lepton generate`) | fichier d'espace réécrit, puis A4 conforme, appels au journal | `regeneration.json` |
| VSCodium qui sort aussitôt, puis exécutable absent | « VSCodium n'a pas démarré (…) », code 1 | `vscodium-absent.tsv` |
| `lepton` introuvable | « lepton introuvable : … », code 2 | `lepton-introuvable.json` |
| Port 9333 occupé | refus avant toute suppression et tout lancement, code 2 | — |
| Profil hors d'`essais/vscodium/` | refusé | — |
| Interruption (SIGINT, SIGTERM) pendant un scénario | code 130, aucun processus d'essai restant | — |
| Extensions tierces | clangd, CMake Tools, Cortex-Debug et ses dépendances, XML, pack français : installées aux versions épinglées ; A4 conforme avec les quatre premières | `provisoires.tsv` |
| `.vsix` 0.5.3 tiré de l'historique | installé ; A4 conforme avec lepton 0.5.1 | `provisoires.tsv` |
| Profil réel, clones lus de `<ROOTSTOCK>` | identiques avant et après, à chaque exécution menée à son terme | `tout-execution.json` |
| `grep -rn /Users/ essais-vscodium` (hors `node_modules/`) | vide | — |
| `npm test` | 35 avant, 35 après | — |
| `pytest` | 718 avant, 718 après | — |

Contre-épreuve d'A4 (T2) : `--contre-epreuve lot6/a4`, réglage `lepton.redirectTrunkCreations: false`,
verdict « échec » (`contre-epreuve-a4.tsv`).

## 4. Écarts avec le texte de l'étape

- **Garde de l'enveloppe.** L'étape demandait de comparer l'heure du dernier appel à celle du dernier
  geste. Ce critère ne distingue pas une enveloppe contournée d'une extension qui n'appelle rien : le
  témoin faux serait tombé dans « enveloppe contournée ». La garde compare le journal au canal
  « Lepton » (§1.10), où l'extension écrit l'exécutable de chaque appel : tout appel annoncé doit être
  au journal. Elle vaut aussi pour un scénario d'absence.
- **Régénération.** Dans un rootstock inchangé, `lepton generate` ne réécrit rien (« inchangé »).
  L'essai passe par `seed config add`, qui change la graine puis appelle la même fonction.

## 5. Constats

- **Socket de VSCodium (macOS).** VSCodium crée un socket dans `--user-data-dir` ; au-delà de 103
  caractères, aucune fenêtre ne s'ouvre. Première exécution perdue ainsi. Répertoires de travail
  raccourcis (`t<NN>/p/donnees`) et refus explicite au-delà.
- **Preuve trop faible.** La première preuve de fenêtre d'A4 (nom du fichier dans l'explorateur)
  passait aussi dans le témoin faux. Remplacée par le message de l'extension dans la barre d'état.
- **Badge de lien.** Après l'adoption, l'explorateur ne montre pas encore le badge de lien sur le
  fichier (`a4.png`), alors que l'instantané prouve le lien. Affichage de VSCodium ; non suivi plus loin.

## 6. Limites

- Debian : emplacements écrits d'après les documents, rien d'exécuté. A4 y est à rejouer avant VIA-2
  (T12).
- La preuve « aucun appel de telle forme » n'est pas écrite : aucun scénario ne la demande encore. VIA-2
  l'ajoutera si un point l'exige ; la garde de l'enveloppe la rend fiable.
- Les extensions tierces sont installées ; leur fonctionnement dans la fenêtre est à prouver en VIA-2.
- Construction dans un scénario : démarche mesurée (§1.2), pas encore de fonction dans le socle.
- Règle de permission : les lancements faits seuls, dans la forme de la règle, ont été acceptés sans
  intervention ; la session n'a pas vérifié si la règle ou le classifieur en a décidé.
- Les rapports s'accumulent sous `essais/vscodium/` (61 Mo après onze exécutions) : seuls les
  profils et les rootstocks sont supprimés d'office.

## 7. Debian (T12) et correction du socle — session hors étape du 2026-12-15

### 7.1 Premier passage, `RVIA1-1` : échec
Rapport de la VM : `via-1-debian.md`, contrôlé par la session Mac sur les pièces poussées (verdicts, causes,
`execution.json`, capture) : conforme à ce qu'il annonce. C1 et C2 tenus ; C3 et C4 non tenus : treize
scénarios en « erreur » avant leur premier geste. VSCodium démarre, Playwright s'attache, interface en
anglais, extension active.

**Cause** : `canalLepton()` lit `<profil>/donnees/logs`. Sous Linux, VSCodium 1.143 écrit ses journaux sous
`~/.local/state/VSCodium/`. Contrôlé au Mac : dans `mainImpl.js` de la même version, `logsHome` part de
`userDataPath` ; le défaut ne pouvait pas s'y voir.

### 7.2 Le profil réel n'était pas entièrement isolé, sur les deux hôtes
VSCodium ouvre aussi `~/.vscode-oss-shared/sharedStorage/state.vscdb`, hors de `--user-data-dir`. Au Mac, ce
fichier a été modifié le 2026-12-15 à 15:26, pendant la dernière exécution de VIA-1 ; sa liste des espaces
récents contient 30 espaces d'essai du chantier sur 54. **Les « profil réel identique » du §3 et de VIA-0 ne
couvraient pas cet emplacement.** Liste laissée en l'état (décision de l'utilisateur).

### 7.3 Correction (59ac947)
- `optionsProfil()` ajoute `--shared-data-dir <profil>/partage` et `--logsPath <profil>/donnees/logs`, pour le
  lanceur comme pour l'exécutable.
- `releverProfilReel()` relève aussi `~/.vscode-oss-shared/sharedStorage` et
  `${XDG_STATE_HOME:-~/.local/state}/VSCodium`.

| Preuve (Mac) | Résultat | Pièce |
| --- | --- | --- |
| `lancer.mjs tout` | quatre verdicts tenus, témoins compris | `correction-tout.tsv` |
| `lancer.mjs --rejeux 10 lot6/a4` | 10 « conforme » sur 10 (25,1 à 26,6 s) | `correction-rejeux-a4.tsv` |
| Stockage partagé réel | dates inchangées après les quatorze scénarios ; base créée dans le profil d'essai (`vscodium.log`) | `correction-tout-execution.json` |
| Relevé élargi, dans un faux répertoire personnel | un changement à chacun des deux emplacements est vu | — |

### 7.4 Messages (§2bis)

| Message | Date | Contenu |
| --- | --- | --- |
| ORDRE RVIA1-1 | 2026-12-15 | Mac → `debian-linux-vm` [9fad81] ; consigne `via-1-debian.md` @ 4aef6c3, par référence et sha256 |
| ACCUSÉ RVIA1-1 | 2026-12-15 | consigne conforme ; la VM se voit en [5f0718], autres sessions hors ligne |
| AVANCEMENT × 4 | 2026-12-15 | §4 tenu, cas B ; §5 non tenu ; §6 non tenu ; « À CONFIRMER » |
| FIN-ÉCHEC RVIA1-1 | 2026-12-15 | C3 et C4 non tenus ; 5478433 poussé avec l'accord de l'utilisateur |
| ORDRE RVIA1-2 | 2026-12-15 | Mac → même session ; consigne `via-1-debian-2.md` @ cf2ac2e, par référence et sha256 |
| ACCUSÉ RVIA1-2 | 2026-12-15 | consigne et arbre `essais-vscodium` conformes, aucun écart |
| AVANCEMENT × 4 | 2026-12-15 | préalables ; A4 tenu ; grille `socle` tenue ; « À CONFIRMER » |
| FIN-SUCCÈS RVIA1-2 | 2026-12-15 | C3 à C6 tenus ; 90d0dd3 poussé avec l'accord de l'utilisateur |

### 7.5 Second passage, `RVIA1-2` : succès
Rapport : `via-1-debian.md` §8 ; pièces `via-1-debian/passage-2/`, contrôlées par la session Mac : A4 10
« conforme » sur 10 (21,5 à 23,2 s) ; `regeneration` conforme, `temoin-enveloppe` « enveloppe contournée »,
`temoin-faux` « échec » ; profil réel (relevé élargi) et clones « identique ». **T12 est prouvée**, sous X11
(MATE) et Node v20.19.2. Les limites « Debian » du §6 sont levées pour A4 et la grille `socle`.

Non prouvé : Wayland. Non contrôlé par la session Mac, sur la seule foi du `FIN-*` : le nettoyage de la VM.
