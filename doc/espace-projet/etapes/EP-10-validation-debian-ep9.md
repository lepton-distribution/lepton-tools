# Étape EP-10 — Validation Debian d'EP-9 (H17)

## Contexte
Révision 3 du plan (décision « Révision 3 (analyse) » de `STATUS.md`, 2026-12-11) : H17 du
hors-plan est repris. EP-9 (extension **0.6.1**, `lepton.probeSerial` déclaré ; `comparer-releves.py`
tolérant aux octets UTF-8 invalides ; H16 sans objet) n'est validée qu'au Mac. L'étape la valide
sur la VM Debian par un seul ordre, `REP10-1`, sous la forme d'EP-8
(`etapes/EP-8-validation-debian.md`, `consignes/ep-8-debian.md`). Protocole, formes des commandes,
variables d'environnement, contrôle Mac de la consigne, invites simultanées (D39) :
`doc/devenv/ORCHESTRATION.md` §2bis, par référence. Archétype : infrastructure. lepton-tools seul :
ni lepton, ni scion, ni le noyau, ni les BSP, ni la graine ne changent. Cette validation clôt le
plan (révision 3).

Décidé, à ne pas rediscuter (décision « Révision 3 (analyse) ») : les preuves de H14, H15, H16
de la décision (2), détaillées en C2 à C4 et arrêtées au PA-E20 ; **`pytest` complet** sur la VM,
`test_comparer_releves.py` rejoué en `LC_ALL=C` ; **`npm test` si Node.js est présent** sur la VM
(relevé de `node --version`), sinon constat ; extension installée par
**`scripts/install-vscodium.sh`**.

## Prérequis
- EP-9 terminée, fusionnée dans `main` et poussée (`handoff/ep-9.md`) ; révision 3 fusionnée dans
  `main`.
- VM Debian 13 et sa session Claude Code (`doc/devenv/ORCHESTRATION.md` §2).
- État laissé sur la VM par `REP8-1`, à relire avant d'écrire la consigne, à ne pas supposer :
  `handoff/ep-8.md`, `rapports/ep-8-debian.md` §1 (versions, outils : `node`, `rsync`, `zsh`
  absents), §9 (nettoyage, rootstocks conservés `$U`, `$E13`, `$R53`), §10 (écarts). Clone
  lepton-tools de la VM laissé sur `espace-projet/ep-8-debian` (9cb7437, sans amont réglé).
- Versions attendues sur la VM après l'ordre (`STATUS.md` §Versions) : extension **0.6.1**
  (`extension/dist/lepton-0.6.1.vsix` seul dans `dist/`) ; `scripts/comparer-releves.py`
  **`f746c5ee37d06b343cec54486b091ff685ba158c982b75dcae45d0c8296436aa`** ; lepton **0.5.1** et scion
  **0.6.4.0**, inchangés depuis EP-8. VSCodium 1.135.06055 (`VSCODIUM_VERSION` de
  `install-vscodium.sh`, `rapports/ep-8-debian.md` §1).
- Références : `rapports/ep-9-outillage.md` §1.3 (H16), §3, §4 (attendus Mac : `pytest` 702,
  `npm test` 35, `test_comparer_releves.py` 16, cas réel H15, essai H14) ; décisions PA-E12 (4),
  PA-E8 (7) et PA-E18 de `STATUS.md` §Décisions.
- Branches lepton-tools : `espace-projet/ep-10` (Mac, depuis `main`), `espace-projet/ep-10-debian`
  (VM).

## Tâches

### 1. Préparation (Mac) → PA-E20
- Rapport Mac `doc/espace-projet/rapports/ep-10-mac.md` : préparation, journal des messages
  §2bis, contrôle du rapport VM.
- Têtes publiées de lepton-tools relevées (`rapports/ep-8-mac/ls-remote.sh`, à réduire ou à
  reprendre tel quel `<À CONFIRMER au PA-E20>`).
- Attendus Mac relevés sur `espace-projet/ep-10` : empreintes de `comparer-releves.py` et du
  `.vsix`, `pytest` (compte et répartition par module, dont `test_comparer_releves` 16),
  `npm test`, cas réel H15 rejoué. Relire les décisions PA-E8 (7), PA-E12 (4) et PA-E18 et en
  tirer les attendus de C2 (piège d'EP-8 : attendu daté d'EP-4, défaut de consigne).
