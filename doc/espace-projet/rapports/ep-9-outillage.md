# EP-9 — Outillage (H14, H15, H16) : audit, propositions

Session du 2026-12-11. Départ : lepton-tools `main` 57f976f (= `origin/main`), branche
`espace-projet/ep-9`. Versions : extension 0.6.0, lepton 0.5.1, scion 0.6.4.0, VSCodium 1.135.06055,
Python 3.11.5 (système et `venv-lepton-tools`), locale `fr_FR.UTF-8`. Essais sous
`~/lepton-tools-dev/essais/ep-9/` (`h15/`, `h16/`, relevés `vscode-oss-*.txt`), supprimés au
PA-E19 ; pièces conservées dans `rapports/ep-9-outillage/` (relevés `vscode-oss-*.txt`, `h15/` :
fixtures et sorties avant (`<cas>-<locale>.*`, `reel.*`) et après (`apres-*`), `h16/sharedprocess.log`).

## 0. Incident pendant l'audit : profil réel touché

Le premier essai H16 passait les options du profil d'essai par une variable (`O="--extensions-dir …
--user-data-dir …"`, puis `codium $O …`). zsh ne découpe pas une variable non citée : `codium` a reçu
un argument unique, inconnu, ignoré (« not in the list of known options »). Les deux commandes ont donc visé
`~/.vscode-oss` :
- `--install-extension lepton-0.5.6.vsix` (sans `--force`) : refusée (« A newer version … v0.6.0 is
  already installed »), sans effet ;
- `--install-extension extension/dist/lepton-0.6.0.vsix --force` : l'extension 0.6.0 a été
  **réinstallée sur place** depuis le même `.vsix` que celui du 2026-12-07 (même version, même
  répertoire `lepton-distribution.lepton-0.6.0`, `extensions.json` de même taille 7314 octets).
  Les dates sont passées au 2026-12-11 15:30. `extensions.json` sha256 `2b8b750e…b47a` → `bf835761…cdbd`
  (horodatage d'installation). Les autres extensions et répertoires n'ont pas changé (`vscode-oss-avant.txt`,
  `vscode-oss-apres-incident.txt`).

Relevé après l'audit (`vscode-oss-apres-audit.txt`) identique à celui d'après l'incident. Le critère
« `~/.vscode-oss/extensions` inchangé par l'audit » n'est **pas atteint à la lettre**. Les noms des
répertoires et la version installée sont inchangés ; seuls les fichiers de l'extension Lepton ont été
réécrits à l'identique. Aucune action corrective proposée (l'état est celui d'avant, au contenu près
du `.vsix` identique). Tous les appels suivants ont écrit les options en clair.

## 1. Audit

### 1.1 H14 — `lepton.probeSerial`

