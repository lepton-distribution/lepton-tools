# EP-10 — Validation Debian d'EP-9 (H14, H15, H16) — 2026-12-11

Session VM `debian-linux-vm [45c574]`. Ordre `REP10-1`, envoyé par la session Mac
`validate-ep9-debian-vm` (nom affiché « EP-10 », bridge `bridge:session_01Fkeafvw1QQueDWmd9KVBcs`).

- **Consigne** : `doc/espace-projet/consignes/ep-10-debian.md` à 80a397d, 417 lignes, sha256
  `5c2ce5ad…ab37ada` égal à l'ordre ; protocole `doc/devenv/ORCHESTRATION.md` §2bis.
- **Session** : répertoire de travail `/home/lepton-user/lepton-tools-dev/lepton-tools` (`$T`), mode
  auto, Remote Control. Journaux dans `~/ep-10-journaux/` (`$J`). Heures en UTC (heure locale =
  UTC + 1).
- **Rootstock** : `essais/env-28-debian` (`$U`), lu seulement ; copie d'essai `essais/ep-10-essai/rs`
  (`$W/rs`).
- **Variables du §4** : affectées en tête de chaque bloc de relevé qui les cite ; les lancements des
  §6 à §9 sont écrits avec des chemins `~/…` littéraux.

**Résultat.** C1 à C5 sont atteints ; C6 (nettoyage) est donné dans le `FIN-*`, le rapport n'étant
pas amendé (§11). Aucun écart ne met en cause l'extension 0.6.1 ni `comparer-releves.py` :

1. **§0** : la session a été ouverte (16:15 locale) avant l'étape 1 du §0 (switch à 17:14 locale,
   depuis `espace-projet/ep-8-debian`). Seul `.claude/skills/lepton-cibles/SKILL.md` diffère dans la
   configuration chargée ; poursuite décidée par l'utilisateur (réponse du Mac).
2. **§6** : `install-vscodium.sh` a réinstallé lepton 0.5.1 à l'identique (`changements 2`), sans
   ligne « déjà installé ». Cause établie au Mac : la version attendue est lue par `sed` avec le
   commentaire de la ligne `__version__` (défaut du script, décision au PA-E21).
3. **§9** : la comparaison écrite du diff de l'espace avec le Mac ne conclut pas à l'égalité ; les
   lignes changées sont les mêmes, seul le découpage des blocs de `diff` diffère (GNU diffutils 3.10
   sur la VM).

## 1. Hôte, versions et session (§5, §6) — C1

| Élément | Relevé |
| --- | --- |
| Hôte | Linux x86_64, Debian 13.7, noyau 6.12.107+deb13-amd64, utilisateur `lepton-user` |
| Claude Code | journal de session `1040e7a7…jsonl` : `"version":"2.1.345"` (×37, seule version) ; `claude --version` 2.1.345 |
| `CLAUDE_PROJECT_DIR` | vide dans Bash |
| Ouverture de la session | 2026-12-11 16:15:04 locale, sur `espace-projet/ep-8-debian` ; switch vers `espace-projet/ep-10` à 17:14:34 locale, hors session (reflog) ; écart 1 |
| lepton-tools | propre, `espace-projet/ep-10`, 80a397d, à jour avec `origin/espace-projet/ep-10` après `fetch` |
| `.claude/settings.json` | `4aa74897…4a30` (= Mac) |
| `proteger-trunk.py` | `04572df6…6909` (= Mac) |
| `supprimer-essai.sh` | `369dae36…b9c8` (= Mac) |
| `comparer-releves.py` | **`f746c5ee37d06b343cec54486b091ff685ba158c982b75dcae45d0c8296436aa`** (= Mac) |
| `install-vscodium.sh` | `e9246955…30b2` (= Mac) ; `VSCODIUM_VERSION="1.135.06055"` |
| `extension/dist/` | `lepton-0.6.1.vsix` seul, `14ca2ca0…fcf0` (= Mac) ; `package.json` `"version": "0.6.1"` |
| `settings.local.json` | absent (utilisateur et dépôt) |
| `~/.claude/settings.json` | présent, 3880 o, modifié le 8 déc. 18:32 (avant la session) |
| `ls-remote.sh` | « têtes publiées = Mac » — `ep-10-debian/5-ls-remote.txt` |
| git, Python | 2.47.3 ; 3.13.5 |
| scion | 0.6.4.0 (avant et après le §6) |
| lepton | `lepton 0.5.1`, `scion 0.6.4.0 (requis ≥ 0.6.4.0)` ; **20 modules = dépôt** (avant et après le §6) ; `venv-test` : 0.5.1, éditable depuis `$T` |
| codium | 1.135.06055 ; aucun processus `codium` (`pgrep=1`) au §5, au §6 et au §9 |
| Outils | `node` v20.19.2 et `npm` 9.2.0 (/usr/bin) **présents** (absents en EP-8) ; `tar`, `shasum` présents ; `rsync`, `zsh` absents |
| Extensions avant | `lepton-distribution.lepton-0.6.0` seul ; `extensions.json` : 0.6.0 ; pas de `.obsolete` |
| `$U` | présent : `trunk`, `original-tree.code-workspace`, `lepton-poste.json` |
| Espace | `/home` 18 G libres, `/tmp` 688 M |

