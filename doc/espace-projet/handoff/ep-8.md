# Passation EP-8 — Validation Debian groupée (EP-1 à EP-7) — session du 2026-12-08

## Statut
terminée — EP-1 à EP-7 sont validées sur la VM Debian 13.7 (ordre `REP8-1`, `FIN-SUCCÈS` ; C1 à C7 et
C9 atteints, C8 écarté). Fin du plan du chantier espace-projet.

## État exact des dépôts
| Dépôt | Branche | Dernier commit (hash court + titre) | Propre ? |
| --- | --- | --- | --- |
| lepton-tools (Mac) | `main` (= `origin/main` après push) | fusion d'`espace-projet/ep-8`, précédée de « espace-projet(ep-8): état et passation » | oui |
| lepton-tools (VM) | `espace-projet/ep-8-debian` | 9cb7437 « espace-projet(ep-8): rapport de validation Debian REP8-1 … », poussée, sans amont réglé | oui |
| `<ROOTSTOCK>` (Mac) | noyau `master` 4665d75, graine 057c0e5, greffon projet 2d7ed5b | inchangés | oui |
| VM `$U`, `$E13`, `$R53` | graine 057c0e5, noyau 4665d75, greffon projet cloné | regreffés en EP-8 (3899 liens) | oui |

`espace-projet/ep-8` et `espace-projet/ep-8-debian` poussées. Seul dépôt modifié : lepton-tools.

## Fait pendant la session
- Préparation au Mac (`rapports/ep-8-mac.md` §1, `rapports/ep-8-mac/`) : têtes publiées
  (`ls-remote.sh`) ; attendus de C3 (`essais/env-13-vierge` regreffé, PA-P), C4 (fixture d'EP-2,
  118 relevés), C5 (`projet.sh`, `portable.sh`, `audit-ep7.sh`, copies par `tar`) ; contrôle sur une
  origine distincte (`~/lepton`) ; pytest 699.
- Consigne `consignes/ep-8-debian.md` (PA-E16), commit ca1a57c poussé.
- Ordre `REP8-1` à la session VM : journal au rapport Mac §4 ; rapport VM `rapports/ep-8-debian.md`,
  pièces `rapports/ep-8-debian/`, oracle `rapports/oracles/ep-8-debian/`.
- Contrôle Mac des pièces poussées (`rapports/ep-8-mac.md` §3bis) : C3 `écarts=1 / 2` ×3 (D34 seul),
  liens = attendu ; C4 0 / 118, pytest 699 ×2 ; C5 classes « hôte » et « commit local » seules ;
  C6 `comparer_R72-1=0` ×16, mklepton = `ep-6-apres` (7 lignes `kernel_mkconf.h`), empreintes des
  binaires différentes par `__DATE__`/`__TIME__` seulement (constat d'ENV-41, preuve d'EP-3).
- PA-E17 : fusions, push ; hors-plan H14 à H16 ; fin du plan.

## Reste à faire dans l'étape
- [x] Rien.
- Proposition non validée : supprimer par `scripts/supprimer-essai.sh` les essais du Mac
  `essais/ep-8-essai`, `essais/ep-8-fixture`, `essais/ep-8-mac` (journaux ; les attendus sont dans le
  dépôt) ; `essais/env-72-essai`, `essais/env-72-fixture` restent d'ENV-72 (H7 pour `env-72-essai`).

## Décisions
| Décision | Auteur (utilisateur / proposition non validée) | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-E16 (préparation) : `env-13-vierge` regreffé ; C5 par scripts rejoués ; C8 écarté ; C7 avec l'interface | utilisateur, sur recommandation | oui |
| PA-E16 : consigne, C9, `$C5` laissé, push, envoi de l'ordre | utilisateur, sur recommandation | oui |
| PA-E16 (VM) : session non relancée ; D34 admis ; `venv-test` réinstallé en 0.5.1 ; diff de l'espace (PA-E12 (4)) admis | utilisateur | oui |
| PA-E17 : fusions et push ; hors-plan confirmé, H7 répertoires laissés, H11 à H16 hors plan ; fin du plan | utilisateur, sur recommandation | oui |

## Pièges rencontrés
- `scion seed-update` sans `--seed` hors d'un répertoire `scion/` de graine : refus, rien modifié →
  forme `--seed <rs>/depots/lepton-seed.scions/original-tree` dans la consigne.
- `comparer-releves.py` et caractère UTF-8 coupé → `resume.tsv` comparé à part (H15).
- Fichier d'espace commençant par un commentaire `//` : `json.load` échoue → retrait des lignes de
  commentaire avant lecture.
- Consigne : trois attendus manquants (D34 au §8, version de `venv-test` au §9, PA-E12 (4) au §11) ;
  une consigne de validation groupée doit relire les décisions de toutes les étapes couvertes.
- Remote Control : un message de la VM perdu (ECONNRESET) puis renvoyé ; les décisions ont été
  prises tantôt au Mac, tantôt dans la VM : le rapport VM et `STATUS.md` les consignent toutes.

## Critères de validation
- [x] PA-E16 et PA-E17 tranchés et consignés.
- [x] `FIN-SUCCÈS REP8-1` vérifié par la session Mac ; C1 à C7 et C9 conformes, C8 écarté au PA-E16.
- [x] Binaires Debian de l'hôte et des 16 presets identiques à `oracles/env-72-debian/` (sections et
      symboles) ; empreintes de mklepton et `net.ping_ftpd` conformes au PA-E6 ; autres écarts
      expliqués et acceptés.
- [x] Aucune invite simultanée Mac et VM ; aucune confirmation par erreur.
- [x] Rootstocks d'essai du Mac : `env-13-vierge` regreffé (0 lien cassé, 0 fichier régulier,
      `check` 0) ; les autres à graine de l'ancien format, laissés (H7, PA-E16, PA-E17).
- [x] Fin du plan : `HORS-PLAN.md` présenté à l'utilisateur pour décision.

## Reprise
Plan terminé. Aucune étape ouverte ; une révision du plan ne se fait que sur une demande de
l'utilisateur, en partant de `doc/espace-projet/HORS-PLAN.md` (H1 à H16).
