# Consigne — session Claude Code sur la VM Debian — VIA-1 (A4 et grille `socle`, T12)

Fichier autonome : avec `doc/devenv/ORCHESTRATION.md` §2bis, il suffit à conduire la session VM. Rédigé
le 2026-12-15 par la session Mac « Grille socle A4 (T12, PA-V4) ». Décidé (`STATUS.md`, PA-V2 et PA-V4) :
A4 rejoué sur la VM avant VIA-2, par l'ordre `RVIA1-1`.

Session d'exécution, hors étape : ni skill de session, ni mode plan, ni `STATUS.md`, ni passation.

## 0. Côté utilisateur, sur la VM

- Session graphique ouverte, écran non verrouillé jusqu'au `FIN-*`.
- VSCodium fermé ; pendant les §5 et §6, ne pas toucher aux fenêtres VSCodium qui s'ouvrent.
- Rien d'autre : les commandes sont lancées par la session VM. Seule confirmation : le push du §7.

## 1. Objet

Le socle `essais-vscodium/` ouvre VSCodium sur un profil et un rootstock d'essai, joue des gestes dans la
fenêtre et calcule un verdict. Il n'est prouvé que sur le Mac. Établir s'il fonctionne sur Debian : fenêtre
ouverte par la session Claude Code, attache de Playwright, gestes d'A4, preuves, témoins.

Références Mac : `rapports/via-1-socle.md` §3, `rapports/via-1-socle/rejeux-a4.tsv` et `tout.tsv`
(chemins relatifs à `doc/vscodium-interface-automate/`). A4 : 10 « conforme » sur 10, environ 25 s chacun ;
témoins : environ 63 s chacun.

La session VM exécute, constate et rapporte. **Elle ne corrige rien**, même un défaut évident du socle :
elle le décrit, avec la correction proposée, dans le rapport et le `FIN-*`.

## 2. Autorisé, interdit

| Autorisé | Interdit |
| --- | --- |
| `git fetch`, `git switch`, `git merge --ff-only` dans `~/lepton-tools-dev/lepton-tools` (§4) | Toute commande `sudo` ; tout autre `git merge`, `git reset`, `git stash` |
| `npm ci` dans `essais-vscodium/` (§4) | Toute autre installation ; `scripts/install-vscodium.sh` |
| `essais-vscodium/lancer.mjs`, dans les formes des §5 et §6 | Lancer `codium` ou `/usr/share/codium/codium` soi-même, même pour `--version` : cela peut écrire dans le profil réel |
| Lire le profil réel, `~/lepton`, `essais/env-28-debian` | Y écrire ; `lepton generate`, regreffe, construction, carte |
| Écrire `rapports/via-1-debian.md` et `rapports/via-1-debian/` | Modifier un autre fichier du dépôt, `~/.claude/`, `~/.bashrc` |
| `scripts/supprimer-essai.sh` sur la cible du §8 | `rm -rf` direct ; supprimer autre chose |
| `git push origin vscodium-interface-automate/via-1-debian`, confirmé par l'utilisateur (§7) | Pousser une autre branche |

Formes des commandes : `doc/devenv/ORCHESTRATION.md` §2bis. Rappel :
- les lancements de `lancer.mjs` et de `supprimer-essai.sh` s'écrivent **seuls** : ni redirection, ni
  `| tee`, ni `; echo`, ni variable en tête (seule dérogation : §4.4, cas B). Le code de retour se lit
  dans le résultat de l'outil ;
- `lancer.mjs` (§5, §6) se lance **en arrière-plan** (`run_in_background`) : dix rejeux peuvent dépasser
  les 10 min d'une commande au premier plan. Attendre la notification de fin ; ne pas interroger en boucle ;
- une commande refusée (classifieur, hook, règle) n'est jamais contournée : `AVANCEMENT` avec la commande
  exacte, l'utilisateur la lance, la session constate l'effet.

Écart non prévu : s'arrêter, `AVANCEMENT` ou `QUESTION`, attendre.

## 3. Communication (§2bis)

- Session principale : « Grille socle A4 (T12, PA-V4) » (Mac). Répondre à l'adresse `from` de l'ordre.
- ID `RVIA1-1`, repris tel quel : `[ACCUSÉ RVIA1-1] VIA-1 — …`, `[AVANCEMENT RVIA1-1] …`,
  `[QUESTION RVIA1-1] …`, `[FIN-SUCCÈS RVIA1-1] …`, `[FIN-ÉCHEC RVIA1-1] …`.
