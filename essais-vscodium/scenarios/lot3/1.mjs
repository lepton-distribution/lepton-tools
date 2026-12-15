// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 1 (bilinguisme) : après installation du pack français et
// redémarrage, « interface et palette "Lepton : …" en français ». L'installation (« 2 changements puis 0 »)
// vise le profil réel : hors plan (H8).
import fs from "node:fs";
import path from "node:path";
import { lireListe, palette } from "../../socle/fenetre.mjs";
import { DEPOT } from "../../socle/hote.mjs";

const titres = JSON.parse(fs.readFileSync(path.join(DEPOT, "extension/package.nls.fr.json"), "utf8"));
const CITEES = ["seedStatus", "check", "graft", "generate", "seedConfigAdd"].map((c) => titres[`command.${c}`]);

let vues = [];
export default {
  titre: "Lot 3 n° 1 — pack français : interface et palette « Lepton : … » en français",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 1",
  extensions: ["MS-CEINTL.vscode-language-pack-fr"],
  langue: "fr",
  etapes: [{
    nom: "palette",
    geste: async ({ page }) => {
      await palette(page, "Lepton");
      vues = await lireListe(page);
      await page.keyboard.press("Escape");
    },
    fenetre: () => [
      { quoi: "commandes « Lepton : » en français",
        verifier: () => CITEES.every((t) => vues.some((v) => v.startsWith("Lepton") && v.endsWith(t))) },
      { quoi: "interface en français : « Explorateur »",
        cible: (p) => p.locator(".sidebar .composite.title").getByText(/^explorateur$/i) },
    ],
  }],
  contreEpreuve: { langue: "en", raison: "commandes « Lepton : » en français" },
};
