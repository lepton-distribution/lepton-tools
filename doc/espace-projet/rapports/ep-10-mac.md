# EP-10 — Validation Debian d'EP-9 (H17) — rapport de la session Mac

Session Mac `validate-ep9-debian-vm`, 2026-12-11. Branche lepton-tools `espace-projet/ep-10` (depuis
`main` 91d35fe). Consigne VM : `consignes/ep-10-debian.md`. Rapport VM : `rapports/ep-10-debian.md`
(branche `espace-projet/ep-10-debian`).

## 1. Préparation (tâche 1)

### 1.1 État de départ (Mac)

| Élément | Relevé |
| --- | --- |
| lepton-tools | `main` 91d35fe = `origin/main`, propre |
| `scripts/comparer-releves.py` | `f746c5ee37d06b343cec54486b091ff685ba158c982b75dcae45d0c8296436aa` (= `STATUS.md` §Versions) |
| `extension/dist/` | `lepton-0.6.1.vsix` seul, `14ca2ca093898b9728cfd2ae7b11738494b42726db637d8eba14179337a3fcf0` |
| `.claude/settings.json`, hook, `supprimer-essai.sh` | `4aa74897…4a30`, `04572df6…6909`, `369dae36…b9c8` (inchangés depuis EP-8) |
| `scripts/install-vscodium.sh` | `e9246955…30b2` ; `VSCODIUM_VERSION="1.135.06055"`, `SCION_REF="0.6.4.0"` |
| lepton, scion, git | 0.5.1 ; 0.6.4.0 ; 2.50.1 |
| Claude Code | **2.1.345** (`claude --version`) |
| Python, Node.js | 3.11.5 ; v22.15.0 |

Fichiers hors `doc/` changés depuis ca1a57c (tête installée sur la VM en EP-8) : extension
(`package.json`, `package.nls*.json`, `README.md`, `test/package.test.ts`, `dist/lepton-0.6.1.vsix`),
`scripts/comparer-releves.py`, `tests/test_comparer_releves.py`, skill `lepton-cibles`. `lepton/`
inchangé : `install-vscodium.sh` doit trouver lepton 0.5.1 « identique aux sources » sur la VM.

### 1.2 Têtes publiées

`rapports/ep-8-mac/ls-remote.sh` réutilisé tel quel (lecture seule) → `ep-10-mac/ls-remote-mac.txt`.
Seul écart avec le relevé d'EP-8 : `lepton-tools main 5edea40` → **91d35fe**.

### 1.3 Attendus

| Preuve | Mac | Pièce |
| --- | --- | --- |
| pytest complet (`venv-lepton-tools`, `--basetemp ~/tmp-pytest/ep-10-mac`) | **702 passed**, 0 échec, 0 ignoré, 13 min 36 ; `test_trunk_incoherent` 19, `test_project_mkconf` 30, `test_proteger_trunk` 118, `test_supprimer_essai` 70, `test_comparer_releves` 16 | — |
| `test_comparer_releves.py` en `LC_ALL=C` (`env LC_ALL=C …/pytest`) | **16 passed** | — |
| `npm test` (`extension/`, `node_modules/` présent) | **35 / 35** | — |
| Cas réel H15 (`ep-8-mac/attendu/c5-ep7` contre `ep-7-lepton/apres`, `resume.tsv`) | `code=1`, stderr vide, 21 lignes (`resume.tsv	écart` … `écarts=1 / 1`), une ligne `\x`, UTF-8 valide ; **identique à l'octet en `LC_ALL=C`** | `attendu/h15-cas-reel.{out,err,code}` (sha256 de `.out` `9b043718…b97c`) |
| H14 : copie par `tar` de `~/lepton` (sans `build/`) dans `essais/ep-10-mac/rs`, `lepton generate` | fichier de poste `['outils', 'version']`, sans carte ; `lepton.probeSerial` 0, `adapter serial ${input` 20, `choisie au lancement` 20, `lepton.choisirSonde` 10 | — |
| H14 : `"lepton.probeSerial": "EP10-ESSAI"` ajouté aux `settings` de l'espace, puis `lepton generate` | `code=0` ; réglage conservé (1) ; `adapter serial EP10-ESSAI` **20** ; `${input`, `choisie au lancement`, `lepton.choisirSonde` **0** ; diff 144 `<`, 21 `>` | `attendu/c2-espace-diff.txt`, `attendu/c2-generate.log` (`<HOME>`) |

Décisions relues pour les attendus de C2 : PA-E8 (7) (retouche par l'interface écrasée,
`lepton.probeSerial` conservé), PA-E12 (4) (surcharge appliquée aux seules configurations sans carte,
à la place du choix au lancement), PA-E18 (portée `window`, motif, message). L'attendu « seule ligne
`lepton.probeSerial` » d'EP-8 n'est pas repris (défaut relevé en `ep-8-debian.md` §10 n° 10).

