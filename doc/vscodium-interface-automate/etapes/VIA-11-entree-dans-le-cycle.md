# Étape VIA-11 — Entrée dans le cycle des chantiers

## Contexte
Les scénarios et les tests existent et tournent sur le Mac et sur la VM. Aucune règle permanente
du dépôt ne demande un essai manuel dans VSCodium : ces essais viennent des fichiers d'étape, des
points d'arrêt et des consignes VM que chaque plan écrit, donc de la façon de planifier (skill
`lepton-portage-instructions`, sur le compte). Tant que les plans à venir les écrivent ainsi, la
suite ne sert pas. Cette étape fait entrer la suite dans le cycle : une étape d'un chantier qui touche `extension/` ou
`lepton generate` lance la suite au lieu de demander l'essai manuel, et ajoute un scénario quand
elle corrige un défaut. C'est le critère d'usage réel du chantier (`CADRAGE.md` §1). Archétype :
infrastructure. Dernière étape du plan.

Elle modifie des fichiers de référence d'autres chantiers et des skills : **rien n'est modifié
avant le PA-V23**.

## Prérequis
- VIA-10 terminée : la suite tourne sur les deux hôtes.
- Rapports `via-1-socle.md` (mode d'emploi), `via-8-agent.md` (règle d'usage), `via-10-mac.md`
  (écarts Mac / VM restants).
- Règles et gabarits en place : `CLAUDE.md` ; `doc/devenv/ORCHESTRATION.md` §2bis, §4, §5bis ;
  `doc/espace-projet/ORCHESTRATION.md` §3, §4 ; skills `devenv-session`, `espace-projet-session`,
  `lepton-cibles` (`.claude/skills/`) ; `extension/README.md` ; `README.md`.
- Les skills se modifient sur le compte claude.ai, jamais dans `.claude/skills/` ; import par
  `scripts/importer-skills.sh`, commit dédié (`CLAUDE.md`).
- Branche `vscodium-interface-automate/via-11`, depuis `main`.

## Tâches

### 1. Audit, sans rien modifier
Rapport `rapports/via-11-cycle.md` §1 :
- où un essai manuel dans VSCodium est demandé ou modélisé, recherche bornée aux fichiers qui
  servent de règle ou de modèle : `grep -rn -i "vscodium" CLAUDE.md .claude/skills
  doc/*/ORCHESTRATION.md doc/*/etapes doc/*/consignes`. Les rapports, les passations et les
  fichiers d'état sont exclus : ce sont des constats passés, pas des règles ;
- classer les occurrences : règle permanente ; point d'arrêt ou étape clos (historique, non
  modifié) ; modèle que le prochain plan recopiera (gabarit d'étape, de consigne VM) ;
- la skill de planification `lepton-portage-instructions` (hors du dépôt, sur le compte) : ce
  qu'elle dit de la validation dans VSCodium, à relever auprès de l'utilisateur ;
- pour chaque règle ou modèle : ce que la suite couvre aujourd'hui, ce qui reste manuel (points
  non convertibles, cartes, écarts Mac / VM) ;
- règles de permission : la commande de la suite passe-t-elle sans invite (`.claude/settings.json`,
  décision du PA-V3), sur le Mac et sur la VM ;