- `extension/package.json` : `contributes.configuration` est un objet unique (titre « Lepton »),
  17 réglages. Aucun ne déclare `scope` : tous ont la portée par défaut `window`. Libellés par clé
  `%config.<nom>%` dans `package.nls.json` et `package.nls.fr.json`. `lepton.probeSerial` est absent
  du paquet, des libellés et de `extension/src/` (l'extension ne le lit pas).
- Contrôles de `extension/test/` : `package.test.ts` (commandes déclarées enregistrées, un seul
  `.vsix` dans `dist/`) ; `l10n.test.ts` (toute clé de `package.nls.json` traduite, pas de
  traduction orpheline). Aucun contrôle des réglages déclarés.
- Portées admises par VSCodium 1.135 (schéma `contributes.configuration` du paquet,
  `workbench.desktop.main.js`) : `application`, `machine`, `window`, `resource`,
  `language-overridable`, `machine-overridable`, défaut `window`. D'après la documentation de
  `contributes.configuration` : `application` et `machine` sont réservées aux réglages utilisateur ; `window` est admise
  en utilisateur et en espace, pas par dossier ; `resource` est admise aussi par dossier, ce qui écrit
  `.vscode/settings.json` dans le dossier, y compris dans le trunk, contraire à D2 d'ENV-9.
- Lecture par lepton (`lepton/generate.py`) : `probe_serial()` (l. 658) prend `--probe-serial`
  s'il est donné ; sinon `settings["lepton.probeSerial"]` du **fichier d'espace existant**
  seulement, et `""` le retire. Le motif admis est `_PROBE_SERIAL = ^[^\s"'\\]+$` (l. 63).
  `workspace_settings()` le réécrit s'il est non vide. `board_targets()` (l. 437) l'applique aux
  seules configurations sans carte du fichier de poste (`adapter serial <n°>`) ; sinon c'est le choix au lancement
  (`lepton.choisirSonde`).
- Réglage posé au niveau **utilisateur** : `generate` ne le lit pas, il reste sans effet. L'éditeur
  graphique, une fois le réglage déclaré, propose les onglets *Utilisateur* et *Espace de travail* :
  le libellé doit dire lequel compte.
- `extension/README.md` (liste « Réglages ») ne cite ni `lepton.probeSerial` ni les huit
  `lepton.poste.*` (0.5.6). La skill `lepton-cibles` (l. 126-127) dit le réglage « non déclaré par
  l'extension ».
- La décision « H14 se fait » n'est pas contredite.

### 1.2 H15 — `comparer-releves.py`

Fixture `h15/` : `diff/` (une ligne commune « ligne é », puis `abc\xc3` contre `abd\xc3`) ;
`egal/` (`abc\xc3` des deux côtés). Script de `main`, sha256 `2bd102cd…5d8c` (inchangé depuis
441c455, ENV-66).

| Locale | Cas | Code | Sortie |
| --- | --- | --- | --- |
| `fr_FR.UTF-8` | `diff` | 1 | `r.tsv	écart`, en-têtes du diff, ` ligne é`, puis **`UnicodeEncodeError` (surrogates not allowed)** ; ni le reste du diff ni `écarts=` |
| `fr_FR.UTF-8` | `egal` | 0 | `identique`, `écarts=0 / 1` |
| `C`, `POSIX` | `diff` | 1 | complète ; octet `\303` brut recopié sur la sortie (mode UTF-8 de Python, `surrogateescape`) |
| `C`, `POSIX` | `egal` | 0 | complète |

- **Le code 1 de l'exception (sortie de Python sur exception non rattrapée) se confond avec le code
  1 « écart »** : une consigne qui ne lit que le code ne voit pas l'arrêt.
- `PYTHONIOENCODING` est sans effet : `-I` implique `-E`.
- Cas réel (`ep-8-mac/attendu/c5-ep7` contre `ep-7-lepton/apres`, `resume.tsv`) : code 1,
  `resume.tsv	écart`, 16 lignes de sortie, puis `UnicodeEncodeError`.
- `lancer()` de `tests/test_comparer_releves.py` (`-I`, `capture_output`, `text=True`) avec le
  Python de `venv-lepton-tools` : en `fr_FR.UTF-8`, code 1 et l'exception sur stderr ; en
  `C`, **`UnicodeDecodeError` dans le test lui-même** (octet `0xc3` brut, décodé strictement).
- Tests existants : 11 fonctions dans `test_comparer_releves.py`.
- Consignes qui citent l'empreinte `2bd102cd…5d8c` : `consignes/ep-8-debian.md` l. 252 ;
  `doc/devenv/consignes/env-66-debian.md` l. 253-254 ; `env-72-debian.md` l. 263-264. Toutes ces
  consignes ont été exécutées (historique).
- La décision « H15 se fait » n'est pas contredite.

### 1.3 H16 — ancien répertoire de l'extension

Essai dans un profil isolé (`h16/ext`, `h16/data`, options écrites en clair) :

| Étape | `h16/ext` | `.obsolete` | `extensions.json` |
| --- | --- | --- | --- |
| `--install-extension lepton-0.5.6.vsix` (`git show fd5f9bf:…`) | `lepton-distribution.lepton-0.5.6` | absent | 0.5.6 |
| `--install-extension dist/lepton-0.6.0.vsix --force` | **0.5.6 et 0.6.0** | absent | 0.6.0 seul |
| Ouverture de VSCodium sur ce profil par l'utilisateur (≈ 30 s), puis ⌘Q | **0.6.0 seul** | absent | 0.6.0 seul |

Le nettoyage est fait par le processus partagé, 3 s après le lancement (`h16/data/logs/20261211T153203/sharedprocess.log`) :
```
15:32:06.579 [info] Marked extension as removed lepton-distribution.lepton-0.5.6
15:32:06.691 [info] Deleted marked for removal extension from disk lepton-distribution.lepton …/h16/ext/lepton-distribution.lepton-0.5.6
```
- Le comportement d'EP-8 et d'ENV-72 est reproduit à l'identique : répertoire de l'ancienne version présent juste après
  `--install-extension`, constaté avant toute ouverture de VSCodium (`rapports/ep-8-debian.md` §1,
  relevé de l'étape d'installation ; C7 vient après). La remarque d'ENV-72 (« VSCodium nettoie d'ordinaire ces
  répertoires à son lancement ») est confirmée au Mac.
- Une réinstallation de la **même** version avec `--force` réécrit le répertoire en place (incident
  du §0).
- Limites de `install-vscodium.sh` pour une preuve : `$HOME/.vscode-oss/extensions` en dur (l. 284,
  CodeLLDB) ; aucune option de répertoire d'extensions ni de données. « déjà installée » si la
  version est en place (l. 355-359). La séquence principale (l. 524-536) agit sur la chaîne, scion, VSCodium,
  toutes les extensions, les réglages, la locale et lepton. L'en-tête (l. 37) dit : « ne fait pas :
  désinstaller une extension ».
