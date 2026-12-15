# Étape VIA-1 — Socle : lanceur, profil et rootstock d'essai, outils de preuve, forme d'un scénario

## Contexte
VIA-0 a prouvé (ou révisé, PA-V2) la direction sur un point de grille, avec des scripts jetables.
Cette étape en fait un socle versionné : ce qu'il faut pour écrire un scénario en ne décrivant que
ses gestes et ses preuves. Archétype : infrastructure. Principes : versions épinglées ; reprise
des instruments existants (`CADRAGE.md` §2.4) au lieu d'en créer de parallèles ; l'outillage sert
les étapes de conversion et n'a pas de feuille de route propre (ORCHESTRATION §1). Première étape
qui modifie le dépôt hors de ce dossier.

## Prérequis
- VIA-0 terminée ; PA-V2 clos sans abandon de la direction. Lire `rapports/via-0-prototype.md`
  et les décisions PA-V1 et PA-V2 avant tout.
- Versions : `STATUS.md` §Versions (dont `playwright-core`, fixée au PA-V1).
- `extension/README.md` (version, `.vsix` de `dist/`, `npm test`) ; `scripts/extensions.lst`.
- Skill `lepton-rootstock` ; `scripts/supprimer-essai.sh`.
- Branche `vscodium-interface-automate/via-1`, depuis `main`.

## Tâches

### 1. Audit, sans rien modifier
Rapport `rapports/via-1-socle.md` §1 :
- ce que `extension/package.json` embarque dans le `.vsix` (`.vscodeignore`) : une dépendance de
  développement ajoutée change-t-elle le `.vsix`, donc la version (test « dist/ : un seul .vsix »
  de `extension/test/package.test.ts`) ;
- sources possibles d'un rootstock d'essai et leur coût : `lepton seed new` à la manière de
  `scripts/bout-en-bout.sh`, fixtures de `tests/conftest.py`, copie d'un rootstock d'essai (skill
  `lepton-rootstock`) ; lequel porte un greffon projet, une configuration QEMU, un `build/` ;
- ce que le hook `.claude/hooks/proteger-trunk.py` et `scripts/supprimer-essai.sh` refusent pour
  un rootstock d'essai, et ce qu'un scénario en échec peut laisser dans son trunk (T1) ;
- extensions tierces nécessaires aux scénarios de VIA-2 à VIA-5 (`scripts/extensions.lst`), et
  moyens de les mettre dans un profil d'essai sans réseau à chaque exécution ;
- volume sur disque d'un profil d'essai avec ces extensions et d'un rootstock d'essai construit ;
  nombre de profils et de rootstocks qu'une exécution de la suite crée ;
- ce que `lepton generate` réécrit dans l'espace de travail (`lepton/generate.py`,
  `workspace_settings`) et les commandes qui le rappellent (`seed config add/remove`,
  `probe set/unset`) : un réglage d'essai posé dans l'espace n'y survit pas ;
- règles de permission (`.claude/settings.json`) et formes des commandes
  (`doc/devenv/ORCHESTRATION.md` §2bis) : ce qu'une session peut lancer sans invite ;
- langue de l'interface dans un profil d'essai (constat de VIA-0) ;
- `.vsix` antérieurs atteignables par `git show <commit>:extension/dist/lepton-<version>.vsix`,
  et version de `lepton` que chacun suppose (T2).

### 2. Point d'arrêt → PA-V3
Présenter, avec les faits de l'audit, une proposition pour chaque point ; **aucun code avant
l'accord** :
1. emplacement des scénarios et des outils dans le dépôt `<À CONFIRMER au PA-V3>` ;
2. emplacement de la dépendance `playwright-core` (paquet de l'extension ou paquet à part), en
   version exacte ;
3. forme d'un scénario : ses gestes, et pour chaque étape sa preuve (lignes du journal, écart de
   l'instantané, texte de la fenêtre) ;
4. forme du rapport d'exécution et des pièces (journal, instantanés, captures) ; reprise ou non
   de `scripts/comparer-releves.py` ;
5. source du rootstock d'essai et remise à l'état de départ entre deux scénarios ;
6. langue de l'interface des scénarios ; extensions tierces du profil ;
7. T1 : conduite quand un fichier reste dans le trunk d'un rootstock d'essai ;
8. T2 : critère d'équivalence d'un scénario avec l'essai manuel qu'il remplace ;
9. commande de lancement (un scénario, une grille, tout) et règle de permission : une règle
   `allow` de `.claude/settings.json` ou non, sa forme exacte ; sans elle, la commande passe au
   classifieur ou à l'utilisateur, et le besoin B1 (« sans l'utilisateur ») n'est pas tenu ;
10. où se posent les réglages d'essai (`lepton.path`, réglages de témoin) : `User/settings.json`
    du profil d'essai, pas l'espace de travail ;
