# Passation VIA-1 — Socle : lanceur, profil et rootstock d'essai, outils de preuve, forme d'un scénario — session du 2026-12-15

## Statut
terminée — socle `essais-vscodium/` éprouvé sur le Mac ; PA-V3 et PA-V4 clos. Rien de joué sur Debian.

## État exact des dépôts
| Dépôt | Branche | Dernier commit | Propre ? |
| --- | --- | --- | --- |
| lepton-tools | `vscodium-interface-automate/via-1`, à fusionner dans `main` (`--no-ff`) et `main` à pousser : accordé | « vscodium-interface-automate(via-1): état et passation » | oui après ce commit |
| `<ROOTSTOCK>`, quatre clones lus | `master` | noyau 4665d75, qemu-mps2 3954357, qemu-mps2-an386 6e205f0, lepton-basic 2d7ed5b | oui, inchangés |

## Fait pendant la session
- Audit : `rapports/via-1-socle.md` §1. Socle, A4, trois contrôles du socle : 6aa9d8b. Règle de
  permission : e4ae081. Mode d'emploi : `essais-vscodium/README.md`.
- Preuves : `rapports/via-1-socle.md` §3 et `rapports/via-1-socle/`.

## Reste à faire dans l'étape
- Rien. Avant VIA-2 : A4 sur la VM (T12), session hors étape.

## Ce qui reste sous `essais/`
- Rien de ce chantier : `via-0/`, `via-1/` et `vscodium/` supprimés. Aucun VSCodium d'essai ouvert.

## Décisions
| Décision | Auteur | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-V3 : sept lignes (emplacement, scénario, rapport, rootstock, langue, équivalence, permission) | utilisateur | oui |
| PA-V4 : rapport, essais, Debian, fusion et push | utilisateur | oui |
| Preuve « aucun appel » et construction dans un scénario : à écrire en VIA-2 si un point le demande | proposition non validée | non (rapport §6) |

## Pièges rencontrés
- Fenêtre jamais ouverte → chemin du socket de VSCodium au-delà de 103 caractères (macOS) →
  répertoires de travail courts, refus explicite.
- Preuve qui passe aussi dans le témoin → nom du fichier dans l'explorateur → prendre un texte propre à
  l'extension ; jouer la contre-épreuve.
- Construction en échec, « `build/host/mklepton` missing » → preset `host` à construire d'abord.
- Commande composée refusée par le mode auto, répertoire courant déplacé → lancer `lancer.mjs` seul,
  par `~/lepton-tools-dev/lepton-tools/essais-vscodium/lancer.mjs`.

## Critères de validation
- [x] PA-V3 tranché avant le premier commit hors de `doc/vscodium-interface-automate/`.
- [x] `playwright-core` en version exacte ; aucune autre dépendance.
- [x] A4 : dix « conforme » sur dix ; témoin faux : échec ; s'il passe, code de retour non nul.
- [x] Relevé du profil réel identique avant et après chaque exécution menée à son terme (non relevé
      pour l'exécution interrompue exprès).
- [x] Espace régénéré en cours de route : appels toujours au journal (par `seed config add`).
- [x] Aucun chemin absolu de poste dans les outils versionnés.
- [x] `extension/package.json` inchangé.
- [x] Clones de `<ROOTSTOCK>` lus : identiques avant et après.
- [x] PA-V4 tranché et consigné.

## Reprise
Session hors étape, A4 sur la VM. À prévoir dans la consigne `consignes/via-1-debian.md` :
- préalables : `main` à jour, VSCodium 1.143.17232, `lepton` 0.5.1, rootstock de référence et ses quatre
  clones (`LEPTON_REF_ROOTSTOCK` s'il n'est pas `~/lepton`), session graphique ouverte, `npm ci` ;
- à constater : exécutable `/usr/share/codium/codium`, `product.json`, lanceur `codium`, Node 20.19.2
  (T7), `cp --reflink=auto`, module perl `Time::HiRes` de l'enveloppe ;
- commandes : `lancer.mjs --rejeux 10 lot6/a4`, puis `lancer.mjs socle`.
```
git switch main && git log --oneline -3
sed -n '/^## Lancer/,/^## Lire/p' essais-vscodium/README.md
awk '/^### 2bis/{p=1} /^## 3/{p=0} p' doc/devenv/ORCHESTRATION.md
```
