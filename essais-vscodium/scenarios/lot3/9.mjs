// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 9 (F3 b) : « Nouveau dossier » puis « Nouveau fichier » dedans
// → « propriétaire = BSP (remontée au-delà du répertoire vide) ».
import { ajoute, change, CLONES, REP_BSP, repertoire } from "../../socle/essai.mjs";
import { nouveauDossier, nouveauFichier } from "../../socle/fenetre.mjs";

const DOSSIER = "essai_9";
const FICHIER = "essai_9.c";
const REL = `${REP_BSP}/${DOSSIER}/${FICHIER}`;
const CHEMIN = ["trunk", ...REP_BSP.split("/")];

export default {
  titre: "Lot 3 n° 9 — dossier créé dans le trunk, puis fichier dedans : propriétaire trouvé au-dessus",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 9",
  etapes: [{
    nom: "nouveau dossier",
    geste: (c) => nouveauDossier(c.page, CHEMIN, DOSSIER),
    compte: () => [{ forme: /^file /, n: 0 }],
    instantane: () => [],
  }, {
    nom: "nouveau fichier dedans",
    geste: (c) => nouveauFichier(c.page, [...CHEMIN, DOSSIER], FICHIER),
    journal: (c) => [`file owner ${c.trunk}/${REL} --json`, `file add ${c.trunk}/${REL} --adopt`],
    instantane: () => [...ajoute(CLONES.bsp, REL), repertoire(CLONES.bsp, `${REP_BSP}/${DOSSIER}`, [FICHIER]),
      change(CLONES.bsp, REP_BSP)],
  }],
  contreEpreuve: [
    { remplacer: { etape: "nouveau dossier", geste: (c) => nouveauFichier(c.page, CHEMIN, "essai_9b.c") },
      raison: "attendu 0" },
    { reglages: { "lepton.redirectTrunkCreations": false }, raison: "« file owner" },
  ],
};
