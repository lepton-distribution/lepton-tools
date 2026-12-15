// Source : doc/devenv/rapports/env-12-lot5.md §4, n° 7 (F6) : « révéler dans le clone » → « gestionnaire de fichiers +
// sélection du dossier "git · …" ». Seul le second geste est converti : le Finder est hors de la fenêtre (H9).
import { presetDe, REP_BSP } from "../../socle/essai.mjs";
import { ligneVue, menu, noeud, ouvrirNoeud, ouvrirVue } from "../../socle/fenetre.mjs";

const DOSSIER = "git · qemu-mps2-an386";

export default {
  titre: "Lot 5 n° 7 — dépôt git d'un fichier de la vue sélectionné dans l'explorateur",
  source: "doc/devenv/rapports/env-12-lot5.md §4, n° 7",
  preparer: (c) => c.configurer(presetDe("debug-qemu")),
  etapes: [{
    nom: "select the git repository",
    geste: async (c) => {
      await ouvrirVue(c.page);
      for (const n of ["bsp_demarrage", "qemu-mps2-an386", REP_BSP]) await ouvrirNoeud(c.page, n);
      await ligneVue(c.page, "qemu_mps2_board.c").click({ button: "right" });
      await menu(c.page, "select the git repository in the explorer");
    },
    instantane: () => [],
    fenetre: () => [{ quoi: `« ${DOSSIER} » sélectionné dans l'explorateur`, verifier: async (p) => {
      const n = noeud(p, DOSSIER, 1);
      return (await n.isVisible()) && (await n.getAttribute("aria-selected")) === "true";
    } }],
  }],
  contreEpreuve: { omettre: "select the git repository", raison: `« ${DOSSIER} » sélectionné` },
};