- Consigne `doc/espace-projet/consignes/ep-10-debian.md` :
  - **§0, préalable (utilisateur), avant l'ordre** : clone lepton-tools de la VM amené sur
    `espace-projet/ep-10` (`git fetch origin`, `git switch`, `--ff-only`) ; sort de `main` local
    et d'`espace-projet/ep-8-debian` `<À CONFIRMER au PA-E20>` ; variables d'environnement selon
    le §2bis ; session Claude Code **ouverte après** le `switch` (écart 1 d'EP-8), son nom
    communiqué à la session Mac ; **VSCodium fermé** sur la VM (C4) ; accès à l'interface
    graphique de la VM (C2, C4).
  - Critères numérotés, à arrêter au PA-E20 :
    - **C1** — versions et empreintes, avant tout autre critère : lepton-tools (tête, propre),
      `comparer-releves.py` (`f746c5ee…36aa`), `.vsix` 0.6.1, scion, lepton (modules = dépôt),
      git, Claude Code, `node --version` ; aucun processus `codium` en cours ; répertoires
      `lepton-distribution.lepton-*` de `~/.vscode-oss/extensions/` relevés **avant**
      l'installation. Puis extension par
      `install-vscodium.sh` : options `<À CONFIRMER au PA-E20>` ; attendu : ligne
      `lepton-distribution.lepton : 0.6.0 → 0.6.1`, code 0 ; lepton non réinstallé ou réinstallé
      à l'identique (même version, modules = dépôt).
    - **C2** — H14, gestes de l'utilisateur dans l'interface de la VM, sur une copie par `tar`
      (rootstock source `<À CONFIRMER au PA-E20>` ; jamais un rootstock de référence) :
      `lepton.probeSerial` proposé par l'éditeur graphique des Paramètres, avec son libellé, dans
      les onglets *Utilisateur* et *Espace de travail* (portée `window`) ; valeur `a b` refusée
      avec le message ; valeur d'essai posée à l'espace, puis `lepton generate` : réglage
      conservé (PA-E8 (7)), configurations sans carte en `adapter serial <valeur>`, plus aucune
      `lepton.choisirSonde` (PA-E12 (4)). Comptes attendus, si le fichier de poste de la copie
      n'a pas de carte : bases `rapports/ep-8-debian.md` §7 (10 tâches « flasher », 10
      lancements, deux blocs de 5 `inputs`) et `rapports/ep-9-outillage.md` §4 (20 lignes
      `adapter serial`).
    - **C3** — H15 : `pytest` complet (`venv-test`, `--basetemp`, `--junitxml`) ;
      `tests/test_comparer_releves.py` rejoué seul en `LC_ALL=C`, forme `<À CONFIRMER au
      PA-E20>` (la règle `allow` `~/lepton-tools-dev/venv-test/bin/pytest:*` ne couvre que la
      forme exacte, sans affectation en tête : `env LC_ALL=C …` hors règle, ou lancement par
      l'utilisateur) ; cas réel
      `python3 -I scripts/comparer-releves.py doc/espace-projet/rapports/ep-8-mac/attendu/c5-ep7
      doc/espace-projet/rapports/ep-7-lepton/apres resume.tsv` : code 1, `écart`, sans exception,
      stderr vide, sortie comparée à celle du Mac.
    - **C4** — H16 : répertoire `lepton-distribution.lepton-0.6.0` présent après
      `install-vscodium.sh` (C1), absent après le premier lancement de VSCodium (C2) ;
      `extensions.json` ne référence que 0.6.1. Aucun lancement de VSCodium entre C1 et C2.
      0.6.0 non retiré : constat, sans correction dans l'étape ; H16 rouvert au PA-E21.
    - **C5** — `npm test` dans `extension/` si `node` est présent (C1) ; sinon constat
      « Node.js absent », critère sans objet. `npm test` exige `npm ci` (`typescript` en
      `devDependencies`, `node_modules/` ignoré par git) : `npm ci` admis ou non `<À CONFIRMER au
      PA-E20>` (la consigne d'EP-8, §2, interdisait d'installer Node.js).
    - **C6** — nettoyage par `scripts/supprimer-essai.sh` après le commit du rapport : cibles et
      conservations `<À CONFIRMER au PA-E20>` (essais d'EP-10, `~/tmp-pytest/ep-10` ;
      `~/ep-8-journaux`, `$U`, `$E13`, `$R53`, `$C5`). Journaux d'EP-10 : `supprimer-essai.sh`
      n'admet que `~/env-<N>-journaux` et refuse tout (tout ou rien) sur une cible hors bornes ;
      conservés comme en EP-8, ou rangés sous `essais/ep-10…`.
  - Paragraphe « Communication » : nom de la session principale, ID `REP10-1`, remise en échec.
  - Commandes hors règle (`install-vscodium.sh`, rejeu en `LC_ALL=C` selon sa forme) : décidées
    par le classifieur (EP-8 : `accept classifier`) ; en cas de refus, `AVANCEMENT`, puis
    l'utilisateur lance la même ligne. Invites (D39, `doc/devenv/ORCHESTRATION.md` §2bis) : seule
    commande à invite, le push final, annoncé par un `AVANCEMENT` « À CONFIRMER » ; la session
    Mac ne lance aucune commande à invite entre cet `AVANCEMENT` et le `FIN-*`.
  - Commandes écrites pour bash (pas de `zsh` sur la VM), options en clair, jamais par une
    variable non citée.
- **PA-E20** : l'utilisateur valide la consigne et les critères, les `<À CONFIRMER>`, le §0, le
  push d'`espace-projet/ep-10` (PA-P), puis l'envoi de l'ordre `REP10-1`.

### 2. Exécution (VM)
La session VM suit la consigne : `ACCUSÉ`, un `AVANCEMENT` par critère et à chaque attente de
l'utilisateur, `FIN-SUCCÈS` ou `FIN-ÉCHEC`. Elle écrit `rapports/ep-10-debian.md` et ses pièces
sur `espace-projet/ep-10-debian`, puis les pousse (PA-P). Elle ne développe pas.

### 3. Contrôle (Mac)
Vérifier le rapport VM contre la consigne, critère par critère et commit par commit cité ;
refaire les comparaisons sur les relevés poussés (`comparer-releves.py`, empreintes, comptes
`pytest`). Commencer après le `FIN-*`.

### 4. Clôture → PA-E21
**PA-E21** : fusion d'`espace-projet/ep-10-debian` dans `espace-projet/ep-10`, puis `--no-ff` dans
`main` ; push (PA-P). `HORS-PLAN.md` : H17 (suite), tout point écarté pendant l'étape. Fin du
plan : présenter `HORS-PLAN.md` ligne par ligne (traiter, garder hors plan, abandonner).

## Critères de validation
- [ ] PA-E20 et PA-E21 tranchés et consignés.
- [ ] `FIN-SUCCÈS REP10-1` vérifié par la session Mac ; C1 à C6 conformes, ou écartés au PA-E20.
- [ ] Extension 0.6.1 et `comparer-releves.py` `f746c5ee…36aa` relevés sur la VM.
- [ ] H14 : `lepton.probeSerial` proposé par l'éditeur graphique de VSCodium sur la VM ; conservé
      par `generate`.
- [ ] H15 : `pytest` vert (compte = attendu Mac, ou écart expliqué) ; `test_comparer_releves.py`
      vert en `LC_ALL=C` ; cas réel : code 1, `écart`, sans exception.
- [ ] H16 : répertoire 0.6.0 présent après l'installation, absent après le premier lancement.
- [ ] `npm test` vert, ou absence de Node.js constatée.
- [ ] Aucune invite simultanée Mac et VM ; toute confirmation par erreur consignée.
- [ ] Aucun changement hors `doc/espace-projet/` dans lepton-tools ; aucun autre dépôt.
- [ ] Fin du plan : `HORS-PLAN.md` présenté à l'utilisateur pour décision.

## Pièges connus
- VSCodium ne retire l'ancien répertoire de l'extension qu'au lancement suivant (EP-9) : un
  lancement entre C1 et C2, même pour un essai, efface la preuve de C4 ; un relevé juste après
  l'installation montre encore 0.6.0.
- `install-vscodium.sh` vise `$HOME/.vscode-oss` en dur et répond « déjà installée » si 0.6.1 est
  en place : aucun `codium --install-extension` hors `install-vscodium.sh`.
- Session VM ouverte avant le `switch` du §0 (écart 1 d'EP-8) : réglages et règles lus au
  démarrage seulement pour les réglages utilisateur et les variables d'environnement (D26,
  D38 (1)) ; les règles du dépôt sont relues à chaud.
- Attendus de `generate` : relire PA-E12 (4) ; l'attendu « seule ligne `lepton.probeSerial` »
  d'EP-8 était faux (`rapports/ep-8-debian.md` §7, §10 n° 10).
- `pip show lepton` dans `venv-test` à une version périmée (`rapports/ep-8-debian.md` §5.2, §10
  n° 7) : relever avant `pytest`.
- Sur la VM, git écrit en français (espace insécable dans « fatal : ») : comparer par
  `comparer-releves.py` ; `rsync` absent : copies par `tar`.
- Remote Control : message perdu (ECONNRESET) ; renvoi une fois, puis relais par l'utilisateur
  (§2bis).

## À la fin de l'étape
`STATUS.md` : statut, branches, §Versions (VM : extension 0.6.1, Node.js), décisions PA-E20 et
PA-E21, journal (ordre `REP10-1`), « Prochaine action » : fin du plan. `HORS-PLAN.md` : H17 (suite),
points écartés. Passation `handoff/ep-10.md`.
