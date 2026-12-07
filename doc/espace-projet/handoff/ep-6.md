# Passation EP-6 — Sondes par carte — session du 2026-12-07

## Statut
terminée — plusieurs sondes branchées, une par carte, déclarées une fois dans le fichier de poste ;
publiée (lepton-tools, noyau, BSP `nucleo-wl55jc1`).

## État exact des dépôts
| Dépôt | Branche | Dernier commit (hash court + titre) | Propre ? |
| --- | --- | --- | --- |
| lepton-tools | `main` (= `origin/main` avant le commit de passation) | 1fc6d11 Fusion de espace-projet/ep-6, puis « espace-projet(ep-6): état et passation » (non poussé) | oui |
| clone noyau `depots/lepton/original/master` | `master` = `origin/master` | 4665d75 Fusion de espace-projet/ep-6 | oui |
| BSP `bsp-nucleo-wl55jc1/master` | `master` = `origin/master` | deb2da4 Fusion de espace-projet/ep-6 (manifeste 1.2.0) | oui |
| greffon projet `project-lepton-basic` | `master` 2d7ed5b, inchangé | `lepton-poste.json` (ignoré par git) sans bloc `cartes` | oui |
| autres BSP, graine | inchangés depuis EP-5 | | oui |

Branches `espace-projet/ep-6` gardées localement (lepton-tools, noyau, BSP wl55jc1), non poussées.
Copie `essais/ep-6-copie` supprimée (`scripts/supprimer-essai.sh`, rc 0).

## Fait pendant la session
- Audit et propositions : `rapports/ep-6-sondes.md` §1-§2 ; relevé au banc des 5 sondes (`ioreg`).
- PA-E12 (§3 du rapport, `STATUS.md` §Décisions).
- Schéma `poste` : bloc `cartes` (b9dfe3d) ; lepton 0.5.0 : `lepton probe list|set|unset`,
  `.lepton/sondes.cmake`, lancements et tâches par carte, `inputs` sans carte (95d52ef) ; extension
  0.6.0 `lepton.choisirSonde` (b7ea392) ; README, EXIGENCES (2365086).
- Noyau : `_lepton_sonde_cfg` lit `LEPTON_POSTE_SONDES`, pose `LEPTON_BOARD_PROBE_SERIALS` (601f89e) ;
  BSP wl55jc1 : carte paire du test radio (c7b0dad), manifeste 1.2.0 (46c0558).
- `pytest` : 680 verts ; `test_probes.py` échoue sur `main` (ImportError) ; `valider-schemas.sh`
  conforme ; `lepton check` 0 (copie et `<ROOTSTOCK>`).
- Oracle `oracles/ep-6-avant` / `ep-6-apres` : 16 presets identiques, empreintes mklepton identiques.
- Validation (rapport §6) : ligne de commande (12 tâches, cible `flash` ×4 sans `-D`, radio A→B
  Passed) et VSCodium (lancements par carte, choix au lancement et mémorisation, non-régression une
  carte, cible `flash` sans carte).
- `<ROOTSTOCK>` : espace régénéré par lepton 0.5.0, sans carte ; pas de regreffe (aucun fichier
  nouveau).

## Reste à faire dans l'étape
- [x] Rien. Pour l'utilisateur, facultatif : déclarer ses cartes dans `<ROOTSTOCK>`
  (`lepton probe set <carte> --bsp …`).

## Décisions
| Décision | Auteur (utilisateur / proposition non validée) | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-E12 (1)-(6) : cartes nommées ; `.lepton/sondes.cmake` ; `lepton.choisirSonde` ; surcharge `--probe-serial` gardée pour les configurations sans carte ; test radio WL55 dans EP-6 ; reste du §2 tel quel | utilisateur ((4) et (5) contre la recommandation) | oui |
| PA-E13 (flash) : écriture flash des 5 cartes ; installation lepton 0.5.0 et extension 0.6.0 ; validation partagée | utilisateur | oui |
| PA-E13 (publication) : fusion et push des trois dépôts ; manifeste wl55jc1 1.2.0 ; copie supprimée ; espace réel régénéré sans carte | utilisateur | oui |
| H11 (preuve Linux de `lepton probe list`), H12 (révision de la skill `lepton-cibles`) | proposition non validée, à décider au PA-E17 | `HORS-PLAN.md` |

Aucun ticket créé.

## Pièges rencontrés
- `CMAKE_CONFIGURE_DEPENDS` sur un fichier aussi `include()` → ninja : « is defined as an output
  multiple times » ; les essais de configuration seule ne le voient pas → construire au moins un
  preset ; `include()` suffit.
- Journaux `construction.log` de l'oracle après : contiennent les numéros de série (message du
  lecteur) → abrégés par `sed` avant commit.
- zsh ne découpe pas `$VAR` en arguments (oracle non lancé) → `bash -c` ; `timeout` absent sur macOS
  → `perl -e 'alarm N; exec @ARGV'`.
- Hook `proteger-trunk` : commande lancée avec le trunk de la copie comme répertoire courant → la
  lancer depuis le clone.
- `ctest -N` réécrit `Testing/Temporary/LastTest.log` → relever le verdict à l'exécution.
- La ligne « Launching gdb-server » de Cortex-Debug montre les guillemets échappés (`\\\""`) ; ce
  n'est pas la sortie d'OpenOCD.
- Le `lepton` de pipx reste l'ancien tant qu'il n'est pas réinstallé : vérifier avec le venv du dépôt.

## Critères de validation
- [x] PA-E12 et PA-E13 tranchés et consignés ; autorisation de flash consignée.
- [x] Plusieurs sondes branchées : chaque configuration atteint sa carte ; preuve par carte dans
      le rapport (§6).
- [x] Un seul endroit où saisir le numéro de série d'une carte, lu par le débogage et par le
      flash (fichier de poste ; surcharge `--probe-serial` gardée par décision, configurations sans carte).
- [x] Aucun numéro de série ajouté à un fichier versionné : 0 dans lepton-tools, noyau, BSP, greffon
      projet, graine.
- [x] Binaires identiques à l'oracle avant.
- [x] `pytest` vert sans matériel branché ; `scripts/valider-schemas.sh` vert.

## Reprise
```
EP-7 par la skill espace-projet-session (STATUS.md « Prochaine action »)
```
