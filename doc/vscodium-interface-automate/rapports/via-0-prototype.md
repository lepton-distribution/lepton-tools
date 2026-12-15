# VIA-0 — Prototype : le point A4 rejoué par Playwright attaché à VSCodium

Session du 2026-12-15, Mac. Scripts, relevés et captures : `via-0-prototype/`.

**Portée.** VSCodium 1.143.17232 (Electron 43.7.7), et non 1.135.06055, version épinglée par le
dépôt (décision de l'utilisateur, `STATUS.md` §Décisions). Les résultats valent pour macOS et cette
version. Rien n'a été joué sur Debian.

## 1. Résultat

- A4 : dix rejeux, dix verdicts « conforme ».
- Le témoin faux échoue.
- Le profil réel et les clones lus de `<ROOTSTOCK>` sont identiques avant et après.

## 2. Réponses aux points de `CADRAGE.md` §6.7

| N° | Point | Réponse | Preuve |
| --- | --- | --- | --- |
| 1 | Playwright s'attache par `--remote-debugging-port` et pilote la palette, l'explorateur et la vue « Architecture » | **prouvé** sur 1.143 ; non joué sur 1.135 | `pieces/rejeux.tsv` (explorateur) ; `pieces/reponses-custom.txt` (palette, canal « Lepton », nœuds de la vue) |
| 2 | Exécutable à lancer | Mac : **prouvé**, `/Applications/VSCodium.app/Contents/MacOS/VSCodium` ; Debian : **non conclu** (non joué) | `pilote.mjs` : le processus lancé vit aussi longtemps que la fenêtre |
| 3 | Menus contextuels dans la fenêtre sur macOS (T9) | **infirmé par défaut** ; **prouvé avec `window.menuStyle: custom`** dans le profil d'essai, pour l'explorateur et pour un greffon de la vue | `pieces/reponses-defaut.txt`, `pieces/reponses-custom.txt`, `pieces/menu-custom.png` |
| 4 | Un même point rejoué dix fois donne dix fois le même verdict | **prouvé** (10/10) | §4 |
| 5 | Node v20.19.2 de la VM suffit à `playwright-core` | **non conclu** : 1.66.0 déclare `node >= 20` ; joué seulement avec v22.15.0 | `npm view playwright-core@1.66.0 engines` |

Point 3 : le code de VSCodium 1.143 donne `native` comme valeur par défaut de `window.menuStyle`
sur macOS en version stable. Le menu absent de la fenêtre est donc dessiné par le système ; il n'a
pas été constaté à l'écran.

## 3. Montage

| Élément | Valeur |
| --- | --- |
| Essais | `~/lepton-tools-dev/essais/via-0/` (156 Mo après suppression du témoin) |
| Rootstock | `rejeux/` : `lepton seed new via0` (qemu-mps2-an386, freertos), puis `lepton generate`, sans `build/` préalable : code 0, avertissement sur la base de clangd |
| Extension | `lepton-0.6.1.vsix`, installée dans le profil d'essai par le lanceur |
| Pilote | `playwright-core` 1.66.0 sous `pilote/`, chargé par chemin explicite (`createRequire`) |
| Réglages | `User/settings.json` du profil d'essai : `pieces/settings-profil-essai.json` |
| Répertoire visé | `trunk/sys/user/via0/etc` |

Réglages ajoutés pendant la mise au point : `explorer.compactFolders: false` (un nœud par
répertoire), `workbench.editor.restoreEditors: false`, `extensions.ignoreRecommendations: true`
(une notification proposait d'installer des extensions).

Langue : interface en **anglais** (`lang=en`), bien que `~/.vscode-oss/argv.json` demande `fr` : le
pack de langue n'est pas dans le profil d'essai. Les repères du prototype sont en anglais. La
sortie de `lepton` reste en français, y compris dans la vue.

## 4. Scénario A4 et rejeux

Verdict de `a4.mjs` : les lignes `file owner … --json` puis `file add … --adopt`, code 0, dans le
journal de l'enveloppe ; l'écart des instantanés est exactement un fichier vide dans le clone, un
lien dans le trunk et la ligne `d` du répertoire du clone.

| Rejeu | Verdict | Durée (s) | Remise à l'état |
| --- | --- | --- | --- |
| 01 | conforme | 18,667 | identique |
| 02 | conforme | 19,009 | identique |
| 03 | conforme | 19,396 | identique |
| 04 | conforme | 18,737 | identique |
| 05 | conforme | 19,249 | identique |
| 06 | conforme | 20,991 | identique |
| 07 | conforme | 18,518 | identique |
| 08 | conforme | 18,472 | identique |
| 09 | conforme | 18,566 | identique |
| 10 | conforme | 18,543 | identique |

**Remise à l'état** (`rejeux.sh`) : VSCodium fermé, `lepton file remove` sur le lien, puis
instantané comparé octet à octet à celui de départ. Le profil d'essai n'est pas remis à neuf : les
répertoires de l'explorateur restent dépliés d'un rejeu à l'autre, le script en tient compte.

**Autres exécutions de `a4.mjs`**

| Exécution | Verdict | Objet |
| --- | --- | --- |
| `mise-au-point-1` | échec | première exécution ; cause au §6, O1 |
| `mise-au-point-2` | conforme | après correction de l'attente |
| `focus` | conforme, 20,364 s | Finder ramené au premier plan chaque seconde |
| `temoin-controle` | conforme | rootstock du témoin, redirection active |
| `temoin-faux` | **échec**, attendu | même rootstock, `lepton.redirectTrunkCreations: false` |

**Témoin faux** : les deux lignes du journal sont absentes et un fichier régulier reste dans le
trunk (`pieces/resultat-temoin-faux.json`). Le contrôle joué juste avant sur le même rootstock
était conforme : seul le réglage différait. Rootstock supprimé par `scripts/supprimer-essai.sh`.

## 5. Autres relevés

- **Palette** : « Lepton: seed status » s'exécute (`seed status`, code 0) et son texte se lit dans
  le canal « Lepton ».
- **Vue « Architecture »** : cinq nœuds de premier niveau lus par leur libellé. Le premier, une
  ligne d'information, n'a pas de menu contextuel ; un greffon a le sien.
- **Perte de focus** : Finder au premier plan, la palette reste ouverte et la commande s'exécute.
  La supposition de la relecture est infirmée pour ce cas. Non essayé : un utilisateur qui clique
  ou tape dans la fenêtre d'essai pendant un scénario.
- **Fermeture** : `SIGTERM` au processus lancé donne le code 0. Avec un menu du système ouvert, la
  sortie dépasse 20 s ; aucun processus d'essai ne restait au contrôle suivant.

## 6. Observations

| ID | Observation | Suite |
| --- | --- | --- |
| O1 | Un fichier créé dans le trunk juste après l'ouverture de la fenêtre n'est pas redirigé, et rien ne le signale à l'écran. Vu une fois (`mise-au-point-1`) : fichier créé environ 1 s après le premier `seed status`, avant la fin du second. Ces deux appels viennent, dans l'ordre, de `DebugSources` et de `Watchers.refresh`, qui pose l'observateur (`extension/src/extension.ts`, `watch.ts`). | hors plan, H7 (PA-V2) ; rien n'est corrigé |
| O2 | Après chaque adoption, l'extension lance aussi `graft --path` sur le fichier déplacé (environ 1 s), alors que `file add --adopt` a déjà regreffé. Sans effet sur le verdict. | déjà relevé et laissé : L3-6 de `doc/devenv/rapports/env-12-lot3.md` |
| O3 | `lepton file add --adopt`, puis `lepton file remove`, retirent un fichier régulier laissé dans un trunk d'essai, sans écriture directe dans le trunk ; état de départ retrouvé (`mise-au-point-1`). | élément pour T1, au PA-V3 |

## 7. Conséquences

Décidées par l'utilisateur au PA-V2 (2026-12-15, `STATUS.md` §Décisions) :
- `CADRAGE.md` §6.1 à §6.3 maintenues ; VIA-1 à VIA-9 non révisées ;
- T9 : `window.menuStyle: custom` dans le profil d'essai. Limite : le menu essayé n'est pas celui
  que l'utilisateur voit sur le Mac par défaut ;
- T12 : A4 rejoué sur la VM avant VIA-2 ;
- épinglage de VSCodium à relever à 1.143.17232, dans une session dédiée avant VIA-1 ;
- O1 hors plan (H7).

Propositions pour le PA-V3 (VIA-1), non validées :
- attendre que l'observateur soit posé avant tout geste. Le canal « Lepton » l'écrit (« Watching 5
  scion(s) and the trunk … »), ce qui est plus sûr que la file d'appels vide pendant 3 s utilisée
  ici ;
- fixer la langue du profil d'essai : anglais sans pack, ou pack français installé ;
- O3 pour retirer un fichier régulier d'un trunk d'essai (T1).

Non éprouvés : débogage, extensions tierces, cartes.

## 8. Contrôles

- Profil réel : `profil-reel-avant.txt` et `profil-reel-apres.txt` identiques.
- `<ROOTSTOCK>` : noyau 4665d75, qemu-mps2 3954357, qemu-mps2-an386 6e205f0, lepton-basic 2d7ed5b ;
  mêmes têtes avant et après, aucun fichier modifié.
- `git diff --stat main -- . ':!doc/vscodium-interface-automate'` : vide.
