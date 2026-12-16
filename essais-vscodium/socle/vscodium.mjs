// Profil d'essai, lancement de VSCodium et attache de Playwright. Tout appel à VSCodium passe par
// optionsProfil() : données, extensions, stockage partagé et journaux sous le répertoire d'essais, ou un refus.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import {
  ARGV_REEL, Arret, attendre, DEPOT, ESSAIS, ETAT_REEL, EXTENSIONS_REELLES, HOTE, lireSiPresent, PARTAGE_REEL,
  TIERS_REELS,
} from "./hote.mjs";
import { executer } from "./rootstock.mjs";

export const PORT = 9333;
const SOCKET_MAX = 103;        // macOS : chemin du socket que VSCodium crée dans --user-data-dir
const SOCKET = "/1.143-main.sock";

// ------------------------------------------------------------------ profil réel (lu seulement)

/** Relevé du profil réel (ORCHESTRATION §1) : extensions, empreintes, listes datées. */
export function releverProfilReel() {
  const empreinte = (f) => (fs.existsSync(f)
    ? createHash("sha256").update(fs.readFileSync(f)).digest("hex") : "absent");
  const lister = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : ["absent"]);
  const dater = (d) => lister(d).map((n) => {
    const s = fs.lstatSync(path.join(d, n), { throwIfNoEntry: false });
    return s ? `${s.mtime.toISOString()} ${s.size} ${n}` : n;
  });
  const donnees = HOTE.donneesReelles;
  return [
    "# extensions", ...lister(EXTENSIONS_REELLES),
    "# empreintes",
    ...[ARGV_REEL, path.join(EXTENSIONS_REELLES, "extensions.json"), path.join(donnees, "User/settings.json")]
      .map((f) => `${empreinte(f)} ${path.basename(f)}`),
    "# données", ...dater(donnees),
    "# stockage partagé", ...dater(PARTAGE_REEL),
    "# état (journaux sous Linux)", ...dater(ETAT_REEL),
    ...TIERS_REELS.flatMap((d) => [`# extensions tierces : ${path.basename(d)}`, ...dater(d)]),
  ].join("\n") + "\n";
}

// ------------------------------------------------------------------ profil d'essai

/** Options de profil ; refus si un répertoire n'est pas réellement sous le répertoire d'essais. */
function optionsProfil(profil) {
  const racine = fs.realpathSync(ESSAIS) + path.sep;
  const [donnees, extensions, partage] = ["donnees", "extensions", "partage"].map((n) => {
    const d = path.resolve(profil, n);
    const refuser = (c) => { throw new Arret(`profil hors du répertoire d'essais, refusé : ${c}`); };
    if (!d.startsWith(ESSAIS + path.sep)) refuser(d);      // avant de créer quoi que ce soit
    fs.mkdirSync(d, { recursive: true });
    const reel = fs.realpathSync(d);                       // lien symbolique vers l'extérieur
    if (!reel.startsWith(racine)) refuser(reel);
    return reel;
  });
  if (process.platform === "darwin" && donnees.length + SOCKET.length > SOCKET_MAX) {
    throw new Arret(`répertoire de données trop long pour le socket de VSCodium (${SOCKET_MAX} caractères) : ${donnees}`);
  }
  // --user-data-dir ne déplace ni le stockage partagé, ni, sous Linux, les journaux, que canalLepton() lit
  return ["--user-data-dir", donnees, "--extensions-dir", extensions,
    "--shared-data-dir", partage, "--logsPath", path.join(donnees, "logs")];
}

/** Environnement de VSCodium : données de CMake Tools dans le profil d'essai (PA-V5), et sans les variables
 *  héritées d'un terminal ou d'un hôte Electron, qui changent le mode de lancement. */
function environnement(profil) {
  const env = { ...process.env, XDG_DATA_HOME: path.join(path.resolve(profil), "xdg") };
  for (const k of Object.keys(env)) if (/^(ELECTRON_|VSCODE_)/.test(k)) delete env[k];
  return env;
}

