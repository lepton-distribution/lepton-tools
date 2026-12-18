# Essais de l'extension Lepton dans VSCodium

Scénarios qui pilotent la fenêtre de VSCodium (Playwright) et calculent leur verdict. Ils remplacent
les grilles d'essai jouées à la main. Chantier : `doc/vscodium-interface-automate/`.

Préalables : VSCodium (`scripts/install-vscodium.sh`), `lepton`, `python3`, Node ≥ 20.11, rootstock de
référence (lu seulement), puis une fois `npm ci` dans ce répertoire.

## Lancer

```
essais-vscodium/lancer.mjs --liste
essais-vscodium/lancer.mjs lot6/a4                      # un scénario
essais-vscodium/lancer.mjs lot6                         # une grille
essais-vscodium/lancer.mjs tout                         # tout, témoins compris
essais-vscodium/lancer.mjs --rejeux 3 lot6/a4
essais-vscodium/lancer.mjs --contre-epreuve lot6/a4     # doit échouer
essais-vscodium/lancer.mjs --contre-epreuve env69/d36#10  # la seule contre-épreuve n° 10
```

Une fenêtre VSCodium d'essai s'ouvre par scénario : ne pas y toucher. Garder fermé son propre VSCodium,
sinon le relevé du profil réel peut changer. Une seule exécution à la fois (port 9333).

Codes : 0, chaque scénario a le verdict attendu ; 1, un écart (verdict, profil réel, rootstock de
référence) ; 2, usage ou arrêt avant le premier scénario.

Variables : `LEPTON` (défaut `~/.local/bin/lepton`), `LEPTON_REF_ROOTSTOCK` (défaut `~/lepton`),
`VSCODIUM_EXE` (exécutable Electron, jamais le lanceur `codium`).

## Lire le rapport

`~/lepton-tools-dev/essais/vscodium/<date-heure>/` :

