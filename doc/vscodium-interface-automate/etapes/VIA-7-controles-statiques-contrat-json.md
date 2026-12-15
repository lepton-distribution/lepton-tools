# Étape VIA-7 — Contrôles statiques et contrat JSON

## Contexte
Deux familles de défauts se voient sans lancer VSCodium, et aucun test ne les cherche de façon
générale :
- **incohérences du paquet de l'extension** : H14 d'espace-projet (réglage `lepton.probeSerial`
  utilisé mais non déclaré dans `extension/package.json`) n'a été vu qu'à un essai manuel sur la
  VM. Depuis EP-9, `extension/test/package.test.ts` contrôle la déclaration de ce réglage-là, et de
  lui seul ;
- **dérive du contrat entre `lepton` et l'extension** : l'extension lit les sorties `--json` de
  `lepton` par des interfaces TypeScript recopiées à la main (`extension/src/lepton.ts`, d'après
  `doc/devenv/rapports/env-8-interface.md`) ; `pytest` contrôle ces sorties de son côté ; rien ne
  relie les deux.

P3 inclut les deux au plan. Une étape, deux lots, dans l'ordre, une session par lot. Archétype : infrastructure ; les
contrôles s'ajoutent aux mécanismes en place (`npm test`, `pytest`), sans en créer de parallèles.
Cette étape ne dépend ni du prototype ni du socle : elle se place à tout moment après le PA-V0.

## Prérequis
- PA-V0 clos.
- `extension/test/package.test.ts` et `l10n.test.ts` (modèles de contrôle statique) ;
  `extension/package.json` ; `extension/src/` ; `extension/README.md`.
- `doc/devenv/rapports/env-8-interface.md` (§12 `file owner`, §13 `check`, §14 `seed tree`, et
  la section de `seed status`, à relever) ; `doc/espace-projet/rapports/ep-6-sondes.md` pour
  `probe list`, absent du précédent ; `tests/` (`pytest`).
- Nombres de départ à relever : tests de `npm test`, tests de `pytest`.
- Branche `vscodium-interface-automate/via-7`, depuis `main`.

## Tâches

### 1. Audit, sans rien modifier
Rapport `rapports/via-7-controles.md` §1.

Lot 1, contrôles statiques. Relever l'état réel, et pour chaque contrôle candidat s'il passe
aujourd'hui :
- réglages `lepton.*` lus par `extension/src/` ; réglages `lepton.*` écrits ou lus par
  `lepton/generate.py` et les modèles de `lepton/templates/` ; réglages déclarés dans
  `contributes.configuration` : écarts dans les deux sens ;
- valeurs de `contextValue` posées par `extension/src/tree.ts` ; valeurs citées par les `when`
  des menus `view/item/context` : écarts dans les deux sens ;
- commandes masquées de la palette (`commandPalette`, `when: false`) : chacune est appelée par un
  menu, par le code ou par l'espace généré (`lepton.choisirSonde`) ;
- contenu du `.vsix` de `dist/` : fichiers attendus présents (`out/src/*.js`, `package.json`,
  `package.nls*.json`, `l10n/`), `out/test/` et `src/` absents.

Lot 2, contrat JSON. Relever :
- chaque commande `--json` appelée par l'extension, l'interface TypeScript qui la lit, les champs
  réellement lus par le code ;
- pour chaque champ lu : le test `pytest` qui le produit, s'il existe ;
- les formes possibles du lien : sorties réelles écrites par `pytest` dans un répertoire lu par
  `node --test` ; sorties d'exemple versionnées et contrôlées des deux côtés ; schéma JSON des
  sorties. Coût et point faible de chacune.

### 2. Point d'arrêt → PA-V15
Présenter : la liste des contrôles statiques retenus, un par un, avec le défaut passé qu'il aurait
vu ou l'écart qu'il trouve aujourd'hui ; la forme du contrat JSON (où les sorties sont produites,
où elles sont lues, versionnées ou non, ordre de lancement de `pytest` et de `npm test`) ; le sort
d'un écart trouvé par l'audit (corrigé ici, étape, hors-plan). Aucun code avant l'accord.

### 3. Lot 1 — contrôles statiques
- Tests ajoutés à `extension/test/`, dans le style de `package.test.ts` (lecture des fichiers,
  `node:assert`), lancés par `npm test`.
- Le contrôle général « tout réglage lu est déclaré » s'ajoute au test existant de
  `lepton.probeSerial`, sans le remplacer.
- Chaque contrôle écrit d'abord, constaté en échec sur l'état qu'il doit refuser (H14 : sur
  `extension/package.json` de la version 0.6.0, `git show`), puis en succès sur l'état actuel.

### 4. Lot 2 — contrat JSON
Selon le PA-V15 :
- côté `pytest` : sorties `--json` de `file owner`, `seed status`, `seed tree`, `check`,
  `probe list` produites sur les fixtures existantes ;
- côté `node --test` : ces sorties relues ; tout champ lu par l'extension est présent, du type
  attendu ; un champ supprimé ou renommé fait échouer le test ;
- épreuve : retirer un champ lu d'une sortie d'exemple fait échouer le contrôle (mutation
  rejouée, puis annulée).

### 5. Rapport et PA-V16
`rapports/via-7-controles.md` : audit, contrôles retenus, épreuves, nombres de tests avant et
après. **PA-V16** : rapport accepté ; fusion dans `main` et push (PA-P).

## Critères de validation
- [ ] PA-V15 tranché avant le premier commit hors de `doc/vscodium-interface-automate/`.
- [ ] Chaque contrôle statique a été vu en échec sur un état fautif, puis en succès.
- [ ] Contrat JSON : une mutation par commande `--json` fait échouer le contrôle.
- [ ] `npm test` et `pytest` verts ; nombres de tests relevés avant et après ; aucun test retiré.
- [ ] Aucune dépendance ajoutée.
- [ ] `git diff --stat main -- lepton extension/src` : vide, sauf correction décidée au PA-V15.
- [ ] Si `extension/package.json` ou `extension/src` changent : règle d'`extension/README.md`
      suivie (version, `.vsix`).
- [ ] PA-V16 tranché et consigné.

## Pièges connus
- Un contrôle par recherche de texte dans les sources (`package.test.ts` cherche `"<id>"`) se
  trompe si un réglage est lu par un nom composé (`getConfiguration("lepton").get("autoGraft.enabled")`)
  ou construit : relever les formes réelles à l'audit avant d'écrire l'expression.
- `lepton.probeSerial` est posé par le JSON de l'espace et conservé par `generate` : chercher les
  réglages aussi hors de `extension/src/`.
- Des sorties d'exemple versionnées vieillissent sans bruit si rien ne les régénère : le contrat
  doit échouer quand `lepton` change, pas seulement quand l'extension change.
- Les sorties réelles portent des chemins absolus et des hashes de commit : contrôler les champs
  et leurs types, pas les valeurs.
- Corriger un écart trouvé par l'audit dans la même étape ajoute une seconde variable : seulement
  sur décision du PA-V15.

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V15 et PA-V16, nombres de tests, version de
l'extension si elle change, journal, « Prochaine action ». `HORS-PLAN.md` : contrôles et écarts
écartés. Passation `handoff/via-7.md`.
