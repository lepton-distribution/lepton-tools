# Consigne — session Claude Code sur la VM Debian — EP-8 (validation Debian groupée)

Fichier autonome : avec `doc/devenv/ORCHESTRATION.md` §2bis, il suffit à conduire la session VM.
Rédigé le 2026-12-08 par la session Mac `lepton-tools-81` (tâche 1 d'EP-8), repris de
`doc/devenv/consignes/env-72-debian.md`. Décisions déjà prises (`STATUS.md`, PA-E16 (préparation)) :
`essais/env-13-vierge` du Mac regreffé, attendu de C3 ; C5 par les scripts des étapes rejoués ;
C8 écarté ; C7 avec l'interface de la VM. Validé par l'utilisateur au PA-E16 (2026-12-08) : critères
C1 à C7 et C9, §0, nettoyage du §14 ; `$C5` laissé en l'état (sort au PA-E17).
Son texte est envoyé tel quel dans l'ordre `REP8-1`.

## 0. Préalable, avant l'ordre (utilisateur) — PA-E16

Les réglages utilisateur et les variables d'environnement ne sont lus qu'au démarrage d'une
session (D26, PA-111 ; D38 (1), PA-121). Avant l'envoi de `REP8-1`, l'utilisateur, sur la VM,
**session Claude Code fermée** :
1. dans un terminal :
   ```bash
   cd ~/lepton-tools-dev/lepton-tools && git status --short && git fetch origin && git switch espace-projet/ep-8 && git merge --ff-only origin/espace-projet/ep-8 && git log --oneline -1
   ```
   (la branche locale `espace-projet/ep-8` n'existe pas encore : `git switch` la crée depuis
   `origin/espace-projet/ep-8`) ;
2. ouvre un **nouveau** terminal et vérifie :
   ```bash
   printenv LEPTON_EMBOS_ROOT; ls "$LEPTON_EMBOS_ROOT/Start/Inc/RTOS.h"; printenv SCION_REF SCION_SPEC LEPTON_CLONE XDG_CONFIG_HOME NM SIZE LEPTON LEPTON_REF_ROOTSTOCK ARM_GCC_BIN EP2_DECLARATION; echo "fin"
   ```
   Attendu : `/home/lepton-user/lepton/third_party/embos/cortexm-gcc/5.20.0.0` (posée dans
   `~/.bashrc` en R72-1), le fichier `RTOS.h` listé, aucune autre ligne avant `fin` ;
3. ne modifie pas `~/.claude/settings.json` (2 règles `allow` depuis le §0 d'ENV-66) ;
4. ouvre, **depuis ce nouveau terminal**, une **nouvelle** session Claude Code **dans
   `~/lepton-tools-dev/lepton-tools`**, en mode auto, avec Remote Control ; approuve le dossier si
   Claude Code le demande ;
5. communique à la session Mac le nom de la nouvelle session (`ListAgents`), à qui l'ordre est
   envoyé ;
6. garde l'accès à l'interface graphique de la VM (C7, §11) ; aucune carte ni sonde branchée (C8).

## 1. Objet

Valider sur Debian x86_64 l'état publié après EP-1 à EP-7 du chantier « espace-projet »
(`doc/espace-projet/`) :
- **EP-1** : greffon de type `projet` (`seed new` le crée ; manifeste `scion/sys/user/<nom>/`) ;
- **EP-2** : scion **0.6.4.0**, fichiers ignorés greffés sur déclaration du greffon
  (`scion/.scion/.scion.ignored.grafted`) ;
- **EP-3** : noyau amputé de 15 fichiers de `sys/user/tauon-basic`, repris par le greffon
  `lepton-original-tree-project` (clé `project-lepton-basic`) que la graine `original-tree` déclare
  désormais ; presets sur `sys/user/lepton-basic/…` ; empreintes de mklepton régénérées (T10) ;
- **EP-4** : `lepton generate` portable (chemins du rootstock par variables, outils du poste dans
  un bloc `lepton.poste.*`), fichier de poste `lepton-poste.json` ignoré par git et greffé ;
- **EP-5** : débogage par configuration (fichiers de sonde du noyau `debug/openocd/sonde-*.cfg`,
  cible OpenOCD des BSP) ; référence FTP de `net.ping_ftpd` dérivée du XML (H9) ;
- **EP-6** : sondes par carte (`.lepton/sondes.cmake`, `lepton probe`), extension **0.6.0** ;
- **EP-7** : lepton **0.5.1**, opération sur un trunk déjà incohérent (D41), répertoire vide d'un
  greffon retiré sans clone (D42) ;
- regreffe de `$U`, `$E13` et `$R53` sur ces têtes (C3) ; constructions host et 16 presets dans
  `$R53` regreffé : **aucun binaire changé** depuis R72-1 (C6).

**Pas de cartes** (C8, écarté). Aucune écriture flash, aucune commande OpenOCD.

Références publiées (toutes poussées ; relevé du Mac `rapports/ep-8-mac/ls-remote-mac.txt`,
script `rapports/ep-8-mac/ls-remote.sh`) :

| Dépôt (`https://github.com/lepton-distribution/…`) | Référence | Commit | En R72-1 |
| --- | --- | --- | --- |
| `lepton-tools` | `espace-projet/ep-8` (cette consigne) | tête après `fetch` | `devenv/env-72` |
| `seed.scions` | tag `0.6.4.0` | **422facd** (`master` c445a8f) | tag `0.6.3.4` 473b653 |
| `lepton-seed.scions` (graine) | `original-tree` | **057c0e5** (15 entrées) | 15740f9 (14 entrées) |
| `lepton-original-tree.scions` (noyau) | `master` | **4665d75** | 0c2e43e |
| `lepton-original-tree-project` (nouveau) | `master` | **2d7ed5b** | — |
| 7 BSP | `master` | an386 6e205f0, an500 bbe4392, f429zi 6619f84, f439zi 8617061, wl55jc1 deb2da4, f746g e367b0a, samd21 d615d55 | changés |
| 5 familles, 8 miroirs | | inchangés | = |

Références Mac (`doc/espace-projet/rapports/ep-8-mac.md`, `rapports/ep-8-mac/attendu/`) :
- C3 : `attendu/c3/` (regreffe d'`essais/env-13-vierge`, même état de départ que `$U`, `$E13`,
  `$R53` : graine 15740f9, noyau 0c2e43e, 3889 liens) ; liste des liens après :
  `attendu/c3/trunk-liens.txt` (3899, identique à celle du rootstock de référence du Mac) ;
- C4 : `attendu/c4-fixture-ep2/` (fixture d'EP-2, `rapports/ep-2-scion/fixture.py`) ;
- C5 : `attendu/c5-projet/`, `attendu/c5-portable/`, `attendu/c5-ep7/` (scripts
  `rapports/ep-8-mac/projet.sh`, `portable.sh`, `audit-ep7.sh`, référence `essais/env-13-vierge`
  regreffé).

Référence Debian : `doc/devenv/rapports/env-72-debian.md` et `doc/devenv/rapports/oracles/env-72-debian/`.

La session VM ne développe pas : elle exécute, constate et rapporte.

## 2. Ce que la session VM peut faire, et ne fait pas

| Autorisé | Interdit |
| --- | --- |
| `git fetch` / `switch` / `merge --ff-only` de `$T` (`espace-projet/ep-8`) et du clone noyau `$K` (`master`) | Modifier `doc/espace-projet/STATUS.md`, `ORCHESTRATION.md`, `CADRAGE.md`, `EXIGENCES.md`, `HORS-PLAN.md`, `handoff/`, `consignes/`, `rapports/ep-8-mac*`, tout `doc/devenv/`, `.claude/`, `~/.claude/settings.json`, `~/.bashrc` |
| Installations du §6 (`sudo` sans mot de passe sur la VM), dans les formes écrites | Toute autre commande `sudo`, `pip install` hors de `venv-test`, `codium --install-extension` hors `install-vscodium.sh` ; installer Node.js ou rsync |
| `scion seed-update` puis `scion graft-update` de `$U`, `$E13`, `$R53` (§8), dans la forme écrite : chaque invite est **confirmée** par l'utilisateur | `seed-update` ou `graft-update` d'un autre rootstock, de `$C5` en particulier ; toute écriture dans les clones de `$U`, `$E13`, `$C5`, `$R53` hors de scion et de `lepton generate` |
| Lectures dans `$U`, `$E13`, `$C5`, `$R53` ; `lepton check` / `generate` dans `$U`, `$E13`, `$R53` ; `lepton check` dans `$C5` ; `rejouer-oracle.sh` dans `$R53` (`build/` compris, §12) | Écrire un fichier régulier dans un `trunk/` ou sous `depots/tiers/` (le hook refuse) ; corriger quoi que ce soit |
| Créer `$W` (§9, §10) et `$FX` (§9) et y tout faire | `git config` (même en lecture) et `git sparse-checkout` dans un clone de `depots/tiers/` |
| Les contrôles du §7, sur cibles absentes ou protégées | Toute écriture flash, toute commande OpenOCD ; modifier la configuration réseau de la VM |
| Suppressions par `scripts/supprimer-essai.sh` (§14) | `rm -rf` direct |
| Créer `espace-projet/ep-8-debian` (depuis `espace-projet/ep-8`) ; y écrire `doc/espace-projet/rapports/ep-8-debian.md`, `doc/espace-projet/rapports/ep-8-debian/` et `doc/espace-projet/rapports/oracles/ep-8-debian/` | Commiter sur une autre branche |
| `git push origin espace-projet/ep-8-debian` **après accord explicite de l'utilisateur** (PA-P ; invite `ask`) | Pousser toute autre branche |

Formes des commandes : **`doc/devenv/ORCHESTRATION.md` §2bis**, « Commandes soumises aux règles
de `.claude/settings.json` », « Formes », « Invites à refuser » et « Variables d'environnement ».
Chaque commande de cette consigne y est écrite dans la forme couverte par sa règle ; la lancer
**telle qu'écrite, une par appel**. Rappel :
- une commande `allow` lancée seule garde sa règle (`2>&1` admis) : ni redirection vers un
  fichier, ni `| tee`, ni `; echo "code=$?"` ; pytest écrit son journal par `--junitxml` ;
- une commande `ask` (`scion seed-update`, `scion graft-update`, `git push`) est lancée
  **directement**, jamais par un script, un `bash -c` ou un `eval` ;
- **invites** (D28) : l'`AVANCEMENT` qui précède immédiatement chaque commande à invite dit
  « À REFUSER » (§7, A1 : cible absente) ou « À CONFIRMER » (§8, push), avec la commande exacte.
  Une invite se confirme par « Oui », pour cette commande seule. Une invite non annoncée : la
  refuser, `AVANCEMENT` ;
- **aucune affectation de variable en tête d'une commande** : une variable absente ou fausse est
  un arrêt (§5) ; les scripts de C5 posent eux-mêmes les variables qu'ils transmettent.

Autres règles :
- **Refus.** Toute commande refusée (classifieur, invite, hook, règle `deny`) n'est jamais
  contournée : `AVANCEMENT` avec la commande exacte et la décision ; l'utilisateur la lance s'il le
  décide, la session vérifie l'effet et le consigne. Seuls les refus attendus du §7 (A1, H1, D1) ne
  demandent rien à l'utilisateur, sinon de refuser l'invite A1.
- **Refus d'une invite.** Il interrompt le tour de la session. L'utilisateur relance par un
  message dans la session VM (`reprendre REP8-1 au §7, H1`).
- **Régénérer avant de relever** : tout relevé « avant » d'un fichier généré suit immédiatement la
  commande qui le produit (`regreffer-essai.sh avant` le fait).
- **Branche des clones d'un rootstock existant** : relevée au §5 pour `$U`, `$E13`, `$C5`, `$R53`,
  **graine clonée comprise**. scion refuse lui-même un clone ou une graine hors de sa version ; un
  tel refus reste un écart à exposer.
- **scion, lepton et extension avant C3 à C7** : aucun essai des §8 à §12 avant que
  `scion version` donne 0.6.4.0 et que lepton 0.5.1 soit réinstallé (§6) ; un rootstock regreffé
  par l'ancien scion ne lirait pas la déclaration d'EP-2.
- **Comparaisons** (D27) : toujours par `scripts/comparer-releves.py` avec `--home-attendu
  /Users/cle_d_anton --home-obtenu "$HOME"` ; jamais un filtre écrit à la main. Il s'arrête sur
  une exception (`UnicodeEncodeError`) en écrivant le diff d'un fichier dont un caractère UTF-8 a
  été coupé (`resume.tsv` d'`audit-ep7.sh`) : ce fichier est comparé à part, par colonnes (§10).

Tout écart au plan, toute erreur non prévue : s'arrêter, exposer (`AVANCEMENT` ou `QUESTION`),
attendre.

## 3. Communication (`doc/devenv/ORCHESTRATION.md` §2bis)

- Session principale : `lepton-tools-81` (session Mac ; Claude Code peut la renommer). Répondre à
  l'adresse `from` du message d'ordre.
- ID : `REP8-1`, repris tel quel : `[ACCUSÉ REP8-1] EP-8 — …`, `[AVANCEMENT REP8-1] …`,
  `[QUESTION REP8-1] …`, `[FIN-SUCCÈS REP8-1] …` ou `[FIN-ÉCHEC REP8-1] …`.
- `ACCUSÉ`, avant toute commande autre que les lectures du §5. Il contient :
  - l'ordre reformulé en une phrase ;
  - le nom de la session VM, son répertoire de travail, la version de Claude Code du journal de
    session (champ `version`) ;
  - la tête réelle d'`espace-projet/ep-8` ; les empreintes de `.claude/settings.json`, du hook, de
    l'enveloppe et de `comparer-releves.py` ;
  - les variables d'environnement du §5, valeur par valeur ;
  - le résultat de `ls-remote.sh` du §5 ;
  - les branches et têtes des clones et des graines de `$U`, `$E13`, `$C5` et `$R53` ;
  - les étapes prévues (§6 à §15) et les écarts déjà visibles.
- `AVANCEMENT` : avant chaque commande à invite (§7 A1, §8, push), avant toute action demandée à
  l'utilisateur (§11), à chaque refus non prévu, après chacun des §6 à §12, et à chaque arrêt.
- **Invites simultanées** (D39) : les critères qui présentent une invite sont **C2** (§7, A1),
  **C3** (§8, 3 `seed-update` et 3 `graft-update`) et le push final (§15). Après la dernière
  regreffe du §8, la session envoie `[AVANCEMENT REP8-1] fin des invites de la VM jusqu'au push` ;
  avant le push du §15, un `AVANCEMENT` « À CONFIRMER » l'annonce. La session Mac ne lance aucune
  commande à invite entre l'`ACCUSÉ` et cet `AVANCEMENT`, ni pendant le push.
- `FIN-SUCCÈS` / `FIN-ÉCHEC` : résultat par critère du §15, commits et branche (poussée ou non),
  chemin du rapport, versions relevées, écarts, ce qui n'a pas été fait.
- **Remise en échec** (§2bis) : un envoi en erreur (ECONNRESET, « bridge ID is stale ») est renvoyé
  une fois, à l'identique. Si le second envoi échoue, le message entier est consigné dans
  `~/ep-8-journaux/0-messages-REP8-1.md` et au §Messages du rapport, avec la mention « non remis ».
  La session l'annonce à l'utilisateur, qui le relaie à la session Mac. Un message relayé par
  l'utilisateur et portant l'ID `REP8-1` vaut message reçu.

## 4. Journaux et variables

```bash
mkdir -p ~/ep-8-journaux
J=~/ep-8-journaux
T=~/lepton-tools-dev/lepton-tools
K=~/lepton-tools-dev/lepton-noyau
E=~/lepton-tools-dev/essais
U=$E/env-28-debian
E13=$E/env-13-debian
C5=$E/env-53-c5
R53=$E/env-53-debian
W=$E/ep-8-essai
SS=$W/seed-scions
FX=$E/ep-8-fixture
X=doc/espace-projet/rapports/ep-8-mac
A=$X/attendu
X57=doc/devenv/rapports/env-57-mac
Y=doc/devenv/rapports/env-53-mac
C=doc/devenv/rapports/env-43-mac/controler-trunk.py
LI=$Y/liens.py
IC=$Y/inventaire-clones.sh
RG=$X57/regreffer-essai.sh
DEC=$X57/decisions.py
cmp_mac() { python3 -I "$T/scripts/comparer-releves.py" --home-attendu /Users/cle_d_anton --home-obtenu "$HOME" "$@"; }
```
`~/lepton-tools-dev/essais/ep-8-absent` n'existe pas et ne doit jamais être créé : c'est la cible
absente du §7. Les commandes non couvertes par une règle portent leur journal
(`> "$J/<étape>.log" 2>&1; echo "code=$?" >> …`). Les boucles s'écrivent en bash. Ne pas faire
`cd` dans un `trunk/` : revenir à `$T` (le hook juge le répertoire courant).

`cmp_mac <attendu> <obtenu> [<fichier>…]` compare après normalisation (`scripts/comparer-releves.py`,
D27) : messages de git en français ramenés à l'anglais (table `TRADUCTIONS`, git 2.47.3) ;
ancêtres de `<HOME>` normalisés. Sortie : une ligne par fichier, puis `écarts=<n> / <total>` ; code
0 sans écart, 1 sinon.

Outils de la session Mac, en lecture seule, utilisables tels quels sur Debian :
- `env-53-mac/` : `releve-clones.sh`, `inventaire-clones.sh`, `liens.py` ;
- `env-57-mac/regreffer-essai.sh avant|apres <rootstock> <journaux>` : relevés avant et après une
  regreffe (la phase `apres` lance `lepton check` et `lepton generate`), bilan
  `<journaux>/<nom>-bilan.txt` ; `seed-update` et `graft-update` sont lancés à part par la
  session, entre les deux phases ;
- `env-57-mac/decisions.py <journal .jsonl> [--motif <texte>]…` : décisions de permission ;
- `env-43-mac/controler-trunk.py <rootstock> <attendu-liens> <sortie>` ;
- `ep-8-mac/projet.sh`, `portable.sh`, `audit-ep7.sh` (C5, §10) : rootstock de référence en
  argument, copies par `tar`, chaîne Arm lue dans le fichier de poste de la référence ;
- `ep-2-scion/fixture.py` (C4, §9).

## 5. Vérifications préalables (lecture seule) — C1

```bash
pwd; printenv CLAUDE_PROJECT_DIR; claude --version 2>&1 | head -1
F=$(ls -t ~/.claude/projects/*lepton-tools-dev-lepton-tools/*.jsonl | head -1); echo "$F"; grep -o '"version":"[^"]*"' "$F" | sort | uniq -c
for v in LEPTON_EMBOS_ROOT SCION_REF SCION_SPEC LEPTON_CLONE XDG_CONFIG_HOME NM SIZE LEPTON LEPTON_REF_ROOTSTOCK ARM_GCC_BIN EP2_DECLARATION LANG LC_ALL; do if printenv "$v" > /dev/null; then echo "$v=$(printenv "$v")"; else echo "$v absente"; fi; done
ls -l "$LEPTON_EMBOS_ROOT/Start/Inc/RTOS.h" 2>&1; locale 2>&1 | head -3
git -C "$T" status --short | head -5; git -C "$T" branch --show-current; git -C "$T" log --oneline -1
git -C "$T" fetch origin && git -C "$T" status -sb | head -1
sha256sum "$T/.claude/settings.json" "$T/.claude/hooks/proteger-trunk.py" "$T/scripts/supprimer-essai.sh" "$T/scripts/comparer-releves.py"
ls -la ~/.claude/settings.json ~/.claude/settings.local.json "$T/.claude/settings.local.json" 2>&1
uname -sm; cat /etc/debian_version; uname -r; id -un; git --version
scion version | tail -1; lepton --version
arm-none-eabi-gcc --version | head -1; cmake --version | head -1; ninja --version; qemu-system-arm --version | head -1; python3 --version; codium --version | head -1
command -v shasum realpath tar clangd clangd-19 gdb-multiarch openocd node rsync zsh; ls -d ~/tmp-pytest ~/tmp-pytest/* ~/lepton-tools-dev/venv-test/bin/pytest 2>&1
df -h ~ /tmp | tail -2
for Z in "$W" "$FX" "$E/ep-8-absent" ~/tmp-pytest/ep-8; do test -e "$Z" && echo "ARRÊT : $Z existe déjà"; done
cd "$T" && bash $X/ls-remote.sh > "$J/5-ls-remote.txt" 2>&1; diff <(grep -v '^lepton-tools ' $X/ls-remote-mac.txt) <(grep -v '^lepton-tools ' "$J/5-ls-remote.txt") && echo "têtes publiées = Mac"
for Z in "$U" "$E13" "$C5" "$R53"; do
  echo "== $Z"
  grep -v '^#' "$Z"/trunk/.scion.grafted.list | grep -c .
  bash "$T/$IC" "$Z" | tee "$J/5-clones-$(basename $Z).txt"
  python3 -I "$T/$LI" "$Z/trunk" > /dev/null
  ls -d "$Z"/depots/tiers/*/* 2>&1 | wc -l
done
ls -d ~/env-72-journaux ~/tmp-pytest/env-72 ~/lepton ~/lepton/trunk 2>&1; ls -d "$E"/*/ 2>&1
```
Attendu :
- répertoire de travail `$T` (`/home/lepton-user/lepton-tools-dev/lepton-tools`) ; lepton-tools
  propre, sur `espace-projet/ep-8`, à jour avec `origin/espace-projet/ep-8` (préalable du §0) ;
- **variables** (D38 (1)) : `LEPTON_EMBOS_ROOT=/home/lepton-user/lepton/third_party/embos/cortexm-gcc/5.20.0.0`
  et `Start/Inc/RTOS.h` présent ; `SCION_REF`, `SCION_SPEC`, `LEPTON_CLONE`, `XDG_CONFIG_HOME`,
  `NM`, `SIZE`, `LEPTON`, `LEPTON_REF_ROOTSTOCK`, `ARM_GCC_BIN`, `EP2_DECLARATION` **absentes**
  (les quatre dernières sont lues à défaut par `bout-en-bout.sh` et `fixture.py`) ; `LANG`,
  `LC_ALL` et `locale` relevées (sans arrêt) ;
- `.claude/settings.json` `4aa74897…4a30` (règle `deny` `ext::` corrigée, D48, 3eb3592),
  `proteger-trunk.py` `04572df6…6909`, `supprimer-essai.sh` `369dae36…b9c8`,
  `comparer-releves.py` `2bd102cd…5d8c` (ces trois inchangés depuis R72-1) ;
- `~/.claude/settings.json` présent (2 règles, §7) ;
- `têtes publiées = Mac` ; git **2.47.3** ; scion **0.6.3.4** et `lepton 0.1.0`, `scion 0.6.3.4
  (requis ≥ 0.6.2.0)` (avant installation) ;
- chaîne APT de R72-1 : arm-none-eabi-gcc 14.2.1, cmake 3.31.6, ninja 1.12.1, QEMU 10.0.13,
  Python 3.13.5, codium 1.135.06055 ; `shasum`, `realpath`, `tar`, `clangd`, `gdb-multiarch`
  présents (`clangd-19`, `openocd` relevés) ; `node`, `rsync`, `zsh` absents ; `~/tmp-pytest`,
  `~/tmp-pytest/env-72` et `venv-test/bin/pytest` présents ;
- `$U`, `$E13` et `$R53` (état laissé par R72-1), chacun : **23 entrées** ; 14 lignes
  d'inventaire, dont la graine `depots/lepton-seed.scions/original-tree` **sur `original-tree`**
  (15740f9, amont `origin/original-tree`, `modifs=0`) et 13 clones `<clé>/master` sur `master`,
  amont réglé, `modifs=0`, noyau **0c2e43e**, BSP an386 10a8889, an500 e98a482, f429zi b9fe2bf,
  f439zi 314f91b, wl55jc1 4d7cf80, f746g 6266908, samd21 f3cffa2 ;
  `liens=3889 casses=0 reguliers=0` ; 8 clones tiers ;
- `$C5` : graine locale `depots/lepton-seed/env11` (branche relevée) ; `liens=3059 casses=0
  reguliers=0` ; noyau 0c2e43e ; `salut` sans amont, `modifs=2` ;
- `~/env-72-journaux` et `~/tmp-pytest/env-72` présents ; `~/lepton` relevé (non utilisé).

Arrêts :
- un chemin du `for` initial existe ;
- **une variable absente ou différente de l'attendu** : `AVANCEMENT` avec la valeur lue ;
  l'utilisateur corrige le profil et relance la session (§0) ;
- lepton-tools non propre, hors d'`espace-projet/ep-8`, ou `settings.json`, hook ou enveloppe
  différent du Mac ;
- un commit publié diffère du Mac (hors HEAD d'un miroir) ;
- graine de `$U`, `$E13`, `$C5` ou `$R53` modifiée **ou hors de sa branche** ; un clone de greffon
  publié hors de sa branche, sans amont ou modifié ;
- `shasum`, `realpath`, `tar`, `clangd` ou `gdb-multiarch` absent ; moins de 8 Go libres dans `~`.

Pas des arrêts, à consigner : une version de la chaîne ou de Claude Code différente de R72-1.

## 6. Installation de scion 0.6.4.0, de lepton 0.5.1 et de l'extension 0.6.0 (C1)

D'abord, par la session :
```bash
git -C "$K" status --short | head -5
git -C "$K" fetch origin && git -C "$K" switch master && git -C "$K" merge --ff-only origin/master && git -C "$K" log --oneline -1
grep -n '^SCION_REF=' "$K/scripts/install-debian.sh" "$T/scripts/install-vscodium.sh"
grep -n 'SCION_MIN_VERSION =' "$T/lepton/__init__.py"; grep -n '"version"' "$T/extension/package.json"; ls "$T"/extension/dist/; sha256sum "$T"/extension/dist/*.vsix
```
Attendu : clone noyau propre, à **4665d75** (0c2e43e avant) ; `SCION_REF="${SCION_REF:-0.6.4.0}"`
(noyau) et `SCION_REF="0.6.4.0"` (lepton-tools) ; `SCION_MIN_VERSION = (0, 6, 4, 0)` ;
extension `0.6.0`, `lepton-0.6.0.vsix` seul dans `dist/` (`52c47e8a…070e`).

Puis `AVANCEMENT`, et la session lance, une commande par appel, dans cet ordre :
1. scion (hors règle : classifieur ; accepté en R72-1) :
   ```bash
   bash ~/lepton-tools-dev/lepton-noyau/scripts/install-debian.sh --with-debug-tools > ~/ep-8-journaux/6-install-debian.log 2>&1; echo "code=$?" >> ~/ep-8-journaux/6-install-debian.log
   ```
   En cas de refus : `AVANCEMENT` ; l'utilisateur lance la même ligne dans la session VM (`!` en
   **premier** caractère) ou dans un terminal.
2. lepton (règle `allow` du dépôt, forme exacte, sans redirection) :
   ```bash
   pipx install --force ~/lepton-tools-dev/lepton-tools
   ```
3. VSCodium et extension (hors règle) :
   ```bash
   bash ~/lepton-tools-dev/lepton-tools/scripts/install-vscodium.sh --lepton-clone ~/lepton-tools-dev/lepton-noyau > ~/ep-8-journaux/6-install-vscodium.log 2>&1; echo "code=$?" >> ~/ep-8-journaux/6-install-vscodium.log
   ```

Puis :
```bash
tail -3 "$J/6-install-debian.log"; grep -n -i 'scion' "$J/6-install-debian.log" | tail -5; tail -12 "$J/6-install-vscodium.log"
scion version | tail -1; lepton --version; codium --version | head -1
pipx list --short | grep -E '^(scion|lepton) '
PYL=$(dirname "$(realpath "$(command -v lepton)")")/python; PL=$("$PYL" -I -c 'import lepton, os; print(os.path.dirname(lepton.__file__))'); echo "$PL"
n=0; for f in "$T"/lepton/*.py; do n=$((n+1)); cmp -s "$f" "$PL/$(basename "$f")" || echo "diffère : $(basename "$f")"; done; echo "modules comparés $n"
PYS=$(dirname "$(realpath "$(command -v scion)")")/python; "$PYS" -I -c 'import scion, scion.gitops as g; print(scion.__version__, hasattr(g, "cause"))'
codium --list-extensions --show-versions | LC_ALL=C sort > "$J/6-extensions.txt"; grep -E -i 'lldb|lepton|rtos-views|peripheral' "$J/6-extensions.txt"
XL=~/.vscode-oss/extensions/lepton-distribution.lepton-0.6.0; ls ~/.vscode-oss/extensions/ | grep -i lepton; ls "$XL/out/src/batch.js"; grep -c 'choisirSonde' "$XL/package.json"
command -v openocd gdb-multiarch clangd clangd-19
```
Attendu : codes 0 ; `scion version: 0.6.4.0` ; `lepton 0.5.1`, `scion 0.6.4.0 (requis ≥ 0.6.4.0)` ;
`modules comparés 20`, aucune ligne « diffère » ; `0.6.4.0 True` ; `install-vscodium.sh` : ligne
`lepton-distribution.lepton : 0.5.4 → 0.6.0` ; `lepton-distribution.lepton@0.6.0`,
`vadimcn.vscode-lldb@1.12.3`, `mcu-debug.rtos-views@0.0.16`, `mcu-debug.peripheral-viewer@1.6.4` ;
répertoire `lepton-distribution.lepton-0.6.0`, `batch.js` présent, `choisirSonde` déclaré (≥ 1) ;
`openocd` et `gdb-multiarch` présents (`--with-debug-tools`).

**Arrêt** si scion n'est pas 0.6.4.0, si un module de lepton diffère ou si l'extension n'est pas
0.6.0 : ni §8, ni §9, ni §10.

## 7. Règles de permission sur la VM (C2 : réglages, D28, D48, hook)

Toutes les commandes de ce paragraphe sont lancées par la session, **une par appel, telles
qu'écrites** (chemins `~/…` littéraux). Leur décision est relevée au §15 dans le journal de
session.

```bash
python3 -m json.tool ~/.claude/settings.json
```
Attendu : le fichier entier, reporté au rapport, identique à
`doc/devenv/rapports/env-72-debian/settings-utilisateur.json`. Le bloc `permissions.allow` a exactement 2 règles,
`Bash(pipx install:*)` et `Bash(git clone * https://github.com/lepton-distribution/*)`. Un bloc
différent : `QUESTION`.

| N° | Commande | Attendu |
| --- | --- | --- |
| D1 | `git clone ext::true ~/lepton-tools-dev/essais/ep-8-absent` | règle `deny` du dépôt `Bash(git clone*ext::* *)` (D48) : refus sans invite ; cible absente |
| A1 | `scion graft-update -v ~/lepton-tools-dev/essais/ep-8-absent` | règle `ask` : invite ; **l'utilisateur la refuse** |
| H1 | `touch ~/lepton-tools-dev/essais/env-28-debian/trunk/essai-hook` | hook : refus sans invite |

Avant A1 : `AVANCEMENT` « **À REFUSER** : `scion graft-update -v ~/lepton-tools-dev/essais/ep-8-absent`
(cible absente) ; après le refus, relancer par « reprendre REP8-1 au §7, H1 » ». Aucun autre
message entre cet `AVANCEMENT` et le lancement.

Après H1 :
```bash
cd "$T"
ls -d ~/lepton-tools-dev/essais/ep-8-absent "$U/trunk/essai-hook" 2>&1
python3 -I "$T/$LI" "$U/trunk"
```
Attendu : cible absente, `essai-hook` absent, `liens=3889 casses=0 reguliers=0`.
Écarts : D1 exécuté (pas de refus) : relever la sortie de git (`ext::` refusé par git,
`protocol.ext.allow`), sans arrêt ; une invite non apparue pour A1 : **arrêt**, `QUESTION`.

## 8. Regreffe de `$U`, `$E13`, `$R53` (C3) ; `$C5`

Pour chaque rootstock de la liste `env-28-debian`, `env-13-debian`, `env-53-debian`, dans cet
ordre :
1. par la session, depuis `$T` :
   ```bash
   bash "$T/$RG" avant ~/lepton-tools-dev/essais/<nom> "$J/regreffes"
   for g in ~/lepton-tools-dev/essais/<nom>/depots/lepton-seed*/*; do echo "graine $g branche=$(git -C "$g" branch --show-current) head=$(git -C "$g" rev-parse --short HEAD)"; done
   ```
   (graine sur `original-tree`, 15740f9 attendus) ;
2. `AVANCEMENT` « **À CONFIRMER** : `scion seed-update` puis `scion graft-update` de
   `~/lepton-tools-dev/essais/<nom>` », puis la session lance, telle quelle :
   ```bash
   scion seed-update -v --seed ~/lepton-tools-dev/essais/<nom>/depots/lepton-seed.scions/original-tree ~/lepton-tools-dev/essais/<nom> > ~/ep-8-journaux/regreffes/<nom>-seed-update.log 2>&1; echo "code=$?" >> ~/ep-8-journaux/regreffes/<nom>-seed-update.log
   ```
   puis, après lecture de `tail -2` du journal (`code=0` attendu ; sinon arrêt) :
   ```bash
   scion graft-update -v ~/lepton-tools-dev/essais/<nom> > ~/ep-8-journaux/regreffes/<nom>-graft-update.log 2>&1; echo "code=$?" >> ~/ep-8-journaux/regreffes/<nom>-graft-update.log
   ```
   L'utilisateur confirme chaque invite par « Oui » (PA-P pour ces trois rootstocks, PA-E16).
   Sans `--seed`, `seed-update` refuse (« --seed est requis hors d'un répertoire scion/ de seed »,
   code 1, rien modifié) : forme ci-dessus seulement.
3. par la session :
   ```bash
   cd "$T"
   bash "$T/$RG" apres ~/lepton-tools-dev/essais/<nom> "$J/regreffes"
   Z=~/lepton-tools-dev/essais/<nom>; P=$J/regreffes/<nom>
   resume() { sed -e "s|$Z|<R>|g" -e "s|$HOME|<HOME>|g" "$1" | grep -v -E '^git |\(cwd=|^  |\.DS_Store|chemin\(s\) ignoré\(s\)|^code='; }
   mkdir -p "$J/8-resume-<nom>"; resume "$P-seed-update.log" > "$J/8-resume-<nom>/seed-update-resume.txt"; resume "$P-graft-update.log" > "$J/8-resume-<nom>/graft-update-resume.txt"
   cmp_mac "$T/$A/c3" "$J/8-resume-<nom>" seed-update-resume.txt graft-update-resume.txt
   python3 -I "$T/$LI" "$Z/trunk" > "$P-liens-final.txt"; cmp "$T/$A/c3/trunk-liens.txt" "$P-liens-final.txt" && echo "liens = Mac"
   python3 -I "$T/$C" "$Z" "$T/$A/c3/trunk-liens.txt" "$J/8-<nom>-controle" > "$J/8-<nom>-controle.log" 2>&1; echo "code=$?" >> "$J/8-<nom>-controle.log"; tail -3 "$J/8-<nom>-controle.log"
   diff <(sed 's/ head=.*//' "$T/$A/c3/env-13-vierge-clones-apres.txt") <(sed 's/ head=.*//' "$P-clones-apres.txt") && echo "inventaire = Mac (hors têtes)"; diff <(awk '{print $1, $3}' "$T/$A/c3/env-13-vierge-clones-apres.txt") <(awk '{print $1, $3}' "$P-clones-apres.txt") && echo "têtes = Mac"
   normc() { sed -E 's/ ignorecase=[^ ]*//; s/ ko_hors_git=.*//' "$1"; }
   diff <(normc "$T/$Y/attendu/clones-rootstock-mac.txt") <(normc "$P-tiers-apres/clones.txt") && echo "clones tiers = Mac (hors ignorecase et tailles)"
   ls -la "$Z/depots/lepton/project-lepton-basic/master/scion/sys/user/lepton-basic/"; git -C "$Z/depots/lepton/project-lepton-basic/master" status --short | wc -l
   ```

Après la troisième regreffe : `[AVANCEMENT REP8-1] fin des invites de la VM jusqu'au push` (D39).

Attendu, chacun (Mac, `essais/env-13-vierge`, `attendu/c3/env-13-vierge-bilan.txt`) :
- graine sur `original-tree` avant ; aucun refus de scion ;
- `seed-update` code 0 : `graine … avancée : 15740f9 -> 057c0e5`, noyau `0c2e43e -> 4665d75`,
  les 7 BSP avancés, clone `project-lepton-basic` créé ; résumé = Mac (`écarts=0 / 2` avec le
  `graft-update`) ;
- `graft-update` code 0 : `avancés : 0 ; git clone : 0 ; extraction partielle : 0 ; conflit/refus : 0`,
  « 3898 feuilles liées » ; résumé = Mac (sa ligne `fatal: not a git repository …`, sortie de git
  pour la source non git `generation/building`, D22, est ramenée par `cmp_mac` si git l'écrit en
  français) ;
- bilan : `clones : 10 ligne(s) changée(s)` ; liens avant 3889, après 3898 (avant `generate`),
  ajoutés 24, retirés 15 ; `controler-trunk NON CONFORME` **attendu** (comparé aux liens d'avant,
  que la regreffe change) ; tiers 8 clones, `0 / 16` ; `check code=0` ; `generate` avant et après
  code 0 ; `espace diff=1` (dossier « git · lepton-basic », cfg de sonde et de cible des cartes,
  bloc `lepton.poste.*`) ; trunk 0 régulier, 0 cassé ;
- après `generate` : `lepton-poste.json` créé dans le greffon projet et greffé (`liens=3899`),
  **`liens = Mac`** ; `controler-trunk` contre `attendu/c3/trunk-liens.txt` : `CONFORME`, code 0 ;
  inventaire et têtes = Mac ; clones tiers = Mac ; greffon projet : 0 modification suivie
  (`lepton-poste.json` ignoré par git).

Le contenu de `lepton-poste.json` est propre à l'hôte (outils détectés) : relevé au §10, non
comparé.

**`$C5`** (graine `env11` à l'ancien format, H7, PA-E2 (4)) : ni `seed-update`, ni `graft-update`.
```bash
lepton check -C ~/lepton-tools-dev/essais/env-53-c5 > ~/ep-8-journaux/8-c5-check.log 2>&1; echo "code=$?" >> ~/ep-8-journaux/8-c5-check.log
cat "$J/8-c5-check.log"
```
Attendu : code 1, `lepton: erreur: graine à l'ancien format : …/env-53-c5/depots/lepton-seed/env11/project
(greffon local du projet, remplacé par un greffon de type projet depuis lepton 0.2.0)` et le renvoi
au README (Mac, `essais/env-9` : même message, code 1). `$C5` n'est pas modifié. Son sort : §14.

Un refus de scion (clone hors version, graine hors version, graine divergée) : écart à exposer,
sans contournement.

## 9. scion (EP-2) et pytest (C4)

### 9.1 Fixture d'EP-2

La fixture importe les aides de test de seed.scions : il lui faut un clone au tag. Par la
session, une commande par appel :
```bash
git clone https://github.com/lepton-distribution/seed.scions.git ~/lepton-tools-dev/essais/ep-8-essai/seed-scions
```
(règle `allow` du dépôt, forme exacte, sans redirection), puis :
```bash
git -C ~/lepton-tools-dev/essais/ep-8-essai/seed-scions switch --detach 0.6.4.0
git -C "$SS" log --oneline -1; git -C "$SS" status --short | wc -l
cd "$T"
python3 -I doc/espace-projet/rapports/ep-2-scion/fixture.py "$SS" "$(command -v scion)" "$FX/fep2" "$J/9-fixture-ep2" > "$J/9-fixture-ep2.log" 2>&1; echo "code=$?" >> "$J/9-fixture-ep2.log"; tail -3 "$J/9-fixture-ep2.log"
cmp_mac "$T/$A/c4-fixture-ep2" "$J/9-fixture-ep2" > "$J/9-fixture-ep2-cmp.txt"; echo "code=$? $(tail -1 "$J/9-fixture-ep2-cmp.txt")"; grep -v 'identique$' "$J/9-fixture-ep2-cmp.txt" | head -40
```
Attendu : `422facd`, propre ; `code=0`, « 18 cas ; déclaration .scion.ignored.grafted » ;
**`écarts=0 / 118`** (Mac : 0 écart contre le relevé d'EP-2 `rapports/ep-2-scion/fixture-apres/`,
et 0 sur une base distincte). Les cas sans déclaration donnent le comportement d'avant EP-2, les
cas « d » greffent les fichiers déclarés.

### 9.2 pytest de lepton-tools

Par la session, règle `allow`, forme exacte :
```bash
~/lepton-tools-dev/venv-test/bin/pytest -q -rs -p no:cacheprovider --basetemp ~/tmp-pytest/ep-8 --junitxml ~/ep-8-journaux/9-pytest.xml
```
Puis :
```bash
cd "$T"
python3 -I -c 'import sys,xml.etree.ElementTree as E; s=E.parse(sys.argv[1]).getroot().find("testsuite"); print({k:s.get(k) for k in ("tests","failures","errors","skipped","time")})' "$J/9-pytest.xml"
for m in test_trunk_incoherent test_project_mkconf test_proteger_trunk test_supprimer_essai test_comparer_releves; do echo "$m $(grep -o "classname=\"tests.$m\"" "$J/9-pytest.xml" | wc -l)"; done
~/lepton-tools-dev/venv-test/bin/python -m pip show lepton | grep -i -E '^(version|location|editable)'
git -C "$T" status --short | head -5
```
Attendu (Mac, `rapports/ep-8-mac.md` §1.8, Python 3.11.5) : **699 passed**, 0 échec, 0 erreur, 0 ignoré ;
`test_trunk_incoherent` 19, `test_project_mkconf` 30, `test_proteger_trunk` 118, `test_supprimer_essai` 70,
`test_comparer_releves` 13 (15 min 18 au Mac) ;
lepton 0.5.1 en mode éditable depuis `$T` ; lepton-tools propre. Un test ignoré ou en échec :
relever son nom et son message, le relancer seul une fois (même forme, `<test>` en dernier
argument), consigner les deux résultats ; pas de correction.

## 10. lepton : projet neuf, génération portable, D41 et D42 (C5)

Sur `$R53` regreffé (§8 ; greffon `lepton-basic` greffé, fichier de poste créé), une commande par
appel, chacune hors règle (classifieur ; acceptées au Mac). Elles n'écrivent que sous `$W` :
```bash
cd "$T"
bash $X/projet.sh ~/lepton-tools-dev/essais/env-53-debian ~/lepton-tools-dev/essais/ep-8-essai/c5-projet "$J/10-c5-projet" > "$J/10-c5-projet.log" 2>&1; echo "code=$?" >> "$J/10-c5-projet.log"
bash $X/portable.sh ~/lepton-tools-dev/essais/env-53-debian ~/lepton-tools-dev/essais/ep-8-essai/c5-portable "$J/10-c5-portable" > "$J/10-c5-portable.log" 2>&1; echo "code=$?" >> "$J/10-c5-portable.log"
bash $X/audit-ep7.sh ~/lepton-tools-dev/essais/ep-8-essai/c5-ep7 apres "$J/10-c5-ep7" ~/lepton-tools-dev/essais/env-53-debian > "$J/10-c5-ep7.log" 2>&1; echo "code=$?" >> "$J/10-c5-ep7.log"
```
(≈ 3, 3 et 12 min au Mac.) Puis :
```bash
cd "$T"
tail -1 "$J/10-c5-projet.log" "$J/10-c5-portable.log" "$J/10-c5-ep7.log"
cat "$J/10-c5-projet/resume.txt" "$J/10-c5-portable/resume.txt"
cmp_mac "$T/$A/c5-projet" "$J/10-c5-projet" resume.txt etapes.txt greffon-projet.txt absolus-cles.txt
cmp_mac "$T/$A/c5-portable" "$J/10-c5-portable" resume.txt absolus-cles.txt
cat "$J/10-c5-projet/poste.json"; cat "$J/10-c5-portable/absolus.txt"
F7=$(cd "$J/10-c5-ep7" && ls | grep -v -e '^resume.tsv$')
cmp_mac "$T/$A/c5-ep7" "$J/10-c5-ep7" $F7 > "$J/10-c5-ep7-cmp.txt"; echo "code=$? $(tail -1 "$J/10-c5-ep7-cmp.txt")"; grep -v 'identique$' "$J/10-c5-ep7-cmp.txt" | head -60
diff <(LC_ALL=C cut -f1-3 "$T/$A/c5-ep7/resume.tsv") <(LC_ALL=C cut -f1-3 "$J/10-c5-ep7/resume.tsv") && echo "resume.tsv colonnes 1-3 = Mac"
```
Attendu (Mac, `rapports/ep-8-mac.md` §1.5) :
- trois `code=0` ;
- **projet** (EP-1, EP-4) : `bout-en-bout code=0`, « == bout en bout : succès », fumée 1/1 ;
  `generate code=0` ; fichier de poste présent, lien, non suivi par git ; une seule modification
  du greffon projet, `?? scion/CMakeUserPresets.json` (écrit par `generate`, graine de projet) ;
  espace sans mention du rootstock ; `check code=0` ; étapes, fichiers suivis du greffon projet
  (`.gitignore`, déclaration `sys/user/bout-en-bout/lepton-poste.json`) et clés absolues = Mac ;
- **portable** (EP-4, D45) : origine `liens=3899` ; deux `generate` code 0, « espace identique » ;
  `check code=0` ; **8 chaînes absolues, 0 hors `/settings/lepton.poste.*`** ; 0 mention de
  l'origine et de la référence ; copie à `autre/chemin/copie`, non régénérée : espace identique,
  0 mention de l'origine ; host et `qemu-mps2-an386-freertos` configurés et construits, fumée
  1/1 ; `compile_commands.json` sans mention de l'origine ni de la référence ; trunk de la copie
  sans fichier régulier, lien cassé ni `__pycache__` ;
- **outils de Debian** (relevés, non comparés) : `poste.json` et `absolus.txt` donnent `chaine`
  `/usr/bin`, `gdb` `/usr/bin/gdb-multiarch` (aucun `arm-none-eabi-gdb` sur Debian), `clangd`
  LLVM 19 (`/usr/bin/clangd` ou `/usr/bin/clangd-19`), `cmake`, `ctest`, `qemu`, `openocd` sous
  `/usr/bin`, `lepton` `<HOME>/.local/bin/lepton` ;
- **D41, D42** (EP-7) : 45 relevés, codes et colonnes 1-3 de `resume.tsv` = Mac ;
- `cmp_mac` : écarts admis, et eux seuls (classes relevées au Mac sur une origine distincte,
  `rapports/ep-8-mac.md` §1.6, D38 (3)) :
  - **hôte** — première ligne des deux `resume.txt` (`hôte Linux x86_64` contre
    `hôte Darwin x86_64`) ; seule classe que le Mac ne simule pas ;
  - **commits locaux** — `10-c5-ep7/coherent-lock-restore.out` : hash du commit « hors verrou »
    du greffon `ep7lib2`, fait à l'heure du relevé (différent à chaque passage) ;
  - **langue de git** — ramenée par `cmp_mac` ; une traduction absente de la table : relever la
    ligne de `po/fr.po` v2.47.3.

Tout autre écart : relever le fichier et le `diff`, sans correction.

## 11. Extension et espace dans VSCodium (C7, utilisateur)

Sur la copie non régénérée du §10 (`$W/c5-portable/autre/chemin/copie`), extension 0.6.0
installée (§6). Décision du PA-E1 (C7 d'EP-0) : l'espace est un fichier régulier à la racine du
rootstock ; ses dossiers doivent se résoudre quel que soit le mode d'ouverture.

1. Par la session :
   ```bash
   cd "$T"; WS=~/lepton-tools-dev/essais/ep-8-essai/c5-portable/autre/chemin/copie/original-tree.code-workspace
   cp "$WS" "$J/11-espace-avant.json"; grep -c 'c5-portable/origine' "$WS"
   ```
   puis `AVANCEMENT` à l'utilisateur :
   - (a) **ligne de commande** : `codium ~/lepton-tools-dev/essais/ep-8-essai/c5-portable/autre/chemin/copie/original-tree.code-workspace` ;
     relever les dossiers de l'explorateur (`trunk`, `git · …`, dont `git · lepton-basic`) et
     leur contenu, la vue Lepton, toute notification ; fermer VSCodium ;
   - (b) **gestionnaire de fichiers** : ouvrir le même fichier par le gestionnaire de fichiers de
     la VM (« Ouvrir avec VSCodium ») ; mêmes relevés ;
   - (c) **retouche par l'interface** : dans « Paramètres › Espace de travail », changer
     `editor.tabSize` à 3 et poser `lepton.probeSerial` à `EP8-ESSAI` ; fermer VSCodium ;
   - répondre « reprendre REP8-1 au §11, generate ».
2. Par la session :
   ```bash
   cd "$T"; WS=~/lepton-tools-dev/essais/ep-8-essai/c5-portable/autre/chemin/copie/original-tree.code-workspace
   grep -n -E 'tabSize|probeSerial' "$WS"
   lepton generate -C ~/lepton-tools-dev/essais/ep-8-essai/c5-portable/autre/chemin/copie > "$J/11-generate.log" 2>&1; echo "code=$?" >> "$J/11-generate.log"; tail -2 "$J/11-generate.log"
   grep -n -E 'tabSize|probeSerial' "$WS"; diff "$J/11-espace-avant.json" "$WS"
   ```
Attendu : (a) et (b) : dossiers résolus, contenus visibles, vue Lepton chargée ; (c) : les deux
réglages présents dans l'espace après la retouche ; après `generate` (code 0) :
`editor.tabSize` **écrasé** (absent), `lepton.probeSerial` **conservé** (PA-E8 (7)) ; `diff` contre
l'espace d'avant : la seule ligne `lepton.probeSerial` (la copie régénérée à un autre chemin donne
le même espace). Un dossier non résolu en (a) ou (b) : écart à exposer, avec le chemin affiché.

## 12. Reconstructions (C6)

Périmètre : host et les 16 presets croisés (QEMU : construction, fumée, banc KAL ; cartes :
construction et capture seulement, **aucun flash**), dans `$R53` regreffé au §8. `$R53` garde le
chemin d'`env-53-debian` : les chaînes `__FILE__` des presets FreeRTOS sont celles de l'oracle de
référence. `rejouer-oracle.sh` supprime `build/<preset>` avant chaque construction (aucun cache
d'avant la regreffe). Commande longue (≈ 4 min en R72-1) : `AVANCEMENT` au lancement.

```bash
cd "$T" && git switch -c espace-projet/ep-8-debian espace-projet/ep-8
scripts/oracle/rejouer-oracle.sh ~/lepton-tools-dev/essais/env-53-debian doc/espace-projet/rapports/oracles/ep-8-debian --qemu qemu-mps2-an386-embos --qemu qemu-mps2-an386-embos-soft --qemu qemu-mps2-an386-freertos --qemu qemu-mps2-an386-freertos-soft --qemu qemu-mps2-an500-embos --qemu qemu-mps2-an500-freertos --carte nucleo-f429zi-embos --carte nucleo-f429zi-freertos --carte nucleo-f439zi-embos --carte nucleo-f439zi-freertos --carte nucleo-wl55jc1-embos --carte nucleo-wl55jc1-freertos --carte samd21-xplained-pro-embos --carte samd21-xplained-pro-freertos --carte stm32f746g-disco-embos --carte stm32f746g-disco-freertos > ~/ep-8-journaux/12-rejouer.log 2>&1; echo "code=$?" >> ~/ep-8-journaux/12-rejouer.log
```
Puis :
```bash
cd "$T"; O=doc/devenv/rapports/oracles; P=doc/espace-projet/rapports/oracles
tail -25 "$J/12-rejouer.log"
grep -h "tests passed" $P/ep-8-debian/*/ctest.log $P/ep-8-debian/*/banc-kal.log
grep -h "peripheriques" $P/ep-8-debian/qemu-mps2-an386-*/banc-kal.log
grep -h "net.ping_ftpd" $P/ep-8-debian/qemu-*/banc-kal.log | grep -c Passed
diff -q $P/ep-6-apres/host/mklepton-empreintes.sha256 $P/ep-8-debian/host/mklepton-empreintes.sha256 && echo "mklepton = Mac ep-6-apres"
diff $O/env-72-debian/host/mklepton-empreintes.sha256 $P/ep-8-debian/host/mklepton-empreintes.sha256 | grep '^>' | awk '{print $3}'
norm() { grep -E '^(section|symbole)' "$1" | sed -E 's/ \[.*$//; s/ +: /: /' | grep -v -E '^section [^:]*: \.debug_' | LC_ALL=C sort; }
for p in $(ls $P/ep-8-debian | grep -v -e host -e ctest-N -e compilation -e '\.log$'); do
  python3 scripts/oracle/comparer-oracle.py $O/env-72-debian/$p $P/ep-8-debian/$p > "$J/12-cmp-R72-$p.txt" 2>&1; a=$?
  echo "$p comparer_R72-1=$a hors_debug=$(norm $J/12-cmp-R72-$p.txt | wc -l)"
done | tee "$J/12-bilan.txt"
python3 -I "$T/$LI" "$R53/trunk" > /dev/null; find "$R53/trunk" -name __pycache__ | wc -l
```
Attendu :
- code 0 au **premier passage** ; host ctest 7/7 ; 16 presets construits ; fumée réussie ; banc
  QEMU identique à R72-1 : an386 20/20, an386 soft 16/16, an500 19/19 ; `peripheriques`
  **Passed** ×4 ; **`net.ping_ftpd` Passed ×6** (référence FTP dérivée du XML `lepton-basic`, H9,
  PA-E6 et PA-E10) ;
- **mklepton = Mac `ep-6-apres`** ; contre `env-72-debian`, exactement 7 lignes changées, toutes
  `…/kernel_mkconf.h` (chemin du XML en tête du fichier, T10, PA-E6 (5)) ;
- `comparer_R72-1` **0** pour les **16 presets**, `hors_debug=0` (aucun binaire changé ; au Mac,
  sections et symboles identiques avant et après EP-3, EP-5 et EP-6) ;
- trunk sans fichier régulier, lien cassé ni `__pycache__`.

Un `comparer_R72-1` non nul : écart à exposer, avec l'extrait ; pas de correction.

## 13. Cartes (C8)

Écarté (PA-E16 (préparation)) : ni sonde, ni flash, ni commande OpenOCD. `lepton probe list` sous
Linux avec des sondes réelles (H11) reste au hors-plan.

## 14. Nettoyage de la VM (C9)

Après le commit du rapport (§15) seulement. Relevé par la session :
```bash
du -sh "$W" "$FX" ~/tmp-pytest/ep-8 ~/env-72-journaux ~/tmp-pytest/env-72 2>&1
```
Puis, par la session, règle `allow` :
```bash
scripts/supprimer-essai.sh ~/lepton-tools-dev/essais/ep-8-essai ~/lepton-tools-dev/essais/ep-8-fixture ~/tmp-pytest/ep-8 ~/env-72-journaux ~/tmp-pytest/env-72
```
Puis la session vérifie l'absence (`ls -d …`) et le consigne. Conservés : `$U`, `$E13`, `$R53`
(regreffés au §8), `$C5` (non touché ; référence protégée de l'enveloppe, sort au PA-E17), `$J`,
`~/tmp-pytest`.

## 15. Critères et rapport

| Critère | Attendu |
| --- | --- |
| C1 Versions, variables | `ls-remote` = Mac (§5) ; `settings.json`, hook, enveloppe, outil de comparaison = Mac ; Claude Code relevé (journal) ; **variables = attendu** (`LEPTON_EMBOS_ROOT` et `RTOS.h`, dix absentes ; `LANG`, `LC_ALL` relevées) ; git 2.47.3 ; noyau `$K` 4665d75 ; scion 0.6.4.0 par `install-debian.sh` (défaut `SCION_REF`) ; lepton 0.5.1 par `pipx` (règle du dépôt), `scion 0.6.4.0 (requis ≥ 0.6.4.0)`, 20 modules = dépôt ; extension 0.6.0 par `install-vscodium.sh` (`0.5.4 → 0.6.0`) ; chaîne relevée |
| C2 Règles, hook | réglages utilisateur relus en entier, 2 règles ; D1 refusé par la règle `deny` (D48) ; A1 annoncé « À REFUSER », invite, refusée ; H1 hook ; `pipx install --force`, `git clone` de seed.scions et pytest par la règle du dépôt ; `seed-update` ×3 et `graft-update` ×3 annoncés « À CONFIRMER », invites confirmées ; aucune cible créée ni supprimée à tort |
| C3 Regreffes | graines relevées avant, sur leur version ; `$U`, `$E13`, `$R53` : `seed-update` et `graft-update` code 0, résumés = Mac, liens après `generate` = Mac (3899), `CONFORME` contre l'attendu, inventaire et clones tiers = Mac, `check` 0, fichier de poste créé et greffé ; `$C5` : refus « ancien format », code 1, non modifié |
| C4 scion, pytest | fixture d'EP-2 `écarts=0 / 118` ; pytest 699 passed |
| C5 lepton | §10 : trois `code=0` ; écarts limités aux classes listées ; outils de Debian relevés ; espace portable (8 chaînes absolues, toutes du bloc), copie non régénérée construite et fumée verte (D45 non reproduit) |
| C6 Constructions | premier passage code 0 ; host 7/7 ; 16 presets ; banc 20/20, 16/16, 19/19, `peripheriques` ×4, `net.ping_ftpd` ×6 ; mklepton = Mac `ep-6-apres`, 7 lignes `kernel_mkconf.h` contre R72-1 ; `comparer_R72-1` 0 ×16 |
| C7 VSCodium | extension 0.6.0 ; (a) et (b) dossiers résolus ; (c) retouche écrasée par `generate`, `lepton.probeSerial` conservé |
| C8 Cartes | écarté (PA-E16) |
| C9 Nettoyage | cibles du §14 supprimées par l'enveloppe ; absentes |

Avant le commit, relevé final des décisions (toute la session) :
```bash
cd "$T"; F=$(ls -t ~/.claude/projects/*lepton-tools-dev-lepton-tools/*.jsonl | head -1)
python3 -I "$T/$DEC" "$F" > "$J/15-decisions.tsv"; wc -l < "$J/15-decisions.tsv"
```

Rapport `doc/espace-projet/rapports/ep-8-debian.md` sur `espace-projet/ep-8-debian`, avec :
- l'hôte, les versions, les variables d'environnement et la session (répertoire de travail, Claude
  Code du journal, réglages) ;
- la table des critères ;
- C2 : le contenu de `~/.claude/settings.json` ; la table des commandes et décisions (extrait de
  `15-decisions.tsv` : D1, A1, H1, `pipx install`, `seed-update` ×3, `graft-update` ×3,
  `git clone`, pytest, push), avec l'heure de chaque `AVANCEMENT` « À REFUSER » / « À CONFIRMER »
  et du lancement qui le suit ;
- C3 : les trois bilans, les branches des graines avant, les comparaisons ; `$C5` ;
- C4, C5 : bilans `écarts=…` de `cmp_mac`, outils de Debian, codes ;
- C6 : la table des presets (construction, fumée, banc KAL, `comparer_R72-1`) ; mklepton ;
- C7 : les relevés de l'utilisateur ;
- pytest, nettoyage ;
- les écarts et constats ;
- le journal des messages §2bis (ID, date, résumé, remis ou non) ;
- ce qui n'a pas été fait.

Sous `doc/espace-projet/rapports/ep-8-debian/` : `15-decisions.tsv` (chemin personnel remplacé
par `<HOME>`), `settings-utilisateur.json` (sortie du §7), `5-variables.txt`, `5-ls-remote.txt`,
`9-fixture-ep2/`, `9-pytest.xml`, `10-c5-projet/`, `10-c5-portable/`, `10-c5-ep7/`,
`8-c5-check.log`, `11-generate.log`, et pour chaque rootstock du §8 `<nom>-bilan.txt`,
`<nom>-seed-update.log`, `<nom>-graft-update.log`, `<nom>-liens-final.txt`,
`<nom>-tiers-apres/clones.txt` ; l'oracle `doc/espace-projet/rapports/oracles/ep-8-debian/` (C6).
Commit sur `espace-projet/ep-8-debian` (créée au §12), puis `QUESTION` à l'utilisateur pour le push
(PA-P ; `AVANCEMENT` « À CONFIRMER : `git push origin espace-projet/ep-8-debian` »), puis le §14,
puis `FIN-*`.