- Preuve Debian non faite (VM) : H17.

## 2. Propositions (PA-E18)

### 2.1 H14

1. Déclaration : `lepton.probeSerial`, `type: string`, `default: ""`, **`scope: window`** (utilisateur
   et espace, jamais par dossier, donc jamais de `.vscode/` dans le trunk), `pattern`
   `^[^\s"'\\]*$` (le motif de lepton, vide admis), `patternErrorMessage` traduit. **(recommandé)**
   Variante : sans `pattern`.
2. Libellés (`config.probeSerial`, `config.probeSerial.pattern`) :
   - FR : « Surcharge de sonde : numéro de série (tel qu'OpenOCD l'affiche) que `lepton generate`
     écrit en `adapter serial <n°>` dans les lancements et tâches « flasher » sans carte du fichier
     de poste (sinon : choix au lancement). Lu par `lepton generate` dans le fichier d'espace
     seulement : le poser dans l'onglet *Espace de travail*, pas *Utilisateur*, puis relancer
     `lepton generate`. Vide : aucune surcharge. Équivaut à `lepton generate --probe-serial <n°>`. »
     Erreur : « Numéro de série sans espace, guillemet ni barre oblique inverse. »
   - EN : traduction de même contenu.
3. Test dans `extension/test/package.test.ts` : réglage déclaré, chaîne, portée `window`, motif
   identique à `_PROBE_SERIAL` (vide admis) ; il échoue sur 0.6.0. **(recommandé)**
4. Version **0.6.1** (décidée) ; `extension/README.md` : paragraphe « Version 0.6.1 » et liste
   « Réglages » complétée par `lepton.probeSerial` **et** les huit `lepton.poste.*`, absents
   depuis 0.5.6 **(recommandé)**. Variante : `lepton.probeSerial` seul.
5. Skill `lepton-cibles` (l. 120-128 devenues fausses) : **révision dans l'étape (tâche 5)**
   **(recommandé)**. Variante : hors plan H18.

### 2.2 H15

