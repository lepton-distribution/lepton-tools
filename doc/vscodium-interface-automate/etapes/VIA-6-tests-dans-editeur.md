# Étape VIA-6 — Tests dans l'éditeur : courses de temps, F8 avec adaptateur factice

## Contexte
Huit modules de l'extension importent `vscode` et n'ont aucun test automatique (`CADRAGE.md`
§2.2). Les scénarios de VIA-2 à VIA-5 les exercent par l'interface. P3 ajoute un second moyen :
des tests exécutés **dans** VSCodium, par son hôte d'extensions, sans passer par l'interface. Ils
visent ce que l'interface prouve mal : les courses de temps (L6-6 : un traceur de débogage rendu
après 1 s est abandonné) et la réécriture des messages de l'adaptateur de débogage (L6-4), sans
QEMU ni Cortex-Debug. Archétype : infrastructure. Cette étape ne dépend pas du prototype (VIA-0) :
elle reste valable s'il échoue.

Borne : pas de couverture générale des huit modules. Les cas sont ceux du PA-V13.

## Prérequis
- PA-V0 clos. VIA-1 conseillée (profil d'essai, rootstock d'essai, enveloppe de `lepton`).
- `extension/README.md` ; `extension/src/debug.ts`, `srcmap.ts`, `runner.ts`, `batch.ts` ;
  `extension/test/` (tests `node:test` existants).
- `doc/devenv/rapports/env-12-lot6.md` §6 (L6-3, L6-4), §11 (L6-6).
- Branche `vscodium-interface-automate/via-6`, depuis `main`.

## Tâches

### 1. Audit et essai borné, sans modifier `extension/`
Rapport `rapports/via-6-editeur.md` §1. Dans `~/lepton-tools-dev/essais/via-6/`, profil d'essai,
avec un module de test jetable :
- l'exécutable Electron de VSCodium lancé avec `--extensionDevelopmentPath=<extension>` et
  `--extensionTestsPath=<module>` exécute le module, et son code de retour suit le résultat
  (un test qui passe : 0 ; un test qui échoue : non nul) ;
- où va la sortie du module (sortie standard du processus, fichier) ;
- `node:test` fonctionne-t-il dans l'hôte d'extensions (Node du runtime : `STATUS.md`
  §Versions) ; sinon ce qu'il faut à la place, sans dépendance nouvelle ;
- un adaptateur de débogage factice se déclare-t-il depuis le module de test (API
  `vscode.debug`), et l'extension y attache-t-elle son traceur ;
- ce que le test peut observer de l'extension sans la modifier : commandes
  (`vscode.commands.executeCommand`), diagnostics (`vscode.languages.getDiagnostics`), éditeur
  actif, journal de l'enveloppe ;
- ce qu'il ne peut pas observer sans retouche : dialogues (`showInputBox`, `showQuickPick`,
  confirmations modales), contenu de la vue « Architecture » (`activate()` ne rend rien).

### 2. Point d'arrêt → PA-V13
Présenter, avec les faits de l'audit :
1. le lancement retenu et le lanceur de tests ;
2. T10 : sources compilées (`--extensionDevelopmentPath`) ou `.vsix` installé ;
3. T3 : aucune retouche de l'extension, ou retouche minimale (laquelle, pourquoi, effet sur la
   version et le `.vsix`) ;
4. la liste des cas, bornée : au moins L6-6 (traceur disponible à la première session) et L6-4
   (source du clone ramenée au trunk dans un message de pile) ; tout autre cas est proposé un par
   un, avec le défaut passé ou l'essai manuel qu'il couvre ;
5. l'emplacement des tests et la commande (`npm run …`), distincte de `npm test`.

Aucun code avant l'accord.

### 3. Réalisation
Selon le PA-V13 :
- lanceur des tests dans l'éditeur : profil d'essai, garde du profil réel (comme le socle) ;
- adaptateur de débogage factice : il envoie un arrêt et une pile dont les sources sont des
  chemins du clone d'un rootstock d'essai ;
