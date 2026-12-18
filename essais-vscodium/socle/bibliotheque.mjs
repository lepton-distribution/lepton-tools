// Bibliothèque d'essai (ENV-64, ENV-69, EP-7) : dépôt créé par `lepton scion new --no-seed` (n'écrit que le dépôt),
// seconde origine = clone du premier avec un en-tête de plus ; ajout à la graine par `file://`, au terminal.
import fs from "node:fs";
import path from "node:path";
import { executer } from "./rootstock.mjs";

const git = (depot, ...args) => executer("git", ["-C", depot, "-c", "user.name=essai", "-c", "user.email=essai@invalid",
  ...args]);

export const origine = (depot) => `file://localhost${depot}@master`;

/** Crée la bibliothèque `nom` (dépôts dans le répertoire de travail du scénario) ; l'ajoute si `ajouter`. */
export function creerBibliotheque(c, nom, { ajouter = true } = {}) {
  const depot = path.join(c.travail, `${nom}-depot`);
  const depot2 = path.join(c.travail, `${nom}-depot2`);
  c.lepton("scion", "new", nom, "--type", "bibliotheque", "--repo", depot, "--no-seed", "--no-cmake");
  executer("git", ["clone", "-q", depot, depot2]);
  const rel = `scion/sys/root/src/lib/${nom}/${nom}_v2.h`;
  fs.writeFileSync(path.join(depot2, rel), "");
  git(depot2, "add", rel);
  git(depot2, "commit", "-q", "-m", "seconde origine : un en-tête de plus");
  if (ajouter) c.lepton("seed", "add", nom, origine(depot), "--type", "bibliotheque", "--no-cmake");
  return {
    depot, depot2,
    cle: `library-${nom}`,
    clone: `depots/lepton/library-${nom}/master`,          // relatif au rootstock
    tete: (d) => executer("git", ["-C", d, "rev-parse", "HEAD"]).trim(),
  };
}
