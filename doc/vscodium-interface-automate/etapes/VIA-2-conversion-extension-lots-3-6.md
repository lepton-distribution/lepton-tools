# Étape VIA-2 — Conversion des grilles de l'extension : lots 3 à 6 (hors débogage et cartes)

## Contexte
Les lots 3 à 6 d'ENV-12 ont validé l'extension par des grilles jouées à la main dans VSCodium.
Cette étape les convertit en scénarios sur le socle de VIA-1. Archétype : infrastructure ; la
conversion est **iso-fonctionnelle** : un scénario reproduit les gestes et les constats de l'essai
manuel d'origine, sans en ajouter ni en retirer. L'extension n'est pas modifiée. Un défaut de
l'extension trouvé par un scénario n'est pas corrigé ici : il est présenté à l'utilisateur.

## Prérequis
- VIA-1 terminée ; lire `rapports/via-1-socle.md` (mode d'emploi) et les décisions PA-V3, PA-V4.
- Sources des grilles, à lire en entier :
  - `doc/devenv/rapports/env-12-lot3.md` §2 (F2, F3, F4, bilinguisme) ;
  - `doc/devenv/rapports/env-12-lot4.md` §4 (F5, 8 points) ;
  - `doc/devenv/rapports/env-12-lot5.md` §4 (F6, L3-4, 8 points) ;
  - `doc/devenv/rapports/env-12-lot6.md` §5 (points 7 à 9 : F7) et §9 (A1 à A7, B1 à B4).
- Hors de cette étape : points 1 à 6 et témoin B du §5, B5 à B7 du §9 (débogage : VIA-3) ; §10
  (cartes : VIA-9).
- Extensions tierces du profil selon le PA-V3 : B1 à B3 demandent CMake Tools et clangd.
- Branche `vscodium-interface-automate/via-2`, depuis `main`.

## Tâches

### 1. Inventaire, sans rien écrire d'autre → PA-V5
Rapport `rapports/via-2-conversion.md` §1 : une ligne par point de grille des quatre sources.
Colonnes : source (rapport, section, point) ; fonction (F1 à F7, L3-4) ; gestes ; constat
attendu ; preuve calculable proposée (journal, instantané, texte de la fenêtre, *Problèmes*) ;
classement :
- **converti** : même geste, même constat ;
- **caduc** : l'extension 0.6.1 ou `lepton` 0.5.1 ne se comportent plus ainsi (dire depuis quelle
  étape), ou le rootstock d'essai d'origine n'a plus cette forme (T6) ;
- **non convertible** : geste ou constat hors de portée du socle (dire lequel) ; candidat de
  VIA-8.

Relever aussi les points que deux grilles répètent : un seul scénario, les deux sources citées.

Pour B1 à B3, dont le constat est produit par CMake Tools ou clangd, dire ce qu'un échec
signalerait : défaut de l'extension Lepton, de l'espace généré, ou changement d'une extension
tierce (T5).

**PA-V5** : l'utilisateur valide le classement, le sort des points caducs (abandonnés ou réécrits
pour le comportement actuel), le rootstock d'essai, et dit si les constats des extensions tierces
entrent dans la suite et ce qu'un échec y déclenche (T5).

### 2. Conversion
Un scénario par point retenu, dans l'ordre : A1 à A7 du lot 6 (F1, F6, F2, F3, L3-4, F5 JSON, F5
XML), B4 puis B1 à B3 (F7, F4 ; extensions tierces), puis les points des lots 3 à 5 non couverts.
Pour chaque scénario :
- en tête, sa source (rapport, section, point) ;
- les gestes de l'essai manuel, par l'interface : palette, explorateur, vue « Architecture »,
  éditeur, notifications et leurs boutons. Un geste que l'essai faisait au terminal (A3 : `touch`
  et `rm` dans le clone) reste une commande du scénario ;
- une preuve par constat, selon la forme du PA-V3 ;
- le critère d'équivalence du PA-V3 (T2), s'il s'applique à ce point.

### 3. Exécution et écarts
- Chaque scénario : trois exécutions de suite, trois verdicts identiques.
- La suite entière, dans l'ordre puis dans l'ordre inverse : mêmes verdicts (aucun scénario ne
  dépend de l'état laissé par un autre).
- Tout écart entre le verdict d'un scénario et le constat consigné dans le rapport d'origine :
  l'expliquer (comportement changé depuis, défaut du scénario, défaut de l'extension), ne rien
  corriger dans `extension/`.

### 4. Rapport et PA-V6
`rapports/via-2-conversion.md` : inventaire mis à jour (scénario de chaque point), verdicts,
écarts, durée de la suite. **PA-V6** : rapport accepté ; suite de chaque écart (ticket impossible
pour lepton-tools : hors-plan ou étape) ; fusion dans `main` et push (PA-P).

## Critères de validation
- [ ] PA-V5 tranché avant le premier scénario.
- [ ] Chaque point des quatre sources a une ligne d'inventaire et un classement.
- [ ] Chaque point « converti » a un scénario qui cite sa source ; verdict identique sur trois
      exécutions.
- [ ] Suite jouée dans les deux ordres : mêmes verdicts.
- [ ] Essai témoin faux de VIA-1 : toujours en échec.
- [ ] `git diff --stat main -- extension/src` : vide.
- [ ] Relevé du profil réel (ORCHESTRATION §1) identique avant et après.
- [ ] Aucun verdict « enveloppe contournée » ; les scénarios B2, B3 et F7 du §5, qui régénèrent
      l'espace, gardent leurs appels au journal.
- [ ] PA-V6 tranché et consigné.

## Pièges connus
- L'explorateur masque `scion/` des dossiers « git · … » de l'espace (L6-9) : A3 passe par une
  commande, pas par l'explorateur.
- B2 et B3 : CMake Tools ne relisait pas les presets sans rechargement (L6-5, corrigé par
  `lepton generate`) ; le constat porte sur CMake Tools, une extension tierce (T5).
- B2, B3 et les points 7 et 8 du §5 (`seed config add/remove`) régénèrent l'espace : un réglage
  d'essai posé dans l'espace y est effacé. Les réglages d'essai sont dans le profil (PA-V3) ; le
  vérifier par la garde de l'enveloppe du socle.
- A6 : l'erreur de *Problèmes* apparaît après un délai réglable (`lepton.diagnostics.delay`) et se
  retire à l'annulation de la saisie : attendre la condition, puis son retrait.
- A5 : une suppression dans le trunk faite pendant un `lepton` ou dans les 3 s qui suivent est
  ignorée par l'extension (`src/watch.ts`) : attendre la fin du dernier appel du journal.
- Les libellés des commandes sont traduits : repères textuels dans la langue retenue au PA-V3.
- Tentation d'améliorer un essai en le convertissant : tout constat ajouté est une question
  (ORCHESTRATION §1).

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V5 et PA-V6, nombre de scénarios, journal,
« Prochaine action » (VIA-3 ou VIA-4). `HORS-PLAN.md` : points caducs abandonnés, points non
convertibles, écarts écartés. Passation `handoff/via-2.md`.