1. Rendu : comparaison inchangée (`surrogateescape`, exacte à l'octet) ; à l'**affichage**, tout
   texte écrit (lignes du diff, noms de fichier) passe par
   `t.encode("utf-8", "surrogateescape").decode("utf-8", "backslashreplace")`. Un octet invalide est rendu
   `\xc3`, et la sortie est de l'UTF-8 valide quelle que soit la locale. **(recommandé)** Variantes : sortie en
   `surrogateescape` (octets bruts recopiés : la sortie reste invalide, et `lancer()` échoue en
   locale C) ; `backslashreplace` sur stdout (rendu `\udcc3`, peu lisible).
2. Garde : exception imprévue → message sur stderr et **code 2** (« erreur »), pour qu'un arrêt ne
   se confonde plus avec un écart (§1.2) ; docstring mise à jour. **(recommandé)** Variante : pas de
   garde, hors plan.
3. Test : deux cas nouveaux dans `test_comparer_releves.py`, par `lancer()` inchangé, sans locale imposée.
   (a) Octet coupé et écart : code 1, `écart`, `\xc3` dans le diff, `écarts=1 / 1`, stderr vide.
   (b) Octet coupé, fichiers identiques : code 0. Le cas (a) échoue sur `main` en `fr_FR.UTF-8`
   (exception, pas de `écarts=`) comme en `C` (`UnicodeDecodeError` dans `lancer()`). La validation
   rejoue le fichier de test sous `LC_ALL=C`. **(recommandé)**
4. Empreinte : la nouvelle empreinte est consignée dans le rapport, dans `STATUS.md` §Versions et dans la ligne H17
   du hors-plan (prochain ordre VM). Les consignes passées ne changent pas (historique) ; toute
   consigne future cite la nouvelle. **(recommandé)**

### 2.3 H16

1. **Sans objet** : VSCodium retire l'ancien répertoire à son premier lancement (§1.3). Aucun code ;
   H16 clos au hors-plan avec renvoi à ce rapport. Pas de suppression dans `~/.vscode-oss`, donc
   aucune question au regard de `supprimer-essai.sh`. **(recommandé)**
2. Variante : une ligne `info` dans `installer_extension_lepton()` après un changement de version
   (« l'ancien répertoire est retiré par VSCodium à son prochain lancement »). Commit dédié, preuve
   par `--dry-run`.
3. Variante écartée sauf demande : retrait par le script, qui contredit l'en-tête (l. 37) et ne se
   prouve pas sans option de répertoire d'extensions.

### 2.4 Suite si tout est retenu

Commits : H14 (extension 0.6.1, `.vsix` reconstruit) ; H15 ; skill (tâche 5). Validation : `pytest`
(699 + 2), `npm test`. Essai VSCodium de H14 par l'utilisateur sur une copie par `tar` d'un rootstock sous
`essais/ep-9/`, extension 0.6.1 installée par `codium --install-extension … --force` (H16 sans
objet) ; H15 : fixture et cas réel rejoués.

## 3. Décisions (PA-E18) et exécution

PA-E18 (2026-12-11) : propositions recommandées du §2 retenues toutes (`STATUS.md` §Décisions).

| Lot | Commit | Contenu |
| --- | --- | --- |
| H14 | 9b3ac8e | `lepton.probeSerial` déclaré (`string`, `""`, `scope: window`, `pattern` `^[^\s"'\\]*$`, `patternErrorMessage`), libellés FR et EN, test `package.test.ts` (échec sur 0.6.0 : « absent de contributes.configuration »), extension **0.6.1**, README (version, liste des réglages avec `lepton.probeSerial` et `lepton.poste.*`), `dist/lepton-0.6.1.vsix` (remplace 0.6.0) |
| H15 | 9364e6b | `affichable()` (octet invalide → `\xNN`) sur toute sortie ; arrêt imprévu → stderr et code 2 ; trois tests (sur `main` : 2 échecs en `fr_FR.UTF-8`, 3 en `C`) ; empreinte **`f746c5ee37d06b343cec54486b091ff685ba158c982b75dcae45d0c8296436aa`** (était `2bd102cd…5d8c`) |
| H16 | — | sans objet, aucun code |
| Skill | 54ca661 | `lepton-cibles` l. 120 et 126-130 (extension 0.6.1, réglage déclaré, onglet *Espace de travail*) ; livrée dans `~/Downloads/lepton-cibles{/SKILL.md,.zip}`, téléversée par l'utilisateur, synchronisée (`claude -p` depuis le scratchpad), importée (`importer-skills.sh -n` puis réel) ; sha256 `fa650914…a3b3` aux trois endroits |

Écart à la décision : H15 a **trois** tests et non deux ; le troisième prouve la garde de code 2
(fichier illisible, `chmod 0`).

`package-lock.json` garde la version 0.5.5 (non tenue depuis 0.5.6, laissé tel quel).

## 4. Validation (Mac)

- `pytest` (`venv-lepton-tools`, `--basetemp ~/tmp-pytest/ep-9`) : **702** verts (699 + 3), 12 min 14 s.
- `npm test` : 35 / 35 (34 avant).
- H15 :
  - `test_comparer_releves.py` : 16 verts en `fr_FR.UTF-8` et en `LC_ALL=C`.
  - Fixture `h15/` en `fr_FR.UTF-8` et `C` : `diff` → code 1, `écart`, `-abc\xc3` / `+abd\xc3`, `écarts=1 / 1`, stderr vide, sortie UTF-8
    valide (`iconv`) ; `egal` → code 0.
  - Cas réel (`ep-8-mac/attendu/c5-ep7` contre `ep-7-lepton/apres`, `resume.tsv`) : code 1,
    `resume.tsv	écart`, 21 lignes jusqu'à `écarts=1 / 1`, stderr vide.
- H14, essai par l'utilisateur dans VSCodium. Copie `essais/ep-9/rs` de `~/lepton` par `tar`, sans
  `build/` ; espace régénéré, `inchangé`. Extension 0.6.1 installée par `codium --install-extension … --force`.
  - Le réglage est proposé par l'éditeur graphique avec son libellé, dans les onglets *Utilisateur* et
    *Espace de travail* (portée `window`, attendu, §1.1), pas par dossier.
  - Le motif refuse `a b` avec le message.
  - `ESSAI0961` posé à l'espace, puis `lepton generate` : réglage conservé ; les 20 lignes `adapter serial` des 10
    configurations sans carte passent de `${input:…}` à `adapter serial ESSAI0961` ; plus aucune
    `lepton.choisirSonde` ; réglage utilisateur absent.
- H16, constat sur le profil réel : après l'installation de 0.6.1, `lepton-distribution.lepton-0.6.0`
  reste, puis disparaît au lancement de VSCodium pour l'essai H14.

## 5. Clôture (PA-E19)

PA-E19 (2026-12-11), recommandations retenues :
- Essais : pièces citées copiées dans `rapports/ep-9-outillage/` (88 Ko) ; `essais/ep-9` (633 Mo) et
  `~/tmp-pytest/ep-9` (384 Mo) supprimés par `scripts/supprimer-essai.sh` (à blanc puis réel, rc 0).
- Publication (PA-P) : fusion `--no-ff` d'`espace-projet/ep-9` dans `main` après le commit de fin de
  session, push de `main`.
- Fin du plan : H1, H2, H6, H10, H11, H13 et H17 gardés hors plan, tels quels ; H17 sera joint au prochain
  ordre VM.