### Variables d'environnement (D38 (1)) — `ep-10-debian/5-variables.txt`

`LEPTON_EMBOS_ROOT=/home/lepton-user/lepton/third_party/embos/cortexm-gcc/5.20.0.0` (`RTOS.h`
présent) ; `SCION_REF`, `SCION_SPEC`, `LEPTON_CLONE`, `XDG_CONFIG_HOME`, `NM`, `SIZE` absentes ;
`LANG=fr_FR.UTF-8` ; `LC_ALL` absente ; `locale` : `LC_CTYPE="fr_FR.UTF-8"`.

### Installation (§6) — `ep-10-debian/6-install-vscodium.log`

```
  sautée (--skip-toolchain)
== scion 0.6.4.0
  déjà installé (/home/lepton-user/.local/bin/scion)
  … 11 extensions épinglées : déjà installée
== Extension Lepton (/home/lepton-user/lepton-tools-dev/lepton-tools/extension/dist)
  lepton-distribution.lepton : 0.6.0 → 0.6.1
Extension 'lepton-0.6.1.vsix' was successfully installed.
== Réglages utilisateur (…/VSCodium/User/settings.json)
  déjà conformes
== Langue de VSCodium (…/.vscode-oss/argv.json)
  locale fr : déjà réglée
== lepton (/home/lepton-user/lepton-tools-dev/lepton-tools)
installing lepton from spec '/home/lepton-user/lepton-tools-dev/lepton-tools'...
  installed package lepton 0.5.1, installed using Python 3.13.5
  changements  2
code=0
```

La section `lepton` ne contient ni « déjà installé, identique aux sources » ni « différent des
sources » : le test de version d'`installer_lepton()` échoue et `pipx install --force` est lancé
directement (écart 2). Après l'installation : `lepton 0.5.1`, 20 modules = dépôt. Le journal porte
aussi un avertissement Node `DEP0169` (`url.parse()`) lors de l'installation du `.vsix`, sans effet.
`"lepton.probeSerial"` ×1 dans le `package.json` installé.

## 2. Critères (§10)

| Critère | Résultat |
| --- | --- |
| C1 Versions, empreintes | **Atteint.** `ls-remote` = Mac ; empreintes = Mac ; variables = attendu ; scion 0.6.4.0 ; lepton 0.5.1, 20 modules = dépôt ; aucun `codium` ; `install-vscodium.sh --skip-toolchain` code 0, `0.6.0 → 0.6.1`. lepton réinstallé à l'identique (0.5.1), écart 2 |
| C2 H14 | **Atteint.** Réglage proposé dans les onglets *Utilisateur* et *Espace de travail* (libellé « Surcharge de sonde : numéro de série … »), absent de l'onglet *Dossier* ; `a b` refusé avec le message ; `EP10-ESSAI` posé à l'espace ; après `generate` : réglage conservé, 20 `adapter serial EP10-ESSAI`, 0 `lepton.choisirSonde` ; diff : 144 `<`, 21 `>`, mêmes lignes que le Mac, découpage différent (écart 3) |
| C3 H15 | **Atteint.** pytest 702 passed (`test_comparer_releves` 16) ; `LC_ALL=C` 16 passed ; cas réel : `code=1`, stderr vide, sortie = Mac dans les deux locales, UTF-8 valide |
| C4 H16 | **Atteint.** 0.6.0 et 0.6.1 présents après l'installation ; 0.6.1 seul après le premier lancement ; `extensions.json` : 0.6.1 seul |
| C5 npm | **Atteint.** Node v20.19.2 : `npm ci` code 0, `npm test` code 0, 35 tests, 35 pass, 0 fail |
| C6 Nettoyage | Fait après le push ; résultat dans le `FIN-*` (§11 de la consigne) |