Au Mac, le réglage a été posé dans le JSON de l'espace ; sur la VM il l'est par l'éditeur graphique.
`lepton generate` réécrit tout l'espace : la position du réglage ne dépend que de lepton, et le diff
doit être le même. Le diff est comparé sur les seules lignes `<` et `>` (numéros de ligne exclus).

### 1.4 Consigne

`consignes/ep-10-debian.md` : §0 préalable, §1 objet, §2 périmètre et formes, §3 communication
(`REP10-1`), §4 variables, §5 vérifications (C1), §6 installation (C1 ; C4 « après installation »),
§7 pytest et H15 (C3), §8 npm (C5), §9 H14 dans VSCodium (C2 ; C4 « après lancement »), §10 critères,
rapport et push, §11 nettoyage (C6). Ordre imposé par C4 : aucun lancement de VSCodium entre le §6 et
le geste (a) du §9. Seule commande à invite de la VM : le push final.

## 2. PA-E20 — questions (à trancher par l'utilisateur)

Propositions pour les `<À CONFIRMER>` du fichier d'étape :

1. **Têtes publiées** : `ep-8-mac/ls-remote.sh` réutilisé tel quel, relevé Mac
   `ep-10-mac/ls-remote-mac.txt`. **(recommandé)**
2. **Options d'`install-vscodium.sh`** : `--skip-toolchain` seul. La chaîne et scion 0.6.4.0 sont
   installés depuis EP-8 ; l'option évite `install-debian.sh` (APT, `sudo`) et `--lepton-clone`.
   Attendus : `0.6.0 → 0.6.1`, lepton « déjà installé, identique aux sources », `changements 1`.
   **(recommandé)** Variante : forme d'EP-8 (`--lepton-clone ~/lepton-tools-dev/lepton-noyau`),
   qui rejoue `install-debian.sh`.
3. **Rootstock de l'essai H14** : copie par `tar` de `$U` (`essais/env-28-debian`, regreffé en
   EP-8, fichier de poste sans carte) dans `essais/ep-10-essai/rs`, régénérée avant le relevé.
   **(recommandé)**
4. **Rejeu en `LC_ALL=C`** : `env LC_ALL=C ~/lepton-tools-dev/venv-test/bin/pytest … tests/test_comparer_releves.py`,
   lancé par la session (hors règle, classifieur) ; en cas de refus, l'utilisateur lance la même
   ligne. **(recommandé)** Variante : lancé d'emblée par l'utilisateur.
5. **`npm ci`** : Node.js absent en EP-8 ; s'il l'est toujours, C5 sans objet, rien n'est installé.
   S'il est présent : `npm ci` admis (télécharge `devDependencies` dans `extension/node_modules/`,
   ignoré par git). **(recommandé)** Variante : non admis, C5 « Node.js présent, tests non lancés ».
6. **Branches du clone VM** : `espace-projet/ep-8-debian` et `main` locales laissées en l'état ; le
   §0 crée `espace-projet/ep-10` depuis `origin`. **(recommandé)**
