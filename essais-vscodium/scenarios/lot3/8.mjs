// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 8 (F3 a) : « Nouveau fichier » dans le BSP (trunk), texte
// saisi, enregistré → « fichier dans le clone du BSP, lien dans le trunk, onglet conservé ».
import fs from "node:fs";
import { ajoute, change, CLONES, REP_BSP } from "../../socle/essai.mjs";
import { enregistrer, nouveauFichier, ongletActif } from "../../socle/fenetre.mjs";

const FICHIER = "essai_8.c";
const REL = `${REP_BSP}/${FICHIER}`;
const TEXTE = "int essai_8;";

export default {
  titre: "Lot 3 n° 8 — fichier créé dans le BSP par le trunk, rempli et enregistré : écrit dans le clone",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 8",
  etapes: [{
    nom: "nouveau fichier",
    geste: (c) => nouveauFichier(c.page, ["trunk", ...REP_BSP.split("/")], FICHIER),
    journal: (c) => [`file owner ${c.trunk}/${REL} --json`, `file add ${c.trunk}/${REL} --adopt`],
    instantane: () => [...ajoute(CLONES.bsp, REL), change(CLONES.bsp, REP_BSP)],
    fenetre: () => [{ quoi: "onglet conservé", verifier: async (p) => (await ongletActif(p)) === FICHIER }],
  }, {
    nom: "texte saisi, enregistré",
    geste: async (c) => {
      await c.page.locator(".editor-group-container.active .monaco-editor .view-lines").first().click();
      await c.page.keyboard.insertText(TEXTE);
      await enregistrer(c.page);
    },
    instantane: () => [`~\t${CLONES.bsp}/${REL}\tf`],
    fenetre: (c) => [
      { quoi: "texte écrit dans le clone",
        verifier: () => fs.readFileSync(`${c.racine}/${CLONES.bsp}/${REL}`, "utf8").trim() === TEXTE },
      { quoi: "onglet conservé, un seul", verifier: async (p) =>
        (await ongletActif(p)) === FICHIER && (await p.locator(".tab").filter({ hasText: FICHIER }).count()) === 1 },
    ],
  }],
  contreEpreuve: [
    { reglages: { "lepton.redirectTrunkCreations": false }, raison: "« file owner" },
    { omettre: "texte saisi, enregistré", raison: "texte écrit dans le clone" },
  ],
};
