# Passation VIA-2 — Conversion des grilles de l'extension, lots 3 à 6 — session du 2026-12-15

## Statut
terminée — 30 scénarios convertis, une contre-épreuve au moins par étape ; PA-V5, PA-V6 et PA-P clos.

## État exact des dépôts
| Dépôt | Branche | Dernier commit | Propre ? |
| --- | --- | --- | --- |
| lepton-tools (Mac) | `vscodium-interface-automate/via-2` (depuis `main` 6572cae), à fusionner dans `main` (`--no-ff`) et `main` à pousser : accordé ; branche d'étape non poussée | « vscodium-interface-automate(via-2): état et passation » | oui après ce commit |

`extension/`, `lepton/` et `<ROOTSTOCK>` : non modifiés. VM : non touchée.

## Fait
- Inventaire des 45 points : `rapports/via-2-conversion.md` §1 (ab6a2e4).
- 44 points en 30 scénarios (`essais-vscodium/scenarios/lot3` à `lot6`), socle complété : 5786937, bb68efa.
- Contre-épreuves renforcées, 70 pour 63 étapes : 55f9d5b. Verdicts, décompte et limites : rapport §2 et §3.
- Aucun défaut de l'extension trouvé ; sept écarts expliqués, sans suite (rapport §4).
- `npm test` : 35 réussis. `pytest` : non joué (`lepton/` inchangé).

## Reste à faire
- Rien.

## Ce qui reste hors du dépôt
- Mac : `essais/vscodium` et `essais/via-2` supprimés après ce commit (accordé) : captures et journaux des
  exécutions citées au rapport perdus. Aucun VSCodium d'essai ouvert.
- VM : comme à la passation de VIA-1.

## Décisions
| Décision | Auteur | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-V5 : classement, extensions tierces, rootstock et socle, isolation | utilisateur | oui |
| PA-V6 : renforcer d'abord, puis rapport accepté ; écarts sans suite ; essais supprimés | utilisateur | oui |
| PA-P : fusion dans `main` et push | utilisateur | oui |
| VIA-3 avant VIA-4 (les deux sont possibles) | ordre du plan, non confirmé par l'utilisateur | « Prochaine action » |

## Pièges rencontrés
- Une seule exécution à la fois (port 9333). `lancer.mjs` se lance seul dans son appel, depuis la racine du
  dépôt ; au-delà de 10 min, en arrière-plan.
- Un scénario s'arrête à sa première étape en échec → une contre-épreuve par étape (`README.md`
  d'`essais-vscodium/`).
- Réglage coupé alors que le geste attend une liste ou une notification de l'extension → le geste expire,
  verdict « erreur » et non « échec » → geste omis.
- Modifier un manifeste retire aussitôt ses anomalies, contrôle coupé ou non (`extension/src/diagnostics.ts`)
  → « plus aucune anomalie » ne prouve pas à elle seule que le contrôle a tourné.
- Remplacer une sélection doublait un caractère ; clavier AZERTY : Cmd+Z reçu comme Cmd+W → gestes
  `remplacer` et réglage `keyboard.dispatch: keyCode` du socle.
- Listes virtuelles (presets, palette, *Problèmes*) : seule une partie des lignes existe dans la page.
- CMake Tools et XML écrivent hors du profil → détournés par le socle (`XDG_DATA_HOME`, cache XML).
- Long heredoc refusé par le hook de `lepton-tickets` → écrire le fichier par l'outil d'écriture.

## Critères de validation
- [x] PA-V5 tranché avant le premier scénario.
- [x] Chaque point des quatre sources a une ligne d'inventaire et un classement.
- [x] Chaque point « converti » a un scénario qui cite sa source ; trois verdicts identiques (avant le
      renforcement ; ensuite, suite complète une fois, `lot4/8` et `lot6/b2-b3` trois fois).
- [x] Suite jouée dans les deux ordres : mêmes verdicts (avant le renforcement).
- [x] Témoin faux : toujours en échec.
- [x] `git diff --stat main -- extension lepton` : vide.
- [x] Profil réel identique avant et après chaque exécution.
- [x] Aucun « enveloppe contournée », hors le témoin prévu pour cela.
- [x] PA-V6 tranché et consigné.

## Reprise
VIA-3, depuis `main` ; s'arrêter au PA-V7 avant le premier scénario :
```
git switch main && git log --oneline -3
cat doc/vscodium-interface-automate/etapes/VIA-3-debogage-qemu.md
cat essais-vscodium/README.md
```
