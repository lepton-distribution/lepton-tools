# Passation VIA-4 — Conversion des essais de l'extension : ENV-64, ENV-69, espace-projet — session du 2026-12-18

## Statut
terminée — 12 scénarios ; un défaut de l'extension trouvé (E1, H17) ; PA-V9, PA-V10 et PA-P clos.

## État exact des dépôts
| Dépôt | Branche | Dernier commit | Propre ? |
| --- | --- | --- | --- |
| lepton-tools (Mac) | `vscodium-interface-automate/via-4` (depuis `main` 0c5b448), à fusionner dans `main` (`--no-ff`) et `main` à pousser : accordé ; branche d'étape non poussée | « vscodium-interface-automate(via-4): état et passation » | oui après ce commit |

`extension/`, `lepton/` et `<ROOTSTOCK>` : non modifiés. VM : non touchée.

## Fait
- Inventaire de 42 points et PA-V9 : `rapports/via-4-conversion.md` §1 (8850a2e, 3d690e3).
- Socle et scénarios : 7ab7df8, 16f7e5f — `env64/d23`, `d31`, `d24-extension`, `d24-terminal` ; `env69/d36` ;
  `ep1/projet`, `ep1/import` ; `ep7/incoherent` ; `ep9/h14` ; `env53/relais` ; `ep6/sonde`, `ep6/aucune`. Socle :
  `absence`, `leptonPath`, `modele` (« carte », « f7 »), `attendu` de contre-épreuve, `<scénario>#<n>`,
  `notifiees` (surimpression et centre), `sondes.mjs` (garde, liste simulée, OpenOCD factice), `bibliotheque.mjs`,
  `projet.mjs` ; `README.md`.
- Verdicts, contre-épreuves, écarts, limites : rapport §2 à §6 (288bef1). Trois exécutions : mêmes verdicts ;
  39 contre-épreuves tenues ; suite de 48 scénarios dans les deux ordres, mêmes verdicts (33 min).
- **Défaut E1** : sans sonde, le lancement n'est pas annulé (VSCodium 1.143, entrée `command` → `undefined` non
  tenu pour une annulation) ; présenté, non corrigé ; H17.
- `npm test`, `pytest` : non joués (`extension/` et `lepton/` inchangés).

## Reste à faire
- Rien dans l'étape. Correction d'E1 : H17 (étape ultérieure, à décider).

## Ce qui reste hors du dépôt
- Mac : `essais/via-4` et `essais/vscodium` supprimés par `scripts/supprimer-essai.sh` (accordé). Aucun VSCodium,
  OpenOCD ni QEMU d'essai en cours. Scénarios d'exploration temporaires : hors du dépôt (répertoire temporaire de
  la session).
- VM : comme à la passation de VIA-1.

## Décisions
| Décision | Auteur | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-V9 : classement, tiers par le réseau, absences (5 s + centre de notifications), choix de la sonde simulé avec garde | utilisateur | oui |
| PA-V10 : rapport accepté ; E1 en H17, `ep6/aucune` gardé en échec ; essais supprimés | utilisateur | oui |
| PA-P : fusion dans `main` et push | utilisateur | oui |
| Cas de la sonde scindés en deux scénarios (E6) | session, présenté au PA-V10 dans le rapport | rapport §4 |
| VIA-5 ensuite (VIA-6 à VIA-8 possibles) | ordre du plan, non confirmé par l'utilisateur | « Prochaine action » |

## Pièges rencontrés
- Entrée `inputs` de type `command` rendant `undefined` : VSCodium 1.143 n'annule pas, la variable reste littérale
  (E1) ; la garde (OpenOCD factice) a reçu l'appel.
- Éditeur des Paramètres en surimpression dans 1.143 : Échap ne le ferme pas → Cmd+W ; menu *Folder* : `menu()`.
- Lancement F5 avec l'OpenOCD factice : boîte modale de Cortex-Debug (« GDB Server Quit Unexpectedly ») qui bloque
  la palette → fermée par « Cancel ».
- Libellés de `showQuickPick` comparés en entier : « Remember for nucleo-f429zi (lepton probe set) ».
- `seed add` d'un greffon encore déclaré : lepton rend 1 et `c.lepton` lève → « erreur », pas « échec ».
- Import mkconf : sans `generate` en préparation, les presets citent déjà le XML du projet ; pas de rappel.
- Extension 0.5.2 avec `lepton.path` en `~/` : l'enveloppe n'est jamais appelée → « enveloppe contournée ».
- zsh : `"${c}:extension/…"`, sinon `:e` est un modificateur.
- La suite rend le code 1 tant qu'E1 n'est pas corrigé (`ep6/aucune`).

## Critères de validation
- [x] PA-V9 tranché avant le premier scénario.
- [x] Chaque essai des sources a une ligne d'inventaire et un classement.
- [x] Chaque essai « converti » a un scénario qui cite sa source ; verdict identique sur trois exécutions.
- [x] Chaque scénario d'absence dit son délai d'observation.
- [x] Les scénarios de choix de la sonde disent en tête qu'ils simulent `lepton probe list`.
- [x] Aucune écriture flash, aucun OpenOCD atteignant une sonde réelle : garde en tête de chaque scénario de sonde.
- [x] Aucun verdict « enveloppe contournée » hors de la contre-épreuve D23 où il est attendu (E3).
- [x] Relevé du profil réel identique avant et après.
- [x] Suite entière (VIA-2 et VIA-4) dans les deux ordres : mêmes verdicts.
- [x] `git diff --stat main -- extension/src` : vide.
- [x] Essai témoin faux de VIA-1 : toujours en échec.
- [x] PA-V10 tranché et consigné.

## Reprise
VIA-5, depuis `main` ; s'arrêter au PA-V11 avant le premier scénario :
```
git switch main && git log --oneline -3
cat doc/vscodium-interface-automate/etapes/VIA-5-espace-genere.md
cat essais-vscodium/README.md
```