## 3. H14 dans VSCodium (§9) — C2

### 3.1 Avant les gestes — `ep-10-debian/9-generate-avant.log`

Copie de `$U` par `tar` (sans `./build`) dans `$W/rs`, puis `lepton generate` : code 0, ligne
« sans carte déclarée (nucleo-f429zi-embos, …, stm32f746g-disco-freertos — 10 configurations) :
sonde choisie au lancement (extension Lepton, commande lepton.choisirSonde) ».

| Relevé | Attendu | VM |
| --- | --- | --- |
| Fichier de poste | `['outils', 'version'] False` | `['outils', 'version'] False` |
| `lepton.probeSerial` | 0 | 0 |
| `adapter serial ${input` | 20 | 20 |
| `choisie au lancement` | 20 | 20 |
| `lepton.choisirSonde` | 10 | 10 |
| réglage utilisateur `probeSerial` | 0 | 0 |
| extensions | 0.6.0 et 0.6.1 | 0.6.0 et 0.6.1 |

### 3.2 Gestes de l'utilisateur (a) à (e)

Réponse de l'utilisateur : « tout est conforme à ce qui était annoncé ». Soit : réglage
`lepton.probeSerial` proposé dans l'onglet *Utilisateur* et dans l'onglet *Espace de travail*,
libellé commençant par « Surcharge de sonde : numéro de série … », aucun onglet *Dossier* ne le
propose ; `a b` dans *Espace de travail* : message « Numéro de série sans espace, guillemet ni barre
oblique inverse. » ; `EP10-ESSAI` : plus de message, onglet *Utilisateur* vide ; VSCodium fermé.
Aucune capture d'écran (aucun écart).

### 3.3 Après — `ep-10-debian/9-generate.log`, `9-espace-diff.txt`

Avant `generate` : `"lepton.probeSerial": "EP10-ESSAI"` en ligne 126 de l'espace ; réglage
utilisateur absent (0). `generate` : code 0, « sonde : adapter serial EP10-ESSAI (lancement et tâche
« flasher » sans carte : nucleo-f429zi-embos, …, stm32f746g-disco-freertos) ».

| Relevé | Attendu | VM |
| --- | --- | --- |
| `"lepton.probeSerial": "EP10-ESSAI"` | 1 | 1 |
| `adapter serial EP10-ESSAI` | 20 | 20 |
| `adapter serial ${input` | 0 | 0 |
| `choisie au lancement` | 0 | 0 |
| `lepton.choisirSonde` | 0 | 0 |
| diff `<` / `>` | 144 / 21 | 144 / 21 |
| `diff de l'espace = Mac` | oui | **non** (écart 3) |

Comparaison écrite (§9.3) : `diff` des lignes `[<>]` de `attendu/c2-espace-diff.txt` et de
`9-espace-diff.txt` : code 1, sortie dans `ep-10-debian/9-espace-diff-cmp.txt`. Les en-têtes de
blocs des deux diffs ne diffèrent que par le découpage des retraits de lignes répétées :

| Mac | VM |
| --- | --- |
| `577,623d567` | `578,624d568` |
| `1386c1330`, `1388,1389d1331` | `1386,1388c1330` |
| `1923,1924d1858`, `1926c1860` | `1924,1926c1860` |
| … (motif analogue pour les autres blocs du même type) | … |

Les autres en-têtes (`90a91`, `203,204c204` … `420,421c412`, `2302,2348d2225`) sont identiques ; les
deux fichiers comparés font 2348 lignes avant et 2225 après. Constat complémentaire, hors forme D27
(indice, non preuve) : les deux suites de lignes `[<>]` triées sont identiques
(`9-espace-diff-cmp-trie.txt`, vide). Cause probable : implémentation de `diff` (VM : GNU diffutils
3.10 ; Mac : `diff` de macOS).

