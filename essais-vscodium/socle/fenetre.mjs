// Gestes dans la fenêtre de VSCodium (interface en anglais), partagés par les scénarios.
import { attendre } from "./hote.mjs";

/** Nœud de l'explorateur, par son libellé et son niveau (1 : dossier de l'espace). */
export const noeud = (page, libelle, niveau) => page.locator(
  `.explorer-folders-view [role=treeitem][aria-level="${niveau}"][aria-label="${libelle}"]`).first();

/** Déplie un chemin de l'explorateur depuis un dossier de l'espace, et sélectionne son dernier répertoire. */
export async function deplier(page, chemin) {
  let ligne;
  for (const [i, libelle] of chemin.entries()) {
    ligne = noeud(page, libelle, i + 1);
    await ligne.waitFor({ timeout: 10000 });
    if ((await ligne.getAttribute("aria-expanded")) === "false") await ligne.click();
    await attendre(`${libelle} déplié`, async () => (await ligne.getAttribute("aria-expanded")) === "true", 10000);
  }
  await attendre(`${chemin.at(-1)} sélectionné`, async () => (await ligne.getAttribute("aria-selected")) === "true", 10000);
}

/** « New File… » de la barre de l'explorateur, dans le répertoire `chemin`. */
export async function nouveauFichier(page, chemin, nom) {
  await deplier(page, chemin);
  await page.locator(".sidebar .pane-header").first().hover();
  await page.locator('.sidebar .action-label[aria-label="New File..."]').click();
  await page.locator(".explorer-folders-view .explorer-item-edited input").waitFor({ timeout: 10000 });
  await page.keyboard.type(nom);
  await page.keyboard.press("Enter");
}