11. profils et rootstocks d'essai créés par la suite : qui les supprime, par quelle voie
    (`scripts/supprimer-essai.sh` est la seule admise), budget disque.

### 3. Réalisation
Selon le PA-V3 :
- lanceur de VSCodium : exécutable Electron, profil d'essai créé à chaque exécution,
  `--remote-debugging-port`, `.vsix` de `extension/dist/` installé, fermeture garantie en fin de
  scénario, même en échec ;
- garde du profil réel : le lanceur refuse de démarrer sans les deux options de profil, et fait
  le relevé du profil réel (ORCHESTRATION §1) avant et après ;
- enveloppe de `lepton` et instantané repris de `doc/devenv/rapports/env-69-extension/` comme
  outils du socle, sans chemin absolu de poste ;
- réglages d'essai écrits par le lanceur dans `User/settings.json` du profil d'essai
  (`lepton.path` sur l'enveloppe) ;
- garde de l'enveloppe : à la fin d'un scénario, le dernier appel du journal est postérieur au
  dernier geste qui devait en produire un ; sinon le verdict est « enveloppe contournée », pas
  « conforme » ;
- attente d'une condition avec délai borné (ligne du journal, lien présent, texte affiché) ;
- le scénario A4 de VIA-0 réécrit sur le socle.

### 4. Preuve du socle
- A4 sur le socle : dix exécutions, dix verdicts « conforme ».
- **Essai témoin faux**, gardé dans la suite : un scénario dont le verdict attendu est l'échec
  (forme retenue au PA-V1 ou au PA-V3). S'il passe, la commande de lancement rend un code non nul.
- Scénario lancé alors que VSCodium n'a pas démarré, puis alors que `lepton` est introuvable :
  le rapport dit la cause, le code de retour est non nul.
- `npm test` de l'extension et `pytest` : inchangés (nombres relevés avant et après).

### 5. Rapport et PA-V4
`rapports/via-1-socle.md` : réalisé, preuves, mode d'emploi en une page (écrire un scénario, le
lancer, lire son rapport). **PA-V4** : rapport accepté ; sort des essais ; fusion dans `main` et
push (PA-P).

## Critères de validation
- [ ] PA-V3 tranché avant le premier commit hors de `doc/vscodium-interface-automate/`.
- [ ] `playwright-core` en version exacte ; aucune autre dépendance ajoutée sans décision.
- [ ] A4 : dix verdicts « conforme » sur dix ; essai témoin faux : échec, code de retour non nul.
- [ ] Relevé du profil réel (ORCHESTRATION §1) identique avant et après chaque exécution.
- [ ] Un scénario dont l'espace a été régénéré en cours de route garde ses appels au journal
      (essai : `lepton generate` lancé au milieu d'A4).
- [ ] Aucun chemin absolu de poste dans les outils versionnés (`grep -rn /Users/`).
- [ ] Si `extension/package.json` change : règle d'`extension/README.md` suivie (version, `.vsix`).
- [ ] Clones de `<ROOTSTOCK>` lus par l'étape : tête et `git status --porcelain` identiques avant
      et après (forme d'`etat_ref` de `scripts/bout-en-bout.sh`).
- [ ] PA-V4 tranché et consigné.

## Pièges connus
- Une suite lancée par le lanceur `codium` peut « passer » sans avoir tourné : le témoin faux est
  la parade, il ne se retire pas.
- VSCodium garde un état par chemin d'espace et par profil : un profil neuf par exécution. Chaque
  profil neuf pèse ses extensions tierces : suppression et budget disque au PA-V3.
- `lepton generate` réécrit tous les réglages de l'espace, sauf `lepton.probeSerial` : un
  `lepton.path` posé dans l'espace disparaît, l'extension revient au vrai `lepton`, le journal se
  tait, et un scénario d'absence (« aucun appel ») passe à tort.
- Un VSCodium d'essai resté ouvert tient le port de débogage : le lanceur échoue avec un message
  qui le dit, il ne s'attache pas à une instance qu'il n'a pas démarrée.
- `lepton-horodate.sh` porte des chemins absolus du Mac (journal, `~/.local/bin/lepton`) : les
  paramétrer, ne pas les recopier.
- Le `.vsix` embarque `package.json` : y ajouter une dépendance de développement peut imposer une
  nouvelle version de l'extension (tâche 1).
- Outillage qui dérive : toute fonction du socle répond à un besoin d'un scénario de VIA-2 à
  VIA-5 ; sinon elle va au hors-plan.

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V3 et PA-V4, versions (dépendance, extension si elle
change), journal, « Prochaine action » (VIA-2). `HORS-PLAN.md` : tout point écarté. Passation
`handoff/via-1.md`.
