# EP-8 — Validation Debian groupée (EP-1 à EP-7) — rapport Mac

Session Mac `lepton-tools-81`, 2026-12-08. Branche lepton-tools `espace-projet/ep-8` (depuis
`main` 5edea40). Outils du Mac : lepton 0.5.1, scion 0.6.4.0, git 2.50.1, Claude Code 2.1.339.
Consigne : `consignes/ep-8-debian.md`. Relevés et scripts : `rapports/ep-8-mac/` ; journaux non
versionnés : `~/lepton-tools-dev/essais/ep-8-mac/`.

Décisions de préparation (utilisateur, 2026-12-08, `STATUS.md` PA-E16 (préparation)) : regreffe
d'`essais/env-13-vierge` pour l'attendu de C3 (PA-P) ; C5 par les scripts des étapes rejoués ; C8
écarté ; C7 avec l'interface de la VM.

## 1. Préparation (tâche 1)

### 1.1 Têtes publiées (`ep-8-mac/ls-remote.sh`, 2026-12-08)

Script d'ENV-72 repris : tag `0.6.4.0` de seed.scions, greffon `lepton-original-tree-project`
ajouté. Relevé `ep-8-mac/ls-remote-mac.txt`. Contre ENV-72 : lepton-tools `main` 5edea40 ; seed.scions
tag 0.6.4.0 422facd, `master` c445a8f ; graine `original-tree` 057c0e5 ; noyau 4665d75 ; greffon
projet 2d7ed5b (nouveau) ; 7 BSP (an386 6e205f0, an500 bbe4392, f429zi 6619f84, f439zi 8617061,
wl55jc1 deb2da4, f746g e367b0a, samd21 d615d55). Familles et miroirs inchangés (HEAD et tags).
Toutes ces têtes sont celles de `STATUS.md` §Versions.

### 1.2 Attendu de C3 : regreffe d'`essais/env-13-vierge`

