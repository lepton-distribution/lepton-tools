# EP-7 — lepton : trunk déjà incohérent (D41), répertoire vide (D42) : audit, propositions

Session du 2026-12-08. Départ : lepton-tools `main` 1319fa1, lepton 0.5.0 (pipx), scion 0.6.4.0,
extension 0.6.0.

Essai : `rapports/ep-7-lepton/audit.sh` (relevés normalisés dans `ep-7-lepton/avant/`), sur des copies
d'un rootstock de projet `ep7` créé par `lepton seed new` sous `essais/ep-7/base/` (noyau, famille,
BSP an386 clonés depuis `~/lepton` en `file://`, lu seulement), avec deux bibliothèques d'essai
`ep7lib` et `ep7lib2` (`lepton scion new --no-seed`, ajoutées en `file://`), espace généré, verrou
écrit. Deux modèles :
- **cohérent** : ce rootstock ;
- **incohérent** : le même, clone `depots/lepton/library-ep7lib/master` supprimé par
  `scripts/supprimer-essai.sh` (cas d'ENV-68 : 3 liens cassés d'un greffon déclaré sans clone).

Chaque cas part d'une copie neuve du modèle. « État changé » compare liens, liens cassés, fichiers
réguliers, graine, liste greffée et `depots/` au modèle (`env-55-url-file/etat.sh`).

## 1. Audit

### 1.1 Le contrôle final (`finish`, `lepton/seed.py` l. 173)

```python
report = rs.check_trunk()
if not report.clean:
    raise LeptonError("trunk incohérent après l'opération :\n" + …,
                      "déplacer les fichiers réguliers dans le clone de leur greffon, puis lepton graft")
if not no_cmake: cmake.reconfigure(rs)
```

- `check_trunk` (`rootstock.py` l. 398) : liens cassés et fichiers réguliers du trunk ; 0,15 à
  0,45 s sur `~/lepton` (3 899 liens), mesuré.
- Levée par `LeptonError` (code 1, `EXIT_USER`) : tout ce qui suit `finish` dans la commande est
  sauté — reconfiguration CMake, rappels « graine modifiée, non commitée », résumé de `generate`
  (« écrit … », presets), indication « presets à régénérer » de `seed mkconf import`.
- L'action proposée (« déplacer les fichiers réguliers …, puis lepton graft ») ne vaut que pour un
  fichier régulier : pour le lien cassé d'un greffon sans clone, `lepton graft` échoue (code 2,
  « …/master/scion est absent »), la réparation est `lepton seed remove <g>` (D37) ou un nouveau
  clonage (`scion seed-clone`).
- Aucun contrôle avant l'opération : rien ne distingue l'incohérence antérieure de celle que
  l'opération créerait.

### 1.2 Commandes qui passent par `finish`

| Commande | Fonction (l.) | Écrit avant `finish` | Sauté si `finish` lève |
| --- | --- | --- | --- |
| `seed mkconf import` | `seed_mkconf_import` (`seed.py` 333) | XML copié dans le greffon projet, regreffe, graine, `<bin>` du XML | « presets à régénérer », rappels de commit (graine, greffon projet) |
| `seed new` | `seed_new` (381) | rootstock entier | rappels ; sans objet ici (rootstock neuf, trunk cohérent par construction) |
| `seed add` | `add_scion` (720) | graine, clone, greffe, `lepton-graine.json`, XML (application) | CMake, rappel de commit |
| `seed remove` | `seed_remove` (787) | trunk, graine, `lepton-graine.json`, XML, avertissements CFG-5 | CMake, rappel de commit |
| `seed replace` | `seed_replace` (837) | clone, graine, greffe | CMake, rappel de commit |
| `seed lock --restore` | `_restore` (994) | clones déplacés, `scion graft` complet | contrôle des clés projetées, écarts locaux |
| `file add`, `file remove`, `file mv`, `dir add`, `dir remove`, adoption | `_regraft` (`files.py` 221) | fichier ou répertoire dans le clone, regreffe du greffon | CMake |
| `graft` | `graft` (`files.py` 403) | regreffe (complète ou `--scion`) | CMake |
| `generate` | `generate` (`generate.py` 704) | presets, fichier de poste, schémas, `.lepton/sondes.cmake`, espace, `build/.active`, requêtes API | tout le résumé (« écrit … », presets, BSP non greffés, outils du poste, rappel de commit) |

