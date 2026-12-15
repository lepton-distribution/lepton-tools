// Sources : doc/devenv/rapports/env-12-lot6.md §9, B4, et §5, n° 9 (F7) : import d'un XML de référence par
// le menu contextuel → « refus "déjà fourni par le greffon du projet", code 1 ». Le XML de la grille
// (mkconf_tauon_basic_qemu_mps2.xml) n'est plus fourni par le noyau depuis EP-3 : un autre de ses XML.
import { cliquerFichier, menu, notification } from "../../socle/fenetre.mjs";

const REP = "sys/user/tauon-basic/etc";
const XML = "mkconf_tauon_basic_lwip_stm32f4-olimex-p407.xml";

export default {
  titre: "B4 — import d'un XML mklepton sur une graine déjà pourvue : refus affiché",
  source: "doc/devenv/rapports/env-12-lot6.md §9, B4 ; §5, n° 9",
  etapes: [{
    nom: "menu contextuel, import",
    geste: async (c) => {
      await cliquerFichier(c.page, ["trunk", ...REP.split("/")], XML, "right");
      await menu(c.page, "import a reference mklepton XML into the project scion");
    },
    journal: (c) => [{ args: `seed mkconf import ${c.trunk}/${REP}/${XML}`, code: 1 }],
    instantane: () => [],
    fenetre: () => [{ quoi: "notification de refus",
      cible: (p) => notification(p, "déjà fourni par le greffon du projet") }],
  }],
  contreEpreuve: { omettre: "menu contextuel, import", raison: "« seed mkconf import" },
};
