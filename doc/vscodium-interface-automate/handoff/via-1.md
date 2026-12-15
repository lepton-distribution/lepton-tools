# Passation VIA-1 — Socle, puis preuve sur Debian (T12) — sessions du 2026-12-15

Remplace la passation de la session du socle (844bac5) ; la session suivante, hors étape, a porté sur Debian.

## Statut
terminée — socle `essais-vscodium/` éprouvé sur le Mac et sur la VM Debian ; PA-V3, PA-V4 et T12 clos.

## État exact des dépôts
| Dépôt | Branche | Dernier commit | Propre ? |
| --- | --- | --- | --- |
| lepton-tools (Mac) | `vscodium-interface-automate/via-1`, à fusionner dans `main` (`--no-ff`) et `main` à pousser : accordé | « vscodium-interface-automate(via-1): état et passation (Debian) » | oui après ce commit |
| lepton-tools (VM) | `vscodium-interface-automate/via-1-debian` | 90d0dd3, poussé, fusionné | oui (`FIN-*`) |

## Fait
- Session du socle : `rapports/via-1-socle.md` §1 à §6.
- Session Debian : §7 du même rapport ; `rapports/via-1-debian.md` ; consignes `consignes/via-1-debian.md` et
  `via-1-debian-2.md`. Correction du socle : 59ac947.

## Reste à faire
- Rien.

## Ce qui reste hors du dépôt
- Mac : `essais/vscodium/` supprimé après ce commit (accordé). 30 espaces d'essai dans la liste réelle des
  récents de VSCodium, laissés par décision.
- VM : `essais-vscodium/node_modules/` ; dix répertoires de journaux d'essai dans `~/.local/state/VSCodium`.
  Aucun VSCodium d'essai ouvert.

## Décisions
| Décision | Auteur | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-V3, PA-V4 | utilisateur | oui |
| RVIA1-1, RVIA1-2 : consignes, correction dans la session, périmètre de l'isolation, récents laissés, clôture | utilisateur | oui |
| Preuve « aucun appel » et construction dans un scénario : à écrire en VIA-2 si un point le demande | proposition non validée | non (rapport §6) |

## Pièges rencontrés
- VSCodium écrit hors de `--user-data-dir` et `--extensions-dir` : stockage partagé (deux hôtes), journaux
  (Linux). Passer par `optionsProfil()`, jamais par des options écrites à la main.
- Un relevé « identique » ne vaut que pour ce qu'il relève.
- VM : `~/lepton` n'a pas les quatre clones ; `env LEPTON_REF_ROOTSTOCK=…` sort de la règle `allow`, le
  classifieur en décide (accepté quatre fois). À prévoir dans la consigne de VIA-10.
- Fenêtre jamais ouverte (macOS) → socket au-delà de 103 caractères → répertoires de travail courts.
- Preuve qui passe aussi dans le témoin → prendre un texte propre à l'extension ; jouer la contre-épreuve.
- Construction en échec, « `build/host/mklepton` missing » → preset `host` à construire d'abord.
- `lancer.mjs` se lance seul ; au-delà de 10 min, en arrière-plan.
- Long texte passé par `cat <<EOF` : refusé par le hook de `lepton-tickets` → écrire le fichier par l'outil
  d'écriture.

## Critères de validation
- [x] Ceux de VIA-1 (socle) : 844bac5. « Profil réel identique » : ne couvrait pas le stockage partagé ;
      corrigé et rejoué.
- [x] A4 sur la VM : 10 « conforme » sur 10 ; témoin faux en échec ; enveloppe contournée détectée.
- [x] Profil réel (relevé élargi) et clones de référence identiques, sur les deux hôtes.
- [ ] Wayland : non essayé.

## Reprise
VIA-2, depuis `main` :
```
git switch main && git log --oneline -3
sed -n '/^## Lancer/,/^## Lire/p' essais-vscodium/README.md
cat doc/vscodium-interface-automate/etapes/VIA-2-conversion-extension-lots-3-6.md
```
