# Étape EP-9 — Outillage : réglage `lepton.probeSerial`, `comparer-releves.py`, ancien répertoire de l'extension (H14, H15, H16)

## Contexte
Révision 2 du plan (décision « Révision 2 (analyse) » de `STATUS.md`, 2026-12-08) : trois points
du hors-plan, relevés pendant EP-8 et laissés hors plan au PA-E17, sont repris dans une étape
d'outillage. lepton-tools n'est pas un greffon du rootstock : pas de ticket. Décidé, à ne pas
rediscuter : **H14 se fait** (déclaration, extension **0.6.1**) ; **H15 se fait** (script tolérant,
test de non-régression) ; **H16 commence par un audit** et peut être sans objet. Si l'audit
contredit la décision pour H14 ou H15 : s'arrêter et le signaler (ORCHESTRATION §1).

- **H14** (`rapports/ep-8-debian.md` §7, §10 n° 9) : l'extension 0.6.0 ne déclare pas
  `lepton.probeSerial` dans `contributes.configuration` (`extension/package.json`) ; l'éditeur
  graphique des Paramètres ne le propose pas. Le réglage est la surcharge de sonde du PA-E12 (4),
  lue par lepton dans le fichier d'espace précédent seulement (`lepton/generate.py:668`) et
  conservée par `generate` (PA-E8 (7)). `extension/README.md` ne le mentionne pas ; la skill
  `lepton-cibles` (l. 126-127) dit qu'il « n'est pas déclaré par l'extension ».
- **H15** (`rapports/ep-8-mac.md` §1.5) : `scripts/comparer-releves.py` s'arrête sur
  `UnicodeEncodeError` quand un relevé contient un caractère UTF-8 coupé : `lire()` décode en
  `surrogateescape`, le diff est écrit sur la sortie standard en encodage strict. Fichiers
  invalides versionnés : `rapports/ep-7-lepton/{avant,apres}/resume.tsv` (octet `c3` seul) ; ceux
  d'EP-8 (`rapports/ep-8-mac/attendu/c5-ep7/`, `rapports/ep-8-debian/10-c5-ep7/`) sont valides.
- **H16** (`rapports/ep-8-debian.md` §1, §10 n° 3) : après `scripts/install-vscodium.sh`, le
  répertoire de la version précédente de l'extension reste sous `~/.vscode-oss/extensions/`
  (0.5.3 en ENV-72, 0.5.4 en EP-8). Faits connus : `doc/devenv/rapports/env-72-debian.md` dit
  « VSCodium nettoie d'ordinaire ces répertoires à son lancement » ; le profil du Mac n'a qu'un
  répertoire `lepton-distribution.lepton-0.6.0`, après plusieurs mises à jour.

Archétype : infrastructure. Rien ne change pour lepton, le noyau, les BSP ni le rootstock.

## Prérequis
- EP-8 terminée ; révision 2 fusionnée dans `main`.
- Versions de départ (`STATUS.md` §Versions) : extension **0.6.0**, lepton **0.5.1** ; `pytest`
  699 verts (`rapports/ep-8-mac.md` §1.8) ; VSCodium 1.135.06055 (Mac et VM).
- Extension : `npm ci && npm run package` dans `extension/` (`package` retire les anciens `.vsix`
  de `dist/`) ; tests `npm test` (`extension/test/`, dont `package.test.ts`, `l10n.test.ts`).
- Branche `espace-projet/ep-9` de lepton-tools, depuis `main`. Aucun autre dépôt.
- Validation au Mac seul (décision (2) de la révision 2) ; Debian : H17 au hors-plan.

## Tâches

### 1. Audit (lecture seule pour le dépôt) → PA-E18
Rapport `doc/espace-projet/rapports/ep-9-outillage.md`. Essais sous `~/lepton-tools-dev/essais/ep-9/`.
Aucun essai sur le profil réel : tout appel à `codium` passe `--extensions-dir` et
`--user-data-dir` sous `essais/ep-9/` ; relever `ls ~/.vscode-oss/extensions` avant et après
l'audit, identique.
- **H14** : réglages déclarés de `extension/package.json` et libellés (`package.nls.json`,
  `package.nls.fr.json`), contrôles de `extension/test/` ; valeurs possibles de `scope` d'après la
  documentation de `contributes.configuration`, et effet d'un réglage posé au niveau utilisateur
  (que `generate` ne lit pas). Construction d'essai éventuelle : jetable, sous `essais/ep-9/`,
  installée dans le seul profil d'essai.
- **H15** : reproduire sur une fixture sous `essais/ep-9/` (fichier à octet coupé, contenus
  différents ; puis identiques) : code, sortie. Relever la locale (Mac et VM en `fr_FR.UTF-8`) :
  en locale C ou POSIX, Python passe en mode UTF-8 et l'exception disparaît ; `lancer()` de
  `tests/test_comparer_releves.py` (`-I`, `text=True`) ignore `PYTHONIOENCODING` et échoue si la
  sortie contient des octets bruts. Relever les consignes qui citent l'empreinte du script
  (`consignes/ep-8-debian.md` : `2bd102cd…5d8c` ; `doc/devenv/consignes/env-66-debian.md`,
  `env-72-debian.md`).
