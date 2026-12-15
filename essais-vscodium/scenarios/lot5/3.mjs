// Source : doc/devenv/rapports/env-12-lot5.md §4, n° 3 (F6) : « ouverture d'un fichier par son chemin du trunk ».
import { presetDe, REP_BSP } from "../../socle/essai.mjs";
import { filAriane, ligneVue, ongletActif, ouvrirNoeud, ouvrirVue } from "../../socle/fenetre.mjs";

const FICHIER = "qemu_mps2_board.c";

export default {
  titre: "Lot 5 n° 3 — fichier ouvert depuis la vue « Architecture » : chemin du trunk",
  source: "doc/devenv/rapports/env-12-lot5.md §4, n° 3",
  preparer: (c) => c.configurer(presetDe("debug-qemu")),
  etapes: [{
    nom: "clic sur le fichier",
    geste: async (c) => {
      await ouvrirVue(c.page);
      for (const n of ["bsp_demarrage", "qemu-mps2-an386", REP_BSP]) await ouvrirNoeud(c.page, n);
      await ligneVue(c.page, FICHIER).click();
    },
    journal: () => ["seed tree --json"],
    instantane: () => [],
    fenetre: () => [{ quoi: `éditeur sur trunk/${REP_BSP}/${FICHIER}`, verifier: async (p) =>
      (await ongletActif(p)) === FICHIER && (await filAriane(p)).startsWith(`trunk/${REP_BSP}/${FICHIER}`) }],
  }],
  contreEpreuve: { omettre: "clic sur le fichier", raison: `éditeur sur trunk/${REP_BSP}` },
};
