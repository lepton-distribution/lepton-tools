// Source : doc/devenv/rapports/env-12-lot6.md §9, A1 (F1, IDE-6) : « palette Lepton :, état de la graine »
// → « 18 commandes en français, canal "Lepton" ». Le paquet en déclare 19 dès la 0.5.0 (rapport de VIA-2,
// §1.3) ; interface en anglais (PA-V3).
import fs from "node:fs";
import path from "node:path";
import { commande, lireListe, palette } from "../../socle/fenetre.mjs";
import { DEPOT } from "../../socle/hote.mjs";

const lire = (f) => JSON.parse(fs.readFileSync(path.join(DEPOT, "extension", f), "utf8"));
const { commands, menus } = lire("package.json").contributes;
const titres = lire("package.nls.json");
const cachees = menus.commandPalette.filter((m) => m.when === "false").map((m) => m.command);
const ATTENDUES = commands.filter((c) => !cachees.includes(c.command))
  .map((c) => `${c.category}: ${titres[c.title.slice(1, -1)] ?? c.title}`).sort();

// VSCodium ajoute une commande par vue : elle n'est pas de l'extension
const DE_VSCODIUM = "Lepton: Focus on Architecture View";

let vues = [];
export default {
  titre: "A1 — palette « Lepton: » : toutes les commandes ; « seed status » dans le canal",
  source: "doc/devenv/rapports/env-12-lot6.md §9, A1",
  etapes: [{
    nom: "palette, puis seed status",
    geste: async ({ page }) => {
      await palette(page, "Lepton: ");
      vues = (await lireListe(page)).filter((l) => l.startsWith("Lepton: ") && l !== DE_VSCODIUM).sort();
      await page.keyboard.press("Escape");
      await commande(page, "Lepton: seed status");
    },
    journal: () => ["seed status"],
    fenetre: () => [
      { quoi: "les 19 commandes « Lepton: » dans la palette",
        verifier: () => ATTENDUES.length === 19 && JSON.stringify(vues) === JSON.stringify(ATTENDUES) },
      { quoi: "sortie de seed status dans le canal « Lepton » affiché",
        verifier: async (p) => /aucun fichier régulier, aucun lien cassé/.test(
          (await p.locator(".panel .view-lines").first().innerText()).replace(/\s/g, " ")) },
    ],
  }],
  contreEpreuve: { omettre: "palette, puis seed status", raison: "« seed status » absent" },
};