// Réglages communs à tous les profils (VIA-0 §3 ; T9 : menus dessinés dans la fenêtre)
const REGLAGES = {
  "files.simpleDialog.enable": true,
  "window.dialogStyle": "custom",
  "window.menuStyle": "custom",
  "workbench.startupEditor": "none",
  "workbench.editor.restoreEditors": false,
  "explorer.compactFolders": false,
  "update.mode": "none",
  "extensions.autoUpdate": "off",
  "extensions.autoCheckUpdates": false,
  "extensions.ignoreRecommendations": true,
  "keyboard.dispatch": "keyCode",         // raccourcis selon le caractère, quel que soit le clavier (AZERTY)
  "files.enableTrash": false,             // sinon l'explorateur supprime vers la corbeille réelle (PA-V5)
  "redhat.telemetry.enabled": false,
};

/** Copie du profil réel une extension tierce à la version de scripts/extensions.lst, et ses dépendances. */
function copierExtension(id, dest) {
  const ligne = fs.readFileSync(path.join(DEPOT, "scripts/extensions.lst"), "utf8").split("\n")
    .find((l) => l.toLowerCase().startsWith(`${id.toLowerCase()}@`));
  if (!ligne) throw new Arret(`extension absente de scripts/extensions.lst : ${id}`);
  const prefixe = ligne.trim().toLowerCase().replace("@", "-");
  const nom = fs.readdirSync(EXTENSIONS_REELLES)
    .find((n) => n.toLowerCase() === prefixe || n.toLowerCase().startsWith(`${prefixe}-`));
  if (!nom) throw new Arret(`extension absente du profil réel : ${ligne.trim()} (scripts/install-vscodium.sh)`);
  if (fs.existsSync(path.join(dest, nom))) return;
  executer("cp", [...HOTE.copie, path.join(EXTENSIONS_REELLES, nom), dest]);
  const { extensionDependencies = [] } = JSON.parse(fs.readFileSync(path.join(dest, nom, "package.json"), "utf8"));
  for (const d of extensionDependencies) if (!d.startsWith("vscode.")) copierExtension(d, dest);
}

/** `.vsix` à installer : celui de dist/, ou un antérieur { commit, version } tiré de l'historique (T2). */
function trouverVsix(vsix, dir) {
  const dist = "extension/dist";
  if (!vsix) {
    const { version } = JSON.parse(fs.readFileSync(path.join(DEPOT, "extension/package.json"), "utf8"));
    return { version, fichier: path.join(DEPOT, dist, `lepton-${version}.vsix`) };
  }
  const fichier = path.join(dir, `lepton-${vsix.version}.vsix`);
  fs.writeFileSync(fichier, executer("git", ["-C", DEPOT, "show",
    `${vsix.commit}:${dist}/lepton-${vsix.version}.vsix`], { encoding: "buffer", maxBuffer: 1 << 26 }));
  return { version: vsix.version, fichier };
}

/** Profil neuf : extensions tierces déclarées, `.vsix` de Lepton, réglages. Rend la version de l'extension. */
export function creerProfil(profil, { extensions = [], reglages = {}, vsix } = {}) {
  const options = optionsProfil(profil);
  const dest = options[3];
  for (const id of extensions) copierExtension(id, dest);
  const { version, fichier } = trouverVsix(vsix, profil);
  executer(HOTE.lanceur, [...options, "--install-extension", fichier], { env: environnement(profil) });
  // le lanceur peut rendre 0 sans avoir installé : on contrôle le résultat
  if (!fs.existsSync(path.join(dest, `lepton-distribution.lepton-${version}`))) {
    throw new Arret(`extension Lepton ${version} non installée dans le profil d'essai`);
  }
  fs.mkdirSync(path.join(options[1], "User"), { recursive: true });
  fs.writeFileSync(path.join(options[1], "User/settings.json"),
    JSON.stringify({ ...REGLAGES, "xml.server.workDir": path.join(path.resolve(profil), "lemminx"), ...reglages },
      null, 2) + "\n");
  return version;
}

