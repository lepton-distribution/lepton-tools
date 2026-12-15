// Source : doc/devenv/rapports/env-12-lot5.md §4, n° 5 (F6) : nouveau fichier dans un répertoire du BSP, depuis la
// vue → « fichier créé dans le clone et lié dans le trunk ; affiché "hors construction" » (a7df487) ; n° 6 :
// retrait du fichier depuis la vue → conforme.
import { ajoute, change, CLONES, presetDe, REP_BSP, retire } from "../../socle/essai.mjs";
import { confirmer, ligneVue, lireVue, menu, ouvrirNoeud, ouvrirVue, saisir } from "../../socle/fenetre.mjs";

const FICHIER = "essai_5.c";
const REL = `${REP_BSP}/${FICHIER}`;
const lignes = async (p) => (await lireVue(p)).filter((l) => l.libelle === FICHIER);

export default {
  titre: "Lot 5 n° 5, 6 — fichier créé puis retiré depuis la vue « Architecture »",
  source: "doc/devenv/rapports/env-12-lot5.md §4, n° 5 et 6",
  preparer: (c) => c.configurer(presetDe("debug-qemu")),
  etapes: [{
    nom: "nouveau fichier",
    geste: async (c) => {
      await ouvrirVue(c.page);
      for (const n of ["bsp_demarrage", "qemu-mps2-an386", REP_BSP]) await ouvrirNoeud(c.page, n);
      await ligneVue(c.page, REP_BSP).click({ button: "right" });
      await menu(c.page, "new file in this directory of the scion");
      await saisir(c.page, "New file in", FICHIER);
    },
    journal: (c) => [`file add ${c.trunk}/${REL} --scion qemu-mps2-an386`],
    instantane: () => [...ajoute(CLONES.bsp, REL), change(CLONES.bsp, REP_BSP)],
    fenetre: () => [{ quoi: "fichier dans la vue, « not built »", verifier: async (p) => {
      const l = await lignes(p);
      return l.length === 1 && l[0].description === "not built";
    } }],
  }, {
    nom: "retrait",
    geste: async (c) => {
      await ligneVue(c.page, FICHIER).click({ button: "right" });
      await menu(c.page, "remove the file from its scion");
      await confirmer(c.page, `${FICHIER} from its scion?`, "Remove");
    },
    journal: (c) => [`file remove ${c.trunk}/${REL}`],
    instantane: () => [...retire(CLONES.bsp, REL), change(CLONES.bsp, REP_BSP)],
    fenetre: () => [{ quoi: "fichier absent de la vue", verifier: async (p) =>
      (await lireVue(p)).some((l) => l.libelle === REP_BSP) && (await lignes(p)).length === 0 }],
  }],
  contreEpreuve: [
    { omettre: "nouveau fichier", raison: "« file add" },
    { omettre: "retrait", raison: "« file remove" },
  ],
};