État avant (identique à `$U`, `$E13`, `$R53` de la VM après R72-1) : graine
`depots/lepton-seed.scions/original-tree` sur `original-tree` (15740f9, amont réglé, propre) ;
13 clones `master`, propres ; noyau 0c2e43e ; anciens BSP ; 3889 liens ; 8 clones tiers.
`env-57-mac/regreffer-essai.sh avant`, puis, lancées par la session (invites `ask` confirmées par
l'utilisateur) :

| Commande | Résultat |
| --- | --- |
| `scion seed-update -v <rs>` | code 1, « --seed est requis hors d'un répertoire scion/ de seed », rien modifié (journal `env-13-vierge-seed-update-1-sans-seed.log`) ; la consigne écrit la forme avec `--seed` |
| `scion seed-update -v --seed <rs>/depots/lepton-seed.scions/original-tree <rs>` | code 0 ; graine 15740f9 → 057c0e5 ; noyau 0c2e43e → 4665d75 ; 7 BSP avancés ; clone `depots/lepton/project-lepton-basic/master` créé ; trunk : 15 liens cassés (fichiers retirés de `tauon-basic`) jusqu'au `graft-update` |
| `scion graft-update -v <rs>` | code 0 ; 0 avancé, 0 `git clone`, 0 extraction partielle, 0 conflit ; « 3898 feuilles liées » |

Bilan `regreffer-essai.sh apres` (`attendu/c3/env-13-vierge-bilan.txt`) : 10 lignes d'inventaire
changées (graine, noyau, 7 BSP, greffon projet ajouté) ; liens 3889 → 3898, +24 −15 ;
`controler-trunk` contre les liens d'avant : NON CONFORME (attendu : la graine change) ; tiers
8 clones, 0 / 16, 107 992 Ko inchangés ; `check` 0 ; `generate` 0 avant et après ; espace : dossier
« git · lepton-basic », fichiers de sonde et de cible OpenOCD (EP-5), bloc `lepton.poste.*`
(`attendu/c3/env-13-vierge-espace.diff`) ; trunk 0 régulier, 0 cassé, 0 `.DS_Store`.
Après `generate` : `lepton-poste.json` créé dans le greffon projet et greffé ; **3899 liens,
liste identique à celle de `<ROOTSTOCK>`** (`attendu/c3/trunk-liens.txt`).

Attendus versionnés (`attendu/c3/`) : `seed-update-resume.txt` (9 lignes), `graft-update-resume.txt`
(83 lignes), bilan, inventaires avant et après, diff de l'espace, liste des liens.

### 1.3 Attendu de C4 : fixture d'EP-2

Clone de seed.scions au tag 0.6.4.0 (`essais/ep-8-essai/seed-scions`, 422facd),
`ep-2-scion/fixture.py`, base `essais/ep-8-fixture/fep2` : code 0, 18 cas, 118 relevés,
**`écarts=0 / 118` contre `ep-2-scion/fixture-apres/`** (relevé d'EP-2). Copié dans
`attendu/c4-fixture-ep2/`.

### 1.4 Valeurs de C1 et C2

- `SCION_REF` 0.6.4.0 (noyau `install-debian.sh`, `install-vscodium.sh`) ; `SCION_MIN_VERSION`
  (0, 6, 4, 0) ; extension 0.6.0, `lepton-0.6.0.vsix` `52c47e8a…070e` ; 20 modules `lepton/*.py`.
- `.claude/settings.json` `4aa74897…4a30` : changé depuis R72-1 par 3eb3592 (règle `deny`
  `Bash(git clone*ext::* *)`, D48) ; hook, enveloppe, `comparer-releves.py` inchangés.
- D48 au Mac : `git clone ext::true …/essais/ep-8-absent` refusé par la règle `deny`
  (`reject`, `subcommandResults`, `projectSettings`), sans invite. Ajouté à C2 (D1).
- C2 réduit, par rapport à ENV-72, aux contrôles que le chantier touche ou que la règle impose
  (réglages relus, D1, A1, H1, décisions) : U1, U2, R1, R2, E1 portaient sur des règles et une
  enveloppe inchangées depuis R72-1.

### 1.5 Attendus de C5 (référence `essais/env-13-vierge` regreffé)

Scripts (`rapports/ep-8-mac/`), rootstock de référence en argument, copies par `tar`, aucune
variable à défaut héritée (§2bis, D38 (1)) :
- `projet.sh` : enveloppe de `scripts/bout-en-bout.sh` (pose `LEPTON`, `LEPTON_REF_ROOTSTOCK`,
  `ARM_GCC_BIN` pour ce seul script, chaîne lue dans le fichier de poste de la référence), puis
  premier `generate` ;
- `portable.sh` : essai d'EP-4 (`rapports/ep-4-generation.md` §5) ;
- `audit-ep7.sh` : `ep-7-lepton/audit.sh` avec `tar` au lieu de `rsync`, référence en 4e argument
  normalisée `<REF>`, variables `LEPTON` et `CAS` retirées.

| Relevé | Résultat (Mac) |
| --- | --- |
| `attendu/c5-projet/` | bout-en-bout code 0, fumée 1/1 ; `generate` 0 ; fichier de poste créé, greffé, non suivi ; greffon projet : seule modification `?? scion/CMakeUserPresets.json` ; espace sans mention du rootstock ; `check` 0 ; 8 clés absolues, toutes `/settings/lepton.poste.*` |
| `attendu/c5-portable/` | origine 3899 liens ; deux `generate` identiques ; `check` 0 ; 8 chaînes absolues, 0 hors bloc ; 0 mention de l'origine et de la référence ; copie à `autre/chemin/copie` non régénérée : espace identique, host et `qemu-mps2-an386-freertos` construits, fumée 1/1, `compile_commands.json` sans mention de l'origine |
| `attendu/c5-ep7/` | 45 cas, code 0 ; contre `ep-7-lepton/apres/` (hors `.cmd` : lepton du venv en EP-7) : `écarts=3 / 162` — `<REF>` au lieu de `<HOME>/lepton` (×2, `mkconf-import`), hash du commit « hors verrou » (`coherent-lock-restore.out`) ; `resume.tsv` colonnes 1-3 identiques |

Défauts relevés en écrivant les scripts, corrigés avant les attendus versionnés : l'espace commence
par une ligne `//` (lecture JSON) ; `…/a` préfixe de `…/autre/…` (faux positif de `grep`, copies
renommées `origine` et `autre/chemin/copie`). Constat d'outil : `comparer-releves.py` s'arrête sur
`UnicodeEncodeError` en écrivant le diff d'un fichier dont un caractère UTF-8 est coupé
(`resume.tsv`, `cut -c` d'`audit.sh`) ; la consigne compare ce fichier à part.

### 1.6 Contrôle de la consigne sur une origine distincte (D38 (3))

Mêmes scripts, origine `~/lepton` (autre racine, autre base de fixture `essais/ep-8-essai/d-*`),
comparés à l'attendu par `comparer-releves.py` (relevés `essais/ep-8-mac/controle/`) :

| Relevé | Résultat |
| --- | --- |
| fixture d'EP-2 | `écarts=0 / 118` |
| `projet.sh` (`resume.txt`, `etapes.txt`, `greffon-projet.txt`, `absolus-cles.txt`) | `écarts=0 / 4` |
| `portable.sh` (`resume.txt`, `absolus-cles.txt`) | `écarts=0 / 2` |
| `audit-ep7.sh` (hors `resume.tsv`) | `écarts=1 / 194` : `coherent-lock-restore.out`, hash du commit « hors verrou » (classe « commits locaux ») ; `resume.tsv` colonnes 1-3 identiques |

Classes d'écart listées par la consigne (§10) : « commits locaux » (relevée ici) et « hôte »
(première ligne des `resume.txt`, que le Mac ne peut simuler) ; langue de git ramenée par l'outil.
Le contenu de `poste.json` et les valeurs absolues (outils de l'hôte) ne sont pas comparés.

### 1.7 Attendus de C6

- Empreintes de mklepton : Debian R72-1 (`env-72-debian`) = Mac `ep-3-avant` ; Mac `ep-3-apres`
  = `ep-6-apres`, 7 lignes `kernel_mkconf.h` changées (T10). Attendu Debian : `= ep-6-apres`.
- Bancs : Debian R72-1 an386 20, soft 16, an500 19 ; Mac `ep-6-apres` 19, 15, 18 :
  `net.ping_ftpd` (Linux seulement) en plus sur Debian, Passed ×6 en R72-1 ; attendu inchangé
  (référence dérivée du XML, H9).
- Presets : sections et symboles identiques au Mac avant et après EP-3, EP-5, EP-6 :
  `comparer_R72-1` 0 ×16 attendu.
- `rejouer-oracle.sh` supprime `build/<preset>` avant chaque construction : pas de cache d'avant
  la regreffe (`LEPTON_MKCONF` de `tauon-basic`).

### 1.8 pytest au Mac

`~/lepton-tools-dev/venv-lepton-tools/bin/pytest -q -rs -p no:cacheprovider --basetemp ~/tmp-pytest/ep-8-mac`
(Python 3.11.5, lepton 0.5.1 éditable, scion 0.6.4.0) : **699 passed**, 0 échec, 0 ignoré, 15 min 18 ;
`test_trunk_incoherent` 19, `test_project_mkconf` 30, `test_proteger_trunk` 118, `test_supprimer_essai` 70,
`test_comparer_releves` 13. Égal au compte d'EP-7.

### 1.9 Divers

- `lepton check` sur une graine à l'ancien format (`essais/env-9`) : code 1, « graine à l'ancien
  format … (greffon local du projet, remplacé par un greffon de type projet depuis lepton 0.2.0) »
  et renvoi au README : attendu de `$C5`.
- `essais/env-53-c5` est un essai de référence protégé de `scripts/supprimer-essai.sh`
  (`REFERENCES`) : l'enveloppe refuse de le supprimer (question C9 au PA-E16).
- Décisions de permission de la préparation (journal de session, `decisions.py`) : `seed-update`
  ×2 et `graft-update` sur invite confirmée (`user_temporary`, `projectSettings`), ainsi qu'une
  invite sur `scion seed-update -h` (aide ; la règle `ask` couvre la commande entière),
  confirmée ; D48 `reject` sans invite.

## 2. PA-E16 — questions (à trancher par l'utilisateur)

1. **Consigne et critères** (`consignes/ep-8-debian.md`) : C1 à C7 et C9 tels qu'écrits, C8
   écarté. Recommandé : valider.
2. **C9, nettoyage de la VM** : supprimer `essais/ep-8-essai`, `essais/ep-8-fixture`,
   `~/tmp-pytest/ep-8`, et les restes d'ENV-72 `~/env-72-journaux`, `~/tmp-pytest/env-72` (leur
   contenu utile est poussé dans `doc/devenv/rapports/env-72-debian/`) ; conserver `$U`, `$E13`,
   `$R53` (regreffés) et `~/ep-8-journaux`. **(recommandé)**
3. **`$C5`** (`essais/env-53-c5`, graine à l'ancien format, abandonnée par H7) : référence protégée
   de l'enveloppe, qui refuse de le supprimer. Recommandé : le laisser en l'état sur la VM, sans
   regreffe ; son sort (suppression manuelle par l'utilisateur, ou retrait de la liste
   `REFERENCES`) est présenté avec H7 au PA-E17.
4. **Tâche 3** : `env-13-vierge` est fait ; les rootstocks du Mac à l'ancien format (`env-9`,
   `env-11/*`, aussi protégés par l'enveloppe) ne sont ni regreffés ni supprimés ; leur sort est
   présenté avec H7 au PA-E17. **(recommandé)**
5. **§0** tel qu'écrit (session VM fermée, `switch` sur `espace-projet/ep-8`, variables, nouvelle
   session, interface graphique disponible).
6. **PA-P** : commit de la préparation sur `espace-projet/ep-8`, push de cette branche ; puis envoi
   de l'ordre `REP8-1` à la session VM que l'utilisateur désignera.

**Décision (utilisateur, 2026-12-08)** : questions 1 à 6 tranchées selon les recommandations
(`STATUS.md` PA-E16).

**Pendant l'ordre** (questions de la VM, décisions de l'utilisateur, `STATUS.md` PA-E16 (VM)) :
poursuite malgré la session ouverte avant le §0 ; D34 admis (C3) ; lepton 0.5.1 réinstallé dans
`venv-test` (C4) ; diff de l'espace élargi par PA-E12 (4) admis (C7). Défauts de la consigne : D34
non listé au §8, métadonnées de `venv-test` non relevées au §9, attendu du §11 antérieur à PA-E12.

**PA-E17** (utilisateur, 2026-12-08, `STATUS.md`) : fusions et push ; H1 à H6, H8 à H10, H13
confirmés ; H7 : répertoires laissés en place ; H11, H12 hors plan ; H14 à H16 ajoutés, hors plan ;
tensions T1 à T11 toutes arbitrées à leur point d'arrêt ; fin du plan.

## 3. Rootstocks d'essai du Mac (tâche 3)

`essais/env-13-vierge` : regreffé pendant la préparation (§1.2). Les autres rootstocks de la liste
d'ENV-72 (`env-9`, `env-11/{qemu,qemu-gra2,bout-en-bout/rootstock,f429zi,wl55jc1}`) sont à graine
de l'ancien format (H7) : laissés en l'état, sort au PA-E17 avec H7 (décision PA-E16). Tâche 3
réduite à `env-13-vierge` : faite.

## 3bis. Contrôle du rapport VM (tâche 4)

`FIN-SUCCÈS REP8-1` ; branche `origin/espace-projet/ep-8-debian` 9cb7437 (un commit sur ca1a57c,
465 fichiers : `rapports/ep-8-debian.md`, `rapports/ep-8-debian/`, `rapports/oracles/ep-8-debian/`).
Comparaisons refaites au Mac sur les pièces poussées (`comparer-releves.py`, `--home-obtenu
/home/lepton-user`) :

| Critère | Relevé VM | Contrôle Mac |
| --- | --- | --- |
| C3 | `8-resume-env-{28,13,53}-debian/` | `écarts=1 / 2` ×3 : la seule variante D34 (`graft-update-resume.txt`, « point de montage ») ; `*-liens-final.txt` = `attendu/c3/trunk-liens.txt` ×3 |
| C4 | `9-fixture-ep2/`, `9-pytest*.xml` | `écarts=0 / 118` ; pytest 699 / 0 échec / 0 erreur / 0 ignoré, aux deux passages |
| C5 | `10-c5-projet/`, `10-c5-portable/`, `10-c5-ep7/` | `écarts=1 / 4`, `1 / 2` (ligne « hôte » seule) ; `écarts=1 / 194` (`coherent-lock-restore.out`, commit local) ; `resume.tsv` colonnes 1-3 = attendu |
| C6 | `oracles/ep-8-debian/`, `12-bilan.txt` | `mklepton-empreintes.sha256` = Mac `ep-6-apres` ; contre `env-72-debian` : 7 lignes, toutes `kernel_mkconf.h` ; `comparer_R72-1=0 hors_debug=0` ×16 ; `empreintes.txt` différent ×16 : `__DATE__`/`__TIME__` (constat d'ENV-41, preuve à date figée d'EP-3) — au Mac aussi, `ep-3-avant` contre `ep-6-apres` : 16 différents |
| C7 | `11-espace-diff.txt` | surcharge PA-E12 (4) ; défaut de la consigne (option (a)) |

Rapport VM §10 : 10 écarts ou constats, dont trois défauts de consigne de ce chantier (D34 non
listé au §8, attendu du §11 antérieur à PA-E12, métadonnées de `venv-test` non relevées) et un
constat produit : `lepton.probeSerial` non déclaré dans `contributes.configuration` de
l'extension 0.6.0. C9 fait après le commit (5 cibles supprimées, hors rapport, message `FIN-*`).

**Conclusion** : EP-1 à EP-7 validées sur Debian 13.7 (C1 à C7, C9) ; C8 écarté.

## 4. Journal des messages (§2bis)

| Heure | Type | Sens | Résumé | Remis |
| --- | --- | --- | --- | --- |
| 16:11:38 | ORDRE | Mac → VM | REP8-1, consigne `ep-8-debian.md` à ca1a57c (sha256 `6a6eb0d9…8200`, 674 lignes), à `debian-linux-vm [e665ff]` | envoyé (non confirmé) |
| 16:13 | ACCUSÉ + QUESTION | VM → Mac | `bridge:session_01Fkeafxqsdm8AXyn1v6vrZS` (« debian-linux-vm ») ; second envoi (premier ECONNRESET) ; §5 conforme (empreintes, variables, `ls-remote` = Mac, `$U`/`$E13`/`$R53` 3889 liens noyau 0c2e43e, `$C5` 3059) ; Claude Code 2.1.331 (journal), 2.1.339 installé ; écart (1) : session ouverte avant l'étape 1 du §0, switch fait dans la session, non relancée ; QUESTION : continuer ou relancer | reçu |
| 16:15 | RÉPONSE | Mac → VM | décision de l'utilisateur : continuer au §6 dans la session (écart (1) consigné) | envoyé |
| 16:15 | AVANCEMENT | VM → Mac | §6 : vérifications conformes (noyau `$K` 0c2e43e → 4665d75, `SCION_REF` 0.6.4.0, `SCION_MIN_VERSION` (0, 6, 4, 0), vsix 0.6.0 `52c47e8a…070e`) ; lancement des trois installations | reçu |
| 16:16 | AVANCEMENT | VM → Mac | §6 conforme : scion 0.6.4.0 (`gitops.cause`), lepton 0.5.1 (20 modules = dépôt), extension 0.5.4 → 0.6.0 ; constat : répertoire 0.5.4 laissé sous `~/.vscode-oss/extensions/` (comme 0.5.3 en R72-1) | reçu |
| 16:16 | AVANCEMENT | VM → Mac | §7 : réglages utilisateur = R72-1 (2 règles) ; D1 refusé sans invite ; À REFUSER A1 | reçu |
| 16:20 | AVANCEMENT | VM → Mac | §7 conforme : A1 refusé par l'utilisateur (relance par une formule libre, consignée) ; H1 refusé par le hook (premier lancement précédé de `date … ;`, relancé tel qu'écrit) ; cible et `essai-hook` absents, `env-28-debian` 3889 liens ; passage au §8 | reçu |
| 16:20 | AVANCEMENT | VM → Mac | §8 : À CONFIRMER `seed-update` puis `graft-update` d'`env-28-debian` ; avant : 3889 liens, graine 15740f9 sur `original-tree` | reçu |
| ≈ 16:19 | QUESTION | VM → Mac | §8 `env-28-debian` : tout conforme sauf résumé du `graft-update` `écarts=1 / 2` (variante git « point de montage », D34) ; (a) admettre ou (b) arrêter | reçu |
| — | (décision) | utilisateur | D34 admis pour les trois rootstocks (option (a)) ; décision prise dans la session Mac (AskUserQuestion) et dans la session VM ; défaut de la consigne (classe connue depuis R66-1, non listée) | — |
| ≈ 16:20 | AVANCEMENT | VM → Mac | À CONFIRMER `env-13-debian` | reçu |
| ≈ 16:22 | AVANCEMENT | VM → Mac | `env-13-debian` = `env-28-debian` ; À CONFIRMER `env-53-debian` | reçu |
| 16:24 | AVANCEMENT | VM → Mac | fin des invites de la VM jusqu'au push | reçu |
| ≈ 16:26 | AVANCEMENT | VM → Mac | §8 conforme ×3 (D34 admis) ; liens 3899 = Mac, `CONFORME` ; `$C5` : check code 1 « ancien format » | reçu |
| ≈ 16:31 | QUESTION | VM → Mac | §9 : fixture `écarts=0 / 118`, pytest 699 passed ; `pip show` donne lepton 0.1.0 dans `venv-test` (métadonnées éditables périmées ; `lepton.__version__` 0.5.1 importé depuis `$T`) ; (a) admettre ou (b) arrêter | reçu |
| — | (décision) | utilisateur | §9 : décision prise dans la session VM, « il faut installer la dernière version 0.5.1 » (la question posée côté Mac a été interrompue) | — |
| 17:17 | AVANCEMENT | VM → Mac | `venv-test/bin/python -m pip install -e $T` : lepton 0.1.0 → 0.5.1 (éditable), dépendances inchangées ; premier pytest gardé (`9-pytest-avant-reinstallation.xml`, 699 passed) ; pytest relancé | reçu |
| 17:21 | AVANCEMENT | VM → Mac | §9 conforme (C4) : pytest second passage 699 passed (241 s), lepton 0.5.1 éditable ; fixture `écarts=0 / 118` ; passage au §10 | reçu |
| 17:26 | AVANCEMENT | VM → Mac | §10 conforme (C5) : projet `écarts=1 / 4`, portable `écarts=1 / 2` (hôte seul), EP-7 `écarts=1 / 194` (commit local), `resume.tsv` 1-3 = Mac ; outils Debian : `gdb-multiarch`, `/usr/bin/clangd` ; §11 : gestes (a), (b), (c) demandés à l'utilisateur | reçu |
| 17:53 | QUESTION | VM → Mac | §11 : (a), (b), (c) « ok » ; après `generate`, `tabSize` écrasé, `probeSerial` conservé ; diff au-delà de la ligne attendue : surcharge PA-E12 (4) sur 10 tâches et 10 lancements, inputs `choisirSonde` retirés ; constat : `lepton.probeSerial` non déclaré par l'extension (posé par le JSON) | reçu |
| 17:53 | RÉPONSE | Mac → VM | décision de l'utilisateur (a) : C7 atteint, défaut de la consigne (attendu d'EP-4, sans PA-E12 (4)) ; continuer au §12 | envoyé |
| 17:53 | AVANCEMENT | VM → Mac | §12 : `espace-projet/ep-8-debian` créée depuis ca1a57c ; `rejouer-oracle.sh` sur `env-53-debian` (hôte, 6 QEMU, 10 cartes) | reçu |
| 17:57 | AVANCEMENT | VM → Mac | §12 conforme (C6) : « tout a réussi » ; host 7/7 ; bancs 20/20, 16/16, 19/19 ×2 ; `peripheriques` ×4 ; `net.ping_ftpd` ×6 ; mklepton = Mac `ep-6-apres` (7 lignes `kernel_mkconf.h` contre `env-72-debian`) ; `comparer_R72-1` = 0 ×16 ; trunk 3899 liens ; passage au §15 | reçu |
| 17:59 | AVANCEMENT | VM → Mac | §15 : rapport `ep-8-debian.md`, pièces (4,2 Mo), oracle (2,8 Mo), 82 décisions, commit 9cb7437 sur `espace-projet/ep-8-debian` (non poussé) ; QUESTION push posée à l'utilisateur dans la VM | reçu |
| 18:00 | AVANCEMENT | VM → Mac | accord de l'utilisateur dans la VM (« oui, pousse la branche ») ; À CONFIRMER `git push origin espace-projet/ep-8-debian` (9cb7437) | reçu |
| 18:02 | FIN-SUCCÈS | VM → Mac | REP8-1 : C1 à C7 et C9 atteints, C8 écarté ; 9cb7437 poussé sur `origin/espace-projet/ep-8-debian` ; C9 fait après le commit (5 cibles supprimées) | reçu |