/** Premier démarrage, sans espace : VSCodium y recense les packs de langue, pris en compte au suivant. */
export async function recenserLangues(profil, journalVscodium) {
  const { fermer } = await ouvrir(profil, null, journalVscodium);
  try {
    await attendre("packs de langue recensés",
      () => lireSiPresent(path.join(optionsProfil(profil)[1], "languagepacks.json")).length > 2, 30000);
  } finally {
    await fermer();
  }
}

/** Change (ou retire : `undefined`) un réglage utilisateur du profil d'essai, fenêtre ouverte ou non. */
export function regler(profil, cle, valeur) {
  const f = path.join(optionsProfil(profil)[1], "User/settings.json");
  fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, "utf8")), [cle]: valeur }, null, 2) + "\n");
}

/** Texte du canal « Lepton », que VSCodium écrit aussi sur disque. */
export function canalLepton(profil) {
  const logs = path.join(profil, "donnees/logs");
  if (!fs.existsSync(logs)) return "";
  return fs.readdirSync(logs, { recursive: true }).filter((f) => /\d+-Lepton\.log$/.test(f)).sort()
    .map((f) => fs.readFileSync(path.join(logs, f), "utf8")).join("");
}

// ------------------------------------------------------------------ lancement

const portOuvert = () => new Promise((r) => {
  const s = net.connect(PORT, "127.0.0.1");
  s.once("connect", () => { s.destroy(); r(true); });
  s.once("error", () => r(false));
});

export async function verifierPort() {
  if (await portOuvert()) {
    throw new Arret(`port ${PORT} déjà occupé (VSCodium d'essai resté ouvert ?) : aucune attache à une instance non lancée ici`);
  }
}

let enCours = null;        // processus lancé ici, tué si le lanceur sort sans l'avoir fermé
process.on("exit", () => enCours?.kill("SIGKILL"));
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => process.exit(130));

/** Lance l'exécutable Electron (jamais le lanceur `codium`, qui rend 0 aussitôt) et s'attache à sa fenêtre. */
export async function ouvrir(profil, espace, journalVscodium, langue) {
  let chromium;
  try {
    ({ chromium } = await import("playwright-core"));
  } catch {
    throw new Arret("playwright-core absent : « npm ci » dans essais-vscodium/");
  }
  const options = optionsProfil(profil);
  await verifierPort();
  const sortie = fs.openSync(journalVscodium, "a");
  const proc = spawn(HOTE.executable, [...options, `--remote-debugging-port=${PORT}`,
    ...(langue ? ["--locale", langue] : []), "--disable-workspace-trust", "--new-window", ...(espace ? [espace] : [])],
  { stdio: ["ignore", sortie, sortie], env: environnement(profil) });
  fs.closeSync(sortie);
  let sorti = null;
  proc.once("error", (e) => { sorti = { erreur: e.message }; });
  proc.once("exit", (code, signal) => { sorti ??= { code, signal }; });
  enCours = proc;
  let navigateur;
  const fermer = async () => {
    await navigateur?.close().catch(() => {});
    let force = false;
    if (!sorti) proc.kill("SIGTERM");
    await attendre("sortie de VSCodium", () => sorti, 20000).catch(async () => {
      force = true;
      proc.kill("SIGKILL");
      await attendre("sortie de VSCodium (SIGKILL)", () => sorti, 5000);
    });
    enCours = null;
    await attendre(`libération du port ${PORT}`, async () => !(await portOuvert()), 20000);
    if (force) throw new Arret("VSCodium n'est pas sorti en 20 s : arrêt forcé");
  };
  try {
    await attendre("port de débogage de VSCodium", () => {
      if (sorti) throw new Arret(`VSCodium n'a pas démarré (${HOTE.executable}) : ${JSON.stringify(sorti)}`);
      return portOuvert();
    });
    navigateur = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
    const page = await attendre("fenêtre de l'éditeur", () =>
      navigateur.contexts().flatMap((c) => c.pages()).find((p) => p.url().includes("workbench")));
    await page.locator(".monaco-workbench").waitFor({ timeout: 30000 });
    return { page, fermer, pid: proc.pid };
  } catch (e) {
    await fermer().catch(() => {});
    throw e;
  }
}
