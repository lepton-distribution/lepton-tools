// Sources : doc/devenv/rapports/env-12-lot6.md §5, 1 à 6 (F8 : point posé par le trunk, arrêt sur main puis
// ligne 48, un seul onglet, cadres sous trunk/, canal) et §9, B5 à B7 (F8, pas à pas, registres, lancements
// suivants) ; env-11-mac.md §2bis, B3 (DBG-2, IDE-4) ; espace-projet ep-5-debogage.md §6.5 (arrêt sur main ;
// ici FreeRTOS). L'ordre du point 6 date de la 0.5.0 : non imposé.
// L'arrêt vient de Cortex-Debug, de gdb et de QEMU ; le fichier ouvert, de l'extension Lepton.
import { curseur } from "../../socle/fenetre.mjs";
import {
  arreter, CANAL_SESSION, continuer, enPause, lancer, ouvrirCadres, poserPoint, PRESET, preuveCadres, preuveFin,
  preuveLigne, preuveMain, TIERCE,
} from "../../socle/debogage.mjs";

const STATUT = "seed status --json";
const uneLecture = () => [{ forme: /^seed status --json$/, n: 1 }];
const variables = (page) => page.locator(".debug-variables .monaco-list-row")
  .evaluateAll((l) => l.map((x) => x.getAttribute("aria-label") ?? ""));

export default {
  titre: "B5 à B7 — F8 : point d'arrêt par le trunk, pile, pas à pas, registres, deux sessions de suite",
  source: "doc/devenv/rapports/env-12-lot6.md §5 (1 à 6), §9 (B5 à B7) ; env-11-mac.md §2bis (B3) ; "
    + "doc/espace-projet/rapports/ep-5-debogage.md §6.5",
  extensions: ["marus25.cortex-debug"],
  preparer: (c) => c.construire(PRESET),
  etapes: [{
    nom: "point posé par le trunk, arrêt sur main",
    geste: async (c) => { await poserPoint(c); await lancer(c); },
    journal: () => [STATUT],
    compte: uneLecture,
    canal: () => [CANAL_SESSION],
    fenetre: (c) => preuveMain(c, "trunk"),
  }, {
    nom: "arrêt ligne 48",
    geste: continuer,
    fenetre: (c) => preuveLigne(c, "trunk"),
  }, {
    nom: "cadres de la pile",
    geste: async (c) => { c.pile1 = await ouvrirCadres(c); },
    fenetre: (c) => preuveCadres(c, "trunk", () => c.pile1),
  }, {
    nom: "pas à pas",
    geste: (c) => c.page.keyboard.press("F10"),
    fenetre: () => [{ quoi: "arrêt ligne 49", tierce: TIERCE,
      verifier: async (p) => (await enPause(p)) && (await curseur(p)).startsWith("Ln 49,") }],
  }, {
    nom: "registres",
    geste: (c) => c.page.locator('.debug-variables .monaco-list-row[aria-label="Scope Registers"]').click(),
    fenetre: () => [{ quoi: "r0 et r1 avec leur valeur", tierce: TIERCE, verifier: async (p) => {
      const v = await variables(p);
      return ["r0", "r1"].every((r) => v.some((x) => new RegExp(`^${r}, value \\d+$`).test(x)));
    } }],
  }, {
    nom: "fin de la première session",
    geste: arreter,
    fenetre: preuveFin,
  }, {
    nom: "seconde session, arrêt sur main",
    geste: lancer,
    journal: () => [STATUT],
    compte: uneLecture,
    canal: () => [CANAL_SESSION],
    fenetre: (c) => preuveMain(c, "trunk"),
  }, {
    nom: "seconde session, ligne 48",
    geste: continuer,
    fenetre: (c) => preuveLigne(c, "trunk"),
  }, {
    nom: "seconde session, cadres de la pile",
    geste: async (c) => { c.pile2 = await ouvrirCadres(c); },
    fenetre: (c) => preuveCadres(c, "trunk", () => c.pile2),
  }, {
    nom: "fin de la seconde session",
    geste: arreter,
    fenetre: preuveFin,
  }],
  contreEpreuve: [
    { reglages: { "lepton.debug.trunkPaths": false }, raison: "source de l'arrêt ouverte par le trunk" },
    { omettre: "arrêt ligne 48", raison: "arrêt ligne 48" },
    { omettre: "cadres de la pile", raison: "chaque cadre ouvert par le trunk" },
    { omettre: "pas à pas", raison: "arrêt ligne 49" },
    { omettre: "registres", raison: "r0 et r1" },
    { omettre: "fin de la première session", raison: "aucun processus de débogage" },
    { des: "seconde session, arrêt sur main", reglages: { "lepton.debug.trunkPaths": false },
      raison: "source de l'arrêt ouverte par le trunk" },
    { omettre: "seconde session, ligne 48", raison: "arrêt ligne 48" },
    { omettre: "seconde session, cadres de la pile", raison: "chaque cadre ouvert par le trunk" },
    { omettre: "fin de la seconde session", raison: "aucun processus de débogage" },
  ],
};
