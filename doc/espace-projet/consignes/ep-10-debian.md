# Consigne — session Claude Code sur la VM Debian — EP-10 (validation Debian d'EP-9, H17)

Fichier autonome : avec `doc/devenv/ORCHESTRATION.md` §2bis, il suffit à conduire la session VM.
Rédigé le 2026-12-11 par la session Mac `validate-ep9-debian-vm` (tâche 1 d'EP-10), sur le modèle de
`consignes/ep-8-debian.md`. Décidé, à ne pas rediscuter (`STATUS.md`, « Révision 3 (analyse) ») :
preuves de H14, H15, H16 ; `pytest` complet, `test_comparer_releves.py` rejoué en `LC_ALL=C` ;
`npm test` si Node.js est présent, sinon constat ; extension installée par
`scripts/install-vscodium.sh`. Validé par l'utilisateur au PA-E20 (2026-12-11) : critères C1 à C6, §0, propositions 1 à 8 de
`rapports/ep-10-mac.md` §2 (`install-vscodium.sh --skip-toolchain` ; copie de `$U` ; rejeu en
`LC_ALL=C` par la session ; `npm ci` admis si Node.js est présent ; branches locales de la VM
laissées ; nettoyage du §11, journaux conservés).
Son texte est envoyé tel quel dans l'ordre `REP10-1`.

## 0. Préalable, avant l'ordre (utilisateur) — PA-E20

Les réglages utilisateur et les variables d'environnement ne sont lus qu'au démarrage d'une
session (D26, PA-111 ; D38 (1), PA-121). Avant l'envoi de `REP10-1`, l'utilisateur, sur la VM,
**session Claude Code fermée, VSCodium fermé** :
1. dans un terminal :
   ```bash
   cd ~/lepton-tools-dev/lepton-tools && git status --short && git fetch origin && git switch espace-projet/ep-10 && git merge --ff-only origin/espace-projet/ep-10 && git log --oneline -1
   ```
   (`git switch` crée la branche locale depuis `origin/espace-projet/ep-10`). Les branches locales
   `espace-projet/ep-8-debian` et `main` sont laissées en l'état ;
2. ouvre un **nouveau** terminal et vérifie :
   ```bash
   printenv LEPTON_EMBOS_ROOT; ls "$LEPTON_EMBOS_ROOT/Start/Inc/RTOS.h"; printenv SCION_REF SCION_SPEC LEPTON_CLONE XDG_CONFIG_HOME NM SIZE; pgrep -a codium; echo "fin"
   ```
   Attendu : `/home/lepton-user/lepton/third_party/embos/cortexm-gcc/5.20.0.0`, le fichier
   `RTOS.h` listé, aucune autre ligne avant `fin` (aucune variable, aucun processus `codium`) ;
3. ne modifie pas `~/.claude/settings.json` (2 règles `allow`) ;
4. ouvre, **depuis ce nouveau terminal, après le `switch` de l'étape 1**, une **nouvelle** session
   Claude Code **dans `~/lepton-tools-dev/lepton-tools`**, en mode auto, avec Remote Control ;
5. communique à la session Mac le nom de la nouvelle session, à qui l'ordre est envoyé ;
6. **ne lance pas VSCodium** avant d'y être invité au §9 (C4) ; garde l'accès à l'interface
   graphique de la VM (C2).

## 1. Objet

Valider sur Debian x86_64 ce qu'EP-9 a publié (`rapports/ep-9-outillage.md`), validé au Mac seul :
- **H14** : extension Lepton **0.6.1**, réglage `lepton.probeSerial` déclaré (`string`, défaut `""`,
  portée `window`, motif `^[^\s"'\\]*$` et message d'erreur traduit) ; proposé par l'éditeur
  graphique des Paramètres ; conservé par `lepton generate` (PA-E8 (7)) et appliqué aux
  configurations sans carte en `adapter serial <valeur>` à la place du choix au lancement
  (PA-E12 (4)) ;
- **H15** : `scripts/comparer-releves.py` d'empreinte
  **`f746c5ee37d06b343cec54486b091ff685ba158c982b75dcae45d0c8296436aa`** : octet UTF-8 invalide affiché
  `\xNN`, sortie UTF-8 valide quelle que soit la locale, arrêt imprévu en code 2 ;
- **H16** (sans objet, PA-E18) : l'ancien répertoire de l'extension, laissé par l'installation, est
  retiré par VSCodium à son premier lancement.

Rien d'autre ne change depuis EP-8 : lepton **0.5.1** (`lepton/` identique à ca1a57c), scion
**0.6.4.0**, noyau, BSP, graine. Aucune regreffe, aucune construction, aucune carte, aucune commande
OpenOCD.

Références publiées (relevé du Mac `rapports/ep-10-mac/ls-remote-mac.txt`, script
`rapports/ep-8-mac/ls-remote.sh`) : `lepton-tools` `main` **91d35fe** ; toutes les autres têtes
identiques au relevé d'EP-8 (`rapports/ep-8-mac/ls-remote-mac.txt`).

Références Mac (`rapports/ep-10-mac.md` §1, `rapports/ep-10-mac/attendu/`) :
- C2 : `attendu/c2-espace-diff.txt` (diff de l'espace avant et après `lepton.probeSerial` +
  `generate`, sur une copie par `tar` du rootstock de référence du Mac, fichier de poste sans
  carte), `attendu/c2-generate.log` ;
- C3 : `attendu/h15-cas-reel.out` (sortie du cas réel, identique en `fr_FR.UTF-8` et en `C`),
  `h15-cas-reel.code` (`code=1`), `h15-cas-reel.err` (vide).

La session VM ne développe pas : elle exécute, constate et rapporte.

## 2. Ce que la session VM peut faire, et ne fait pas

| Autorisé | Interdit |
| --- | --- |
| `git fetch` de `$T` ; lectures dans `$U` | Modifier `doc/espace-projet/STATUS.md`, `ORCHESTRATION.md`, `CADRAGE.md`, `EXIGENCES.md`, `HORS-PLAN.md`, `handoff/`, `consignes/`, `rapports/ep-10-mac*`, tout `doc/devenv/`, `.claude/`, `~/.claude/settings.json`, `~/.bashrc` |
| `install-vscodium.sh` dans la forme du §6 (une fois) | Toute commande `sudo` ; `codium --install-extension` ou `--uninstall-extension` ; installer Node.js, npm, rsync ; `npm ci` / `npm install` si `node` est absent |
| Copier `$U` par `tar` dans `$W` (§9) ; `lepton generate` dans `$W/rs` seulement | Écrire dans `$U`, `$E13`, `$R53`, `$C5` ou leurs clones ; `lepton generate` hors de `$W` ; toute regreffe |
| `pytest` (§7), le cas réel H15 (§7), `npm test` (§8, si `node` présent) | Lancer VSCodium avant le §9 ; supprimer ou déplacer quoi que ce soit sous `~/.vscode-oss` |
| Suppressions par `scripts/supprimer-essai.sh` (§11) | `rm -rf` direct |
| Créer `espace-projet/ep-10-debian` (depuis `espace-projet/ep-10`) ; y écrire `doc/espace-projet/rapports/ep-10-debian.md` et `doc/espace-projet/rapports/ep-10-debian/` | Commiter sur une autre branche ; corriger quoi que ce soit |
| `git push origin espace-projet/ep-10-debian` **après accord explicite de l'utilisateur** (PA-P ; invite `ask`) | Pousser toute autre branche |

Formes des commandes : **`doc/devenv/ORCHESTRATION.md` §2bis**, « Commandes soumises aux règles
de `.claude/settings.json` », « Formes », « Invites à refuser » et « Variables d'environnement ».
Chaque commande est écrite pour **bash** (pas de `zsh` sur la VM), options en clair ; la lancer
**telle qu'écrite, une par appel**. Rappel :
- une commande `allow` (pytest par `~/lepton-tools-dev/venv-test/bin/pytest`,
  `scripts/supprimer-essai.sh`) lancée seule garde sa règle : ni redirection vers un fichier, ni
  `| tee`, ni `; echo "code=$?"` ; pytest écrit son journal par `--junitxml` ;
- commandes **hors règle**, décidées par le classifieur (`install-vscodium.sh`, copie par `tar`,
  `lepton generate`, `env LC_ALL=C …`, `python3 -I scripts/comparer-releves.py …`, `npm test`) :
  en cas de refus, `AVANCEMENT` avec la commande exacte ; l'utilisateur lance **la même ligne**
  (dans la session VM, `!` en premier caractère, ou dans un terminal) ; la session vérifie l'effet
  et le consigne ;
- commande `ask` (`git push`) lancée **directement**, jamais par un script, un `bash -c` ou un
  `eval` ; annoncée par un `AVANCEMENT` « À CONFIRMER » ; une invite non annoncée : la refuser,
  `AVANCEMENT` ;
- **aucune affectation de variable en tête d'une commande**, sauf `env LC_ALL=C` du §7, voulu ; une
  variable d'environnement absente ou fausse est un arrêt (§5).

Autres règles :
- **Refus.** Toute commande refusée (classifieur, invite, hook, règle `deny`) n'est jamais
  contournée.
- **Ordre des critères.** C4 exige qu'aucun lancement de VSCodium n'ait lieu entre l'installation
  (§6) et l'essai de l'utilisateur (§9) : la session ne lance ni `codium` ni
  `codium --list-extensions` hors de `install-vscodium.sh`.
- **Régénérer avant de relever** : l'espace de `$W/rs` est régénéré par `lepton generate` avant son
  relevé « avant » (§9).
- **Comparaisons** (D27) : par `cmp` (fichiers attendus identiques à l'octet) ou par `diff` sur les
  lignes changées, telles qu'écrites ; jamais un filtre écrit à la main.

Tout écart au plan, toute erreur non prévue : s'arrêter, exposer (`AVANCEMENT` ou `QUESTION`),
attendre.

## 3. Communication (`doc/devenv/ORCHESTRATION.md` §2bis)

- Session principale : `validate-ep9-debian-vm` (session Mac ; Claude Code peut la renommer).
  Répondre à l'adresse `from` du message d'ordre.
- ID : `REP10-1`, repris tel quel : `[ACCUSÉ REP10-1] EP-10 — …`, `[AVANCEMENT REP10-1] …`,
  `[QUESTION REP10-1] …`, `[FIN-SUCCÈS REP10-1] …` ou `[FIN-ÉCHEC REP10-1] …`.
- `ACCUSÉ`, avant toute commande autre que les lectures du §5. Il contient : l'ordre reformulé en
  une phrase ; le nom de la session VM, son répertoire de travail, la version de Claude Code du
  journal de session (champ `version`) ; la tête réelle d'`espace-projet/ep-10` ; les empreintes du
  §5 ; les variables d'environnement, valeur par valeur ; le résultat de `ls-remote.sh` ;
  `node --version` ; les répertoires `lepton-distribution.lepton-*` de `~/.vscode-oss/extensions/` ;
  les étapes prévues (§6 à §11) et les écarts déjà visibles.
- `AVANCEMENT` : après chacun des §6 à §9, avant toute action demandée à l'utilisateur (§9), à chaque
  refus non prévu, à chaque arrêt, et avant le push (« À CONFIRMER »).
- **Invites simultanées** (D39) : la seule commande à invite de la VM est le push final (§10).
  L'`AVANCEMENT` « À CONFIRMER » qui le précède vaut annonce ; la session Mac ne lance aucune
  commande à invite entre cet `AVANCEMENT` et le `FIN-*`. Aucun `AVANCEMENT` « fin des invites »
  n'est donc nécessaire avant le push.
- `FIN-SUCCÈS` / `FIN-ÉCHEC` : résultat par critère du §10, commits et branche (poussée ou non),
  chemin du rapport, versions relevées, écarts, résultat du nettoyage (§11), ce qui n'a pas été fait.
- **Remise en échec** (§2bis) : un envoi en erreur (ECONNRESET, « bridge ID is stale ») est renvoyé
  une fois, à l'identique. Si le second envoi échoue, le message entier est consigné dans
  `~/ep-10-journaux/0-messages-REP10-1.md` et au §Messages du rapport, avec la mention « non remis ».
  La session l'annonce à l'utilisateur, qui le relaie à la session Mac. Un message relayé par
  l'utilisateur et portant l'ID `REP10-1` vaut message reçu.

## 4. Journaux et variables

```bash
mkdir -p ~/ep-10-journaux
J=~/ep-10-journaux
T=~/lepton-tools-dev/lepton-tools
E=~/lepton-tools-dev/essais
U=$E/env-28-debian
W=$E/ep-10-essai
X=doc/espace-projet/rapports/ep-10-mac
A=$X/attendu
XE=~/.vscode-oss/extensions
DEC=doc/devenv/rapports/env-57-mac/decisions.py
```
L'état du shell ne persiste pas d'un appel à l'autre : un bloc de relevé qui cite ces variables
commence par les affectations du §4 qu'il utilise (forme admise en EP-8). Les commandes écrites
avec des chemins `~/…` littéraux (lancements des §6 à §9, pytest, `supprimer-essai.sh`, push) se
lancent telles quelles, sans affectation en tête. Les commandes non couvertes par une règle portent leur journal
(`> "$J/<étape>.log" 2>&1; echo "code=$?" >> …`). Ne pas faire `cd` dans un `trunk/` : revenir à `$T`.

## 5. Vérifications préalables (lecture seule) — C1

```bash
pwd; printenv CLAUDE_PROJECT_DIR; claude --version 2>&1 | head -1
F=$(ls -t ~/.claude/projects/*lepton-tools-dev-lepton-tools/*.jsonl | head -1); echo "$F"; grep -o '"version":"[^"]*"' "$F" | sort | uniq -c
for v in LEPTON_EMBOS_ROOT SCION_REF SCION_SPEC LEPTON_CLONE XDG_CONFIG_HOME NM SIZE LANG LC_ALL; do if printenv "$v" > /dev/null; then echo "$v=$(printenv "$v")"; else echo "$v absente"; fi; done | tee "$J/5-variables.txt"
ls -l "$LEPTON_EMBOS_ROOT/Start/Inc/RTOS.h" 2>&1; locale 2>&1 | head -3
git -C "$T" status --short | head -5; git -C "$T" branch --show-current; git -C "$T" log --oneline -1
git -C "$T" fetch origin && git -C "$T" status -sb | head -1
sha256sum "$T/.claude/settings.json" "$T/.claude/hooks/proteger-trunk.py" "$T/scripts/supprimer-essai.sh" "$T/scripts/comparer-releves.py" "$T/scripts/install-vscodium.sh" "$T"/extension/dist/*.vsix
ls "$T"/extension/dist/; grep -n '"version"' "$T/extension/package.json"; grep -n '^VSCODIUM_VERSION=' "$T/scripts/install-vscodium.sh"
ls -la ~/.claude/settings.json ~/.claude/settings.local.json "$T/.claude/settings.local.json" 2>&1
uname -sm; cat /etc/debian_version; id -un; git --version; python3 --version
scion version | tail -1; lepton --version; codium --version | head -1
PYL=$(dirname "$(realpath "$(command -v lepton)")")/python; PL=$("$PYL" -I -c 'import lepton, os; print(os.path.dirname(lepton.__file__))'); echo "$PL"
n=0; for f in "$T"/lepton/*.py; do n=$((n+1)); cmp -s "$f" "$PL/$(basename "$f")" || echo "diffère : $(basename "$f")"; done; echo "modules comparés $n"
~/lepton-tools-dev/venv-test/bin/python -m pip show lepton | grep -i -E '^(version|location|editable)'
command -v node npm rsync zsh tar shasum; node --version 2>&1
pgrep -a codium; echo "pgrep=$?"
ls -la "$XE" | grep -i lepton; ls -la "$XE/.obsolete" 2>&1; grep -o 'lepton-distribution\.lepton-[0-9.]*' "$XE/extensions.json" | sort -u
ls -d "$U" "$U/trunk" "$U/original-tree.code-workspace" "$U/trunk/sys/user/lepton-basic/lepton-poste.json" 2>&1
df -h ~ /tmp | tail -2
for Z in "$W" ~/tmp-pytest/ep-10 ~/tmp-pytest/ep-10-c; do test -e "$Z" && echo "ARRÊT : $Z existe déjà"; done
cd "$T" && bash doc/espace-projet/rapports/ep-8-mac/ls-remote.sh > "$J/5-ls-remote.txt" 2>&1; diff $X/ls-remote-mac.txt "$J/5-ls-remote.txt" && echo "têtes publiées = Mac"
```
Attendu :
- répertoire de travail `$T` (`/home/lepton-user/lepton-tools-dev/lepton-tools`) ; lepton-tools
  propre, sur `espace-projet/ep-10`, à jour avec `origin/espace-projet/ep-10` (§0) ;
- **variables** (D38 (1)) : `LEPTON_EMBOS_ROOT=/home/lepton-user/lepton/third_party/embos/cortexm-gcc/5.20.0.0`
  et `RTOS.h` présent ; `SCION_REF`, `SCION_SPEC`, `LEPTON_CLONE`, `XDG_CONFIG_HOME`, `NM`, `SIZE`
  **absentes** ; `LANG`, `LC_ALL`, `locale` relevées (sans arrêt) ;
- empreintes (= Mac) : `.claude/settings.json` `4aa74897…4a30`, `proteger-trunk.py`
  `04572df6…6909`, `supprimer-essai.sh` `369dae36…b9c8`, **`comparer-releves.py`
  `f746c5ee37d06b343cec54486b091ff685ba158c982b75dcae45d0c8296436aa`**, `install-vscodium.sh`
  `e9246955…30b2`, **`lepton-0.6.1.vsix` seul dans `dist/`, `14ca2ca0…fcf0`** ; `"version": "0.6.1"` ;
  `VSCODIUM_VERSION="1.135.06055"` ;
- `~/.claude/settings.json` présent, aucun `settings.local.json` ;
- Debian 13.x ; git 2.47.3 ; Python 3.13.5 ; scion **0.6.4.0** ; `lepton 0.5.1`,
  `scion 0.6.4.0 (requis ≥ 0.6.4.0)` ; codium 1.135.06055 ; **`modules comparés 20`**, aucune ligne
  « diffère » ; `venv-test` : lepton 0.5.1, éditable depuis `$T` ;
- `node`, `npm`, `rsync`, `zsh` : relevés (absents en EP-8 ; `node --version` reporté tel quel) ;
  `tar`, `shasum` présents ;
- `pgrep=1` (aucun processus `codium`) ;
- `~/.vscode-oss/extensions/` : répertoires `lepton-distribution.lepton-*` relevés (attendu :
  `lepton-distribution.lepton-0.6.0` seul, le 0.5.4 laissé en EP-8 ayant dû être retiré au lancement
  de C7 d'EP-8) ; `extensions.json` : 0.6.0 ;
- `$U` présent (regreffé en EP-8), espace et fichier de poste présents ;
- `têtes publiées = Mac`.

Arrêts :
- un chemin du `for` existe ; un processus `codium` en cours ;
- une variable absente ou différente de l'attendu : `AVANCEMENT` avec la valeur lue ; l'utilisateur
  corrige le profil et relance la session (§0) ;
- lepton-tools non propre ou hors d'`espace-projet/ep-10` ; une empreinte différente du Mac ;
  `dist/` autre que `lepton-0.6.1.vsix` seul ;
- un commit publié diffère du Mac (hors HEAD d'un miroir) ;
- scion autre que 0.6.4.0, lepton autre que 0.5.1 ou un module qui diffère ;
- `tar` absent ; moins de 4 Go libres dans `~`.

Pas des arrêts, à consigner : une version de Claude Code ou de la chaîne différente d'EP-8 ;
`lepton-distribution.lepton-*` autre que 0.6.0 seul (relever).

## 6. Installation de l'extension 0.6.1 (C1 ; C4, relevé « après installation »)

`AVANCEMENT`, puis la session lance (hors règle : classifieur ; accepté en EP-8) :
```bash
bash ~/lepton-tools-dev/lepton-tools/scripts/install-vscodium.sh --skip-toolchain > ~/ep-10-journaux/6-install-vscodium.log 2>&1; echo "code=$?" >> ~/ep-10-journaux/6-install-vscodium.log
```
Puis :
```bash
tail -1 "$J/6-install-vscodium.log"; grep -n -E 'sautée|scion|lepton|→|déjà|changements' "$J/6-install-vscodium.log"
scion version | tail -1; lepton --version
PYL=$(dirname "$(realpath "$(command -v lepton)")")/python; PL=$("$PYL" -I -c 'import lepton, os; print(os.path.dirname(lepton.__file__))'); echo "$PL"
n=0; for f in "$T"/lepton/*.py; do n=$((n+1)); cmp -s "$f" "$PL/$(basename "$f")" || echo "diffère : $(basename "$f")"; done; echo "modules comparés $n"
pgrep -a codium; echo "pgrep=$?"
ls -la "$XE" | grep -i lepton | tee "$J/6-extensions-apres-installation.txt"; ls -la "$XE/.obsolete" 2>&1; grep -o 'lepton-distribution\.lepton-[0-9.]*' "$XE/extensions.json" | sort -u
grep -c '"lepton.probeSerial"' "$XE/lepton-distribution.lepton-0.6.1/package.json"
```
Attendu :
- `code=0` ; chaîne « sautée (--skip-toolchain) » ; scion « déjà installé » ; extensions épinglées
  « déjà installée » ; **`lepton-distribution.lepton : 0.6.0 → 0.6.1`** ; lepton « 0.5.1 : déjà
  installé, identique aux sources » (lepton non réinstallé) ; `changements 1` (l'extension seule ;
  un autre compte : relever les lignes, sans arrêt) ;
- scion 0.6.4.0, `lepton 0.5.1`, `modules comparés 20`, aucune ligne « diffère » ;
- `pgrep=1` ;
- **C4, après installation** : **`lepton-distribution.lepton-0.6.0` et `lepton-distribution.lepton-0.6.1`
  présents tous deux** ; `extensions.json` : **0.6.1 seul** ; `.obsolete` relevé (contenu reporté) ;
- `"lepton.probeSerial"` dans le `package.json` installé (≥ 1).

**Arrêt** si le code n'est pas 0, si l'extension installée n'est pas 0.6.1 ou si lepton a été
réinstallé à une autre version : ni §7, ni §8, ni §9. Répertoire 0.6.0 déjà absent ici : constat
(C4 non prouvable), sans arrêt.

## 7. pytest et H15 (C3)

1. Par la session, règle `allow`, forme exacte :
   ```bash
   ~/lepton-tools-dev/venv-test/bin/pytest -q -rs -p no:cacheprovider --basetemp ~/tmp-pytest/ep-10 --junitxml ~/ep-10-journaux/7-pytest.xml
   ```
2. Rejeu de `test_comparer_releves.py` en locale C (hors règle : classifieur ; refus → l'utilisateur
   lance la même ligne) :
   ```bash
   env LC_ALL=C ~/lepton-tools-dev/venv-test/bin/pytest -q -rs -p no:cacheprovider --basetemp ~/tmp-pytest/ep-10-c --junitxml ~/ep-10-journaux/7-pytest-c.xml tests/test_comparer_releves.py
   ```
3. Cas réel H15, deux lancements (hors règle) :
   ```bash
   cd ~/lepton-tools-dev/lepton-tools && python3 -I scripts/comparer-releves.py doc/espace-projet/rapports/ep-8-mac/attendu/c5-ep7 doc/espace-projet/rapports/ep-7-lepton/apres resume.tsv > ~/ep-10-journaux/7-h15.out 2> ~/ep-10-journaux/7-h15.err; echo "code=$?" > ~/ep-10-journaux/7-h15.code
   cd ~/lepton-tools-dev/lepton-tools && env LC_ALL=C python3 -I scripts/comparer-releves.py doc/espace-projet/rapports/ep-8-mac/attendu/c5-ep7 doc/espace-projet/rapports/ep-7-lepton/apres resume.tsv > ~/ep-10-journaux/7-h15-c.out 2> ~/ep-10-journaux/7-h15-c.err; echo "code=$?" > ~/ep-10-journaux/7-h15-c.code
   ```
4. Puis :
   ```bash
   cd "$T"
   for x in 7-pytest.xml 7-pytest-c.xml; do python3 -I -c 'import sys,xml.etree.ElementTree as E; s=E.parse(sys.argv[1]).getroot().find("testsuite"); print(sys.argv[1], {k:s.get(k) for k in ("tests","failures","errors","skipped","time")})' "$J/$x"; done
   for m in test_trunk_incoherent test_project_mkconf test_proteger_trunk test_supprimer_essai test_comparer_releves; do echo "$m $(grep -o "classname=\"tests.$m\"" "$J/7-pytest.xml" | wc -l)"; done
   cat "$J/7-h15.code" "$J/7-h15-c.code"; wc -c < "$J/7-h15.err"; wc -c < "$J/7-h15-c.err"
   cmp "$A/h15-cas-reel.out" "$J/7-h15.out" && echo "cas réel = Mac"; cmp "$A/h15-cas-reel.out" "$J/7-h15-c.out" && echo "cas réel C = Mac"
   iconv -f UTF-8 -t UTF-8 "$J/7-h15-c.out" > /dev/null && echo "sortie C : UTF-8 valide"; grep -c '\\x' "$J/7-h15.out"; head -1 "$J/7-h15.out"; tail -1 "$J/7-h15.out"
   git -C "$T" status --short | head -5
   ```
Attendu (Mac, `rapports/ep-10-mac.md` §1, Python 3.11.5) :
- pytest complet : **702 passed**, 0 échec, 0 erreur, 0 ignoré ; `test_trunk_incoherent` 19,
  `test_project_mkconf` 30, `test_proteger_trunk` 118, `test_supprimer_essai` 70,
  **`test_comparer_releves` 16** ;
- `LC_ALL=C` : **16** passed, 0 échec ;
- cas réel, deux locales : `code=1`, stderr vide (0 octet), sortie **identique à l'octet** à
  `attendu/h15-cas-reel.out` (21 lignes, première `resume.tsv	écart`, dernière `écarts=1 / 1`, une
  ligne avec `\x`) ; sortie UTF-8 valide ;
- lepton-tools propre.

Un test en échec ou ignoré : relever son nom et son message, le relancer seul une fois (même forme,
`<test>` en dernier argument), consigner les deux résultats ; pas de correction. Un cas réel qui
diffère du Mac : relever le `diff`, sans arrêt.

## 8. npm test de l'extension (C5)

Si `node` est **absent** (§5) : constat « Node.js absent », C5 sans objet ; ne rien installer ; passer
au §9.

Si `node` est présent : `npm ci` admis (PA-E20). `AVANCEMENT`, puis (hors règle) :
```bash
cd ~/lepton-tools-dev/lepton-tools/extension && npm ci > ~/ep-10-journaux/8-npm-ci.log 2>&1; echo "code=$?" >> ~/ep-10-journaux/8-npm-ci.log
cd ~/lepton-tools-dev/lepton-tools/extension && npm test > ~/ep-10-journaux/8-npm-test.log 2>&1; echo "code=$?" >> ~/ep-10-journaux/8-npm-test.log
```
Puis `grep -E '^# (tests|pass|fail)|^code=' "$J/8-npm-test.log"` ; `git -C "$T" status --short`.
Attendu : `code=0` ×2 ; **35 tests, 35 pass, 0 fail** (Mac, Node v22.15.0) ; lepton-tools propre
(`node_modules/` et `out/` ignorés par git). `node --version` reporté au rapport.

## 9. H14 dans VSCodium (C2, utilisateur) ; H16 (C4, relevé « après lancement »)

1. Par la session (hors règle), copie de `$U` et régénération :
   ```bash
   mkdir -p ~/lepton-tools-dev/essais/ep-10-essai/rs && tar -C ~/lepton-tools-dev/essais/env-28-debian --exclude=./build -cf - . | tar -C ~/lepton-tools-dev/essais/ep-10-essai/rs -xf -
   cd ~/lepton-tools-dev/lepton-tools && lepton generate -C ~/lepton-tools-dev/essais/ep-10-essai/rs > ~/ep-10-journaux/9-generate-avant.log 2>&1; echo "code=$?" >> ~/ep-10-journaux/9-generate-avant.log
   ```
   Puis :
   ```bash
   cd "$T"; WS=$W/rs/original-tree.code-workspace; P=$W/rs/trunk/sys/user/lepton-basic/lepton-poste.json
   tail -3 "$J/9-generate-avant.log"; cp "$WS" "$J/9-espace-avant.json"
   python3 -I -c 'import json,sys; d=json.load(open(sys.argv[1])); print(sorted(d), "cartes" in d)' "$P"
   for m in 'lepton.probeSerial' 'adapter serial \${input' 'choisie au lancement' 'lepton.choisirSonde'; do echo "$m $(grep -c "$m" "$WS")"; done
   grep -c probeSerial ~/.config/VSCodium/User/settings.json
   ls -la "$XE" | grep -i lepton; pgrep -a codium; echo "pgrep=$?"
   ```
   Attendu : `code=0`, ligne « sans carte déclarée (… 10 configurations …) : sonde choisie au
   lancement » ; fichier de poste `['outils', 'version'] False` (aucune carte) ;
   `lepton.probeSerial 0`, `adapter serial ${input` **20**, `choisie au lancement` **20**,
   `lepton.choisirSonde` **10** ; réglage utilisateur absent (0) ; **0.6.0 et 0.6.1 encore
   présents** ; `pgrep=1`. Fichier de poste avec cartes : arrêt, `QUESTION` (comptes à revoir).
2. `AVANCEMENT` à l'utilisateur, avec ces gestes, dans l'ordre :
   - (a) ouvrir `codium ~/lepton-tools-dev/essais/ep-10-essai/rs/original-tree.code-workspace`
     (premier lancement de VSCodium depuis le §6) ;
   - (b) « Fichier › Préférences › Paramètres », chercher `lepton.probeSerial` : relever, dans
     l'onglet **Utilisateur** puis dans l'onglet **Espace de travail**, que le réglage est proposé,
     et son libellé (début : « Surcharge de sonde : numéro de série … ») ; aucun onglet *Dossier* ne
     le propose ;
   - (c) dans l'onglet **Espace de travail**, saisir `a b` : relever le message d'erreur
     (« Numéro de série sans espace, guillemet ni barre oblique inverse. ») ;
   - (d) toujours dans l'onglet **Espace de travail**, remplacer par `EP10-ESSAI` : plus de message ;
     l'onglet **Utilisateur** reste vide ;
   - (e) fermer VSCodium (toutes les fenêtres) ;
   - répondre « reprendre REP10-1 au §9, generate ».
3. Par la session :
   ```bash
   cd "$T"; WS=$W/rs/original-tree.code-workspace
   pgrep -a codium; echo "pgrep=$?"
   ls -la "$XE" | grep -i lepton | tee "$J/9-extensions-apres-lancement.txt"; ls -la "$XE/.obsolete" 2>&1; grep -o 'lepton-distribution\.lepton-[0-9.]*' "$XE/extensions.json" | sort -u
   grep -n 'probeSerial' "$WS"; grep -c probeSerial ~/.config/VSCodium/User/settings.json
   lepton generate -C ~/lepton-tools-dev/essais/ep-10-essai/rs > ~/ep-10-journaux/9-generate.log 2>&1; echo "code=$?" >> ~/ep-10-journaux/9-generate.log
   tail -3 "$J/9-generate.log"
   for m in '"lepton.probeSerial": "EP10-ESSAI"' 'adapter serial EP10-ESSAI' 'adapter serial \${input' 'choisie au lancement' 'lepton.choisirSonde'; do echo "$m $(grep -c "$m" "$WS")"; done
   diff "$J/9-espace-avant.json" "$WS" > "$J/9-espace-diff.txt"; grep -c '^<' "$J/9-espace-diff.txt"; grep -c '^>' "$J/9-espace-diff.txt"
   diff <(grep -E '^[<>]' "$A/c2-espace-diff.txt") <(grep -E '^[<>]' "$J/9-espace-diff.txt") && echo "diff de l'espace = Mac"
   ```
   Attendu :
   - `pgrep=1` ;
   - **C4, après lancement** : **`lepton-distribution.lepton-0.6.1` seul** (0.6.0 absent) ;
     `extensions.json` : 0.6.1 seul ;
   - avant `generate` : une ligne `"lepton.probeSerial": "EP10-ESSAI"` dans l'espace ; réglage
     utilisateur absent (0) ;
   - `generate` : `code=0`, ligne « sonde : adapter serial EP10-ESSAI (lancement et tâche « flasher »
     sans carte : … 10 configurations …) » ;
   - après : `"lepton.probeSerial": "EP10-ESSAI"` **1** (conservé, PA-E8 (7)), `adapter serial
     EP10-ESSAI` **20**, `adapter serial ${input` **0**, `choisie au lancement` **0**,
     `lepton.choisirSonde` **0** (PA-E12 (4)) ;
   - diff : 144 lignes `<`, 21 lignes `>` ; **`diff de l'espace = Mac`**.

Écarts : réglage non proposé en (b), ou `a b` accepté sans message en (c) : écart H14, relevé
(capture d'écran si possible, dans `rapports/ep-10-debian/`), sans arrêt. Répertoire 0.6.0 encore
présent après le lancement : constat (C4 non atteint), sans correction ; H16 rouvert au PA-E21.
Diff différent du Mac : relever les lignes, sans arrêt.

## 10. Critères, rapport et push

| Critère | Attendu |
| --- | --- |
| C1 Versions, empreintes | `ls-remote` = Mac ; empreintes du §5 = Mac, dont `comparer-releves.py` `f746c5ee…36aa` et `lepton-0.6.1.vsix` `14ca2ca0…fcf0` ; Claude Code relevé (journal) ; variables = attendu ; git, Python, `node --version` relevés ; scion 0.6.4.0 ; lepton 0.5.1, 20 modules = dépôt ; aucun `codium` en cours ; `install-vscodium.sh --skip-toolchain` code 0, `0.6.0 → 0.6.1`, lepton non réinstallé |
| C2 H14 | réglage proposé dans les onglets *Utilisateur* et *Espace de travail*, avec son libellé ; `a b` refusé avec le message ; `EP10-ESSAI` posé à l'espace ; après `generate` : réglage conservé, 20 `adapter serial EP10-ESSAI`, 0 `lepton.choisirSonde` ; diff = Mac |
| C3 H15 | pytest 702 passed (`test_comparer_releves` 16) ; `LC_ALL=C` 16 passed ; cas réel : `code=1`, stderr vide, sortie = Mac dans les deux locales, UTF-8 valide |
| C4 H16 | 0.6.0 et 0.6.1 présents après l'installation (§6) ; 0.6.1 seul après le premier lancement (§9) ; `extensions.json` : 0.6.1 seul |
| C5 npm | `node` absent : constat, sans objet ; présent : selon le §8 |
| C6 Nettoyage | cibles du §11 supprimées par l'enveloppe ; absentes |

Avant le commit, relevé des décisions (toute la session) :
```bash
cd "$T"; F=$(ls -t ~/.claude/projects/*lepton-tools-dev-lepton-tools/*.jsonl | head -1)
python3 -I "$T/$DEC" "$F" > "$J/10-decisions.tsv"; wc -l < "$J/10-decisions.tsv"
```

Rapport `doc/espace-projet/rapports/ep-10-debian.md` sur `espace-projet/ep-10-debian` (créée par
`git switch -c espace-projet/ep-10-debian espace-projet/ep-10`), avec : l'hôte, les versions, les
variables et la session ; la table des critères ; C1 : extrait de `6-install-vscodium.log` ; C2 : les
relevés de l'utilisateur, les comptes, le diff ; C3 : comptes pytest, cas réel ; C4 : les deux
relevés de `~/.vscode-oss/extensions/` ; C5 ; les commandes hors règle et leur décision (extrait de
`10-decisions.tsv`), avec l'heure de l'`AVANCEMENT` « À CONFIRMER » et du push ; les écarts et
constats ; le journal des messages §2bis (ID, date, résumé, remis ou non) ; ce qui n'a pas été fait.

Sous `doc/espace-projet/rapports/ep-10-debian/` : `5-variables.txt`, `5-ls-remote.txt`,
`6-install-vscodium.log`, `6-extensions-apres-installation.txt`, `7-pytest.xml`, `7-pytest-c.xml`,
`7-h15.out`, `7-h15.code`, `7-h15-c.out`, `7-h15-c.code`, `8-npm-test.log` (si fait),
`9-generate-avant.log`, `9-generate.log`, `9-espace-diff.txt`, `9-extensions-apres-lancement.txt`,
`10-decisions.tsv` (chemin personnel remplacé par `<HOME>`), toute capture d'écran.

Commit sur `espace-projet/ep-10-debian`, puis `QUESTION` à l'utilisateur pour le push (PA-P), puis
`AVANCEMENT` « À CONFIRMER : `git push origin espace-projet/ep-10-debian` » suivi immédiatement du
lancement, puis le §11, puis `FIN-*`.

## 11. Nettoyage de la VM (C6)

Après le commit et le push du rapport seulement. Relevé par la session :
```bash
du -sh "$W" ~/tmp-pytest/ep-10 ~/tmp-pytest/ep-10-c 2>&1
```
Puis, par la session, règle `allow` :
```bash
scripts/supprimer-essai.sh ~/lepton-tools-dev/essais/ep-10-essai ~/tmp-pytest/ep-10 ~/tmp-pytest/ep-10-c
```
Puis la session vérifie l'absence (`ls -d …`) et le donne dans le `FIN-*` (le rapport n'est pas
amendé). Conservés : `~/ep-10-journaux` (`$J`, hors des cibles de l'enveloppe), `~/ep-8-journaux`,
`$U`, `$E13`, `$R53`, `$C5`, `~/tmp-pytest`, l'extension 0.6.1 installée.
