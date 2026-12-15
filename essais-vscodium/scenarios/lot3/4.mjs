// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 4 (F2) : répertoire et 3 en-têtes en rafale, au terminal →
// « une seule regreffe (4 chemins) ».
import { ajoute, change, CLONES, REP_BSP, repertoire } from "../../socle/essai.mjs";

const REP = `${REP_BSP}/essai_4`;
const FICHIERS = ["a.h", "b.h", "c.h"];

export default {
  titre: "Lot 3 n° 4 — répertoire et trois en-têtes créés en rafale : une seule regreffe",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 4",
  etapes: [{
    nom: "rafale",
    geste: (c) => c.terminal("sh", ["-c", `mkdir ${REP} && touch ${FICHIERS.map((f) => `${REP}/${f}`).join(" ")}`],
      CLONES.bsp),
    journal: () => [/^graft( --path \S+\/essai_4(\/[abc]\.h)?){4}$/],
    compte: () => [{ forme: /^graft /, n: 1 }],
    instantane: () => [
      ...FICHIERS.flatMap((f) => ajoute(CLONES.bsp, `${REP}/${f}`)),
      repertoire(CLONES.bsp, REP, FICHIERS), change(CLONES.bsp, REP_BSP),
    ],
  }],
  contreEpreuve: { reglages: { "lepton.autoGraft.enabled": false }, raison: "appel(s) /^graft /, attendu 1" },
};
