// VIA-0 : lancement de VSCodium (profil d'essai) et attache de Playwright par CDP.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import net from "node:net";

export const ESSAI = "/Users/cle_d_anton/lepton-tools-dev/essais/via-0";
export const JOURNAL = `${ESSAI}/releves/appels.log`;
export const PORT = 9333;
const EXECUTABLE = "/Applications/VSCodium.app/Contents/MacOS/VSCodium";
// Paquet installé hors du dépôt : chemin explicite (PA-V1)
const { chromium } = createRequire(`${ESSAI}/pilote/package.json`)("playwright-core");

export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Attend que `condition` rende une valeur vraie ; erreur nommée au-delà du délai. */
export async function attendre(quoi, condition, delai = 30000, pas = 100) {
  const fin = Date.now() + delai;
  for (;;) {
    const v = await condition();
    if (v) return v;
    if (Date.now() > fin) throw new Error(`délai dépassé (${delai} ms) : ${quoi}`);
    await pause(pas);
  }
}

/** Lignes du journal de l'enveloppe à partir de l'octet `depuis`. */
export function journal(depuis = 0) {
  if (!fs.existsSync(JOURNAL)) return [];
  return fs.readFileSync(JOURNAL).subarray(depuis).toString("utf8").split("\n").filter(Boolean);
}
export const tailleJournal = () => (fs.existsSync(JOURNAL) ? fs.statSync(JOURNAL).size : 0);

const portOuvert = () => new Promise((r) => {
  const s = net.connect(PORT, "127.0.0.1");
  s.once("connect", () => { s.destroy(); r(true); });
  s.once("error", () => r(false));
});

/** Lance l'exécutable Electron sur l'espace donné et s'attache à sa fenêtre. */
export async function ouvrir(espace) {
  if (await portOuvert()) throw new Error(`port ${PORT} déjà occupé : aucune attache`);
  const sortie = fs.openSync(`${ESSAI}/releves/vscodium.log`, "a");
  const env = { ...process.env };
  // variables héritées d'un terminal ou d'un hôte Electron : elles changent le mode de lancement
  for (const k of Object.keys(env)) if (/^(ELECTRON_|VSCODE_)/.test(k)) delete env[k];
  const proc = spawn(EXECUTABLE, [
    "--user-data-dir", "/Users/cle_d_anton/lepton-tools-dev/essais/via-0/profil/donnees",
    "--extensions-dir", "/Users/cle_d_anton/lepton-tools-dev/essais/via-0/profil/extensions",
    `--remote-debugging-port=${PORT}`, "--disable-workspace-trust", "--new-window", espace,
  ], { stdio: ["ignore", sortie, sortie], env });
  let sorti = null;
  proc.once("exit", (code, signal) => { sorti = { code, signal }; });
  const fermer = async (navigateur) => {
    await navigateur?.close().catch(() => {});
    if (!sorti) proc.kill("SIGTERM");               // seul le processus lancé ici
    await attendre("sortie de VSCodium", () => sorti, 20000);
    await attendre("libération du port", async () => !(await portOuvert()), 20000);
    return sorti;
  };
  try {
    await attendre("port de débogage", async () => {
      if (sorti) throw new Error(`VSCodium sorti avant l'attache : ${JSON.stringify(sorti)}`);
      return portOuvert();
    });
    const navigateur = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
    const page = await attendre("fenêtre de l'éditeur", () =>
      navigateur.contexts().flatMap((c) => c.pages()).find((p) => p.url().includes("workbench")));
    await page.locator(".monaco-workbench").waitFor({ timeout: 30000 });
    return { proc, navigateur, page, fermer: () => fermer(navigateur) };
  } catch (e) {
    await fermer(null).catch(() => {});
    throw e;
  }
}
