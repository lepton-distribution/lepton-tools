// Emplacements du rootstock d'essai (rootstock.mjs, creerModele) et écarts d'instantané courants.
import { createHash } from "node:crypto";
import path from "node:path";
import { PROJET } from "./rootstock.mjs";

export const CLONES = {
  noyau: "depots/lepton/original/master/scion",
  famille: "depots/lepton/family-qemu-mps2/master/scion",
  bsp: "depots/lepton/bsp-qemu-mps2-an386/master/scion",
  projet: `depots/lepton-project/${PROJET}/scion`,
};
export const GRAINE = `depots/lepton-seed/${PROJET}/scion/.scion/lepton-graine.json`;
export const ESPACE = `${PROJET}.code-workspace`;
export const PRESETS = `${CLONES.projet}/CMakeUserPresets.json`;
export const XML_PROJET = `trunk/sys/user/${PROJET}/etc/mkconf_${PROJET}.xml`;
export const REP_BSP = "sys/root/src/kernel/dev/bsp/qemu-mps2-an386";     // même chemin dans le trunk et le clone
export const VIDE = "e3b0c44298fc1c14";      // sha256 d'un fichier vide, 16 premiers caractères

export const presetDe = (configuration) => `${PROJET}-${configuration}`;

/** Écarts : fichier ajouté dans un clone et lié dans le trunk. */
export const ajoute = (clone, rel, empreinte = VIDE) => [
  `+\t${clone}/${rel}\tf\t${empreinte}`,
  `+\ttrunk/${rel}\tl\t${path.posix.relative(path.posix.dirname(`trunk/${rel}`), `${clone}/${rel}`)}`,
];
/** Écarts : fichier retiré du clone et du trunk. */
export const retire = (clone, rel) => [`-\t${clone}/${rel}\tf`, `-\ttrunk/${rel}\tl`];
/** Écart : répertoire ajouté dans un clone, avec ces entrées (empreinte d'outils/instantane.py). */
export const repertoire = (clone, rep, entrees) => `+\t${clone}/${rep}\td\t${
  createHash("sha256").update([...entrees].sort().join("\0")).digest("hex").slice(0, 16)}`;
/** Écart : entrées d'un répertoire d'un clone changées. */
export const change = (clone, rep) => `~\t${clone}/${rep}\td`;
