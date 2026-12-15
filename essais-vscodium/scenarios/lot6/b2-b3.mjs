// Sources : doc/devenv/rapports/env-12-lot6.md §9, B2-B3 (F7) : ajout / retrait de `essai-s2` → « lepton
// conforme ; CMake Tools relit les presets sans rechargement » (L6-5 corrigé) ; §5, n° 7 et 8 : ajout
// (`MinSizeRel`, `qemu`), retrait (liste, confirmation) → « graine identique » ensuite.
import fs from "node:fs";
import { ESPACE, GRAINE, PRESETS } from "../../socle/essai.mjs";
import { choisir, commande, confirmer, lirePresets, notification, saisir } from "../../socle/fenetre.mjs";
import { attendre } from "../../socle/hote.mjs";

const NOM = "essai-s2";
const REGENERES = [GRAINE, PRESETS, ESPACE].map((f) => `~\t${f}\tf`);
const contenu = (c) => [GRAINE, PRESETS, ESPACE].map((f) => fs.readFileSync(`${c.racine}/${f}`, "utf8")).join("\0");

let avant, presets = [];
/** Presets listés par CMake Tools, sans rechargement de la fenêtre. */
const liste = (nom, attendu) => ({
  nom,
  geste: async (c) => { presets = await lirePresets(c.page); },
  fenetre: () => [{ quoi: `${NOM} ${attendu ? "présent dans" : "absent de"} la liste des presets`, tierce: "CMake Tools",
    verifier: () => presets.some((p) => p.includes("debug-qemu")) && presets.some((p) => p.includes(NOM)) === attendu }],
});

export default {
  titre: "B2, B3 — configuration ajoutée puis retirée par la palette ; CMake Tools relit sans rechargement",
  source: "doc/devenv/rapports/env-12-lot6.md §9, B2-B3 ; §5, n° 7 et 8",
  extensions: ["ms-vscode.cmake-tools"],
  etapes: [liste("presets avant", false), {
    nom: "ajout",
    geste: async (c) => {
      avant = contenu(c);
      await commande(c.page, "Lepton: add a configuration to the seed");
      await saisir(c.page, "Name of the new configuration", NOM);
      await choisir(c.page, "MinSizeRel");
      await choisir(c.page, "qemu");
    },
    journal: () => [`seed config add ${NOM} --build-type MinSizeRel --run qemu`],
    instantane: () => REGENERES,
    fenetre: () => [{ quoi: "notification de fin", cible: (p) => notification(p, `add the configuration ${NOM} — done`) }],
  }, liste("presets après l'ajout", true), {
    nom: "retrait",
    geste: async (c) => {
      await commande(c.page, "Lepton: remove a configuration from the seed");
      await choisir(c.page, NOM);
      await confirmer(c.page, `Remove the configuration ${NOM}`, "Remove");
    },
    journal: () => ["seed status --json", `seed config remove ${NOM}`],
    instantane: () => REGENERES,
    fenetre: (c) => [{ quoi: "graine, presets et espace revenus à leur contenu d'avant l'ajout",
      verifier: () => contenu(c) === avant }],
  }, liste("presets après le retrait", false)],
  contreEpreuve: [
    { remplacer: { etape: "presets avant", geste: async (c) => {
      c.lepton("seed", "config", "add", NOM, "--build-type", "MinSizeRel", "--run", "qemu");
      await attendre("preset relu", async () => (presets = await lirePresets(c.page)).some((p) => p.includes(NOM)));
    } }, raison: "absent de la liste" },
    { omettre: "ajout", raison: "« seed config add" },
    { omettre: "presets après l'ajout", raison: "présent dans la liste" },
    { omettre: "retrait", raison: "« seed config remove" },
    { omettre: "presets après le retrait", raison: "absent de la liste" },
  ],
};
