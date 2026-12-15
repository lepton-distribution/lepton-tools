// Source : doc/devenv/rapports/env-12-lot4.md §4, n° 1 (F5, CFG-7) : graine, `backend` → `xyz` sans enregistrer →
// « 2 erreurs `lepton` (champ absent sur `{`, champ non autorisé sur la clé), aucun avertissement ; disparues à
// l'annulation ».
import fs from "node:fs";
import { GRAINE } from "../../socle/essai.mjs";
import { annuler, ouvrirFichier, ouvrirProblemes, position, problemes, remplacer } from "../../socle/fenetre.mjs";

const fichier = (c) => `${c.racine}/${GRAINE}`;
const lire = (c) => fs.readFileSync(fichier(c), "utf8");
const saisie = (c) => `check --json --stdin ${fichier(c)}`;

export default {
  titre: "Lot 4 n° 1 — clé fausse saisie dans la graine : deux erreurs situées, retirées à l'annulation",
  source: "doc/devenv/rapports/env-12-lot4.md §4, n° 1",
  etapes: [{
    nom: "graine ouverte",
    geste: async (c) => {
      await ouvrirFichier(c.page, fichier(c));
      await ouvrirProblemes(c.page);
    },
    journal: (c) => [saisie(c)],
  }, {
    nom: "backend → xyz, sans enregistrer",
    geste: (c) => remplacer(c.page, lire(c), '"backend"', '"xyz"'),
    journal: (c) => [{ args: saisie(c), code: 1 }],
    instantane: () => [],
    fenetre: (c) => [{ quoi: "2 erreurs de lepton, sur « { » et sur la clé ; aucun avertissement",
      verifier: async (p) => {
        const cle = position(lire(c), '"backend"');
        const l = await problemes(p);
        const une = (message, ligne, colonne) => l.some((x) => x.gravite === "erreur" && x.texte.includes(message)
          && x.texte.includes("lepton") && x.texte.includes(`[Ln ${ligne}, Col ${colonne}]`));
        return l.length === 2 && une("champ obligatoire absent : backend", 1, 1)
          && une("champ non autorisé : xyz", cle.ligne, cle.colonne);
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
    { des: "backend → xyz, sans enregistrer", reglages: { "lepton.diagnostics.enabled": false }, raison: "« check --json --stdin" },
    { omettre: "annulation", raison: "plus aucune anomalie" },
  ],
};
