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
  etapes: [{
    nom: "…",
    geste: async (c) => { … },                // c.page (Playwright), c.lepton(...) pour un geste au terminal
    journal: (c) => ["file owner … --json", { args: "…", code: 1 }],   // appels, dans l'ordre
    instantane: (c) => ["+\tchemin\tf\tempreinte", "~\tchemin\td"],    // écarts exacts
    fenetre: (c) => [{ quoi: "…", cible: (page) => page.getByText("…"), present: true }],
  }],
  contreEpreuve: { reglages: { … }, raison: "texte attendu dans une raison de l'échec" },
};
```

- Chaque étape a au moins une preuve ; sinon le verdict est « erreur ». Une étape en échec arrête le
  scénario.
- Choisir une preuve qui distingue : la contre-épreuve montre celles qui passent aussi quand la
  fonction est coupée.
- **Contre-épreuve**, jouée à la mise au point et notée au rapport : un ancien
  `vsix: { commit, version }` si le point a un défaut connu ; sinon `reglages` qui coupent la fonction ;
  sinon `omettre: "<nom de l'étape>"`.
- Interface en anglais ; gestes partagés dans `socle/fenetre.mjs`.
- Attendre une condition (`attendre`), jamais une durée.
- Un `build/` ne se copie pas d'un rootstock à l'autre : construire dans le scénario, preset `host`
  avant le preset de la cible.
- `scenarios/socle/` contrôle le socle lui-même. Le témoin faux ne se retire pas : s'il passe, la
  suite ne prouve rien.
