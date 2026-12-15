# Passation VIA-0 — Prototype : un point de grille rejoué par Playwright attaché à VSCodium — session du 2026-12-15

## Statut
terminée — A4 conforme dix fois sur dix sur le Mac (VSCodium 1.143.17232), témoin faux en échec ;
PA-V1 et PA-V2 clos.

## État exact des dépôts
| Dépôt | Branche | Dernier commit | Propre ? |
| --- | --- | --- | --- |
| lepton-tools | `vscodium-interface-automate/via-0`, à fusionner dans `main` (`--no-ff`) et `main` à pousser : accordé | « vscodium-interface-automate(via-0): état et passation » | oui après ce commit |
| `<ROOTSTOCK>`, quatre clones lus | `master` | noyau 4665d75, qemu-mps2 3954357, qemu-mps2-an386 6e205f0, lepton-basic 2d7ed5b | oui, inchangés |

## Fait pendant la session
- Attache, scénario A4, dix rejeux, témoin faux et son contrôle, palette, vue « Architecture »,
  menus contextuels, perte de focus : `rapports/via-0-prototype.md`.
- Scripts : `rapports/via-0-prototype/` (`pilote.mjs`, `a4.mjs`, `rejeux.sh`, `reponses.mjs`,
  `explorer.mjs`, `relever-profil-reel.sh`). Ce sont des pièces du rapport, pas le socle.

## Reste à faire dans l'étape
- Rien. Non conclus, par construction : Debian (exécutable, session graphique) et Node 20.19.2.

## Ce qui reste sous `essais/`
- `~/lepton-tools-dev/essais/via-0/` (156 Mo) : rootstock `rejeux/` à l'état de départ, `profil/`,
  `pilote/` (`playwright-core` 1.66.0), `releves/`. Gardé jusqu'à VIA-1.
- Rootstock du témoin : supprimé. Aucun VSCodium d'essai ouvert.

## Décisions
| Décision | Auteur | Consignée dans STATUS ? |
| --- | --- | --- |
| VIA-0 jouée sur VSCodium 1.143.17232 | utilisateur | oui |
| PA-V1 : paquet, rootstock, témoin, exécutable et port | utilisateur | oui |
| PA-V2 : direction maintenue, menus `custom`, VM avant VIA-2, épinglage relevé, O1 hors plan, essais gardés, fusion et push | utilisateur | oui |
| Pour le PA-V3 : attendre le message « Watching … » du canal « Lepton » ; langue du profil d'essai ; `file add --adopt` puis `file remove` pour T1 | proposition non validée | non (rapport §7) |

## Pièges rencontrés
- Fichier non redirigé à la première exécution → geste fait avant la pose de l'observateur de
  l'extension → attendre la fin des appels de `lepton` avant d'agir.
- Menu contextuel introuvable → dessiné par macOS par défaut → `window.menuStyle: custom`.
- Fermeture de plus de 20 s → menu du système resté ouvert → ne pas l'ouvrir dans un scénario.
- Interface en anglais malgré `argv.json` en `fr` → pack de langue absent du profil d'essai.
- Commande refusée par le hook du plugin `lepton-tickets` (« non analysable ») → long heredoc avec
  apostrophes → écrire les fichiers avec l'outil d'écriture.

## Critères de validation
- [x] PA-V1 tranché avant toute installation ; PA-V2 tranché ; consignés.
- [x] `git diff --stat main -- . ':!doc/vscodium-interface-automate'` : vide.
- [x] Relevé du profil réel identique avant et après.
- [x] Dix rejeux relevés, tous conformes.
- [x] Le témoin faux échoue ; son rootstock est supprimé.
- [x] Chaque point du §6.7 a une réponse, ou « non conclu » avec la raison.
- [x] Clones de `<ROOTSTOCK>` lus : identiques au relevé de départ.

## Reprise
Session dédiée au relèvement de l'épinglage de VSCodium, avant VIA-1 : faire fixer par
l'utilisateur son rattachement et son périmètre, puis lire :
```
grep -n 'VSCODIUM_VERSION\|SHA' scripts/install-vscodium.sh
grep -rn '1\.135' --include='*.md' --include='*.sh' --include='*.json' --exclude-dir=node_modules . | cut -c1-160
```