- **H16** : profil d'essai vide ; installer `lepton-0.5.6.vsix` (`git show
  fd5f9bf:extension/dist/lepton-0.5.6.vsix`), puis `extension/dist/lepton-0.6.0.vsix` avec
  `--force` ; relever les répertoires, `.obsolete`, `extensions.json`. Ouvrir puis fermer VSCodium
  sur ce profil (geste de l'utilisateur, à lui demander) ; relever de nouveau. Relever les limites
  de `install-vscodium.sh` pour une preuve : `$HOME/.vscode-oss/extensions` en dur (l. 284), aucune
  option de répertoire d'extensions, actions sur scion, réglages, locale et lepton (l. 524-536),
  « déjà installée » si la version est en place (l. 355-358).
- **PA-E18** : l'utilisateur tranche, avant tout code.
  - H14 : portée, type, valeur par défaut, libellés FR et EN `<À CONFIRMER au PA-E18>` ; version
    0.6.1 (décision « Révision 2 (analyse) » (1)) ; skill `lepton-cibles` : révision dans l'étape
    (tâche 5) ou hors plan (H18) `<À CONFIRMER au PA-E18>`.
  - H15 : forme du rendu d'un octet invalide dans le diff ; condition de locale du test ; mention
    de la nouvelle empreinte dans les consignes futures. `<À CONFIRMER au PA-E18>`.
  - H16 : sans objet (VSCodium nettoie), ou retrait par `install-vscodium.sh` : mécanisme, portée,
    message ; moyen de preuve (option nouvelle, HOME d'essai ou test) ; statut de cette
    suppression au regard de la règle `scripts/supprimer-essai.sh` ; accord explicite avant toute
    exécution qui supprime dans le vrai `~/.vscode-oss`. `<À CONFIRMER au PA-E18>`.

### 2. H14
Test dans `extension/test/` qui échoue sur 0.6.0 ; déclaration dans `extension/package.json` et
libellés ; version 0.6.1 ; `extension/README.md` (liste des réglages) ; `.vsix` reconstruit.
Commit dédié.

### 3. H15
Test de non-régression dans `tests/test_comparer_releves.py` (fichier à octet coupé, avec écart),
qui échoue sur `main` dans la locale du PA-E18 ; correction de `scripts/comparer-releves.py`.
Commit dédié.

### 4. H16 (sauf sans objet)
Selon le PA-E18, avec le moyen de preuve retenu. Commit dédié.

### 5. Skill `lepton-cibles` (si retenue au PA-E18)
Marche de `doc/devenv/ORCHESTRATION.md` §5bis et `CLAUDE.md` : `SKILL.md` révisée (l. 120-128 :
extension 0.6.1, réglage déclaré) et archive dans `~/Downloads/`, téléversement sur le compte
claude.ai par l'utilisateur, synchronisation (`claude -p` hors du dépôt), puis
`scripts/importer-skills.sh lepton-cibles` et commit dédié. Jamais d'écriture directe dans
`.claude/skills/`.

### 6. Validation (Mac)
- `pytest` vert (699 + nouveaux) ; `npm test` vert.
- H14 : essai par l'utilisateur dans VSCodium sur une copie par `tar` d'un rootstock sous
  `essais/ep-9/` (skill `lepton-rootstock`), jamais sur `<ROOTSTOCK>` : réglage proposé par
  l'éditeur graphique ; posé à l'espace, puis `lepton generate` : conservé, configurations sans
  carte en `adapter serial <valeur>` (PA-E12 (4)). Extension 0.6.1 installée par
  `install-vscodium.sh` si H16 le modifie, sinon par `codium --install-extension … --force`.
- H15 : fixture de l'audit rejouée (code 1, `écart`, aucune exception), puis
  `python3 -I scripts/comparer-releves.py doc/espace-projet/rapports/ep-8-mac/attendu/c5-ep7
  doc/espace-projet/rapports/ep-7-lepton/apres resume.tsv` : code 1, `écart`, aucune exception.
- H16 : selon le PA-E18.

### 7. Clôture → PA-E19
**PA-E19** : rapport ; sort des essais (`scripts/supprimer-essai.sh`) ; fusion `--no-ff`
d'`espace-projet/ep-9` dans `main` et push (PA-P) ; fin du plan, présentation de `HORS-PLAN.md`.

## Critères de validation
- [ ] PA-E18 et PA-E19 tranchés et consignés.
- [ ] Un commit par lot : H14, H15 ; H16 sauf sans objet ; skill si retenue. Aucun autre dépôt.
- [ ] `~/.vscode-oss/extensions` inchangé par l'audit.
- [ ] H14 : `lepton.probeSerial` proposé par l'éditeur graphique des Paramètres ; extension 0.6.1.
- [ ] H15 : `ep-8-mac/attendu/c5-ep7` contre `ep-7-lepton/apres` (`resume.tsv`) : code 1,
      `écart`, sans exception ; les 13 tests existants verts.
- [ ] H16 : constat de l'audit au rapport ; correction selon le PA-E18.
- [ ] `pytest` et `npm test` verts.

## Pièges connus
- `codium` sans `--extensions-dir` ni `--user-data-dir` vise `~/.vscode-oss` ; une fenêtre ouverte
  avec le répertoire de données d'une instance en cours lui est transmise.
- Installer 0.6.1 par `codium` avant `install-vscodium.sh` : le script répond « déjà installée »
  et n'exerce pas un retrait de H16.
- Changer `comparer-releves.py` change son empreinte : une consigne VM qui la contrôle (C1
  d'EP-8) doit citer la nouvelle.

## À la fin de l'étape
`STATUS.md` : statut, branche, §Versions (extension), décisions PA-E18 et PA-E19, journal.
`HORS-PLAN.md` : H14, H15, H16 (suite) ; H18 si la skill reste hors plan ; H17 inchangé.
Passation `handoff/ep-9.md`.
