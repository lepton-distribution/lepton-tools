// VIA-0 : première attache, relevé de la langue et des repères de la fenêtre. Aucun verdict.
import { ouvrir, attendre, journal, tailleJournal, ESSAI } from "./pilote.mjs";

const libelles = (e) => e.map((x) => x.getAttribute("aria-label"));
const depuis = tailleJournal();
const v = await ouvrir(`${ESSAI}/rejeux/via0.code-workspace`);
try {
  const { page, navigateur } = v;
  console.log("version", navigateur.version(), "| url", page.url());
  await attendre("seed status", () => journal(depuis).some((l) => / fin \d+ 0 seed status --json$/.test(l)));
  console.log("titre", await page.title(), "| lang", await page.evaluate(() => document.documentElement.lang));
  console.log("onglets", await page.locator(".activitybar .action-label").evaluateAll(libelles));
  console.log("sections", await page.locator(".sidebar .pane-header").evaluateAll(libelles));
  console.log("boutons", await page.locator(".sidebar .action-label").evaluateAll(libelles));
  console.log("arbre", await page.locator(".explorer-folders-view [role=treeitem]").evaluateAll((e) =>
    e.map((x) => `${x.getAttribute("aria-level")} ${x.getAttribute("aria-label")} ${x.getAttribute("aria-expanded")}`)));
  console.log("notifications", await page.locator(".notification-list-item").allInnerTexts());
  console.log("journal", journal(depuis));
  await page.screenshot({ path: `${ESSAI}/releves/exploration.png` });
} finally {
  console.log("sortie", await v.fermer());
}
