// Source : doc/devenv/rapports/env-12-lot4.md §4, n° 2 (F5) : manifeste du noyau (trunk), virgule supprimée →
// « "JSON mal formé" situé, puis effacé ».
import fs from "node:fs";
import { annuler, ouvrirFichier, ouvrirProblemes, position, problemes, remplacer } from "../../socle/fenetre.mjs";

const NOM = '"nom": "lepton-noyau"';
const fichier = (c) => `${c.trunk}/sys/root/src/lepton-greffon.json`;
const lire = (c) => fs.readFileSync(fichier(c), "utf8");
const saisie = (c) => `check --json --stdin ${fichier(c)}`;

export default {
  titre: "Lot 4 n° 2 — virgule supprimée du manifeste du noyau : « JSON mal formé » situé, puis effacé",
  source: "doc/devenv/rapports/env-12-lot4.md §4, n° 2",
  etapes: [{
    nom: "manifeste ouvert",
    geste: async (c) => {
      await ouvrirFichier(c.page, fichier(c));
      await ouvrirProblemes(c.page);
    },
    journal: (c) => [saisie(c)],
  }, {
    nom: "virgule supprimée, sans enregistrer",
    geste: (c) => remplacer(c.page, lire(c), `${NOM},`, NOM),
    journal: (c) => [{ args: saisie(c), code: 1 }],
    instantane: () => [],
    fenetre: (c) => [{ quoi: "une seule anomalie : « JSON mal formé », sur la ligne qui suit la virgule",
      verifier: async (p) => {
        const { ligne } = position(lire(c), NOM);
        const l = await problemes(p);
        return l.length === 1 && l[0].gravite === "erreur" && /JSON mal formé.*lepton/.test(l[0].texte)
          && l[0].texte.includes(`[Ln ${ligne + 1}, Col `);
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
    { des: "virgule supprimée, sans enregistrer", reglages: { "lepton.diagnostics.enabled": false }, raison: "« check --json --stdin" },
    { omettre: "annulation", raison: "plus aucune anomalie" },
  ],
};