`check` ne passe pas par `finish` : il signale l'incohérence comme une anomalie (code 1).

### 1.3 Affichage dans l'extension (`extension/src/runner.ts` `report`, `lepton.ts` `lastMessage`)

Code 0 : « lepton: <titre> — terminé ». Code 1 : avertissement « lepton: <titre> — <message> », où
`<message>` va de la dernière ligne qui commence par `lepton:` à la fin de stderr. Code 2 : erreur
« échoué (code 2) ». Une ligne `lepton: attention:` sous un code 0 n'apparaît que dans le canal de
sortie.

### 1.4 Relevés (`ep-7-lepton/avant/resume.tsv`, `avant-import/` pour `seed mkconf import`)

| Commande | Cohérent : code, état | Incohérent : code, état | Remarque (incohérent) |
| --- | --- | --- | --- |
| `seed mkconf import <XML de ~/lepton>` | 0, fait | **1, fait** | cas d'ENV-68 : XML, `.boot`, `.init` copiés et greffés, graine écrite ; « presets à régénérer » et rappels de commit sautés ; message « trunk incohérent après l'opération » |
| `seed add ep7lib3` | 0 | 0, fait **et trunk réparé** | `scion seed-clone` reclone tout greffon déclaré sans clone : `ep7lib` revient, ses liens ne sont plus cassés |
| `seed remove ep7lib2` | 0 | **1, fait** | `ep7lib2 retiré` puis erreur ; rappel sauté |
| `seed replace ep7lib2` | 0 | 0, fait et trunk réparé | même effet de `seed-clone` |
| `seed lock --restore` | 0 | **2, rien de fait** | échoue avant `finish` : `git rev-parse` sur le clone absent (`_restore`, `seed.py` l. 1010, code d’outil) ; constat hors D41 |
| `file add`, `file remove`, `file mv`, `dir add`, `dir remove` | 0 | **1, fait** | fichier créé, retiré ou déplacé dans le clone d'`ep7lib2`, regreffé ; seule la ligne `créé dans …` en sortie, puis l'erreur |
| `graft` (complet) | 0 | 2, rien de fait | `scion graft` refuse (`…/master/scion est absent`) avant `finish` |
| `graft --scion ep7lib2` | 0 | **1, fait** | |
| `generate` | 0 | **1, fait** | presets, espace, schémas écrits ; tout le résumé sauté (aucune ligne `écrit …`) |
| `check` | 0 | 1 | constat (hors `finish`) ; action `lepton graft`, elle aussi fausse pour un greffon sans clone |
| `seed remove ep7lib` (sans clone ; nom, suffixe, `--purge`) | — | 0, trunk réparé | D37 ; `depots/lepton/library-ep7lib/` **vide, reste** (D42) |
| `seed remove ep7lib --purge` (clone présent) | 0, parent retiré | — | scion retire le clone et `depots/lepton/library-ep7lib/` |

Constats :
- **D41 confirmé** sur 9 commandes (marquées **1, fait**) : l'opération est faite, le code est 1, le
  message dit « trunk incohérent après l'opération » et propose une action fausse pour ce cas.
- L'extension montre alors un avertissement « lepton: <titre> — lepton: erreur: trunk incohérent
  après l'opération : lien cassé : … → déplacer les fichiers réguliers … » : rien ne dit que
  l'opération est faite (constat O-1 d'ENV-68).
