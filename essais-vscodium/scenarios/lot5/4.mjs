// Source : doc/devenv/rapports/env-12-lot5.md §4, n° 4 (F6) : changement de preset (CMake Tools, debug ↔ release) →
// « vue rafraîchie, preset changé ». Même geste que B1, autre constat.
// Le choix du preset et la copie de la base viennent de CMake Tools ; la vue, de l'extension Lepton.
import { presetDe } from "../../socle/essai.mjs";
import { choisirPreset, lireVue, ouvrirVue } from "../../socle/fenetre.mjs";

const montre = (configuration, tierce) => ({
  quoi: `exécutif « lepton » au preset ${presetDe(configuration)}`, tierce, delai: 60000,
  verifier: async (p) => (await lireVue(p)).some((l) => l.libelle === "lepton"
    && l.description === `executable · ${presetDe(configuration)}`),
});
const change = (configuration) => ({
  nom: `preset ${configuration}`,
  geste: (c) => choisirPreset(c.page, configuration),
  fenetre: () => [montre(configuration, "CMake Tools")],
});

export default {
  titre: "Lot 5 n° 4 — preset changé par CMake Tools : vue rafraîchie",
  source: "doc/devenv/rapports/env-12-lot5.md §4, n° 4",
  extensions: ["ms-vscode.cmake-tools"],
  preparer: (c) => {
    c.lepton("seed", "config", "add", "release-qemu", "--build-type", "Release", "--run", "qemu");
    c.configurer(presetDe("debug-qemu"));
    c.lepton("generate");                    // amorce build/.active avec la base de debug
  },
  etapes: [{
    nom: "vue ouverte",
    geste: (c) => ouvrirVue(c.page),
    journal: () => ["seed tree --json"],
    fenetre: () => [montre("debug-qemu")],
  }, change("release-qemu"), change("debug-qemu")],
  contreEpreuve: [
    { omettre: "vue ouverte", raison: "« seed tree --json » absent" },
    { omettre: "preset release-qemu", raison: "au preset essai-release-qemu" },
    { omettre: "preset debug-qemu", raison: "au preset essai-debug-qemu" },
  ],
};