- `synthese.tsv` : une ligne par scénario ; `execution.json` : la même chose, avec les versions ;
- `<scénario>/resultat.json` : verdict, raisons, appels de `lepton` ;
- `<scénario>/` : `appels.log` (journal de l'enveloppe), `canal-lepton.log`, et par étape les
  instantanés, leurs écarts et une capture. La capture est une pièce, jamais un verdict ;
- `t<NN>/` : profil et rootstock d'un scénario dont le verdict n'est pas celui attendu. L'exécution
  suivante les supprime ; les rapports restent.

| Verdict | Sens |
| --- | --- |
| conforme | toutes les preuves sont là, et rien de plus dans l'instantané |
| échec | une preuve manque ou est en trop |
| enveloppe contournée | des appels de `lepton` échappent au journal : rien n'est prouvé |
| erreur | pas de verdict : VSCodium absent, geste impossible, délai dépassé |

## Écrire un scénario

Un module par point de grille, `scenarios/<grille>/<point>.mjs` ; modèle : `scenarios/lot6/a4.mjs`.

```js
export default {
  titre: "…",
  source: "doc/devenv/rapports/….md §n, point",
  extensions: ["ms-vscode.cmake-tools"],      // facultatif : copiées du profil réel (scripts/extensions.lst)
  reglages: { "lepton.autoGraft.delay": 500 },  // facultatif : profil d'essai, jamais l'espace
  langue: "fr",                               // facultatif : interface dans cette langue (défaut : anglais)
  sansAttendre: true,                         // facultatif : premier geste sans attendre l'activation de l'extension
  modele: "carte",                            // facultatif : modèle « qemu » (défaut), « carte » (NUCLEO-F429ZI), « f7 »
  leptonPath: (enveloppe) => "~/…",           // facultatif : autre forme du chemin de l'enveloppe (D23)
  preparer: (c) => c.configurer("essai-debug-qemu"),   // facultatif : rootstock, avant l'ouverture de VSCodium
  etapes: [{
    nom: "…",
    geste: async (c) => { … },                // contexte c : ci-dessous
    journal: (c) => ["file owner … --json", { args: "…", code: 1 }],   // appels, dans l'ordre
    instantane: (c) => ["+\tchemin\tf\tempreinte", "~\tchemin\td"],    // écarts exacts
    compte: (c) => [{ forme: /^graft /, n: 1 }],   // nombre exact d'appels d'une forme, zéro compris
    canal: (c) => [/clangd restarted/],        // texte du canal « Lepton » écrit depuis le début de l'étape
    absence: 5000,                             // facultatif : absence attendue, observée 5 s après le geste, puis jusqu'au calme
    fenetre: (c) => [
      { quoi: "…", cible: (page) => page.getByText("…"), present: true },
      { quoi: "…", verifier: async (page) => true, tierce: "CMake Tools", delai: 60000 },
    ],
  }],
  contreEpreuve: [                            // une au moins par étape ; un objet seul s'il n'y en a qu'une
    { reglages: { … }, raison: "texte attendu dans une raison de l'échec" },
    { des: "<étape>", reglages: { … }, raison: "…" },        // fonction coupée juste avant cette étape
    { omettre: "<étape>", raison: "…" },
    { remplacer: { etape: "<étape>", geste: (c) => { … } }, raison: "…" },   // geste fautif
    { vsix: { … }, attendu: "enveloppe contournée", raison: "…" },  // verdict attendu autre que « échec »
  ],
};
```

Contexte `c` : `page` (Playwright, après l'ouverture) ; `racine`, `trunk`, `profil`, `projet`, `travail`, `enveloppe` ;
`lepton(...)` et `terminal(programme, args, cwd)` pour un geste au terminal, hors du journal ;
`configurer(preset)`, `construire(preset)` ; `canal()`, `appels()` ; `observateurPose()` ; `debogueurs()`,
processus de débogage vivants lancés par la fenêtre.

- `journal` : une chaîne exacte ou une expression ; `{ args, code }` si le code attendu n'est pas 0.
- `canalDepuisOuverture: true` : `canal` porte aussi sur ce qui précède l'étape.
- `verifier` : preuve calculée, redemandée jusqu'au délai, jugée après la fin des appels. `tierce` nomme
  l'extension tierce qui produit le constat : la raison d'un échec la cite. L'échec reste un échec.
- Un contrôle à la saisie (`check --json --stdin`) est au journal, jamais au canal.
- Chaque étape a au moins une preuve ; sinon le verdict est « erreur ». Une étape en échec arrête le
  scénario.
- Choisir une preuve qui distingue : la contre-épreuve montre celles qui passent aussi quand la
  fonction est coupée.
- **Contre-épreuve**, jouée à la mise au point et notée au rapport : un ancien
  `vsix: { commit, version }` si le point a un défaut connu ; sinon `reglages` qui coupent la fonction ;
  sinon `omettre`. `langue` et `extensions` remplacent aussi ceux du scénario. `remplacer` sert à une étape
  qui constate qu'il ne se passe rien : le geste fautif provoque ce qu'elle exclut. Un scénario s'arrête à sa
  première étape en échec : il en faut une par étape. L'échec doit survenir à l'étape visée. Dans
  `resultat.json`, `etapes` donne les preuves jouées et manquées.
- Interface en anglais ; gestes partagés dans `socle/fenetre.mjs` ; emplacements du rootstock et écarts
  courants dans `socle/essai.mjs`.
- Rien ne s'écrit hors du profil d'essai : `XDG_DATA_HOME` (CMake Tools) et le cache de l'extension XML y
  sont détournés, la corbeille et la télémétrie Red Hat coupées. Le relevé du profil réel couvre aussi
  `~/.local/share/CMakeTools`, `~/.lemminx` et `~/.redhat`.
- **Débogage** (`socle/debogage.mjs`) : extension `marus25.cortex-debug`, binaire construit dans `preparer`. Le
  texte d'un cadre de la pile montre `trunk/` même quand F8 est coupé : ouvrir le cadre et lire le fichier
  ouvert (`ouvrirCadres`, `fichierOuvert`). Après la fermeture, un gdb ou un QEMU restant, descendant du
  VSCodium d'essai, est arrêté et le scénario n'est pas tenu.
- Attendre une condition (`attendre`), jamais une durée.
- Un `build/` ne se copie pas d'un rootstock à l'autre : construire dans le scénario, preset `host`
  avant le preset de la cible.
- **Absences** (VIA-4, PA-V9) : `absence` laisse passer plus de deux fois la plus longue chaîne mesurée entre un geste
  et l'appel de l'extension (observateur, regroupement de 1 s, file : 2,1 s) ; le délai est écrit dans l'étape.
- **Notifications** : `notifiees(texte, n)` (`socle/fenetre.mjs`) les lit dans la surimpression **et** dans le centre
  de notifications (D44), et dit où elles ont été vues ; `effacerNotifications` avant une étape qui en compte.
- **Choix de la sonde** (`socle/sondes.mjs`) : **simule `lepton probe list`** ; l'enveloppe répond depuis
  `sondes-simulees.json` (journal : « simulé »). Garde en `preparer` : vrai `lepton probe list` vide, sinon arrêt ;
  numéros `VIA4-FICTIF-<n>` seulement ; OpenOCD factice dans le fichier de poste du rootstock d'essai. Aucune
  écriture flash possible ; les essais avec cartes sont en VIA-9.
- Modèles « carte » et « f7 » : dépôts tiers clonés par le réseau, une fois par exécution (PA-V9).
- `scenarios/socle/` contrôle le socle lui-même. Le témoin faux ne se retire pas : s'il passe, la
  suite ne prouve rien.