- Les commandes qui réparent (`seed remove` du greffon sans clone, `seed add` et `seed replace`
  par reclonage) finissent en 0 : un contrôle avant ne doit pas les bloquer.
- Constat incident : `seed lock --restore` sur un greffon déclaré sans clone échoue en code 2 sur
  une erreur de git, sans message utile (hors D41, voir §2.3).
- Le cas « fichier régulier dans le trunk » n'est pas rejoué (écrire dans un trunk passe par le
  hook) : même chemin de code (`check_trunk`), couvert par les tests de l'étape.

### 1.5 D42 : répertoire intermédiaire

- Créé par scion : `seed-clone` crée les parents du clone (`gitops.py` `clone_parents`, l. 91-117 de
  seed.scions 0.6.4.0), `depots/<shelf>/<préfixe>-<nom>/` puis le clone `<version>/`.
- Retiré par scion : `graft-remove --purge` supprime le clone puis ses parents vides jusqu'à
  `depots/` exclu, par `rmdir` (`graft.py` l. 1449-1455).
- Retrait sans clone (D37) : lepton appelle `graft-remove` **sans** `--purge` (aucun clone à purger),
  scion ne touche pas à `depots/` ; la suppression du clone hors de lepton (ici
  `supprimer-essai.sh`, ailleurs `rm -rf`) a laissé le parent.
- Autre contenu possible : une clé n'a qu'une version dans la graine, mais le parent peut garder le
  clone d'une autre version (clone fait à la main, ou ancien clone d'une origine locale `*` hors de
  `depots/` : non) ; ou tout fichier posé par l'utilisateur. Un retrait par `rmdir` seul ne
  touche jamais un répertoire non vide.

## 2. Propositions (PA-E14)

### 2.1 D41

| Option | Effet | Code | Évaluation |
| --- | --- | --- | --- |
| (a) contrôle avant, refus | rien n'est écrit sur un trunk incohérent | 1 | bloque `generate`, `file …` tant qu'un greffon est cassé ; exceptions à tenir (`seed remove` du greffon fautif, `seed add`, `seed replace`, `graft`, `check`) ; non recommandée |
| **(b) contrôle avant, avertissement, opération, message final qui distingue** | relevé avant ; opération menée **jusqu'au bout** (CMake, rappels, résumé) si elle n'ajoute aucune anomalie ; message final : antérieure ou créée | voir ci-dessous | **recommandée** |
| (c) message final seul, corrigé | « opération faite, mais trunk incohérent » ; ne distingue pas l'antérieur | 1 | ne remplit pas « distinguer » ; non recommandée |

Détail de (b) :
1. Au début de chaque commande qui passe par `finish`, relevé `check_trunk` (≈ 0,2 s). Incohérent :
   `lepton: attention: trunk déjà incohérent avant l'opération (<n> lien(s) cassé(s), <m> fichier(s)
   régulier(s)) ; l'opération est menée, détail en fin de commande`.
