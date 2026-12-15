// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 15 (F4) : preset release jamais construit, debug puis release,
// F12 sur `__KERNEL_HEAP_SIZE` dans heap.c, construction, F12 → « kernelconf.h (en-tête absent), puis relance
// "2 en-tête(s) créé(s) …" et …/release-qemu/generated/board/kernel_mkconf.h sans réouverture ».
// La navigation vient de clangd, le changement de preset de CMake Tools, la relance de l'extension Lepton.
import fs from "node:fs";
import { presetDe } from "../../socle/essai.mjs";
import {
  choisirPreset, definition, filAriane, ongletActif, ouvrirFichier, placer, position, revenirA, tache,
} from "../../socle/fenetre.mjs";
import { attendre } from "../../socle/hote.mjs";

const HEAP = "sys/root/src/kernel/core/heap.c";
const RELEASE = presetDe("release-qemu");
const entete = (c) => `${c.racine}/build/${RELEASE}/generated/board/kernel_mkconf.h`;
const f12 = async (c) => {
  await placer(c.page, position(fs.readFileSync(`${c.trunk}/${HEAP}`, "utf8"), "__KERNEL_HEAP_SIZE"));
  await definition(c.page);
};

export default {
  titre: "Lot 3 n° 15 — en-tête généré apparu à la construction : clangd relancé, F12 juste sans réouverture",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 15",
  extensions: ["ms-vscode.cmake-tools", "llvm-vs-code-extensions.vscode-clangd"],
  reglages: { "workbench.editor.enablePreview": false },      // heap.c reste ouvert pendant les F12
  preparer: (c) => {
    c.lepton("seed", "config", "add", "release-qemu", "--build-type", "Release", "--run", "qemu");
    c.construire(presetDe("debug-qemu"));
    c.lepton("generate");                                    // amorce build/.active avec la base de debug
  },
  etapes: [{
    nom: "preset release, jamais construit",
    geste: async (c) => {
      await ouvrirFichier(c.page, `${c.trunk}/${HEAP}`);
      await choisirPreset(c.page, "release-qemu");
    },
    canal: () => [/build\/\.active\/compile_commands\.json changed: clangd restarted/],
  }, {
    nom: "F12 avant construction",
    geste: f12,
    fenetre: (c) => [
      { quoi: "en-tête généré absent", verifier: () => !fs.existsSync(entete(c)) },
      { quoi: "kernelconf.h ouvert", tierce: "clangd", verifier: async (p) => (await ongletActif(p)) === "kernelconf.h" },
    ],
  }, {
    nom: "construction",
    geste: async (c) => {
      await tache(c.page, `lepton : construire ${RELEASE}`);
      await attendre("kernel_mkconf.h généré", () => fs.existsSync(entete(c)), 120000);
    },
    canal: () => [/\d+ header\(s\) created under the build directories \(.*\): clangd restarted/],
  }, {
    nom: "F12 après construction, heap.c resté ouvert",
    geste: async (c) => {
      await revenirA(c.page, "heap.c");
      await f12(c);
    },
    fenetre: () => [{ quoi: `${RELEASE}/generated/board/kernel_mkconf.h ouvert`, tierce: "clangd",
      verifier: async (p) => (await ongletActif(p)) === "kernel_mkconf.h"
        && (await filAriane(p)).includes(`${RELEASE}/generated/board/kernel_mkconf.h`) }],
  }],
  contreEpreuve: [
    { reglages: { "lepton.restartClangd": false }, raison: "clangd restarted" },
    { omettre: "F12 avant construction", raison: "kernelconf.h ouvert" },
    { des: "construction", reglages: { "lepton.restartClangd": false }, raison: "clangd restarted" },
    { omettre: "F12 après construction, heap.c resté ouvert", raison: "kernel_mkconf.h ouvert" },
  ],
};
