// VIA-0, tâche 6 : palette, vue « Architecture », menus contextuels (T9), perte de focus.
// Usage : node reponses.mjs custom|defaut   (window.menuStyle du profil d'essai, rétabli à la fin)
// Relevé, sans verdict : le rapport conclut d'après la sortie.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { ouvrir, attendre, journal, tailleJournal, pause, ESSAI } from "./pilote.mjs";

const mode = process.argv[2];
if (!["custom", "defaut"].includes(mode)) { console.error("usage : reponses.mjs custom|defaut"); process.exit(2); }
const REGLAGES = `${ESSAI}/profil/donnees/User/settings.json`;
const sortie = `${ESSAI}/releves/reponses-${mode}`;
fs.mkdirSync(sortie, { recursive: true });

const origine = fs.readFileSync(REGLAGES, "utf8");
const reglages = JSON.parse(origine);
delete reglages["window.menuStyle"];
if (mode === "custom") reglages["window.menuStyle"] = "custom";
fs.writeFileSync(REGLAGES, JSON.stringify(reglages, null, 2) + "\n");

const dire = (quoi, v) => console.log(`## ${quoi}\n${typeof v === "string" ? v : JSON.stringify(v, null, 1)}`);
const premierPlan = () => execFileSync("lsappinfo", ["info", "-only", "name", execFileSync("lsappinfo", ["front"]).toString().trim()])
  .toString().trim();
const calme = (depuis) => attendre("fin des appels", async () => {
  const n = tailleJournal(), l = journal(depuis);
  if (l.filter((x) => x.includes(" début ")).length !== l.filter((x) => x.includes(" fin ")).length) return false;
  await pause(3000);
  return tailleJournal() === n;
}, 60000);

const depuis = tailleJournal();
let v;
try {
  v = await ouvrir(`${ESSAI}/rejeux/via0.code-workspace`);
  const { page } = v;
  const palette = page.locator(".quick-input-widget");
  await attendre("activation", () => journal(depuis).some((l) => / fin \d+ 0 seed status --json$/.test(l)));
  await calme(depuis);

  if (mode === "custom") {
    // palette, puis canal « Lepton »
    const j = tailleJournal();
    await page.keyboard.press("Meta+Shift+P");
    await palette.waitFor({ state: "visible", timeout: 10000 });
    await page.keyboard.type("Lepton: seed status");
    const entree = palette.locator("[role=option]").first();
    await attendre("entrée de la palette", async () => /seed status/.test(await entree.innerText().catch(() => "")), 10000);
    dire("palette, première entrée", await entree.innerText());
    await page.keyboard.press("Enter");
    await attendre("seed status (sans --json)", () => journal(j).some((l) => / fin \d+ \d+ seed status$/.test(l)));
    dire("palette, journal", journal(j));
    const canal = page.locator(".part.panel .view-lines");
    await canal.waitFor({ timeout: 10000 });
    dire("canal Lepton, début", (await canal.innerText()).split("\n").slice(0, 12).join("\n"));
    await page.screenshot({ path: `${sortie}/palette.png` });
    await calme(depuis);

    // perte de focus, palette ouverte
    await page.keyboard.press("Meta+Shift+P");
    await palette.waitFor({ state: "visible", timeout: 10000 });
    const avant = { premierPlan: premierPlan(), focus: await page.evaluate(() => document.hasFocus()) };
    execFileSync("open", ["-a", "Finder"]);
    await attendre("Finder au premier plan", () => /Finder/.test(premierPlan()), 10000).catch((e) => dire("premier plan", e.message));
    await pause(2000);
    dire("focus", { avant, apres: { premierPlan: premierPlan(), focus: await page.evaluate(() => document.hasFocus()),
      paletteVisible: await palette.isVisible() } });
    if (await palette.isVisible()) {
      const k = tailleJournal();
      await page.keyboard.type("Lepton: seed status");
      await pause(1000);
      await page.keyboard.press("Enter");
      const recu = await attendre("commande en arrière-plan", () => journal(k).some((l) => / fin \d+ \d+ seed status$/.test(l)), 10000)
        .catch((e) => e.message);
      dire("palette en arrière-plan, commande exécutée", String(recu));
      dire("premier plan ensuite", premierPlan());
    }
    await page.keyboard.press("Escape");
    await calme(depuis);

    // vue « Architecture »
    await page.locator('.activitybar .action-label[aria-label^="Lepton"]').click();
    const noeuds = page.locator(".sidebar [role=treeitem][aria-level='1']");
    await noeuds.first().waitFor({ timeout: 20000 });
    await calme(depuis);
    dire("vue, en-têtes", await page.locator(".sidebar .pane-header, .sidebar .composite.title h2").allInnerTexts());
    dire("vue, nœuds de premier niveau", await noeuds.evaluateAll((e) => e.map((x) => x.getAttribute("aria-label"))));
    await page.screenshot({ path: `${sortie}/architecture.png` });
  }

  // menus contextuels : présents dans le contenu de la fenêtre, ou non
  const menu = page.locator(".monaco-menu .action-item .action-label");
  const releverMenu = async (quoi, cible) => {
    await cible.click({ button: "right", timeout: 10000 });
    const present = await attendre("menu", async () => (await menu.count()) > 0, 5000).then(() => true, () => false);
    dire(`menu ${quoi} (${mode})`, present ? (await menu.allInnerTexts()).filter((t) => t.trim()) : "absent du contenu de la fenêtre après 5 s");
    await page.screenshot({ path: `${sortie}/menu-${quoi}.png` });
    if (present) await page.keyboard.press("Escape");
    return present;
  };
  if (mode === "custom") {
    await releverMenu("vue-information", page.locator(".sidebar [role=treeitem][aria-level='1']").first());
    await releverMenu("vue-greffon", page.locator(".sidebar [role=treeitem][aria-level='1'][aria-label^='qemu-mps2-an386']").first());
    await page.locator('.activitybar .action-label[aria-label^="Explorer"]').click();
  }
  await releverMenu("explorateur",
    page.locator('.explorer-folders-view [role=treeitem][aria-level="2"][aria-label="cmake"]').first());
} catch (e) {
  dire("ERREUR", e.message);
  await v?.page.screenshot({ path: `${sortie}/erreur.png` }).catch(() => {});
} finally {
  dire("sortie", await v?.fermer().catch((e) => e.message) ?? "jamais ouvert");
  fs.writeFileSync(REGLAGES, origine);
}
