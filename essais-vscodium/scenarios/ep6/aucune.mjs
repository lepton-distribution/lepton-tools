// **Simule `lepton probe list`** (PA-V9) : aucune carte, aucune écriture flash, aucun vrai OpenOCD ; même garde
// que ep6/sonde (socle/sondes.mjs).
// Source : doc/espace-projet/rapports/ep-6-sondes.md §2.6 (« aucune → message d'erreur, lancement annulé ») ; cas
// jamais joué en EP-6 (§6.2 : toujours une carte au moins), demandé par la fiche VIA-4 §2.
// Constat de VIA-4 (rapport §4) : le message paraît, mais VSCodium 1.143 ne tient pas un `undefined` rendu par
// une entrée `inputs` de type `command` pour une annulation ; la tâche part avec `${input:…}` littéral.
// Contre-épreuve : une sonde simulée au lieu d'aucune.
import { notifiees } from "../../socle/fenetre.mjs";
import { garder, stlink } from "../../socle/sondes.mjs";
import { avec, flasher, LISTE, listeSimulee, openocdMuet } from "./sonde.mjs";

const PRESET = "essai-debug-board";

export default {
  titre: "Choix de la sonde au lancement, liste simulée : aucune sonde, lancement annulé",
  source: "doc/espace-projet/rapports/ep-6-sondes.md §2.6 ; fiche VIA-4 §2",
  modele: "carte",
  extensions: ["marus25.cortex-debug"],
  preparer: (c) => {
    garder(c);
    c.construire(PRESET);
  },
  etapes: [{
    nom: "aucune sonde : tâche « flasher »",
    geste: avec([], flasher),
    journal: () => [LISTE],
    compte: () => [{ forme: /^probe set /, n: 0 }],
    fenetre: (c) => [listeSimulee(c), notifiees("No stlink probe connected: launch cancelled", 1), openocdMuet(c)],
  }],
  contreEpreuve: [
    { remplacer: { etape: "aucune sonde : tâche « flasher »", geste: avec([stlink(1)], flasher) },
      raison: "No stlink probe connected" },
  ],
};
