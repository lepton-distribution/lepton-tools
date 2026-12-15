# Étape VIA-3 — Scénarios de débogage sous QEMU (F8)

## Contexte
F8 ramène au trunk les sources affichées à l'arrêt d'une session de débogage : gdb rend le chemin
du clone, l'extension réécrit les messages de l'adaptateur (`extension/src/debug.ts`,
`srcmap.ts`). Deux défauts y ont été trouvés à la main : L6-6 (traceur abandonné par VSCodium s'il
est rendu après 1 s, visible à la première session d'une fenêtre) et L6-4 (réécriture en place
d'un message, que l'API ne garantit pas, « à revérifier à chaque changement de version de
VSCodium »). Cette étape convertit les essais de débogage sous QEMU en scénarios sur le socle.
C'est l'étape la plus lourde : elle demande un binaire construit, QEMU, Cortex-Debug. Archétype :
infrastructure, conversion iso-fonctionnelle. L'extension n'est pas modifiée.

## Prérequis
- VIA-1 terminée (VIA-2 conseillée : scénarios et profil rodés).
- Sources, à lire en entier : `doc/devenv/rapports/env-12-lot6.md` §2 (diagnostic de F8), §5
  (points 1 à 6, témoin B), §9 (B5 à B7), §11 (L6-6), §6 (L6-3, L6-4) ;
  `doc/espace-projet/rapports/ep-5-debogage.md` §6.5 (lancement QEMU après EP-5) ;
  `doc/devenv/rapports/env-11-mac.md` §2bis (B3 : débogage QEMU, point d'arrêt posé par le trunk).
- Skill `lepton-cibles` (construction, QEMU, débogage) ; chaîne Arm et QEMU installés
  (`doc/devenv/DEVENV-STATUS.md` §Versions épinglées).
- Extensions du profil : Cortex-Debug et ses dépendances, aux versions de
  `scripts/extensions.lst`, mises dans le profil selon le PA-V3.
- Branche `vscodium-interface-automate/via-3`, depuis `main`.

## Tâches

### 1. Audit, sans rien écrire d'autre
Rapport `rapports/via-3-debogage.md` §1 :
- le rootstock d'essai du socle porte-t-il une configuration QEMU, un `build/` et un lancement
  « Déboguer … (QEMU …) » généré par `lepton generate` ; sinon ce qu'il faut pour les obtenir
  (construction par `lepton-cibles`, durée) ;
- nom actuel du lancement, fichier et ligne du point d'arrêt : ceux du rapport d'origine
  (`qemu_mps2_board.c` ligne 48, « Déboguer env11-debug-qemu ») datent d'`essais/env-11/qemu` ;
  relever leur équivalent dans le rootstock d'essai (T6) ;
- ce que la fenêtre montre à l'arrêt et qu'un script peut lire : chemin de l'onglet actif, cadres
  de la pile d'appels, point d'arrêt ; ligne du canal « Lepton » écrite par `debug.ts` ;
- ports et processus laissés par une session interrompue (QEMU, serveur gdb).

### 2. Point d'arrêt → PA-V7
Présenter : construction préalable (dans le scénario ou avant la suite) ; extensions du profil ;
preuve retenue pour « source ouverte par le trunk » ; forme du témoin
(`lepton.debug.trunkPaths` à `false` : les chemins de l'arrêt sont sous `depots/`) ; arrêt d'une
session et nettoyage ; points classés converti, caduc, non convertible (T6) ; pour chaque constat,
ce qui relève de Cortex-Debug et ce qu'un échec y signalerait (T5). Aucun scénario avant
l'accord.

### 3. Scénarios
Selon le PA-V7 :
- **Première session d'une fenêtre neuve** (L6-6) : lancement du débogage dès l'activation de
  l'extension ; à l'arrêt, l'onglet actif et les cadres de la pile sont sous `trunk/`.
- **Session suivante** dans la même fenêtre : même constat (B5 à B7 ; points 1 à 5 du §5).
- **Canal « Lepton »** : une ligne de `seed status --json` au journal et la ligne de session de
  débogage dans le canal, **sans ordre imposé** : depuis la 0.5.1 la table est lue en arrière-plan
  (`extension/src/debug.ts`), l'ordre du point 6 du §5 datait de la 0.5.0.
- **Témoin** : mêmes gestes avec `lepton.debug.trunkPaths` à `false` ; les chemins de l'arrêt
  sont sous `depots/`. Le scénario de F8 n'a de valeur que si ce témoin diffère.
- Pas à pas et registres (DBG-1, DBG-2), s'ils sont classés « converti ».

Chaque scénario arrête sa session, puis vérifie qu'aucun QEMU ni serveur gdb ne reste.

### 4. Exécution
- Chaque scénario : cinq exécutions de suite, cinq verdicts identiques (les courses de temps sont
  l'objet de l'étape).
- Durée de chaque scénario relevée.

### 5. Rapport et PA-V8
`rapports/via-3-debogage.md` : audit, scénarios, verdicts, durées, écarts avec le rapport
d'origine. **PA-V8** : rapport accepté ; fusion dans `main` et push (PA-P).

## Critères de validation
- [ ] PA-V7 tranché avant le premier scénario.
- [ ] Le scénario « première session d'une fenêtre neuve » et le scénario « session suivante »
      donnent le même verdict, cinq fois sur cinq.
- [ ] Le témoin `lepton.debug.trunkPaths: false` donne des chemins sous `depots/`.
- [ ] Après chaque scénario : aucun processus QEMU ni serveur gdb de l'essai ne reste.
- [ ] `git diff --stat main -- extension/src` : vide.
- [ ] Essai témoin faux de VIA-1 : toujours en échec.
- [ ] PA-V8 tranché et consigné.

## Pièges connus
- L6-6 ne se voyait qu'à la première session d'une fenêtre : un scénario qui réutilise une
  fenêtre ne le rejoue pas. Fenêtre neuve, profil neuf.
- Deux sessions de débogage QEMU simultanées se disputent les ports : un scénario à la fois.
- Un scénario interrompu laisse QEMU en vie : le socle tue ce qu'il a démarré, rien d'autre.
- Le premier lancement construit peut-être le binaire (tâche préalable du lancement) : séparer la
  durée de construction du délai d'attente de l'arrêt.
- F8 dépend du comportement de l'hôte d'extensions de VSCodium 1.135 (L6-4) : un échec après un
  changement de version de VSCodium est un résultat attendu de ce scénario, pas un défaut du
  socle. Épinglage à 1.143.17232 depuis le 2026-12-15 : même ordre lu dans le code, **F8 non
  exécuté sur cette version** (`rapports/vscodium-1.143.md`) ; cette étape en apporte la preuve.
- Cortex-Debug est une extension tierce (T5) : distinguer « la session ne démarre pas » de « les
  sources ne sont pas ramenées au trunk ».

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V7 et PA-V8, journal, « Prochaine action ».
`HORS-PLAN.md` : points caducs ou non convertibles. Passation `handoff/via-3.md`.
