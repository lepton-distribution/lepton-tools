# Étape VIA-8 — Agent qui regarde l'écran, en appoint

## Contexte
P3 inclut au plan un agent qui pilote l'écran : il lit une capture, décide, clique, recommence.
Le chantier a pour but de supprimer les erreurs de lecture d'un scénario (`CADRAGE.md` §1, B2) ;
or un agent relit et interprète à chaque exécution (T4). L'étape fixe donc **à quoi l'agent sert
et à quoi il ne sert pas**, sur des cas réels issus des étapes de conversion, avant d'en faire une
règle. Archétype : infrastructure. Borne : l'agent est un appoint des scénarios, pas une seconde
suite ; l'exploration libre de l'extension est hors plan (H1).

## Prérequis
- VIA-2 terminée. **Conseillée juste après VIA-2** : l'usage (a), mise au point d'un scénario, sert
  aux conversions de VIA-3 à VIA-5. Lire les inventaires de `rapports/via-2-conversion.md` et, s'ils existent, de
  `via-4-conversion.md` et `via-5-espace.md` : points classés **non convertible**, écarts non
  expliqués.
- `CADRAGE.md` §6.5 ; `rapports/via-0-prototype.md` (menus du système, T9).
- Socle de VIA-1 : profil d'essai, rootstock d'essai, enveloppe, instantané.
- Branche `vscodium-interface-automate/via-8`, depuis `main`.

## Tâches

### 1. Audit, sans rien installer
Rapport `rapports/via-8-agent.md` §1 :
- liste des points « non convertible » des inventaires, avec la raison de chacun (geste hors de
  la fenêtre, menu du système, dialogue natif, constat visuel) ;
- moyens disponibles pour qu'un agent voie et pilote l'instance d'essai, et ce que chacun atteint :
  attache au port de débogage (`playwright-cli attach --cdp=…`, Playwright MCP
  `--cdp-endpoint`) : contenu de la fenêtre seulement ; pilotage de l'écran entier du poste :
  menus et dialogues du système compris. Versions, installation, droits demandés au système ;
- ce que la session Claude Code du chantier sait déjà faire sans outil nouveau (lancer un
  scénario, lire son rapport et ses captures).

### 2. Point d'arrêt → PA-V17
Présenter et faire trancher, avant toute installation :
1. l'outil retenu, sa version, son installation, les droits accordés ;
2. les usages retenus parmi : (a) mise au point d'un scénario (trouver un repère, comprendre un
   échec) ; (b) rejeu d'un point non convertible ; (c) relecture d'une capture jointe à un
   rapport ;
3. la règle T4 : **l'agent ne rend pas de verdict**. Pour (b), le verdict reste calculé (journal
   de l'enveloppe, instantané) ; l'agent ne fait que les gestes ;
4. les limites : instance d'essai seulement, profil d'essai, jamais le profil réel ni
   `<ROOTSTOCK>` ; ce que l'agent ne doit jamais faire sur le poste.

### 3. Essais
Selon le PA-V17, sur trois cas réels au moins, pris dans les inventaires :
- un cas (a) : un scénario en échec, ou à écrire, que l'agent aide à mettre au point ; relever le
  temps passé et ce que l'agent a apporté que le rapport du scénario ne donnait pas ;
- un cas (b), s'il existe un point non convertible : gestes par l'agent, verdict par le journal et
  l'instantané ; cinq rejeux ; relever les verdicts et tout geste différent d'un rejeu à l'autre ;
- un cas témoin : un point dont le résultat attendu est l'échec ; l'agent, laissé libre de
  conclure, le déclare-t-il conforme ? Le relever tel quel.

### 4. Règle d'usage
Selon les résultats, écrire la règle en une demi-page (dans `ORCHESTRATION.md` §3 ou un fichier de
ce dossier, au PA-V18) : quand recourir à l'agent, avec quel outil, ce qu'il joint (captures,
journal), ce qu'il ne conclut pas. Mettre à jour le classement des points non convertibles :
rejoués par l'agent, ou restés manuels.

### 5. Rapport et PA-V18
`rapports/via-8-agent.md` : audit, essais, résultats du témoin, règle proposée. **PA-V18** : règle
acceptée, amendée ou usage abandonné ; sort de l'outil installé ; fusion dans `main` et push
(PA-P).

## Critères de validation
- [ ] PA-V17 tranché avant toute installation et tout pilotage.
- [ ] Trois cas essayés, ou moins avec la raison (aucun point non convertible).
- [ ] Cas (b) : chaque verdict vient du journal et de l'instantané ; les cinq rejeux sont relevés.
- [ ] Cas témoin relevé, quel que soit son résultat.
- [ ] Relevé du profil réel (ORCHESTRATION §1) identique avant et après ; aucune fenêtre du
      profil réel pilotée.
- [ ] `git diff --stat main -- extension lepton` : vide.
- [ ] PA-V18 tranché ; règle d'usage écrite ou abandon consigné.

## Pièges connus
- Un agent qui regarde l'écran peut déclarer absent ce qui est affiché ailleurs : D44 (notification
  dans le centre de notifications, d'abord relevée absente à tort).
- Le pilotage de l'écran entier agit sur tout ce qui est à l'écran : fermer les fenêtres du profil
  réel avant l'essai, ou s'en tenir à l'attache au port de débogage.
- Un rejeu par l'agent n'est pas reproductible geste pour geste : c'est le verdict calculé qui
  l'est. Sans journal ni instantané, le rejeu ne prouve rien.
- L'attache au port de débogage ne voit ni les menus ni les dialogues du système : si T9 est
  confirmé, elle ne couvre pas les points qui ont motivé l'étape.
- Dérive : l'agent n'ajoute aucun essai. Un essai nouveau est une question (ORCHESTRATION §1).

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V17 et PA-V18, outil et version, journal,
« Prochaine action ». `HORS-PLAN.md` : usages écartés, points restés manuels. Passation
`handoff/via-8.md`.