- `ACCUSÉ` avant toute action autre que `git fetch` et la lecture de la consigne : ordre reformulé en une
  phrase, commit et sha256 constatés de la consigne, branche et état du dépôt de la VM, écarts visibles.
- `AVANCEMENT` : après chacun des §4, §5 et §6 ; à tout arrêt ou refus ; avant le push (« À CONFIRMER »).
- `FIN-SUCCÈS` : C1 à C5 tenus. `FIN-ÉCHEC` sinon, même si la session est allée au bout. Contenu : résultat
  par critère, commit et branche, rapport, versions, écarts, corrections proposées, nettoyage, ce qui n'a
  pas été fait.
- Invites (D39) : une seule, le push. Le Mac ne lance aucune commande à invite entre « À CONFIRMER » et
  le `FIN-*`.
- Envoi en erreur : renvoyer une fois ; si le second échoue, consigner le message au §Messages du rapport,
  « non remis », et l'annoncer à l'utilisateur, qui relaie.

## 4. Préalables — C1, C2

### 4.1 Dépôt

```bash
cd ~/lepton-tools-dev/lepton-tools
git status --short; git branch --show-current; git log --oneline -1
```
Dépôt non propre : arrêt. Sinon :
```bash
git fetch origin
git switch vscodium-interface-automate/via-1
git merge --ff-only origin/vscodium-interface-automate/via-1
git log --oneline -1; git status --short; git rev-parse HEAD:essais-vscodium
sha256sum .claude/settings.json .claude/hooks/proteger-trunk.py scripts/supprimer-essai.sh extension/dist/*.vsix
```
Attendu : propre ; tête = commit de l'ordre ; arbre `essais-vscodium`
`bd1361397bab1d94ebb5a22f925b0acb47a10ae0` ; `settings.json` `4321cbb0…2dc2`, `proteger-trunk.py`
`04572df6…6909`, `supprimer-essai.sh` `369dae36…b9c8`, `lepton-0.6.1.vsix` seul, `14ca2ca0…fcf0`.

### 4.2 Écran

```bash
for v in DISPLAY WAYLAND_DISPLAY XAUTHORITY XDG_SESSION_TYPE XDG_RUNTIME_DIR XDG_CURRENT_DESKTOP; do echo "$v=$(printenv "$v")"; done
ls /tmp/.X11-unix "$XDG_RUNTIME_DIR"/wayland-* 2>&1
for s in $(loginctl list-sessions --no-legend | awk '{print $1}'); do echo "session $s"; loginctl show-session "$s" -p Name -p Type -p State -p Remote -p LockedHint; done
```
Attendu : `DISPLAY` ou `WAYLAND_DISPLAY` non vide ; une session graphique `State=active`, `LockedHint=no`.

**Arrêt** si les deux variables sont vides : ne pas les poser à la main. `AVANCEMENT` : l'utilisateur ferme
cette session et en ouvre une depuis un terminal de la session graphique, dans
`~/lepton-tools-dev/lepton-tools`, en mode auto, avec Remote Control, puis en donne le nom au Mac.
Écran verrouillé : `AVANCEMENT`, attendre le déverrouillage.

### 4.3 Hôte, outils, variables

```bash
for v in LEPTON LEPTON_REF_ROOTSTOCK VSCODIUM_EXE XDG_CONFIG_HOME SCION_REF SCION_SPEC LEPTON_CLONE NM SIZE LEPTON_EMBOS_ROOT LANG LC_ALL; do if printenv "$v" > /dev/null; then echo "$v=$(printenv "$v")"; else echo "$v absente"; fi; done
uname -srm; cat /etc/debian_version; node --version; npm --version; python3 --version; git --version
ls -l /usr/share/codium/codium; command -v codium; realpath "$(command -v codium)"; dpkg-query -W -f '${db:Status-Status} ${Version}\n' codium
python3 -I -c 'import json; d=json.load(open("/usr/share/codium/resources/app/product.json")); print(d.get("version"), d.get("release"), d.get("commit"))'
~/.local/bin/lepton --version
PYL=$(dirname "$(realpath ~/.local/bin/lepton)")/python; PL=$("$PYL" -I -c 'import lepton, os; print(os.path.dirname(lepton.__file__))'); n=0; for f in lepton/*.py; do n=$((n+1)); cmp -s "$f" "$PL/$(basename "$f")" || echo "diffère : $(basename "$f")"; done; echo "modules comparés $n"
perl -MTime::HiRes=time -e 'printf "%d\n", time()*1000'; cp --help | grep -c reflink
pgrep -a codium; echo "pgrep=$?"; ss -ltn | grep 9333; echo "port=$?"
df -h ~ | tail -1; ls -ld ~/lepton-tools-dev/essais/vscodium 2>&1
grep -h '"locale"' ~/.vscode-oss/argv.json
```
Attendu :
- `LEPTON`, `LEPTON_REF_ROOTSTOCK`, `VSCODIUM_EXE`, `XDG_CONFIG_HOME`, `SCION_REF`, `SCION_SPEC`,
  `LEPTON_CLONE`, `NM`, `SIZE` **absentes** : sinon arrêt. `LEPTON_EMBOS_ROOT`, `LANG`, `LC_ALL` : relevées
  sans arrêt (aucune construction ici) ;
