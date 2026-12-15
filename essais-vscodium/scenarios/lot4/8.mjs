// Source : doc/devenv/rapports/env-12-lot4.md §4, n° 8 : `lepton.diagnostics.enabled` faux (Utilisateur) → « aucune
// erreur à la saisie ; rétablie au retour du réglage ». Le réglage est écrit dans le settings.json du profil
// d'essai, que VSCodium relit.
import fs from "node:fs";
import { GRAINE } from "../../socle/essai.mjs";
import { ouvrirFichier, ouvrirProblemes, problemes, remplacer } from "../../socle/fenetre.mjs";
import { regler } from "../../socle/vscodium.mjs";

const fichier = (c) => `${c.racine}/${GRAINE}`;
const CLE = "lepton.diagnostics.enabled";

const saisirFaux = (regle) => async (c) => {
  await ouvrirFichier(c.page, fichier(c));
  await ouvrirProblemes(c.page);
  regle(c);
  await c.page.waitForTimeout(3000);          // relecture du settings.json par VSCodium
  c.repere = c.appels().length;
  await remplacer(c.page, fs.readFileSync(fichier(c), "utf8"), '"backend"', '"xyz"');
};

export default {
  titre: "Lot 4 n° 8 — contrôle à la saisie coupé par son réglage, puis rétabli",
  source: "doc/devenv/rapports/env-12-lot4.md §4, n° 8",
  etapes: [{
    nom: "réglage à faux, backend → xyz",
    geste: saisirFaux((c) => regler(c.profil, CLE, false)),
    instantane: () => [],
    fenetre: (c) => [
      { quoi: "aucun contrôle après la saisie", verifier: () => c.appels().length === c.repere },
      { quoi: "aucune anomalie", verifier: async (p) => (await problemes(p)).length === 0 },
    ],
  }, {
    nom: "réglage rétabli",
    geste: (c) => regler(c.profil, CLE, undefined),
    journal: (c) => [{ args: `check --json --stdin ${fichier(c)}`, code: 1 }],
    instantane: () => [],
    fenetre: () => [{ quoi: "les 2 erreurs de lepton", verifier: async (p) => {
      const l = await problemes(p);
      return l.length === 2 && l.every((x) => x.gravite === "erreur" && x.texte.includes("lepton"));
    } }],
  }],
  contreEpreuve: [
    { remplacer: { etape: "réglage à faux, backend → xyz", geste: saisirFaux(() => {}) }, raison: "aucun contrôle" },
    { omettre: "réglage rétabli", raison: "« check --json --stdin" },
  ],
};