## 4. H15 et pytest (§7) — C3

### 4.1 pytest — `ep-10-debian/7-pytest.xml`, `7-pytest-c.xml`

| Lancement | tests | échecs | erreurs | ignorés | durée |
| --- | --- | --- | --- | --- | --- |
| complet (`fr_FR.UTF-8`) | **702** | 0 | 0 | 0 | 281 s |
| `LC_ALL=C`, `tests/test_comparer_releves.py` | **16** | 0 | 0 | 0 | 0,7 s |

Par module (complet) : `test_trunk_incoherent` 19, `test_project_mkconf` 30, `test_proteger_trunk`
118, `test_supprimer_essai` 70, `test_comparer_releves` 16 (= Mac).

### 4.2 Cas réel — `ep-10-debian/7-h15*.out`, `7-h15*.code`

| Locale | code | stderr | `cmp attendu/h15-cas-reel.out` |
| --- | --- | --- | --- |
| `fr_FR.UTF-8` | `code=1` | 0 o | identique (« cas réel = Mac ») |
| `C` | `code=1` | 0 o | identique (« cas réel C = Mac ») |

21 lignes ; première `resume.tsv	écart`, dernière `écarts=1 / 1` ; une ligne avec `\x` ; sortie en
locale C : UTF-8 valide (`iconv`). lepton-tools propre après le §7.

## 5. H16 (§6, §9) — C4

| Moment | `~/.vscode-oss/extensions/lepton-distribution.lepton-*` | `extensions.json` | `.obsolete` |
| --- | --- | --- | --- |
| avant (§5) | 0.6.0 | 0.6.0 | absent |
| après installation (§6) | **0.6.0 et 0.6.1** | 0.6.1 | absent |
| après le premier lancement (§9) | **0.6.1 seul** | 0.6.1 | absent |

Pièces : `6-extensions-apres-installation.txt` (forme écrite `grep -i lepton`, qui retient toutes
les lignes : propriétaire `lepton-user`), `9-extensions-apres-lancement.txt` (filtrée sur
`lepton-distribution`, écart de forme 6).

## 6. npm test de l'extension (§8) — C5 — `ep-10-debian/8-npm-test.log`

Node v20.19.2, npm 9.2.0 (Mac : Node v22.15.0). `npm ci` : code 0, 122 paquets ; 11 avertissements
`EBADENGINE` (paquets `@azure/*`, `@typespec/ts-http-runtime@0.3.9`, `@vscode/vsce@4.0.0` :
`node >= 22.0.0`) ; `npm audit` : 4 vulnérabilités (2 moderate, 2 high), sans action. `npm test` :
code 0, `# tests 35`, `# pass 35`, `# fail 0`. lepton-tools propre (`node_modules/`, `out/` ignorés).

## 7. Commandes hors règle et décisions — extrait de `ep-10-debian/10-decisions.tsv` (30 lignes, UTC)

| Heure | Message annoncé | Commande | Décision |
| --- | --- | --- | --- |
| 16:18:18 – 16:19:03 | — | lectures du §5 (6 blocs) | `accept classifier` |
| 16:20:57 | AVANCEMENT 16:20:44 | `bash …/install-vscodium.sh --skip-toolchain > … ; echo …` | `accept classifier` |
| 16:26:08 | — | `~/lepton-tools-dev/venv-test/bin/pytest -q -rs …` | `accept subcommandResults` (règle `allow`) |
| 16:26:11 | — | `cd … && env LC_ALL=C …/pytest … tests/test_comparer_releves.py` | `accept classifier` |
| 16:26:16 | — | `cd … && python3 -I scripts/comparer-releves.py …` ×2 (`fr_FR`, `LC_ALL=C`) | `accept classifier` |
| 16:26:37 | AVANCEMENT 16:26:27 | `cd …/extension && npm ci > … ; echo …` | `accept classifier` |
| 16:26:53 | idem | `cd …/extension && npm test > … ; echo …` | `accept classifier` |
| 16:27:10 | AVANCEMENT 16:27:03 | `mkdir -p …/ep-10-essai/rs && tar … \| tar …` | `accept classifier` |
| 16:27:13 | idem | `cd … && lepton generate -C …/ep-10-essai/rs > … ; echo …` | `accept classifier` |
| 16:42:05 | — | `cd … && lepton generate -C …/ep-10-essai/rs > … ; echo …` | `accept classifier` |

