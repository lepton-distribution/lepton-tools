// Emplacements par hôte et outils communs. Aucun chemin de poste : tout part de HOME et du dépôt.
// Variables : LEPTON (défaut ~/.local/bin/lepton), LEPTON_REF_ROOTSTOCK (défaut ~/lepton),
// VSCODIUM_EXE (exécutable Electron ; défaut : celui de l'hôte).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const H = os.homedir();
const HOTES = {
  darwin: {
    executable: "/Applications/VSCodium.app/Contents/MacOS/VSCodium",
    lanceur: "/Applications/VSCodium.app/Contents/Resources/app/bin/codium",
    produit: "/Applications/VSCodium.app/Contents/Resources/app/product.json",
    donneesReelles: path.join(H, "Library/Application Support/VSCodium"),
    copie: ["-cRP"],                       // clone APFS
  },
  linux: {
    executable: "/usr/share/codium/codium",
    lanceur: "codium",
    produit: "/usr/share/codium/resources/app/product.json",
    donneesReelles: path.join(process.env.XDG_CONFIG_HOME || path.join(H, ".config"), "VSCodium"),
    copie: ["-RP", "--reflink=auto"],
  },
};

/** Arrêt dont la cause est connue : le message suffit, sans pile d'appels. */
export class Arret extends Error {}

if (!HOTES[process.platform]) throw new Arret(`hôte non pris en charge : ${process.platform}`);
export const HOTE = { ...HOTES[process.platform] };
if (process.env.VSCODIUM_EXE) HOTE.executable = process.env.VSCODIUM_EXE;

export const DEPOT = path.resolve(import.meta.dirname, "..", "..");
export const ESSAIS = path.join(H, "lepton-tools-dev/essais/vscodium");
export const EXTENSIONS_REELLES = path.join(H, ".vscode-oss/extensions");
export const ARGV_REEL = path.join(H, ".vscode-oss/argv.json");
// Hors des deux moitiés du profil, VSCodium 1.143 écrit aussi là si on ne l'en détourne pas (RVIA1-1) :
export const PARTAGE_REEL = path.join(H, ".vscode-oss-shared/sharedStorage");   // espaces récents, entre autres
export const ETAT_REEL = path.join(process.env.XDG_STATE_HOME || path.join(H, ".local/state"), "VSCodium"); // journaux, Linux
// Les extensions tierces écrivent aussi hors du profil (VIA-2, PA-V5) ; CMake Tools suit XDG_DATA_HOME :
export const TIERS_REELS = [
  path.join(process.env.XDG_DATA_HOME || path.join(H, ".local/share"), "CMakeTools"),
  path.join(H, ".lemminx"), path.join(H, ".redhat"),
];
export const ROOTSTOCK_REF = process.env.LEPTON_REF_ROOTSTOCK || path.join(H, "lepton");
export const LEPTON = process.env.LEPTON || path.join(H, ".local/bin/lepton");

export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Attend que `condition` rende une valeur vraie ; erreur nommée au-delà du délai. */
export async function attendre(quoi, condition, delai = 30000, pas = 100) {
  const fin = Date.now() + delai;
  for (;;) {
    const v = await condition();
    if (v) return v;
    if (Date.now() > fin) throw new Arret(`délai dépassé (${delai} ms) : ${quoi}`);
    await pause(pas);
  }
}

export const lireSiPresent = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
