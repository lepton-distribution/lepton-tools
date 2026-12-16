# Passation VIA-3 — Scénarios de débogage sous QEMU (F8) — session du 2026-12-16

## Statut
terminée — 3 scénarios, une contre-épreuve par étape ; PA-V7, PA-V8 et PA-P clos.

## État exact des dépôts
| Dépôt | Branche | Dernier commit | Propre ? |
| --- | --- | --- | --- |
| lepton-tools (Mac) | `vscodium-interface-automate/via-3` (depuis `main` 797e0b3), à fusionner dans `main` (`--no-ff`) et `main` à pousser : accordé ; branche d'étape non poussée | « vscodium-interface-automate(via-3): état et passation » | oui après ce commit |

`extension/`, `lepton/` et `<ROOTSTOCK>` : non modifiés. VM : non touchée.

## Fait
- Audit et inventaire des 16 points : `rapports/via-3-debogage.md` §1 (7e04e2d).
- `lot6/l6-6`, `lot6/b5-b7`, `lot6/temoin-b` ; `socle/debogage.mjs`, `socle/processus.mjs`, `sansAttendre` : b1da298.
- Verdicts, contre-épreuves, écarts, limites : rapport §2 à §6. Aucun défaut de l'extension trouvé.
- `npm test`, `pytest` : non joués (`extension/` et `lepton/` inchangés).

## Reste à faire
- Rien.

## Ce qui reste hors du dépôt
- Mac : `essais/vscodium` supprimé après ce commit (accordé). Aucun VSCodium, QEMU ni gdb d'essai en cours.
- VM : comme à la passation de VIA-1.

## Décisions
| Décision | Auteur | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-V7 : classement, preuve par le fichier ouvert, préparation et part de Cortex-Debug, ajouts au socle | utilisateur | oui |
| PA-V8 : rapport accepté, essais supprimés | utilisateur | oui |
| PA-P : fusion dans `main` et push | utilisateur | oui |
| VIA-4 ensuite (VIA-5 à VIA-8 possibles) | ordre du plan, non confirmé par l'utilisateur | « Prochaine action » |

## Pièges rencontrés
- Texte d'un cadre de la pile : `trunk/…` même F8 coupé (nom du DWARF) → ouvrir le cadre, lire le fichier ouvert.
- À l'ouverture d'une fenêtre, VSCodium affiche le lancement avant d'accepter F5 → geste répété jusqu'au terminal de
  la tâche préalable (`lancerAuPlusTot`).
- Le fil d'Ariane nomme un dossier de l'espace (« git · … »), pas son chemin → table lue dans `essai.code-workspace`.
- `lepton.debug.trunkPaths` est lu au début d'une session : le couper en session est sans effet.
- gdb n'a aucun chemin d'essai dans sa ligne de commande → reconnu par sa filiation, relevée avant la fermeture.
- `LIGNE` et `FONCTION` (`debogage.mjs`) suivent le clone du BSP de `<ROOTSTOCK>`.

## Critères de validation
- [x] PA-V7 tranché avant le premier scénario.
- [x] « Première session » et « session suivante » : même verdict, cinq fois sur cinq.
- [x] Témoin `lepton.debug.trunkPaths: false` : fichiers ouverts sous `depots/`.
- [x] Après chaque scénario : aucun QEMU ni serveur gdb de l'essai.
- [x] `git diff --stat main -- extension/src` : vide.
- [x] Témoin faux : toujours en échec.
- [x] PA-V8 tranché et consigné.

## Reprise
VIA-4, depuis `main` ; s'arrêter au PA-V9 avant le premier scénario (garde contre toute écriture flash) :
```
git switch main && git log --oneline -3
cat doc/vscodium-interface-automate/etapes/VIA-4-conversion-extension-env-ep.md
cat essais-vscodium/README.md
```
