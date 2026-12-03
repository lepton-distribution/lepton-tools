# EP-2 — scion : fichiers ignorés greffables déclarés par le greffon

Session du 2026-12-03. Branche lepton-tools `espace-projet/ep-2` (depuis `main` 6c02a20).
État de départ : scion 0.6.3.4 (pipx, `~/.local/bin/scion`), `<SEED_SCIONS>` `master` 929c01a
(tag 0.6.3.4 sur 473b653), lepton 0.2.0, clone noyau `master` 0c2e43e, Python 3.11.5,
git 2.50.1. Tests de scion sur `master` : **359**, verts, 1 sauté (`test_network`).

Prérequis de l'étape : C5 relue avec l'utilisateur, **maintenue** (`STATUS.md` §Décisions,
« EP-2 (C5) »).

Scripts et relevés, dans `ep-2-scion/` :
- `fixture.py` : cas s01 à s04 (sans déclaration), d01 à d08 (avec déclaration), c01-c02 (conflit),
  m01-m02 (déclaration aux lignes refusées), n01-n02 (source hors git) ; rootstocks temporaires
  sous `essais/ep-2-fixture/<avant|apres>/`, forme d'`env-65-scion/fixture.py`. Les fichiers
  ignorés sont posés dans les clones après le clonage (`<cas>.prep`) ; `<cas>.arbre` liste les
  répertoires et les liens du trunk. Nom de la déclaration : variable `EP2_DECLARATION` (défaut :
  proposition (1) ci-dessous) ;
- `fixture-avant/` : relevés avec scion 0.6.3.4.

Relevé hors du dépôt : `essais/ep-2-releves/rootstock-avant.txt`, liens `chemin -> cible` du trunk
de `<ROOTSTOCK>` (3889 lignes, SHA-256 `16cd8ae4d5c774be…`), lu sans rien modifier.

## 1. Audit (lecture seule)