Aucun refus. Le push (§10) est annoncé par un `AVANCEMENT` « À CONFIRMER » ; ses heures sont données
dans le `FIN-*` (le rapport est commité avant).

## 8. Écarts et constats

| N° | § | Écart ou constat | Décision |
| --- | --- | --- | --- |
| 1 | §0, §5 | Session ouverte avant l'étape 1 du §0 (switch fait hors session, à 17:14 locale) ; seul `.claude/skills/lepton-cibles/SKILL.md` diffère dans la configuration chargée ; variables et empreintes conformes | poursuite décidée par l'utilisateur (réponse du Mac) |
| 2 | §6 | lepton réinstallé à l'identique (0.5.1, 20 modules = dépôt), `changements 2` : la version attendue est lue avec le commentaire de la ligne `__version__` (cause établie au Mac ; même cause en EP-8) | consigné sans correction ; décision au PA-E21 |
| 3 | §9 | Diff de l'espace : mêmes lignes changées que le Mac, découpage des blocs différent ; « diff de l'espace = Mac » non affiché | relevé, sans arrêt (§9) |
| 4 | §5, §8 | Node.js présent (v20.19.2 ≠ v22.15.0 du Mac) ; 11 avertissements `EBADENGINE` à `npm ci` | C5 selon le §8 (réponse du Mac) |
| 5 | §7 | Rejeu `LC_ALL=C` lancé précédé de `cd ~/lepton-tools-dev/lepton-tools &&` (répertoire inchangé) | constat de forme |
| 6 | §6, §9 | `ls -la "$XE" \| grep -i lepton` retient toutes les lignes (propriétaire `lepton-user`) ; relevé du §9 filtré sur `lepton-distribution` | constat de forme |
| 7 | §6 | Avertissement Node `DEP0169` à l'installation du `.vsix` | constat |

## 9. Messages (§2bis)

| Heure UTC | Type | Sens | Résumé | Remis |
| --- | --- | --- | --- | --- |
| 16:18:12 | ORDRE | Mac → VM | `REP10-1`, consigne 80a397d | oui |
| 16:19:25 | ACCUSÉ | VM → Mac | §5 conforme ; écart 1 (session avant §0), Node présent | non (ECONNRESET) |
| 16:19:42 | ACCUSÉ | VM → Mac | renvoi à l'identique | oui (réponse reçue) |
| 16:20:41 | AVANCEMENT | Mac → VM | écart 1 : poursuivre (décision de l'utilisateur) ; C5 selon le §8 | oui |
| 16:20:44 | AVANCEMENT | VM → Mac | lancement du §6 | accepté |
| 16:21:24 | AVANCEMENT | VM → Mac | §6 terminé ; écart 2 | oui (réponse reçue) |
| ~16:25 | AVANCEMENT | Mac → VM | écart 2 expliqué (lecture de `__version__`), à consigner | oui |
| 16:26:27 | AVANCEMENT | VM → Mac | §7 conforme ; lancement du §8 | accepté |
| 16:27:03 | AVANCEMENT | VM → Mac | §8 conforme ; lancement du §9.1 | accepté |
| 16:27:24 | AVANCEMENT | VM → Mac | §9.1 conforme ; gestes demandés à l'utilisateur | accepté |
| ~16:41 | utilisateur | session VM | « tout est conforme à ce qui était annoncé, reprendre REP10-1 au §9, generate » | — |
| 16:42:31 | AVANCEMENT | VM → Mac | §9 terminé ; écart 3 | accepté |

« Accepté » : accepté par le serveur, lecture non confirmée par l'outil (canal Remote Control).

## 10. Ce qui n'a pas été fait

- Aucune regreffe, aucune construction, aucune carte, aucune commande OpenOCD (hors périmètre).
- Aucune correction d'`install-vscodium.sh` (écart 2), de l'extension, de `comparer-releves.py` ni
  de la consigne.
- Aucune capture d'écran (aucun écart en C2).
- `npm audit fix` non lancé.
