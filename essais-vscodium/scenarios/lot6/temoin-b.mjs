// Source : doc/devenv/rapports/env-12-lot6.md §5, témoin B : « lepton.debug.trunkPaths: false, points 2 à 5 :
// tous les chemins de l'arrêt sous le clone (R3 reproduit) : l'effet est bien celui de F8 ».
// Mêmes gestes et mêmes lectures que b5-b7.mjs ; seul le fichier ouvert change.
import {
  arreter, continuer, lancer, ouvrirCadres, poserPoint, PRESET, preuveCadres, preuveFin, preuveLigne, preuveMain,
} from "../../socle/debogage.mjs";

export default {
  titre: "Témoin B — F8 coupé : les sources de l'arrêt s'ouvrent par le clone",
  source: "doc/devenv/rapports/env-12-lot6.md §5, B",
  extensions: ["marus25.cortex-debug"],
  reglages: { "lepton.debug.trunkPaths": false },
  preparer: (c) => c.construire(PRESET),
  etapes: [{
    nom: "point posé par le trunk, arrêt sur main",
    geste: async (c) => { await poserPoint(c); await lancer(c); },
    compte: () => [{ forme: /^seed status /, n: 0 }],
    fenetre: (c) => [...preuveMain(c, "clone"),
      { quoi: "aucune session annoncée au canal", verifier: () => !/^Debug session /m.test(c.canal()) }],
  }, {
    nom: "arrêt ligne 48",
    geste: continuer,
    fenetre: (c) => preuveLigne(c, "clone"),
  }, {
    nom: "cadres de la pile",
    geste: async (c) => { c.pile = await ouvrirCadres(c); },
    fenetre: (c) => preuveCadres(c, "clone", () => c.pile),
  }, {
    nom: "fin de session",
    geste: arreter,
    fenetre: preuveFin,
  }],
  contreEpreuve: [
    { reglages: { "lepton.debug.trunkPaths": true }, raison: "source de l'arrêt ouverte par le clone" },
    { omettre: "arrêt ligne 48", raison: "arrêt ligne 48" },
    { omettre: "cadres de la pile", raison: "chaque cadre ouvert par le clone" },
    { omettre: "fin de session", raison: "aucun processus de débogage" },
  ],
};
