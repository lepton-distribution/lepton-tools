// Sources : doc/devenv/rapports/env-12-lot6.md §9, B1 (F4, O10) : « changement de preset CMake Tools » ;
// env-12-lot3.md §2, n° 13 : preset debug → release, configuration seule → « …/compile_commands.json a
// changé : clangd relancé ; base active = release ».
// La configuration et la copie de la base viennent de CMake Tools ; la relance, de l'extension Lepton.
import fs from "node:fs";
import { presetDe } from "../../socle/essai.mjs";
import { choisirPreset, ouvrirFichier } from "../../socle/fenetre.mjs";
import { lireSiPresent } from "../../socle/hote.mjs";

const base = (c, rep) => lireSiPresent(`${c.racine}/build/${rep}/compile_commands.json`);

export default {
  titre: "B1 — changement de preset par CMake Tools : base active remplacée, clangd relancé",
  source: "doc/devenv/rapports/env-12-lot6.md §9, B1 ; env-12-lot3.md §2, n° 13",
  extensions: ["ms-vscode.cmake-tools", "llvm-vs-code-extensions.vscode-clangd"],
  preparer: (c) => {
    c.lepton("seed", "config", "add", "release-qemu", "--build-type", "Release", "--run", "qemu");
    c.configurer(presetDe("debug-qemu"));
    c.lepton("generate");                    // amorce build/.active avec la base de debug
    if (!fs.existsSync(`${c.racine}/build/.active/compile_commands.json`)) throw new Error("build/.active non amorcé");
  },
  etapes: [{
    nom: "preset debug → release",
    geste: async (c) => {
      await ouvrirFichier(c.page, `${c.trunk}/sys/root/src/kernel/core/heap.c`);   // active clangd
      await choisirPreset(c.page, "release-qemu");
    },
    canal: () => [/build\/\.active\/compile_commands\.json changed: clangd restarted/],
    fenetre: (c) => [{ quoi: "build/.active : base du preset release", tierce: "CMake Tools",
      verifier: () => base(c, ".active") !== "" && base(c, ".active") === base(c, presetDe("release-qemu")) }],
  }],
  contreEpreuve: [
    { reglages: { "lepton.restartClangd": false }, raison: "clangd restarted" },
    { omettre: "preset debug → release", raison: "base du preset release" },
  ],
};
