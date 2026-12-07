# Passation EP-5 — Débogage : serveur et interface par configuration — session du 2026-12-07

## Statut
terminée — interface de sonde du noyau composée avec la cible seule du BSP, un lancement et une tâche
« flasher » par sonde admise, H9 traité ; 4 cartes validées depuis VSCodium ; tout publié.

## État exact des dépôts
| Dépôt | Branche | Dernier commit (hash court + titre) | Propre ? |
| --- | --- | --- | --- |
| lepton-tools | `espace-projet/ep-5` (fusionnée `--no-ff` dans `main`, poussée) | commit « espace-projet(ep-5): état et passation » (fusionné dans `main` après lui) | oui |
| clone noyau `depots/lepton/original/master` | `master` = `origin/master` | 4b908d2 Fusion de espace-projet/ep-5 | oui |
| BSP f429zi / f439zi / wl55jc1 | `master` = `origin/master` | 6619f84 / 8617061 / 0e4d3d7 (fusions d'EP-5) | oui |
| BSP f746g / samd21 | `master` = `origin/master` | e367b0a / d615d55 (fusions d'EP-5) | oui |
| BSP an386 / an500 | `master` = `origin/master` | 6e205f0 / bbe4392 (fusions d'EP-5, H9) | oui |
| `<ROOTSTOCK>` | — | regreffé (3899 liens), `original-tree.code-workspace` régénéré par 0.4.0, `lepton check` 0 | trunk sans fichier régulier |

Branches `espace-projet/ep-5` laissées dans les 8 clones du rootstock (fusionnées). Copie
`essais/ep-5-copie` supprimée (`scripts/supprimer-essai.sh`, rc 0). lepton 0.4.0 installé par pipx
depuis `main`.

## Fait pendant la session
- Audit et conception : `rapports/ep-5-debogage.md` §1 à §4.
- lepton-tools : 1677e03 (schéma : `openocd_cible`, `sonde` texte ou liste, `famille_sonde`, exemples
  valide et invalides), e17c9da (lepton 0.4.0 : `board_runs`, un lancement « Déboguer <preset>
  (carte, OpenOCD, <sonde>) » et une tâche « lepton : flasher <preset> (<sonde>) » par sonde ;
  avertissement si les interfaces du noyau manquent ; tests), 1daf64d (README, EXIGENCES).
  `pytest` 667 verts ; `scripts/valider-schemas.sh` conforme.
- Noyau : `scion/debug/openocd/sonde-{stlink,cmsis-dap,jlink}.cfg` (ajoutés par `git add -f` :
  `.gitignore` ligne 426 `[Dd]ebug/`) ; lecteur `_lepton_sonde_composee`, cache `LEPTON_BOARD_PROBE` ;
  référence FTP dérivée du XML dans `cmake/components/firmware.cmake` (H9).
- BSP : cible seule `debug/openocd-<bsp>-cible.cfg`, cfg `openocd` réécrite (interface + `source` de la
  cible), `openocd_cible`, manifestes 1.1.0 (f429zi, f439zi, f746g, wl55jc1, samd21) ; ligne
  `LEPTON_NET_TEST_FTP_REFERENCE` retirée (f429zi, f439zi, f746g, an386, an500).
- Oracle `rapports/oracles/ep-5-avant` et `ep-5-apres` (16 presets + host) : sections et symboles
  identiques ×16, banc KAL et fumée verts, empreintes de mklepton identiques (rapport §5.4).
- Validation sur cartes (rapport §6) : F429ZI, F746G-DISCO, WL55JC1 (B) en ST-LINK, SAMD21 en
  CMSIS-DAP ; tâche, débogage (arrêt sur `main`, SVD), cible CMake `flash` ; F746G sans
  ralentissement ; `cortex-debug.openocdPath` = `${config:lepton.poste.openocd}` développé ;
  session QEMU verte.
- Publication (PA-P) : lepton-tools `main`, noyau, 7 BSP ; `<ROOTSTOCK>` regreffé et régénéré.
- Hors-plan : H1 mis à jour, H9 fait, H10 ajouté.

## Reste à faire dans l'étape
- Rien.

## Décisions
| Décision | Auteur (utilisateur / proposition non validée) | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-E10 (1er temps) : option (b) complète ; T6 OpenOCD libellé J-Link ; H10 hors plan ; H9 dans l'étape | utilisateur | oui |
| PA-E10 (2e temps) : sondes intégrées, composition toujours ; F746G cible sans QSPI ; lignes H9 retirées des BSP ; reste du §4 tel quel | utilisateur | oui |
| PA-E11 (flash) : 4 cartes ; réinstallation pipx depuis la branche | utilisateur | oui |
| PA-E11 et PA-P : rapport et écarts acceptés, publication, essais supprimés, hors-plan | utilisateur | oui |

Aucun ticket créé.

## Pièges rencontrés
- Fichiers sous `scion/debug/` du noyau non greffés → ignorés par `.gitignore` (`[Dd]ebug/`) →
  `git add -f`, puis regreffe.
- `dependentRequired` dans le schéma → mot-clé non traduit (`test_schema_keywords_translated`) →
  règles `allOf` / `if` / `then`.
- Lancement de débogage choisi dans la mauvaise entrée de la liste (f439zi sur la carte F429ZI) →
  relevé de la ligne `Launching gdb-server` pour vérifier la cible ; nouvelle session sur la bonne entrée.
- Empreintes des binaires différentes avant et après → date de construction ; comparer sections et
  symboles (`comparer-oracle.py`).

## Critères de validation
- [x] PA-E10 et PA-E11 tranchés et consignés ; autorisation de flash consignée.
- [x] Par carte validée : flash et débogage depuis VSCodium avec le serveur et l'interface
      choisis ; résultat dans le rapport (§6).
- [x] ST-LINK et CMSIS-DAP couverts chacun par au moins une carte.
- [x] Configurations QEMU : `launch` et tâches inchangés ; session de débogage QEMU verte.
- [x] Manifestes et cfg de BSP changés : sections et symboles identiques à l'oracle avant
      (empreintes différentes par la date de construction, comme en EP-3) ; `lepton check` 0 sur `<ROOTSTOCK>`.
- [x] `pytest` et `scripts/valider-schemas.sh` verts.
- [x] `jlink` : conforme au PA-E10 ; H1 de `HORS-PLAN.md` mis à jour.

## Reprise
Commande ou première action de la session suivante :
```
skill espace-projet-session — EP-6 (ou EP-7) selon la « Prochaine action » de STATUS.md
```