- Node ≥ 20.11 (v20.19.2 attendu, T7) ; codium `installed 1.143.17232`, `product.json` 1.143.17232,
  commit `c072cf642cbbadabefa22f39c58cc902a8b7427f` ; `/usr/share/codium/codium` exécutable ;
- `lepton 0.5.1`, 20 modules comparés, aucun « diffère » ;
- un nombre de millisecondes (`Time::HiRes`) ; `reflink` ≥ 1 ;
- `pgrep=1`, `port=1` ; au moins 4 Go libres ; `essais/vscodium` absent.

Arrêt si une version de codium ou de lepton diffère, si un outil manque, si `codium` tourne (l'utilisateur
le ferme), si le port est pris. `essais/vscodium` présent : arrêt, `QUESTION` (le lanceur y supprimerait
des restes). Autre écart : consigner, continuer.

### 4.4 Rootstock de référence (lu seulement)

```bash
for R in ~/lepton ~/lepton-tools-dev/essais/env-28-debian; do echo "== $R"; for d in original family-qemu-mps2 bsp-qemu-mps2-an386 project-lepton-basic; do C=$R/depots/lepton/$d/master; echo "$d $(git -C "$C" rev-parse --short=7 HEAD) $(git -C "$C" branch --show-current) modifiés=$(git -C "$C" status --porcelain | wc -l)"; done; sha256sum "$R/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml"; done
```
Conditions, pour un rootstock : `original` 4665d75, `family-qemu-mps2` 3954357, `bsp-qemu-mps2-an386`
6e205f0, `project-lepton-basic` 2d7ed5b, tous sur `master`, `modifiés=0` ; XML `cc34ba5f…5c4c`.
- **Cas A** : `~/lepton` les remplit. C'est le défaut du socle : commandes « cas A ».
- **Cas B** : sinon, `essais/env-28-debian` les remplit : commandes « cas B ». L'affectation en tête est une
  dérogation à la règle du §2bis, validée par l'utilisateur pour cet ordre ; la commande sort de la règle
  `allow`, le classifieur en décide.
- Ni l'un ni l'autre : arrêt, `QUESTION` avec le relevé.

### 4.5 Dépendance — C2

```bash
cd ~/lepton-tools-dev/lepton-tools/essais-vscodium && npm ci
```
Puis, depuis la racine du dépôt :
```bash
cd ~/lepton-tools-dev/lepton-tools
grep '"version"' essais-vscodium/node_modules/playwright-core/package.json; git status --short
essais-vscodium/lancer.mjs --liste
```
Attendu : code 0 ; `playwright-core` 1.66.0 ; dépôt propre ; quatre scénarios listés. `AVANCEMENT`.

## 5. A4, dix rejeux — C3

Cas A :
```bash
~/lepton-tools-dev/lepton-tools/essais-vscodium/lancer.mjs --rejeux 10 lot6/a4
```
Cas B :
```bash
env LEPTON_REF_ROOTSTOCK=/home/lepton-user/lepton-tools-dev/essais/env-28-debian /home/lepton-user/lepton-tools-dev/lepton-tools/essais-vscodium/lancer.mjs --rejeux 10 lot6/a4
```
Attendu : code 0 ; dix lignes « tenu  lot6/a4 : conforme » ; « profil réel de VSCodium : identique » ;
« clones lus de <ROOTSTOCK> : identique ». Relever la ligne « exécution : <répertoire> ».

Après la fin : `pgrep -a codium; echo "pgrep=$?"` (attendu `pgrep=1`). Processus d'essai restant : le relever
avec sa ligne de commande, `AVANCEMENT` ; ne pas le tuer soi-même. `AVANCEMENT` dans tous les cas.

