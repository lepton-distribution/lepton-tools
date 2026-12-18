// Choix de la sonde sans carte (VIA-4, PA-V9) : garde contre toute écriture flash, liste de sondes simulée,
// OpenOCD factice. Le vrai OpenOCD ne part jamais d'un scénario de ce module : l'outil `openocd` du fichier de
// poste du rootstock d'essai est remplacé avant l'ouverture de VSCodium, et l'espace régénéré.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Arret, DEPOT, LEPTON, lireSiPresent } from "./hote.mjs";
import { executer, PROJET } from "./rootstock.mjs";

export const fictif = (n) => `VIA4-FICTIF-${n}`;
const FICTIF = /^VIA4-FICTIF-\d+$/;
export const POSTE = `depots/lepton-project/${PROJET}/scion/sys/user/${PROJET}/lepton-poste.json`;
const STATUT = "doc/devenv/DEVENV-STATUS.md";

/** Numéros de sondes réelles consignés (DEVENV-STATUS) : suites de 12 chiffres hexadécimaux ou plus. */
const reelles = () => new Set(fs.readFileSync(path.join(DEPOT, STATUT), "utf8").match(/\b[0-9A-F]{12,}\b/g) ?? []);

/** Barrière 1 : le vrai `lepton probe list` (hors enveloppe, hors de tout rootstock) ne voit aucune sonde. */
export function aucuneSondeBranchee() {
  const reel = JSON.parse(executer(LEPTON, ["probe", "list", "--json"], { cwd: os.homedir() }));
  if (!Array.isArray(reel.sondes)) throw new Arret("garde : lepton probe list --json illisible : rien n'est lancé");
  if (reel.sondes.length) {
    throw new Arret(`garde : ${reel.sondes.length} sonde(s) branchée(s) (${reel.sondes.map((s) => s.serie).join(", ")}) :`
      + " débrancher les cartes ; rien n'est lancé");
  }
}

/** Barrière 2 : liste simulée de `lepton probe list --json`, à côté de l'enveloppe ; numéros fictifs seulement. */
export function simuler(c, sondes, absentes = []) {
  const vraies = reelles();
  for (const s of [...sondes, ...absentes]) {
    if (!FICTIF.test(s.serie) || vraies.has(s.serie)) throw new Arret(`garde : numéro non fictif refusé : ${s.serie}`);
  }
  fs.writeFileSync(path.join(c.travail, "sondes-simulees.json"), JSON.stringify({ sondes, absentes }, null, 2) + "\n");
}

/** Sonde ST-LINK simulée, sans carte du fichier de poste (forme de `probes.py` `probe_list`). */
export const stlink = (n, carte = null, bsp = []) => ({
  sonde: "stlink", modele: "ST-LINK/V2-1", serie: fictif(n), vid_pid: "0483:374b", port: null, carte, bsp,
});

const FACTICE = `#!/bin/sh
# OpenOCD factice (VIA-4, PA-V9) : note ses arguments, n'ouvre aucun périphérique, rend 1.
ici=$(cd "$(dirname "$0")" && pwd)
printf '%s\\n' "$*" >>"$ici/openocd.log"
echo "openocd factice : aucune sonde ouverte (VIA-4)" >&2
exit 1
`;

/** Barrière 3 : OpenOCD factice dans le fichier de poste, espace régénéré, puis contrôlé ; garde complète. */
export function garder(c) {
  aucuneSondeBranchee();
  const factice = path.join(c.travail, "openocd-factice.sh");
  fs.writeFileSync(factice, FACTICE, { mode: 0o755 });
  const poste = path.join(c.racine, POSTE);
  const donnees = JSON.parse(fs.readFileSync(poste, "utf8"));
  donnees.outils.openocd = factice;
  fs.writeFileSync(poste, JSON.stringify(donnees, null, 2) + "\n");
  c.lepton("generate");
  verifierFactice(c);
}

/** L'espace ne cite que l'OpenOCD factice (après toute régénération). */
export function verifierFactice(c) {
  const espace = fs.readFileSync(path.join(c.racine, `${PROJET}.code-workspace`), "utf8");
  const cites = [...espace.matchAll(/"lepton\.poste\.openocd":\s*"([^"]*)"/g)].map((m) => m[1]);
  const factice = path.join(c.travail, "openocd-factice.sh");
  if (cites.length !== 1 || cites[0] !== factice) {
    throw new Arret(`garde : OpenOCD de l'espace non factice : ${cites.join(", ") || "absent"}`);
  }
}

/** Lignes de commande reçues par l'OpenOCD factice. */
export const appelsOpenocd = (c) => lireSiPresent(path.join(c.travail, "openocd.log")).split("\n").filter(Boolean);