2. `finish` compare après / avant :
   - **aucune anomalie nouvelle** : la commande va à son terme (CMake, rappels, résumé), puis
     dernière ligne `lepton: attention: opération faite ; trunk déjà incohérent avant elle, inchangé
     par elle :` + liste + action ; **code 1** (« anomalie trouvée », comme `check`) ;
   - **anomalie nouvelle** : `lepton: erreur: opération faite, mais elle a rendu le trunk incohérent :`
     + nouvelles anomalies, puis anomalies antérieures, + action ; code 1, suite sautée (comme
     aujourd'hui) ;
   - **avant incohérent, après cohérent** (réparation) : ligne `trunk de nouveau cohérent`, code 0.
3. Action selon l'anomalie : lien cassé vers le clone absent d'un greffon déclaré → `lepton seed
   remove <nom>` (D37), puis `lepton seed add` pour le rétablir ; autre lien cassé →
   `lepton graft` ; fichier régulier → action actuelle. Même action dans `lepton check` (seule ligne
   de `check` changée, sur un trunk incohérent).
4. Code 1 pour « antérieure seule » : l'extension, inchangée, montre l'avertissement avec la
   dernière ligne `lepton:` (« opération faite ; trunk déjà incohérent … ») ; un script sait que le
   trunk reste à réparer. Variante : **code 0** et ligne d'attention seule ; l'extension dirait
   « terminé » et l'avertissement ne serait visible que dans le canal de sortie, sauf modification de
   l'extension (0.6.1 : avertissement quand stderr porte `trunk déjà incohérent`).
5. Trunk cohérent avant : aucune ligne nouvelle, messages et codes identiques (test).

### 2.2 D42

| Option | Effet |
| --- | --- |
| **(a) retirer s'il est vide** | `seed remove` d'un greffon sans clone retire, par `rmdir` seul, le répertoire attendu du clone puis ses parents vides jusqu'à `depots/` exclu (règle de scion pour `--purge`) ; ligne `répertoire vide retiré : depots/lepton/library-<nom>` ; non vide : laissé, ligne qui le dit. **Recommandée.** |
| (b) le laisser et le dire | ligne `depots/lepton/library-<nom>/ reste (vide)` ; rien n'est retiré |

### 2.3 Constat incident : `seed lock --restore` sans clone

Code 2 et erreur de git brute. Proposition : hors plan (H13), ou traité dans EP-7 (refus en code 1
« <nom> : clone absent → lepton seed remove <nom> », dans la liste des refus de `_restore`, avant
tout déplacement).

### 2.4 Versions

lepton **0.5.1** (correctif de comportement ; aucune option nouvelle). Extension inchangée avec le
code 1 de (b) ; 0.6.1 avec la variante code 0.

## 3. Décision (PA-E14, 2026-12-08)

Propositions recommandées retenues toutes : D41 (b) avec le code 1 ; D42 (a) ; `seed lock --restore`
sans clone hors plan (H13) ; lepton 0.5.1, extension inchangée (`STATUS.md` §Décisions).

## 4. Implémentation (`espace-projet/ep-7`)

| Commit | Contenu |
| --- | --- |
| 03b3da7 | D41 : `seed.watch_trunk` (relevé et avertissement au début de `seed mkconf import`, `add_scion` — donc `seed add` et `scion new` —, `seed remove`, `seed replace`, `_restore`, `file add/remove/mv`, `dir add/remove`, `graft`, `generate`) ; `finish` compare après / avant ; `seed.NOTICES` écrit par `cli._conclude` en fin de commande, code 1 ; `trunk_action` ; `Rootstock.cloneless_scion`, `seed_name` ; action de `check` ; `tests/test_trunk_incoherent.py` (D41) |
| fc33b58 | D42 : `_expected_clone`, `_prune_clone_dirs` dans `seed remove` d'un greffon sans clone ; tests D42 |
| a1ae0eb | lepton 0.5.1 ; `EXIGENCES.md` §EP-7 ; `test_poste.py` (version) |

Suite complète : 698 verts (680 + 18), puis 699 après c5937ed (§6), `scripts/valider-schemas.sh` conforme. Tests écrits d'abord : 13 échecs sur la branche de départ (D41, D42), 5 tests de non-régression
verts avant et après. `seed new` ne relève pas le trunk (rootstock neuf) : `finish` tient alors le
trunk pour cohérent avant, et toute anomalie est « créée par l'opération ».

Écart à la conception : aucun. Précision : sur `graft` complet et `seed lock --restore`, qui
échouent avant `finish` sur ce trunk (scion, git : code 2, inchangé), l'avertissement de départ
« opération menée quand même » précède le refus ; `seed lock --restore` sans clone reste H13.

## 5. Essai (`ep-7-lepton/apres/`, lepton 0.5.1 du venv de développement, même base)

- **Trunk cohérent** : 42 relevés (`.out`, `.err`, `.code` de 14 cas) et `seed mkconf import`
  (3 relevés, `avant-import/`) **identiques** (`scripts/comparer-releves.py` : `écarts=0 / 42`,
  `écarts=0 / 3`) ; états identiques.
- **Trunk incohérent** : codes et états identiques à l'avant, sauf `depots/` des 3 retraits sans
  clone (D42 : `répertoire vide retiré : depots/lepton/library-ep7lib`). 25 relevés sur 51 changent,
  tous des messages attendus :
  - avertissement de départ sur toutes les commandes ;
  - cas d'ENV-68 (`seed mkconf import`) : sortie complète (« XML du projet … », « presets à
    régénérer », rappels de commit), puis dernière ligne `lepton: attention: opération faite ; trunk
    déjà incohérent avant elle, sans anomalie nouvelle :` + 3 liens + `→ greffon ep7lib sans clone :
    lepton seed remove ep7lib, puis lepton seed add ep7lib LOCATION pour le rétablir` ; code 1 ;
  - même forme pour `seed remove ep7lib2`, `file …`, `dir …`, `graft --scion`, `generate` (résumé
    complet) ;
  - `seed add`, `seed replace` (reclonage), `seed remove ep7lib` : « trunk de nouveau cohérent »,
    code 0 ;
  - `check` : action `lepton seed remove ep7lib, …` à la place de `lepton graft`.