En cas d'écart, ne pas relancer. Lire `synthese.tsv`, puis dans le répertoire du scénario `resultat.json`,
`vscodium.log`, `canal-lepton.log`, `appels.log` et la capture ; situer l'arrêt : démarrage de VSCodium,
attache, observateur, geste, preuve (journal, instantané, fenêtre), fermeture. **Continuer au §6**, sauf
si VSCodium ne démarre dans aucun rejeu. Le §6 supprime les répertoires `t<NN>/` (profil et rootstock) des
scénarios en écart du §5, pas leurs pièces : lire avant dans `t<NN>/` ce que le diagnostic demande.

## 6. Grille `socle` — C4

Cas A :
```bash
~/lepton-tools-dev/lepton-tools/essais-vscodium/lancer.mjs socle
```
Cas B :
```bash
env LEPTON_REF_ROOTSTOCK=/home/lepton-user/lepton-tools-dev/essais/env-28-debian /home/lepton-user/lepton-tools-dev/lepton-tools/essais-vscodium/lancer.mjs socle
```
Attendu : code 0 ; trois lignes « tenu » :

| Scénario | Verdict | Sens |
| --- | --- | --- |
| `socle/regeneration` | conforme | l'espace régénéré garde l'enveloppe |
| `socle/temoin-enveloppe` | enveloppe contournée | la garde voit les appels hors journal |
| `socle/temoin-faux` | échec | redirection coupée : `file owner` absent du journal |

Un témoin « conforme » est l'écart le plus grave : le socle ne prouve alors rien sur Debian, A4 compris.
Même relevé `pgrep` et même conduite en cas d'écart qu'au §5. `AVANCEMENT`.

## 7. Critères, rapport, push

| Critère | Attendu |
| --- | --- |
| C1 Hôte | §4.1 à §4.4 |
| C2 Dépendance | §4.5 |
| C3 A4 | code 0, 10 « conforme » sur 10 |
| C4 Socle | code 0, trois verdicts tenus |
| C5 Intégrité | profil réel et clones de référence « identique » aux deux exécutions ; `pgrep=1` après chacune |
| C6 Nettoyage | §8, donné dans le `FIN-*` |

Branche et pièces ; `X1` et `X2`, à affecter en tête du bloc, sont les répertoires des §5 et §6 :
```bash
cd ~/lepton-tools-dev/lepton-tools
git switch -c vscodium-interface-automate/via-1-debian
P=doc/vscodium-interface-automate/rapports/via-1-debian; mkdir -p $P
cp "$X1/synthese.tsv" $P/rejeux-a4.tsv; cp "$X1/execution.json" $P/rejeux-a4-execution.json
cp "$X2/synthese.tsv" $P/socle.tsv; cp "$X2/execution.json" $P/socle-execution.json
cp "$X1/lot6-a4-01/etape-1.png" $P/a4.png
F=$(ls -t ~/.claude/projects/*lepton-tools-dev-lepton-tools/*.jsonl | head -1)
python3 -I doc/devenv/rapports/env-57-mac/decisions.py "$F" --motif lancer.mjs --motif "npm ci" > $P/decisions.tsv
```
Pour chaque scénario en écart (au plus un par cause) : `$P/<scénario>/` avec `resultat.json`,
`vscodium.log`, `appels.log`, `canal-lepton.log`, les `etape-*-ecarts.tsv` et les captures.

`rapports/via-1-debian.md`, court : résultat en tête ; table des critères ; hôte, versions, écran
(X11 ou Wayland) et variables ; cas A ou B ; durées d'A4 (min, max) et des témoins ; écarts, chacun avec
l'endroit de l'arrêt, l'extrait utile, la cause établie ou supposée (le dire) et la correction proposée ;
décision de permission prise pour chaque lancement de `lancer.mjs` (règle ou classifieur,
`decisions.tsv`) ; messages §2bis ; ce qui n'a pas été fait.

```bash
git add doc/vscodium-interface-automate/rapports/via-1-debian.md doc/vscodium-interface-automate/rapports/via-1-debian
git status --short
git commit -m "vscodium-interface-automate(via-1-debian): A4 et grille socle sur la VM (RVIA1-1)"
```
Puis `AVANCEMENT` « À CONFIRMER : `git push origin vscodium-interface-automate/via-1-debian` », et aussitôt,
lancée directement :
```bash
git push origin vscodium-interface-automate/via-1-debian
```

## 8. Nettoyage — C6

Après le push, et **seulement si C3 à C5 sont tenus** :
```bash
~/lepton-tools-dev/lepton-tools/scripts/supprimer-essai.sh ~/lepton-tools-dev/essais/vscodium
```
Sinon, tout garder pour le diagnostic et donner la taille (`du -sh`). Conservés dans tous les cas :
`essais-vscodium/node_modules/` (ignoré par git), `~/lepton`, `essais/env-28-debian`. Puis `FIN-*`.