- cas L6-6, rendu déterministe : l'enveloppe de `lepton` retarde `seed status --json` d'une durée
  paramétrée, supérieure à 1 s ; la session de débogage démarre pendant ce retard ; l'adaptateur
  factice n'envoie sa pile qu'après un signal (fin de `seed status` au journal). Attendu en
  0.6.1 : le traceur est rendu aussitôt, et la source reçue est sous `trunk/`. Sans ce montage le
  verdict est indéterminé : la réécriture exige la table (`extension/src/debug.ts`), qu'un
  adaptateur instantané peut devancer ;
- cas L6-4 : la source reçue par l'éditeur est sous `trunk/` ; avec
  `lepton.debug.trunkPaths` à `false`, elle reste sous `depots/` ;
- autres cas retenus.

### 4. Preuve
- Chaque cas : dix exécutions, dix verdicts identiques.
- Cas témoin faux, gardé dans la suite : un test qui doit échouer ; s'il passe, la commande rend
  un code non nul.
- Contre-épreuve de L6-6 : avec le même retard, le cas échoue sur l'extension 0.5.0 (traceur rendu
  après la lecture de `seed status`, abandonné par VSCodium après 1 s). La 0.5.0 s'obtient par
  `git show 27e697f:extension/dist/lepton-0.5.0.vsix` (ou les sources de ce commit, selon T10) ;
  si elle ne se lance plus avec le `lepton` actuel, le dire.
- `npm test` : inchangé (nombre de tests relevé avant et après).

### 5. Rapport et PA-V14
`rapports/via-6-editeur.md` : audit, réalisé, preuves, ce que ces tests ne couvrent pas.
**PA-V14** : rapport accepté ; fusion dans `main` et push (PA-P).

## Critères de validation
- [ ] PA-V13 tranché avant le premier commit hors de `doc/vscodium-interface-automate/`.
- [ ] Un test qui échoue donne un code de retour non nul ; le cas témoin faux le prouve à chaque
      exécution.
- [ ] Cas L6-6 et L6-4 : dix verdicts identiques sur dix ; témoin `lepton.debug.trunkPaths:
      false` différent.
- [ ] Aucune dépendance ajoutée sans décision ; `npm test` inchangé.
- [ ] Si `extension/package.json` ou `extension/src` changent (commande `npm run …` ajoutée,
      retouche T3) : règle d'`extension/README.md` suivie (version, `.vsix` : il embarque
      `package.json`) ; `git diff` limité à ce qui est décidé au PA-V13.
- [ ] Relevé du profil réel (ORCHESTRATION §1) identique avant et après.
- [ ] PA-V14 tranché et consigné.

## Pièges connus
- Le lanceur `codium` rend 0 aussitôt : lancer l'exécutable Electron, sinon tous les tests
  « passent ».
- `onDidSendMessage` modifie le message en place (L6-4) : l'effet dépend de l'ordre dans lequel
  l'hôte d'extensions de VSCodium 1.135 transmet le message ; le test constate cet ordre, il ne le
  garantit pas pour une autre version. Même ordre lu dans le code de 1.143.17232, version
  épinglée depuis le 2026-12-15 (`rapports/vscodium-1.143.md`).
- L'extension s'active à l'ouverture de toute fenêtre (`onStartupFinished`) et lance
  `seed status --json` : sans rootstock ouvert, pas de table clone → trunk, donc pas de
  réécriture.
- Les sources compilées vont dans `out/`, non suivi par git : compiler avant de lancer.
- Remplacer un dialogue dans un test change ce qui est testé : le dire dans le cas (T3).
- Couverture qui s'étend : un cas sans défaut passé ni essai manuel d'origine est une question.

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V13 et PA-V14, version de l'extension si elle change,
journal, « Prochaine action ». `HORS-PLAN.md` : cas écartés. Passation `handoff/via-6.md`.