- durée de la suite sous QEMU sur le Mac et sur la VM ; ce qui se lance sans l'utilisateur ;
- les plugins concernés hors du dépôt (`lepton-tickets` : testeur d'un ticket qui touche
  l'extension), à signaler sans les modifier.

### 2. Point d'arrêt → PA-V23
Présenter, texte à l'appui, chaque modification proposée :
1. règle d'orchestration : quand une étape lance la suite (avant le point d'arrêt de fin d'étape),
   quelle commande, quel résultat bloque ;
2. règle « un défaut corrigé dans `extension/` ou dans l'espace généré = un scénario ou un test
   qui échouait avant la correction » : obligatoire, conseillée, ou non retenue ;
3. ce qui reste demandé à l'utilisateur (cartes, points non convertibles) ;
4. gabarit de consigne VM : critère « suite » en remplacement du critère « extension dans
   VSCodium » ;
5. fichiers touchés : `CLAUDE.md`, `README.md`, `extension/README.md`, `ORCHESTRATION.md` de ce
   dossier ; `doc/devenv/` et `doc/espace-projet/` (chantiers en pause ou terminés : à modifier,
   ou règle écrite une fois ici et citée par les prochains plans) ;
6. skills à modifier sur le compte : lesquelles, texte proposé ; en premier la skill de
   planification `lepton-portage-instructions` (critère de validation d'une étape qui touche
   `extension/` ou `lepton generate`) ; règle de permission de la commande de la suite, si elle
   change ;
7. montée de version de VSCodium : procédure (rejouer la suite, reprendre les repères), consignée
   où.

### 3. Réalisation
Selon le PA-V23 :
- fichiers du dépôt modifiés ; commit par fichier de référence ;
- texte des skills préparé pour l'utilisateur, qui les modifie sur le compte ; après
  synchronisation, `scripts/importer-skills.sh`, commit dédié ;
- `README.md` : une section sur la suite (lancer, lire un rapport, ajouter un scénario),
  renvoyant au mode d'emploi du socle, sans le recopier.

### 4. Épreuve d'usage
Une session neuve de Claude Code, sans autre consigne que les fichiers modifiés, reçoit une
tâche d'essai : « vérifier que la redirection des créations du trunk fonctionne encore ». Relever
si elle lance la suite d'elle-même, par la bonne commande, et si elle lit le rapport sans demander
d'essai manuel. L'épreuve se fait sur un rootstock d'essai ; aucune correction de l'extension.

### 5. Clôture → PA-V24
`rapports/via-11-cycle.md` : audit, modifications, épreuve. **PA-V24** : rapport accepté ; fusion
dans `main` et push (PA-P) ; **fin du plan** : présenter `HORS-PLAN.md` ligne par ligne (traiter,
garder hors plan, abandonner) et l'état des tensions T1 à T12.

## Critères de validation
- [ ] PA-V23 tranché avant toute modification hors de `doc/vscodium-interface-automate/`.
- [ ] Chaque règle permanente et chaque modèle relevés à l'audit ont une suite : remplacé, gardé
      (raison), ou laissé (décision). Les occurrences historiques ne sont pas modifiées.
- [ ] Aucun fichier de `.claude/skills/` modifié à la main : `git log` ne montre que des commits
      d'import.
- [ ] Épreuve d'usage relevée telle quelle, y compris si la session demande un essai manuel.
- [ ] À la tête de la branche : `npm test` et `pytest` verts ; suite sous QEMU : verdicts égaux aux
      attendus (le témoin faux doit échouer).
- [ ] PA-V24 tranché ; `HORS-PLAN.md` présenté à l'utilisateur pour décision.

## Pièges connus
- `doc/devenv/ORCHESTRATION.md` et `DEVENV-STATUS.md` sont volumineux et lus en entier à chaque
  session d'ENV : y ajouter une règle a un coût ; préférer un renvoi d'une ligne.
- Une skill modifiée dans `.claude/skills/` est écrasée au prochain import : toujours par le
  compte.
- Remplacer « essai par l'utilisateur » sans dire ce qui reste manuel fait disparaître les essais
  sur carte : les nommer.
- Une règle « un défaut = un scénario » sans le moyen de la vérifier ne tient pas : dire comment
  la session le prouve (scénario en échec avant la correction, T2).
- La suite dépend de la version épinglée de VSCodium : une montée de version sans rejeu de la
  suite la casse sans bruit.

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V23 et PA-V24, journal, « Prochaine action » : fin du
plan, puis révision du plan si des points de `HORS-PLAN.md` sont retenus. Passation
`handoff/via-11.md`.