### 1.1 Filtre E1 et raison du PA-17
| Élément | Emplacement | Rôle |
| --- | --- | --- |
| `_LIST_IGNORED`, `gitops.ignored(path)` | `scion/gitops.py:328-339` | `git ls-files --others --ignored --exclude-standard --directory -z -- .` lancé dans `scion/` |
| `gitops.ignored_outside(root, path)` | `scion/gitops.py:342-356` | même liste pour une source hors git (dépôt nu temporaire, rien n'est écrit) |
| `graft._ignored(rootstock, entry, stem)` | `scion/graft.py:652-670` | ensemble des chemins ignorés d'un greffon ; vide si le dépôt englobe le rootstock ; une ligne DEBUG par chemin |
| `graft._walk(base, ignored)` | `scion/graft.py:630-649` | saute `.scion/` à tout niveau, les feuilles ignorées, et ne descend pas dans un répertoire ignoré |
| `graft._items` | `scion/graft.py:884-904` | seul appelant de `_ignored` pour la greffe (`_graft_entries`) ; INFO « N chemin(s) ignoré(s) par git, non greffé(s) » |
| `graft.remove` | `scion/graft.py:1312-1354` | `_walk(stem, ignored)` pour les répertoires candidats au nettoyage |

Raison du PA-17 (`doc/devenv/rapports/env-15-scion.md` §1.2, §2 E1, §5) : un `.DS_Store` non suivi
au même chemin dans le clone noyau et dans le BSP an386 rendait `scion graft` en conflit, et
`graft-update` laissait le trunk vide. Le filtre retire ces fichiers (règles de git : `.gitignore`,
`.git/info/exclude`, `core.excludesFile`) ; un fichier suivi n'est jamais exclu, un fichier non
suivi non ignoré reste greffé. Il écarte de même les produits de construction et les fichiers
d'éditeur.

Ce cas est toujours d'actualité : dans `<ROOTSTOCK>`, 23 fichiers non suivis et ignorés sous
`scion/`, tous des `.DS_Store` (12 dans le clone noyau, 11 dans `family-stm32f4xx`), aucun
dans les autres clones. Il y a 16 `.DS_Store` réguliers dans le trunk, tolérés par
`.scion.trunk.tolerated`.

### 1.2 Déclarations qu'un greffon porte déjà
`<clone>/scion/.scion/` (`STEM_DIR/HIDDEN_DIR`) d'un greffon est un **porteur** :
- `.scion.projections`, `.scion.sources.list`, `.scion.ramifications` : clés projetées qu'il
  apporte (`graft._carried`, `projection.read_dot`), lues seulement si `.scion.projections` existe
  (`has_projections`) ;
- `.scion.mirrors` : miroirs (`mirror.py:122-135`), lu s'il existe.

Lecture sur le disque (arbre de travail du clone). `_walk` saute `.scion/` : rien n'en est greffé.
Dans `<ROOTSTOCK>`, les trois familles STM32 ont un `scion/.scion/` (4 fichiers chacune) ;
aucun autre greffon n'en a. Côté lepton, `scion/.scion/` n'est lu que pour la graine et pour les
porteurs de clés projetées (`lepton/rootstock.py:93, 273-342`).
Formats existants : `model.py` (`RAMIFICATIONS`, `SOURCES_LIST`, `GRAFTED_LIST`, `PROJECTIONS`,
`MIRRORS`) et `rootstock.TOLERATED` (`.scion.trunk.tolerated`, motifs `fnmatch` sur le **nom**, à
la racine du rootstock).

### 1.3 Effets voisins
- **`--directory`** : un répertoire entièrement ignoré est rendu en une seule ligne (`cfg/`) ;
  `_walk` ne descend pas dedans. Un fichier déclaré situé dans ce répertoire n'apparaît pas dans la
  sortie de git : il doit être recherché sur le disque, puis reconnu ignoré par l'un de ses
  ancêtres.
- **Clés projetées** : pas de `scion/`. La table vient de `git ls-tree` du commit épinglé, jamais
  du disque (`projection.py`, en-tête ; `graft._projections`). Un fichier ignoré n'y entre
  jamais. La déclaration est donc sans objet pour elles.
- **Extraction partielle** (P-V7) : ne concerne que les clones des clés projetées
  (`graft._extraction`). Sans effet ici.
- **`graft-remove --purge`** (`_purgeable_clone`) : contrôle `git status --porcelain`, qui ne
  montre pas les fichiers ignorés. Un clone qui ne contient que des fichiers ignorés en plus de
  ses fichiers suivis est supprimé avec eux, sans message (fixture s04, d07). Pour un fichier de
  poste, c'est une perte de données qui n'existent nulle part ailleurs.
- **Contrôle de conformité du trunk** : `_check_stray` (scion) et `Rootstock.check_trunk`
  (lepton) examinent les fichiers réguliers et les liens cassés. Un lien vers un fichier ignoré
  est un lien comme un autre : rien ne change.
- **`.scion.trunk.tolerated`** (ENV-22) : fichiers réguliers du trunk, à la racine du rootstock ;
  sans rapport avec la déclaration (solution (b), écartée par C5).
- **Dégreffage** : `_unlink` reconnaît les liens par leur cible. Un lien vers un fichier ignoré
  déclaré part comme les autres, sans code dédié.

### 1.4 Fichier ignoré créé après la greffe, puis regreffé (0.6.3.4)
Fixture s03 : après la greffe, `y.local.json` (ignoré) et `nouveau.txt` (non suivi, non ignoré)
sont créés dans le clone, puis `graft --scion own@proj` est lancé. `nouveau.txt` est lié,
`y.local.json` ne l'est pas. Avec une déclaration (d02 à d06), 0.6.3.4 ne lit pas le fichier : les
ignorés déclarés restent hors du trunk. Il n'y a ni erreur ni avertissement. Le fichier de
déclaration lui-même n'est pas greffé (`.scion/`).

### 1.5 Fixture « avant » (scion 0.6.3.4, `ep-2-scion/fixture-avant/`)
| Cas | Ce qui est essayé | 0.6.3.4 |
| --- | --- | --- |
| s02 | `graft` ; ignorés posés : `poste.json`, `run.log`, `build/out.o`, `cfg/{poste,autre}.json`, `x.local.json`, `sub/.DS_Store`, et `libre.txt` non ignoré ; second greffon avec `poste.json` et `sub/.DS_Store` ignorés | 0 ; 5 liens (fichiers suivis et `libre.txt`) ; « 9 chemin(s) ignoré(s) par git, non greffé(s) » |
| s03 | `graft --scion` après création d'un ignoré et d'un non ignoré | 0 ; le non ignoré est lié, l'ignoré ne l'est pas |
| s04 | `graft-remove --purge` avec des ignorés présents | 0 ; clone supprimé avec ses ignorés |
| d02 à d06 | mêmes cas, déclaration de 7 lignes (§2) dans `scion/.scion/` | identiques aux cas s : déclaration sans effet |
| d07 | `--purge` avec des ignorés déclarés présents | 0 ; clone supprimé |
| c02 | `poste.json` déclaré et présent dans deux greffons | 0 ; aucun des deux n'est lié, pas de conflit |
| m02 | déclaration aux lignes invalides (`../`, `/`, `**`, `.scion/`) | 0 ; sans effet |
| n02 | source hors git, `poste.json` ignoré par son `.gitignore` et déclaré | 0 ; non lié |

### 1.6 Références de version (liste d'ENV-70)
- seed.scions : `scion/__init__.py:3`, `tests/test_cli.py:17`, `CHANGELOG.md`, `README.md`
  (§ par fonction, « depuis 0.6.3.4 ») ;
- lepton-tools : `SCION_MIN_VERSION` = (0, 6, 2, 0) (`lepton/__init__.py:20`, note l. 19),
  `SCION_REF="0.6.3.4"` (`scripts/install-vscodium.sh:56`), `README.md:11` ;
- clone noyau : `scripts/install-{macos,debian}.sh` (`SCION_REF="${SCION_REF:-0.6.3.4}"`),
  `README.md`, `README-PAQUET.md`, `doc/BUILDING.md`.

### 1.7 Effets sur lepton
Aucun n'est imposé :
- `check` et `check_trunk` : liens et fichiers réguliers seulement ;
- dérivation d'un BSP (`lepton/scions.py:81`) : fichiers **suivis** (`git ls-files`). Un fichier
  ignoré déclaré n'est pas recopié dans un BSP dérivé, ce qui est le comportement voulu pour un
  fichier de poste ;
- `lepton seed remove --purge` appelle `scion graft-remove --purge` : il hériterait du refus
  proposé en (5).

Qui écrit la déclaration (modèle du greffon projet), le nom et le contenu du fichier de poste :
EP-4 (PA-E8), hors de cette étape.

## 2. Propositions pour le PA-E4 (non validées)

**(1) Nom et emplacement.** `scion/.scion/.scion.ignored.grafted` dans le greffon, à côté des
déclarations d'un porteur, versionné avec lui. Le fichier est lu sur le disque, comme
`.scion.mirrors`. Sa présence ne fait pas du greffon un porteur de clés projetées (seul
`.scion.projections` le fait). Variantes de nom : `.scion.grafted.ignored` (proche de
`.scion.grafted.list`, qui décrit le trunk), `.scion.unignored`.

**(2) Portée.** Le `scion/` du greffon qui porte le fichier, seul. Une clé projetée n'a pas de
`scion/` : elle n'est pas concernée, car sa liste vient de git (§1.3). Une source hors git suit
la même règle, avec les ignorés calculés comme pour E1. Si le dépôt englobe le rootstock, rien
n'est ignoré et la déclaration est sans effet.

**(3) Syntaxe, bornée contre les motifs trop larges.**
- Un chemin par ligne, relatif à `scion/`, séparateur `/`. `#` ouvre un commentaire ; les
  lignes vides sont sautées.
- Jokers `*`, `?`, `[…]` admis dans le **dernier segment seulement** (`fnmatchcase`, sensible à la
  casse ; `*` ne traverse pas `/`), comme les motifs `glob` de `.scion.projections`.
- Refusés : chemin absolu, segment vide, `.`, `..`, `**`, segment `.scion`, joker hors du dernier
  segment, plus d'un champ sur la ligne.
- Une ligne refusée est une **erreur**, comme dans `.scion.projections`. Toutes les erreurs sont
  collectées et nommées `<fichier>:<ligne> : <raison>`. `graft` rétablit alors le trunk
  (`regraft`) ; `graft --scion` ne change rien.
- Variante plus stricte : chemins exacts seulement, sans joker.

**(4) Ce que la déclaration désigne.** Des fichiers et des liens symboliques, jamais un
répertoire :
- une ligne qui ne couvre qu'un répertoire (`build`) ne greffe rien, avec une ligne en `-v` ;
- un fichier déclaré situé dans un répertoire ignoré en entier (`cfg/poste.json`, avec `cfg/`
  ignoré) est greffé ; ses répertoires sont créés dans le trunk ; le reste du répertoire
  (`cfg/autre.json`) reste dehors.

**(5) Cas limites.**
| Cas | Proposition |
| --- | --- |
| Motif sans fichier présent | Rien, sans message (`-v` seulement) : le fichier de poste n'existe pas encore |
| Fichier déclaré mais suivi par git | Greffé comme avant ; déclaration sans effet |
| Fichier déclaré, non suivi, non ignoré | Greffé comme avant ; déclaration sans effet |
| Même chemin ignoré **déclaré** et présent dans deux greffons | Conflit ordinaire : message, code et retour arrière inchangés |
| Même chemin ignoré **non déclaré** dans deux greffons (`.DS_Store`) | Toujours exclu, sans conflit (PA-17 préservé) |
| Ignoré déclaré créé après la greffe | Lié à la greffe suivante (`graft` ou `graft --scion`), comme tout fichier nouveau |
| Ignoré déclaré supprimé du clone | Lien retiré à la regreffe, comme tout fichier supprimé |
| `graft-remove --purge`, ignoré déclaré présent | **Refus** : « <clone> contient des fichiers ignorés déclarés (<chemins>) ; --purge refusé ». Variante : inchangé (supprimé sans message) |
| Pas de déclaration | Comportement de 0.6.3.4, au chemin près |

**(6) Messages.** INFO : « greffe : N fichier(s) ignoré(s) par git greffé(s) sur déclaration »
quand N est non nul. Le décompte des exclus ne compte plus ces fichiers. `-v` : une ligne par
fichier greffé sur déclaration, et une par ligne qui ne couvre qu'un répertoire. Les messages
existants sont inchangés.

**(7) Documentation.** `README.md` de `<SEED_SCIONS>` : nouveau § « Fichiers ignorés greffés
(0.6.4.0) » après « Miroir de conservation », et une ligne au § « Layout ». `CHANGELOG.md` :
0.6.4.0, « Évolution ; nouveau format facultatif `.scion.ignored.grafted` ; formats existants et
commandes inchangés ». Pas de fichier dans `doc/` : la règle tient dans le README, comme
`.scion.mirrors`.

**(8) Version et références.**
- scion **0.6.4.0** : nouveau format facultatif, forme de 0.6.1.0 (`.scion.mirrors`).
- `SCION_MIN_VERSION` **inchangé** (0, 6, 2, 0) : lepton ne s'appuie pas encore sur la
  déclaration. EP-4 le relève à (0, 6, 4, 0) quand lepton l'écrit. La note de
  `lepton/__init__.py` est mise à jour.
- `SCION_REF` **0.6.4.0** :
  - lepton-tools : `install-vscodium.sh`, `README.md` ;
  - clone noyau : branche `espace-projet/ep-2`, `install-{macos,debian}.sh`, `README.md`,
    `README-PAQUET.md`, `doc/BUILDING.md`. Piège : `graft-update` refuse ce clone hors de sa
    version tant que la branche n'est pas fusionnée.
  - Variante : `SCION_REF` inchangé jusqu'à EP-4 ; le noyau n'est alors pas touché en EP-2.

**(9) Effets sur lepton.** Aucun changement de code en EP-2 (§1.7). `pytest` de lepton-tools est
relancé avec scion 0.6.4.0.

**(10) Tests de scion** (nouveau `tests/test_ignored_grafted.py`, sur la configuration globale
fixée de `test_ignored.py`) :
- un test par cas des points (3) à (5), qui échoue sur `master` ;
- un test « sans déclaration, ignorés exclus comme avant » ;
- un test « fichier de déclaration jamais greffé » ;
- un test « clones laissés propres ».

## 3. Décisions du PA-E4
Réponse de l'utilisateur du 2026-12-03 : propositions (1) à (10) du §2 retenues toutes, sans
variante — nom `.scion.ignored.grafted`, jokers au dernier segment, refus de `--purge` en présence
d'un ignoré déclaré, scion 0.6.4.0, `SCION_MIN_VERSION` inchangé, `SCION_REF` 0.6.4.0 dans
lepton-tools et le clone noyau.

## 4. Implémentation (`<SEED_SCIONS>`, `espace-projet/ep-2`)

| Commit | Contenu |
| --- | --- |
| 702a8e9 | Évolution et tests. `model.py` : `IGNORED_GRAFTED`, `read_ignored_grafted` (ligne refusée = erreur, toutes collectées), `has_joker`. `graft.py` : `_git_ignored` (ancien corps de `_ignored`, sans journal), `_released` (fichiers ignorés déclarés trouvés sur le disque, fichiers et liens seulement, jamais à travers un lien), `_filtered` (journal `-v`), `_walk(base, ignored, released)` (descend dans un répertoire ignoré seulement vers un fichier libéré), `_items` et `_graft_entries` (décompte des exclus hors libérés, INFO des libérés), `_purgeable_clone` (refus). `remove` inchangé : il retire les liens par leur cible, et `_prune` reçoit déjà les répertoires parents. `tests/test_ignored_grafted.py` (22) |
| 852a4f1 | `README.md` : § « Fichiers ignorés greffés (0.6.4.0) », renvoi depuis le paragraphe du filtre E1 |
| 0eec84a | 0.6.4.0 : `scion/__init__.py`, `tests/test_cli.py`, `CHANGELOG.md` |
| 422facd | Correction décidée au PA-E5 (§9) : `_grafts_directory` dans `_prune` ; 2 tests (24) |

Tests :
- sur `master` (code de `master`, tests de 422facd) : 10 tests et les 13 sous-tests des lignes
  refusées échouent ; 13 tests passent, dont les témoins « sans déclaration »
  (`ep-2-scion/tests-master.txt`). `test_declared_file_removed_loses_its_link_on_regraft` passe
  sur `master` (rien n'y est greffé sur déclaration) ; il échouait sur la branche avant 422facd ;
- sur la branche : **383** verts (359 + 24), 1 sauté.
- Critère : `git diff 0.6.3.4 -- scion tests | grep -ci '^+.*lepton'` → **0**.

Écarts au PA-E4 :
- la ligne prévue au § « Layout » du README est placée dans le paragraphe du filtre E1 (début
  du README), qui décrit déjà les fichiers ignorés ;
- limite relevée : après la suppression d'un fichier déclaré situé dans un répertoire ignoré,
  `graft --scion` retirait le lien mais laissait ce répertoire vide dans le trunk, car `_prune`
  garde un répertoire qui existe dans le `scion/` d'un greffon ; `graft` le retirait. Corrigée au
  PA-E5 (§9) ;
- ordre des commits : la correction (422facd) suit le commit de version (0eec84a) ; le tag local
  `0.6.4.0`, jamais poussé, est reposé sur 422facd.

## 5. Essais (tâche 3)

Venv `essais/ep-2-venv`, `pip install "git+file://<SEED_SCIONS>@espace-projet/ep-2"`, scion
0.6.4.0.

- **Fixture** (`ep-2-scion/fixture-apres/` contre `fixture-avant/`, `scripts/comparer-releves.py`) :
  23 fichiers sur 118 diffèrent, tous dans des cas avec déclaration. Identiques, tous fichiers
  compris : s01 à s04 (sans déclaration), les quatre `seed-add` (d01, c01, m01, n01) et d05
  (`ungraft`).

  | Cas | 0.6.3.4 | 0.6.4.0 |
  | --- | --- | --- |
  | d02 | 0 ; 5 liens ; 9 exclus | 0 ; 8 liens : `poste.json`, `cfg/poste.json` (répertoire `cfg/` créé, `cfg/autre.json` absent), `x.local.json` ; 7 exclus ; « 3 fichier(s) ignoré(s) par git greffé(s) sur déclaration » ; `build` (répertoire) : rien |
  | d03 | `y.local.json` créé après la greffe : non lié | lié par `graft --scion` |
  | d04, d06 | 5 liens | 9 liens (regreffe, puis `graft` après `ungraft`) |
  | d07 | 0 ; clone supprimé avec ses ignorés | 1 : `… contient des fichiers ignorés déclarés (scion/cfg/poste.json, scion/poste.json, scion/x.local.json, scion/y.local.json), qui n'existent nulle part ailleurs ; --purge refusé` ; clone et trunk inchangés |
  | d08 | `graft-remove own@autre` : 0 ; trunk vide (`proj` purgé en d07) | 0 ; `proj` reste greffé (purge refusée en d07) : 9 liens, dont `libre.txt`, cassé (retiré à la main avant d07, `d07.prep`) |
  | c02 | 0 ; aucun des deux `poste.json` lié | 1 : `1 conflit(s) de greffe … poste.json : déjà fourni par « own/proj », réclamé par « own/autre »` ; trunk rétabli |
  | m02 | 0 ; sans effet | 1 : les 5 lignes nommées `<fichier>:<n>` avec leur raison ; trunk rétabli |
  | n02 | 0 ; non lié | 0 ; `poste.json` lié, `autre.json` (non ignoré) lié comme avant |

- **Copie de `<ROOTSTOCK>`** (`essais/ep-2-copie`, `rsync -a` sans `build/`) : liste
  `chemin -> cible` relevée au départ, après `scion graft` 0.6.3.4, puis après `scion graft`
  0.6.4.0. Les trois listes sont identiques à `essais/ep-2-releves/rootstock-avant.txt` (3889
  liens). Pour les deux versions : code 0 et « 26 chemin(s) ignoré(s) par git, non greffé(s) ».
  Aucun greffon de `<ROOTSTOCK>` ne porte de déclaration.

## 6. Version, lepton, noyau (tâche 4)

- seed.scions : tag annoté local `0.6.4.0` sur 0eec84a ;
  `pipx install --force "git+file://<SEED_SCIONS>@0.6.4.0"` : scion 0.6.4.0, ses 10 modules
  identiques au dépôt (`cmp`) ; `lepton --version` : `scion 0.6.4.0 (requis ≥ 0.6.2.0)`.
- lepton-tools : `SCION_REF="0.6.4.0"` (`scripts/install-vscodium.sh`, `bash -n` sans erreur),
  `README.md`, note de `lepton/__init__.py` ; `SCION_MIN_VERSION` inchangé, (0, 6, 2, 0).
  Commit a99d6b4 (`espace-projet/ep-2`). lepton n'est pas réinstallé : seuls un commentaire, le
  README et le script d'installation changent.
- `pytest` de lepton-tools (venv `~/lepton-tools-dev/venv-lepton-tools`, scion 0.6.4.0 du PATH) :
  **642** verts, comme à la fin d'EP-1.
- Clone noyau, branche `espace-projet/ep-2` (depuis `master` 0c2e43e), 990bb12 : `SCION_REF`
  0.6.4.0 dans `scripts/install-{macos,debian}.sh`, `README.md`, `README-PAQUET.md`,
  `doc/BUILDING.md`. `bash -n` des deux scripts : sans erreur. Fichiers hors de `scion/` : rien
  n'est greffé, le trunk ne change pas. Avant la fusion dans `master`, `graft-update` refuserait
  ce clone (piège du fichier d'étape) ; aucune regreffe n'est prévue.
- Contrôles de `<ROOTSTOCK>` : 0 lien cassé ; seuls des `.DS_Store` comme fichiers réguliers
  (16, tolérés) ; `<ROOTSTOCK>` n'est pas regreffé.

## 7. Binaires

Pas d'oracle :
- sans déclaration, la greffe de 0.6.4.0 est celle de 0.6.3.4 (fixture s01 à s04 identique, copie
  de `<ROOTSTOCK>` regreffée identique, 3889 liens) ;
- aucun greffon de `<ROOTSTOCK>` ne porte de déclaration ;
- le noyau ne change que hors de `scion/` (scripts et documentation) ;
- l'arbre composé ne change donc pas, et aucune reconstruction n'est nécessaire (forme
  d'`env-56-scion.md` §6).

## 8. Décisions du PA-E5 (2026-12-03, utilisateur)
- Limite du §4 (répertoire ignoré laissé vide par `graft --scion`) : corrigée dans EP-2, contre la
  recommandation de la session (hors plan) ; §9.
- Essais `ep-2-copie`, `ep-2-fixture`, `ep-2-releves`, `ep-2-venv` : supprimés en fin de session.
- Publication (PA-P) : seed.scions (`master`, tag `0.6.4.0`), clone noyau (`master`), lepton-tools
  (`main`), fusions `--no-ff`.

## 9. Correction décidée au PA-E5

- `scion/graft.py`, `_grafts_directory` appelé par `_prune` (`graft --scion`, `graft-remove`) :
  pour un greffon qui porte `.scion.ignored.grafted`, un répertoire ignoré par git ne compte que
  s'il mène encore à un fichier libéré ; une déclaration en erreur garde l'ancienne réponse.
  Sans déclaration, `_prune` est inchangé (pas d'appel git de plus). `_released` perd son
  paramètre `entry`, inutilisé.
- Tests (test d'abord) : `test_declared_file_removed_loses_its_link_on_regraft` attend de nouveau
  le répertoire retiré après `graft --scion` (échec avant la correction) ;
  `test_ignored_directory_still_leading_to_a_declared_file_stays` ;
  `test_empty_directory_of_the_clone_still_kept_by_graft_scion` (témoin sans déclaration, vert
  avant et après). Suite complète : **383** verts, 1 sauté ; critère « lepton » : 0.
- Tag local `0.6.4.0` supprimé (1b6194c, jamais poussé) et reposé sur 422facd ; pipx et
  `essais/ep-2-venv` réinstallés depuis le tag (10 modules identiques, `cmp`).
- Fixture rejouée (`fixture-apres/`) : identique à la première passe ; 23 écarts sur 118 avec
  l'avant, tous dans les cas avec déclaration (§5).
- Copie de `<ROOTSTOCK>` : `scion graft`, puis `scion graft --scion lepton@original::tree --scion
  lepton@family-stm32f4xx` (porteur : clés projetées regreffées) : codes 0 ; liens **et
  répertoires** du trunk identiques au départ (3889 liens, 659 répertoires) ; liens identiques à
  `rootstock-avant.txt`.
- `pytest` de lepton-tools avec scion 0.6.4.0 (422facd) : **642** verts.
