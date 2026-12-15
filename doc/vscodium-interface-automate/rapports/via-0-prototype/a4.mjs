// VIA-0 : point A4 de doc/devenv/rapports/env-12-lot6.md §9 (F3, FIC-3), verdict calculé.
// Usage : node a4.mjs <rootstock sous essais/via-0> <nom de l'exécution>
// Code : 0 conforme, 1 échec (verdict), 2 erreur du script (pas de verdict).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrir, attendre, journal, tailleJournal, pause, ESSAI } from "./pilote.mjs";

const [rootstock, nom] = process.argv.slice(2);
if (!rootstock || !nom) { console.error("usage : a4.mjs <rootstock> <nom>"); process.exit(2); }
const INSTANTANE = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../../devenv/rapports/env-69-extension/instantane.py");
const FICHIER = "essai_a4.c";
const REP = "sys/user/via0/etc";
const racine = `${ESSAI}/${rootstock}`;
const dansTrunk = `${racine}/trunk/${REP}/${FICHIER}`;
const repClone = `depots/lepton-project/via0/scion/${REP}`;
const sortie = `${ESSAI}/releves/${nom}`;
const DELAI_JOURNAL = 20000;   // attente de chaque ligne attendue
const CALME = 3000;            // fin des appels : aucun en cours et aucune ligne nouvelle depuis CALME

fs.mkdirSync(sortie, { recursive: true });

function instantane(quand) {
  const f = `${sortie}/${quand}.tsv`;
  execFileSync("python3", [INSTANTANE, racine, f]);
  return new Map(fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => {
    const [chemin, type, empreinte] = l.split("\t");
    return [`${chemin}\t${type}`, empreinte];
  }));
}
function ecarts(a, b) {
  const r = [];
  for (const [k, v] of b) if (!a.has(k)) r.push(`+\t${k}\t${v}`); else if (a.get(k) !== v) r.push(`~\t${k}`);
  for (const k of a.keys()) if (!b.has(k)) r.push(`-\t${k}`);
  return r.sort();
}

/** Déplie (si besoin) et sélectionne un répertoire de l'explorateur par son libellé et son niveau. */
async function noeud(page, libelle, niveau) {
  const ligne = page.locator(
    `.explorer-folders-view [role=treeitem][aria-level="${niveau}"][aria-label="${libelle}"]`).first();
  await ligne.waitFor({ timeout: 10000 });
  if ((await ligne.getAttribute("aria-expanded")) === "false") {
    await ligne.click();
    await attendre(`${libelle} déplié`, async () => (await ligne.getAttribute("aria-expanded")) === "true", 10000);
  }
  return ligne;
}

/** File d'appels de l'extension vide : aucun appel en cours, aucune ligne nouvelle depuis CALME. */
const appelsFinis = (depuis) => attendre("fin des appels de lepton", async () => {
  const n = tailleJournal();
  const l = journal(depuis);
  if (l.filter((x) => x.includes(" début ")).length !== l.filter((x) => x.includes(" fin ")).length) return false;
  await pause(CALME);
  return tailleJournal() === n;
}, 60000);

const debut = Date.now();
const raisons = [];
let v, erreur, lignes = [];
try {
  if (fs.existsSync(dansTrunk)) throw new Error(`${dansTrunk} existe déjà : état de départ non remis`);
  const avant = instantane("avant");
  const depuis = tailleJournal();
  v = await ouvrir(`${racine}/via0.code-workspace`);
  const { page } = v;
  await attendre("activation (seed status --json)", () =>
    journal(depuis).some((l) => / fin \d+ 0 seed status --json$/.test(l)));
  // l'observateur du trunk n'est posé qu'après un « seed status » ultérieur de la file (mise-au-point-1)
  await appelsFinis(depuis);

  // geste : sélection du répertoire, puis « New File… » de la barre de l'explorateur
  await noeud(page, "trunk", 1);
  await noeud(page, "sys", 2);
  await noeud(page, "user", 3);
  await noeud(page, "via0", 4);
  const etc = await noeud(page, "etc", 5);
  if ((await etc.getAttribute("aria-selected")) !== "true") {
    await etc.click();          // sélectionne, et replie s'il était déjà déplié
    await noeud(page, "etc", 5);
  }
  await page.locator(".sidebar .pane-header").first().hover();
  await page.locator('.sidebar .action-label[aria-label="New File..."]').click();
  const saisie = page.locator(".explorer-folders-view .explorer-item-edited input");
  await saisie.waitFor({ timeout: 10000 });
  await page.keyboard.type(FICHIER);
  await page.screenshot({ path: `${sortie}/saisie.png` });
  await page.keyboard.press("Enter");

  // preuves : journal de l'enveloppe, dans l'ordre
  const attendus = [
    ["file owner", (l) => l.includes(" fin ") && l.endsWith(` 0 file owner ${dansTrunk} --json`)],
    ["file add --adopt", (l) => l.includes(" fin ") && l.endsWith(` 0 file add ${dansTrunk} --adopt`)],
  ];
  let rang = -1;
  for (const [quoi, test] of attendus) {
    try {
      rang = await attendre(quoi, () => {
        const i = journal(depuis).findIndex((l, n) => n > rang && test(l));
        return i >= 0 ? i + 1 : 0;
      }, DELAI_JOURNAL) - 1;
    } catch {
      raisons.push(`journal : ligne « ${quoi} », code 0, absente après ${DELAI_JOURNAL} ms`);
    }
  }
  // fin de tous les appels avant le second instantané
  await appelsFinis(depuis);
  lignes = journal(depuis);
  await page.screenshot({ path: `${sortie}/fin.png` });

  // preuve : écart des instantanés, exactement celui-ci
  const lien = path.posix.relative(`trunk/${REP}`, `${repClone}/${FICHIER}`);
  const VIDE = "e3b0c44298fc1c14";      // sha256 d'un fichier vide, 16 premiers caractères
  const attendu = [
    `+\t${repClone}/${FICHIER}\tf\t${VIDE}`,
    `+\ttrunk/${REP}/${FICHIER}\tl\t${lien}`,
    `~\t${repClone}\td`,
  ].sort();
  const obtenu = ecarts(avant, instantane("apres"));
  fs.writeFileSync(`${sortie}/ecarts.tsv`, obtenu.join("\n") + "\n");
  for (const l of attendu) if (!obtenu.includes(l)) raisons.push(`instantané : attendu et absent : ${l}`);
  for (const l of obtenu) if (!attendu.includes(l)) raisons.push(`instantané : en trop : ${l}`);
} catch (e) {
  erreur = e.message;
  await v?.page.screenshot({ path: `${sortie}/erreur.png` }).catch(() => {});
} finally {
  await v?.fermer().catch((e) => { erreur ??= `fermeture : ${e.message}`; });
}
const verdict = erreur ? "erreur" : raisons.length ? "échec" : "conforme";
const resultat = { nom, rootstock, verdict, duree_s: (Date.now() - debut) / 1000, raisons, erreur, journal: lignes };
fs.writeFileSync(`${sortie}/resultat.json`, JSON.stringify(resultat, null, 2) + "\n");
console.log(JSON.stringify(resultat, null, 2));
process.exit(erreur ? 2 : raisons.length ? 1 : 0);
