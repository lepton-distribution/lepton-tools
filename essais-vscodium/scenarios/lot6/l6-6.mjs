// Source : doc/devenv/rapports/env-12-lot6.md §11, L6-6 : « F8 sans effet à la 1re session de débogage d'une
// fenêtre », traceur rendu après 1 s, abandonné par VSCodium 1.135. Corrigé par la 0.5.1 : traceur rendu sans
// attendre lepton. Ici, le lancement est demandé avant que l'extension ait fini de s'activer.
// La 0.5.0 n'est pas rejouée (PA-V0, S9(b)) : VIA-6.
import {
  arreter, CANAL_SESSION, continuer, lancerAuPlusTot, ouvrirCadres, poserPoint, PRESET, preuveCadres, preuveFin,
  preuveLigne, preuveMain,
} from "../../socle/debogage.mjs";

export default {
  titre: "L6-6 — première session d'une fenêtre neuve, lancée à l'ouverture : sources par le trunk",
  source: "doc/devenv/rapports/env-12-lot6.md §11, L6-6",
  extensions: ["marus25.cortex-debug"],
  sansAttendre: true,
  preparer: (c) => c.construire(PRESET),
  etapes: [{
    nom: "lancement à l'ouverture",
    geste: async (c) => { c.tot = await lancerAuPlusTot(c); },
    canalDepuisOuverture: true,
    canal: () => [CANAL_SESSION],
    fenetre: (c) => [
      { quoi: "lancement demandé avant la pose de l'observateur", verifier: () => c.tot === true },
      ...preuveMain(c, "trunk"),
    ],
  }, {
    nom: "point posé en session, ligne 48",
    geste: async (c) => { await poserPoint(c); await continuer(c); },
    fenetre: (c) => preuveLigne(c, "trunk"),
  }, {
    nom: "cadres de la pile",
    geste: async (c) => { c.pile = await ouvrirCadres(c); },
    fenetre: (c) => preuveCadres(c, "trunk", () => c.pile),
  }, {
    nom: "fin de session",
    geste: arreter,
    fenetre: preuveFin,
  }],
  contreEpreuve: [
    { reglages: { "lepton.debug.trunkPaths": false }, raison: "source de l'arrêt ouverte par le trunk" },
    { omettre: "point posé en session, ligne 48", raison: "arrêt ligne 48" },
    { omettre: "cadres de la pile", raison: "chaque cadre ouvert par le trunk" },
    { omettre: "fin de session", raison: "aucun processus de débogage" },
  ],
};
