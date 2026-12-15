// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 10 (F3 c) : « Nouveau fichier » dans `kernel/dev/` → « liste
// des candidats ; `qemu-mps2` choisi : fichier dans la famille ».
import { ajoute, change, CLONES } from "../../socle/essai.mjs";
import { choisir, lireListe, nouveauFichier } from "../../socle/fenetre.mjs";

const REP = "sys/root/src/kernel/dev";
const FICHIER = "essai_10.c";
const REL = `${REP}/${FICHIER}`;

let candidats = [];
export default {
  titre: "Lot 3 n° 10 — fichier créé dans un répertoire de plusieurs greffons : propriétaire choisi dans la liste",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 10",
  etapes: [{
    nom: "nouveau fichier, famille choisie",
    geste: async (c) => {
      await nouveauFichier(c.page, ["trunk", ...REP.split("/")], FICHIER);
      await c.page.locator(".quick-input-widget")
        .filter({ has: c.page.locator(`input[placeholder*="choose its owner"]`) }).waitFor({ timeout: 20000 });
      candidats = await lireListe(c.page);
      await choisir(c.page, "qemu-mps2");
    },
    journal: (c) => [{ args: `file owner ${c.trunk}/${REL} --json`, code: 1 },
      `file add ${c.trunk}/${REL} --adopt --scion qemu-mps2`],
    instantane: () => [...ajoute(CLONES.famille, REL), change(CLONES.famille, REP)],
    fenetre: () => [{ quoi: "candidats : noyau, famille et BSP", verifier: () =>
      JSON.stringify([...candidats].sort()) === JSON.stringify(["lepton-noyau", "qemu-mps2", "qemu-mps2-an386"]) }],
  }],
  contreEpreuve: { omettre: "nouveau fichier, famille choisie", raison: "« file owner" },
};