- Affichage dans l'extension (inchangée) : avertissement « lepton: <titre> — lepton: attention:
  opération faite ; trunk déjà incohérent avant elle … → greffon ep7lib sans clone : lepton seed
  remove ep7lib … » (dernière ligne `lepton:`, `lastMessage`), reproduit par le test
  `test_d41_incoherence_anterieure`.

## 6. Essai VSCodium (utilisateur, 2026-12-08)

Copie `essais/ep-7/vscodium/rs` (modèle incohérent, XML du projet retiré, graine hors du greffon
projet), espace généré par lepton 0.5.1 ; lepton 0.5.1 de pipx (`lepton.path` vide :
`~/.local/bin/lepton`), extension 0.6.0.

1. **Cas d'ENV-68** (« importer un XML mklepton de référence dans le greffon projet »,
   `~/lepton/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml`) : conforme.
   - Notification d'avertissement « opération faite ; trunk déjà incohérent avant elle, sans
     anomalie nouvelle » + 3 liens + action `lepton seed remove ep7lib` ; code 1.
   - Fichiers vérifiés par la session : `mkconf_ep7.xml`, `.boot`, `.init` dans le greffon projet,
     liés dans le trunk ; graine → `sys/user/ep7/etc/mkconf_ep7.xml` ; XML = source à la réécriture
     des chemins de `.boot` et `.init` près (= XML créé par `seed new`) ; 3 liens cassés, aucun
     nouveau.
   - Seconde notification : regreffe automatique de l'extension (`graft --path`, `watch.ts` l. 151)
     sur les 3 fichiers nouveaux, même avis, code 1 ; avant EP-7 elle finissait aussi en code 1.
   - **Constat** : dans le canal de sortie, l'avis précédait les lignes de sortie standard (stdout
     tamponné dans un tube). Corrigé (PA-E15, décision de l'utilisateur) : `sys.stdout.flush()` dans
     `cli._conclude` (c5937ed), test `test_d41_avis_en_derniere_ligne_dans_un_tube` (échec avant,
     vert après). La notification, qui ne lit que stderr, n'était pas touchée.
2. **D42** (« retirer un greffon », `library-ep7lib`, `--purge` ajouté par l'extension) : conforme.
   `--purge sans objet`, `répertoire vide retiré : depots/lepton/library-ep7lib`, `trunk de nouveau
   cohérent`, code 0 ; vérifié : `depots/lepton/` sans `library-ep7lib`, 0 lien cassé, 0 fichier
   régulier, `ep7lib` absent de la graine, de la liste greffée et de `lepton-graine.json`.
