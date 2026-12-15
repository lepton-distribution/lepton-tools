// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 5 (F2) : suppression d'un fichier, puis d'un répertoire, au
// terminal → « liens retirés ; le répertoire seul est remonté par l'observateur ».
import { change, CLONES, REP_BSP, retire } from "../../socle/essai.mjs";

const REP = `${REP_BSP}/essai_5`;

export default {
  titre: "Lot 3 n° 5 — fichier puis répertoire supprimés d'un clone : liens retirés",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 5",
  preparer: (c) => {
    c.terminal("sh", ["-c", `mkdir ${REP} && touch ${REP}/a.h ${REP}/b.h ${REP}/c.h`], CLONES.bsp);
    c.lepton("graft");
  },
  etapes: [{
    nom: "fichier",
    geste: (c) => c.terminal("rm", [`${CLONES.bsp}/${REP}/a.h`]),
    journal: (c) => [`graft --path ${c.racine}/${CLONES.bsp}/${REP}/a.h`],
    compte: () => [{ forme: /^graft /, n: 1 }],
    instantane: () => [...retire(CLONES.bsp, `${REP}/a.h`), change(CLONES.bsp, REP)],
  }, {
    nom: "répertoire",
    geste: (c) => c.terminal("rm", ["-r", `${CLONES.bsp}/${REP}`]),
    journal: (c) => [`graft --path ${c.racine}/${CLONES.bsp}/${REP}`],
    compte: () => [{ forme: /^graft /, n: 1 }],
    instantane: () => [...retire(CLONES.bsp, `${REP}/b.h`), ...retire(CLONES.bsp, `${REP}/c.h`),
      `-\t${CLONES.bsp}/${REP}\td`, change(CLONES.bsp, REP_BSP)],
  }],
  contreEpreuve: [
    { reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { des: "répertoire", reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
  ],
};
