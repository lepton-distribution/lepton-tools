// Source : doc/devenv/rapports/env-12-lot4.md §4, n° 3 : « complétion et survol dans la graine » → conforme. La
// grille ne cite pas les textes : ils sont pris dans schemas/graine.schema.json (PA-V5).
import fs from "node:fs";
import path from "node:path";
import { GRAINE } from "../../socle/essai.mjs";
import { ouvrirFichier, placer, position, survoler, textesSuggeres } from "../../socle/fenetre.mjs";
import { DEPOT } from "../../socle/hote.mjs";

const { backend } = JSON.parse(fs.readFileSync(path.join(DEPOT, "schemas/graine.schema.json"), "utf8")).properties;
const fichier = (c) => `${c.racine}/${GRAINE}`;
const DEBUT = '"backend": "';

let proposees = [];
export default {
  titre: "Lot 4 n° 3 — graine : valeurs de « backend » proposées, description au survol",
  source: "doc/devenv/rapports/env-12-lot4.md §4, n° 3",
  etapes: [{
    nom: "complétion",
    geste: async (c) => {
      await ouvrirFichier(c.page, fichier(c));
      const { ligne, colonne } = position(fs.readFileSync(fichier(c), "utf8"), DEBUT);
      await placer(c.page, { ligne, colonne: colonne + DEBUT.length });
      proposees = await textesSuggeres(c.page);
    },
    instantane: () => [],
    fenetre: () => [{ quoi: `valeurs proposées : ${backend.enum.join(", ")}`,
      verifier: () => backend.enum.every((v) => proposees.some((p) => p.replaceAll('"', "") === v)) }],
  }, {
    nom: "survol",
    geste: (c) => survoler(c.page, '"backend"'),
    instantane: () => [],
    fenetre: () => [{ quoi: `description : « ${backend.description} »`,
      cible: (p) => p.locator(".monaco-hover").filter({ hasText: backend.description }) }],
  }],
  contreEpreuve: [
    { omettre: "complétion", raison: "valeurs proposées" },
    { omettre: "survol", raison: "description" },
  ],
};