7. **Nettoyage (C6)** : `essais/ep-10-essai`, `~/tmp-pytest/ep-10`, `~/tmp-pytest/ep-10-c` supprimés
   par `supprimer-essai.sh` après le push ; journaux `~/ep-10-journaux` conservés, comme
   `~/ep-8-journaux` (hors des cibles de l'enveloppe) ; `$U`, `$E13`, `$R53`, `$C5` conservés.
   **(recommandé)** Variante : journaux sous `essais/ep-10-essai/journaux`, supprimés avec l'essai
   (pièces copiées au rapport avant).
8. **Essai Mac** : `essais/ep-10-mac` (copie de `~/lepton`, attendus de C2) et
   `~/tmp-pytest/ep-10-mac`, `~/tmp-pytest/ep-10-mac-c` supprimés par `supprimer-essai.sh` en fin
   d'étape. **(recommandé)**

Puis : consigne validée (C1 à C6, §0) ; commit ; push d'`espace-projet/ep-10` (PA-P) ; §0 par
l'utilisateur ; envoi de `REP10-1` à la session VM qu'il désigne.

PA-E20 (2026-12-11) : propositions 1 à 8 retenues toutes ; consigne validée ; PA-P : commit et push
d'`espace-projet/ep-10`, envoi de `REP10-1` accordés (`STATUS.md` §Décisions).

## 3. Contrôle du rapport VM (tâche 3)

Fait après `FIN-SUCCÈS REP10-1`, sur les pièces poussées (`origin/espace-projet/ep-10-debian`
3482f33, extraites par `git archive` dans le répertoire temporaire de la session).

| Critère | Contrôle Mac | Résultat |
| --- | --- | --- |
| Périmètre | `git diff --name-only 80a397d origin/espace-projet/ep-10-debian` | 19 fichiers, tous sous `rapports/ep-10-debian*` ; aucun autre changement |
| C1 | `5-ls-remote.txt` contre `ep-10-mac/ls-remote-mac.txt` ; `6-install-vscodium.log` | identiques ; `sautée (--skip-toolchain)`, scion « déjà installé », `0.6.0 → 0.6.1`, `code=0` ; lepton réinstallé (`installed package lepton 0.5.1`), `changements 2` (§3.0) |
| C2 | `9-generate.log` ; `9-espace-diff.txt` contre `attendu/c2-espace-diff.txt` | `code=0`, `adapter serial EP10-ESSAI` sur les 10 configurations ; 144 `<` / 21 `>` des deux côtés ; lignes changées identiques en multiensemble ; lignes `>` dans le même ordre ; lignes `<` réparties autrement entre blocs (GNU diff contre diff de macOS, lignes répétées) : écart de forme de la consigne, contenu conforme |
| C3 | `7-pytest.xml`, `7-pytest-c.xml` ; `7-h15*.out` contre `attendu/h15-cas-reel.out` | 702 / 0 / 0 / 0 et **mêmes 702 tests (noms) que le Mac** ; 16 / 0 en `C` ; `code=1` ×2 ; sorties identiques à l'octet ×2 |
| C4 | `6-extensions-apres-installation.txt`, `9-extensions-apres-lancement.txt` | 0.6.0 et 0.6.1, puis 0.6.1 seul |
| C5 | `8-npm-test.log` | 35 / 35, `code=0` (Node v20.19.2) |
| C6 | `FIN-SUCCÈS` (le rapport n'est pas amendé) | 3 cibles supprimées par l'enveloppe, absence vérifiée par la VM |
| Décisions | `10-decisions.tsv` | 29 commandes, toutes `accept` (relevé fait avant le commit : push et nettoyage hors relevé, donnés par le `FIN-*` : push `user_temporary`, nettoyage par la règle `allow`) |

Conclusion : `FIN-SUCCÈS REP10-1` vérifié ; C1 à C6 conformes, avec les écarts 1 à 7 du rapport VM
(§8), dont aucun ne touche une preuve. Aucune invite du Mac pendant l'ordre.

Points pour le PA-E21 (écartés, à classer) : (a) lecture de la version de lepton par
`install-vscodium.sh` (§3.0) ; (b) `@vscode/vsce` 4.0.0 et `@azure/*` exigent Node ≥ 22, Debian 13
fournit Node 20 (11 `EBADENGINE`) : construction du `.vsix` sur Debian non essayée ; `npm audit` :
4 vulnérabilités dans les dépendances de développement. Leçons pour une consigne future (pas de
ligne au hors-plan) : comparer deux sorties de `diff` sur des hôtes différents par le contenu, pas
par les blocs ; `grep` sur `ls -la` attrape le propriétaire.

### 3.0 Écart du §6 : lepton réinstallé (cause trouvée au Mac)

`install-vscodium.sh`, `installer_lepton()`, lit la version attendue par
`sed -n 's/^__version__ *= *"\(.*\)"/\1/p' lepton/__init__.py`. La ligne porte un commentaire
(`__version__ = "0.5.1"   # EP-7 : …`) : `sed` ne remplace que la partie reconnue et garde le reste,
d'où `attendue` = `0.5.1   # EP-7 : …`. La comparaison avec `lepton --version` (`lepton 0.5.1`)
échoue toujours : lepton est réinstallé à chaque passage, sans message « déjà installé » ni
« différent des sources ». Reproduit au Mac (lecture seule). Effet : réinstallation à l'identique
(même version, 20 modules = dépôt), `changements` compté en trop (EP-8 : `changements 2`, même cause).
Défaut de lepton-tools, hors du périmètre d'EP-10 (aucun développement) : à présenter au PA-E21 comme
point écarté (hors plan ; pas de ticket, lepton-tools n'est pas un greffon).

## 5. Clôture (PA-E21)

PA-E21 (2026-12-11), recommandations retenues :
- fusion d'`espace-projet/ep-10-debian` (3482f33) dans `espace-projet/ep-10` en avance rapide ; commit
  de fin de session ; fusion `--no-ff` dans `main` ; push de `main` et d'`espace-projet/ep-10` (PA-P) ;
- essais Mac (`essais/ep-10-mac` 617 Mo, `~/tmp-pytest/ep-10-mac` 384 Mo, `~/tmp-pytest/ep-10-mac-c`)
  supprimés par `scripts/supprimer-essai.sh` (à blanc puis réel, rc 0 ; absence vérifiée) ;
- hors-plan : H17 fait ; H18 (§3.0) et H19 (Node ≥ 22 pour `vsce`, `npm audit`) ajoutés, hors plan ;
  H1 à H7, H10, H11, H13 gardés tels quels ; fin du plan.

## 4. Journal des messages (§2bis)

| ID | Type | Date | Sens | Résumé | Remis |
| --- | --- | --- | --- | --- | --- |
| REP10-1 | ORDRE | 2026-12-11 17:18 | Mac → VM (`debian-linux-vm` [bda987]) | consigne `consignes/ep-10-debian.md` (80a397d, sha256 `5c2ce5ad…7ada`), texte inclus | envoi réussi (non confirmé lu) |
| REP10-1 | ACCUSÉ | 2026-12-11 17:19 | VM (`debian-linux-vm` [45c574]) → Mac | §5 conforme (empreintes, variables, versions, têtes = Mac ; extension 0.6.0 seule) ; Node.js v20.19.2 présent (C5 s'applique) ; écart 1 : session ouverte à 16:15, avant le switch (17:14) ; seul `.claude/skills/lepton-cibles/SKILL.md` diffère entre `ep-8-debian` et `ep-10` ; attend la décision avant le §6 | reçu |
| REP10-1 | AVANCEMENT | 2026-12-11 17:20 | Mac → VM | décision de l'utilisateur sur l'écart 1 : (a) poursuivre ; Node.js présent : §8 s'applique | envoyé (remise non confirmée) |
| REP10-1 | AVANCEMENT | 2026-12-11 17:20 | VM → Mac | décision (a) reçue ; §6 lancé (`install-vscodium.sh --skip-toolchain`) | reçu |
| REP10-1 | AVANCEMENT | 2026-12-11 17:21 | VM → Mac | §6 code 0, `0.6.0 → 0.6.1` ; C4 après installation : 0.6.0 et 0.6.1 présents, `extensions.json` 0.6.1 ; écart : lepton réinstallé par pipx (0.5.1, 20 modules = dépôt), `changements 2` ; passe au §7 | reçu |
| REP10-1 | AVANCEMENT | 2026-12-11 17:21 | Mac → VM | cause de la réinstallation de lepton (version lue par `sed` avec le commentaire) ; écart à consigner, sans correction ; décision au PA-E21 | envoyé (remise non confirmée) |
| REP10-1 | AVANCEMENT | 2026-12-11 17:26 | VM → Mac | §7 (C3) conforme : pytest 702 (comptes par module = Mac), `LC_ALL=C` 16, cas réel code 1, stderr vide, `cmp` = Mac ×2, UTF-8 valide ; rejeu `LC_ALL=C` lancé avec `cd … &&` en tête (forme, consignée) ; §8 lancé | reçu |
| REP10-1 | AVANCEMENT | 2026-12-11 17:27 | VM → Mac | §8 (C5) conforme : Node v20.19.2, npm 9.2.0 ; `npm ci` et `npm test` code 0, 35/35 ; 11 avertissements EBADENGINE (`@vscode/vsce` 4.0.0 et `@azure/*` exigent node ≥ 22) ; `npm audit` 4 vulnérabilités, sans action ; §9.1 lancé | reçu |
| REP10-1 | AVANCEMENT | 2026-12-11 17:27 | VM → Mac | §9.1 conforme (copie, `generate` code 0, poste sans carte, comptes 0/20/20/10, réglage utilisateur absent, 0.6.0 et 0.6.1 présents, `pgrep=1`) ; gestes (a) à (e) demandés à l'utilisateur | reçu |
| REP10-1 | AVANCEMENT | 2026-12-11 17:42 | VM → Mac | §9 terminé : C2 (relevés de l'utilisateur conformes ; après `generate` 1/20/0/0/0, 144 `<` / 21 `>`) et C4 (0.6.1 seul après lancement) atteints ; écarts de forme : comparaison des lignes `[<>]` en échec (découpage des blocs propre à GNU diff contre diff de macOS, lignes triées identiques) ; `grep -i lepton` sur `ls -la` retient tout (propriétaire `lepton-user`) ; passe au §10 | reçu |
| REP10-1 | AVANCEMENT | 2026-12-11 18:31 | VM → Mac | À CONFIRMER : `git push origin espace-projet/ep-10-debian` (accord de l'utilisateur, PA-P) ; rapport 3482f33 (depuis 80a397d), 17 pièces ; C1 à C5 atteints ; écarts 1 à 7 ; puis §11 et `FIN-*` | reçu |
| REP10-1 | FIN-SUCCÈS | 2026-12-11 18:32 | VM → Mac | C1 à C6 atteints ; rapport 3482f33 poussé sur `espace-projet/ep-10-debian` ; nettoyage fait (3 cibles, rc 0) ; écarts 1 à 7 | reçu |
