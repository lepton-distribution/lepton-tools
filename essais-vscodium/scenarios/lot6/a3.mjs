// Sources : doc/devenv/rapports/env-12-lot6.md §9, A3 (F2, FIC-1) : touch / rm dans le clone du BSP, au
// terminal → « lien ajouté puis retiré, liste greffée propre » ; env-12-lot3.md §2, n° 3 : « lien dans le
// trunk, une regreffe ».
import { ajoute, change, CLONES, REP_BSP, retire } from "../../socle/essai.mjs";

const REL = `${REP_BSP}/essai_a3.c`;
const etape = (programme, ecarts) => ({
  nom: programme,
  geste: (c) => c.terminal(programme, [`${CLONES.bsp}/${REL}`]),
  journal: (c) => [`graft --path ${c.racine}/${CLONES.bsp}/${REL}`],
  compte: () => [{ forme: /^graft /, n: 1 }],
  instantane: () => [...ecarts(CLONES.bsp, REL), change(CLONES.bsp, REP_BSP)],
});

export default {
  titre: "A3 — fichier créé puis supprimé dans un clone au terminal : lien ajouté puis retiré",
  source: "doc/devenv/rapports/env-12-lot6.md §9, A3 ; env-12-lot3.md §2, n° 3",
  etapes: [etape("touch", ajoute), etape("rm", retire)],
  contreEpreuve: [
    { reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { des: "rm", reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
  ],
};
