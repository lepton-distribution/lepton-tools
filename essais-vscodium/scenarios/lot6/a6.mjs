// Source : doc/devenv/rapports/env-12-lot6.md §9, A6 (F5, CFG-7) : `"type": "xyz"` sans enregistrer →
// « erreur lepton à la saisie, retirée à l'annulation ».
import fs from "node:fs";
import { REP_BSP } from "../../socle/essai.mjs";
import { annuler, ouvrirFichier, ouvrirProblemes, problemes, remplacer } from "../../socle/fenetre.mjs";

const fichier = (c) => `${c.trunk}/${REP_BSP}/lepton-greffon.json`;
const saisie = (c) => `check --json --stdin ${fichier(c)}`;

export default {
  titre: "A6 — valeur fausse saisie dans un manifeste : erreur à la saisie, retirée à l'annulation",
  source: "doc/devenv/rapports/env-12-lot6.md §9, A6",
  etapes: [{
    nom: "manifeste ouvert",         // l'ouverture déclenche déjà un contrôle, sans anomalie
    geste: async (c) => {
      await ouvrirFichier(c.page, fichier(c));
      await ouvrirProblemes(c.page);
    },
    journal: (c) => [saisie(c)],
  }, {
    nom: "type xyz, sans enregistrer",
    geste: (c) => remplacer(c.page, fs.readFileSync(fichier(c), "utf8"), '"type": "bsp"', '"type": "xyz"'),
    journal: (c) => [{ args: saisie(c), code: 1 }],
    instantane: () => [],
    fenetre: () => [{ quoi: "une seule anomalie : erreur de lepton, « valeur \"xyz\" hors de la liste »",
      verifier: async (p) => {
        const l = await problemes(p);
        return l.length === 1 && l[0].gravite === "erreur" && /valeur "xyz" hors de la liste.*lepton/.test(l[0].texte);
      } }],
  }, {
    nom: "annulation",
    geste: (c) => annuler(c.page),
    journal: (c) => [saisie(c)],
    instantane: () => [],
    fenetre: () => [{ quoi: "plus aucune anomalie", verifier: async (p) => (await problemes(p)).length === 0 }],
  }],
  contreEpreuve: [
    { reglages: { "lepton.diagnostics.enabled": false }, raison: "« check --json --stdin" },
    { des: "type xyz, sans enregistrer", reglages: { "lepton.diagnostics.enabled": false }, raison: "« check --json --stdin" },
    { omettre: "annulation", raison: "plus aucune anomalie" },
  ],
};
