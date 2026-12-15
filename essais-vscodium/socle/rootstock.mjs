// Rootstock d'essai : modèle créé une fois par exécution, copié pour chaque scénario.
// <ROOTSTOCK> est lu seulement ; son état git est relevé avant et après.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Arret, DEPOT, HOTE, LEPTON, ROOTSTOCK_REF } from "./hote.mjs";

export const PROJET = "essai";
// Clones lus (convention d'ENV-13), comme scripts/bout-en-bout.sh
const DEPOTS_REF = {
  "lepton-noyau": "lepton/original/master",
  "qemu-mps2": "lepton/family-qemu-mps2/master",
  "qemu-mps2-an386": "lepton/bsp-qemu-mps2-an386/master",
};
const DEPOT_XML = "lepton/project-lepton-basic/master";
const XML = "trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml";

/** Lance un programme ; en échec, la cause tient dans le message. */
export function executer(programme, args, options = {}) {
  try {
    return execFileSync(programme, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...options });
  } catch (e) {
    if (e.code === "ENOENT") throw new Arret(`programme introuvable : ${programme}`);
    throw new Arret(`${path.basename(programme)} ${args.join(" ")} : code ${e.status}\n${(e.stderr || "").trim()}`);
  }
}

/** Tête et nombre de fichiers modifiés des clones lus (forme d'etat_ref de bout-en-bout.sh). */
export function etatReference() {
  return [...Object.values(DEPOTS_REF), DEPOT_XML].map((d) => {
    const clone = path.join(ROOTSTOCK_REF, "depots", d);
    const tete = executer("git", ["-C", clone, "rev-parse", "HEAD"]).trim();
    const modifs = executer("git", ["-C", clone, "status", "--porcelain"]).split("\n").filter(Boolean).length;
    return `${d} ${tete} ${modifs}`;
  }).join("\n");
}

export function creerModele(dir) {
  if (!fs.existsSync(LEPTON)) throw new Arret(`lepton introuvable : ${LEPTON}`);
  executer(LEPTON, ["seed", "new", PROJET, "-C", dir, "--bsp", "qemu-mps2-an386", "--backend", "freertos",
    "--mkconf", path.join(ROOTSTOCK_REF, XML),
    ...Object.entries(DEPOTS_REF).flatMap(([nom, d]) =>
      ["--origin", `${nom}=file://localhost${path.join(ROOTSTOCK_REF, "depots", d)}@master`])]);
  executer(LEPTON, ["generate", "-C", dir]);
}

/** Copie du modèle ; `lepton generate` y réécrit .lepton/sondes.cmake, seul fichier qui porte le chemin. */
export function copierModele(modele, dir) {
  executer("cp", [...HOTE.copie, modele, dir]);
  executer(LEPTON, ["generate", "-C", dir]);
}

/** Configure un preset dans un rootstock d'essai (un `build/` ne se copie pas : il porte le chemin absolu). */
export const configurer = (racine, preset) =>
  executer("cmake", ["--preset", preset], { cwd: path.join(racine, "trunk") });

/** Construit un preset ; `host` d'abord, qui fournit mklepton. */
export function construire(racine, preset) {
  const trunk = path.join(racine, "trunk");
  configurer(racine, "host");
  executer("cmake", ["--build", "--preset", "host", "--target", "mklepton"], { cwd: trunk });
  configurer(racine, preset);
  executer("cmake", ["--build", "--preset", preset], { cwd: trunk });
}

/** Suppression d'un essai : scripts/supprimer-essai.sh, seule voie admise. */
export function supprimer(...cibles) {
  if (cibles.length) executer(path.join(DEPOT, "scripts/supprimer-essai.sh"), cibles);
}

/** Relevé du rootstock dans `fichier` ; rend une table « chemin, type » → empreinte. */
export function instantane(racine, fichier) {
  executer("python3", [path.join(DEPOT, "essais-vscodium/outils/instantane.py"), racine, fichier]);
  return new Map(fs.readFileSync(fichier, "utf8").split("\n").filter(Boolean).map((l) => {
    const [chemin, type, empreinte] = l.split("\t");
    return [`${chemin}\t${type}`, empreinte];
  }));
}

/** Écarts triés : `+ chemin type empreinte`, `~ chemin type` (contenu changé), `- chemin type`. */
export function ecarts(avant, apres) {
  const r = [];
  for (const [k, v] of apres) {
    if (!avant.has(k)) r.push(`+\t${k}\t${v}`); else if (avant.get(k) !== v) r.push(`~\t${k}`);
  }
  for (const k of avant.keys()) if (!apres.has(k)) r.push(`-\t${k}`);
  return r.sort();
}
