// Source : doc/espace-projet/rapports/ep-1-type-projet.md §6.6 (PA-E3) : `lepton.seedStatus` → rôle « projet »,
// origine `depots/lepton-project/<projet>` ; dossier « git · <projet> » de l'espace ; libellé de
// `lepton.seedMkconfImport` corrigé en 0.5.5 (« … into the project scion », et non « … into the seed »).
// La vue Architecture (même section) est le point A2 de VIA-2 (`lot6/a2`).
// Contre-épreuves : geste omis ; extension 0.5.4 pour le libellé (T2).
import { commande, lireListe, noeud, palette } from "../../socle/fenetre.mjs";

const LIBELLE = "Lepton: import a reference mklepton XML into the project scion";
let liste = [];

export default {
  titre: "Greffon projet : rôle et origine dans seed status, dossier de l'espace, libellé de l'import",
  source: "doc/espace-projet/rapports/ep-1-type-projet.md §6.6",
  etapes: [{
    nom: "seed status par la palette",
    geste: (c) => commande(c.page, "Lepton: seed status"),
    journal: () => ["seed status"],
    canal: (c) => [new RegExp(`^${c.projet}\\s+projet\\s+.*\\sdepots/lepton-project/${c.projet}$`, "m")],
  }, {
    nom: "dossier de l'espace",
    geste: (c) => commande(c.page, "View: Show Explorer"),
    fenetre: (c) => [{ quoi: `dossier « git · ${c.projet} » dans l'explorateur`, cible: (p) => noeud(p, `git · ${c.projet}`, 1) }],
  }, {
    nom: "libellé de l'import dans la palette",
    geste: async (c) => {
      await palette(c.page, "Lepton: import a reference mklepton");
      liste = await lireListe(c.page);
      await c.page.keyboard.press("Escape");
    },
    fenetre: () => [{ quoi: `« ${LIBELLE} » dans la palette`, verifier: () => liste.includes(LIBELLE) }],
  }],
  contreEpreuve: [
    { omettre: "seed status par la palette", raison: "« seed status » absent" },
    { remplacer: { etape: "dossier de l'espace", geste: (c) => commande(c.page, "View: Close Primary Side Bar") },
      raison: "git · essai" },
    { vsix: { commit: "3e91c82", version: "0.5.4" }, raison: LIBELLE },
  ],
};
