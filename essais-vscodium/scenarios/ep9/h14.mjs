// Sources : doc/espace-projet/rapports/ep-9-outillage.md §4 (H14, Mac) et ep-10-debian.md §3 (même essai, VM) :
// `lepton.probeSerial` proposé avec son libellé dans les onglets *User* et *Workspace* de l'éditeur des Paramètres,
// pas par dossier (portée `window`) ; `a b` refusé avec le message du motif ; une valeur posée dans *Workspace*,
// puis `lepton generate` → réglage conservé, chaque `adapter serial ${input:…}` devient `adapter serial <valeur>`,
// plus aucun `lepton.choisirSonde`, réglage utilisateur absent. Le nombre de lignes vient de l'espace du modèle
// « carte » (EP-9 en comptait 20 pour 10 configurations). La valeur posée est le geste essayé, pas un réglage d'essai.
// Contre-épreuves : extension 0.6.0 (réglage non déclaré, T2) ; valeur valide au lieu de `a b` ; valeur posée dans
// *User* au lieu de *Workspace*.
import fs from "node:fs";
import path from "node:path";
import { commande, menu } from "../../socle/fenetre.mjs";
import { attendre } from "../../socle/hote.mjs";

const CLE = "lepton.probeSerial";
const VALEUR = "VIA4-FICTIF-0";
const LIBELLE = "Probe override: serial number";
const MOTIF = "Serial number without space, quote or backslash.";
const ENTREE = `.settings-editor .setting-item-contents[data-key="${CLE}"]`;
let attendus = 0;
const espace = (c) => fs.readFileSync(path.join(c.racine, `${c.projet}.code-workspace`), "utf8");
const utilisateur = (c) => fs.readFileSync(path.join(c.profil, "donnees/User/settings.json"), "utf8");

/** Éditeur des Paramètres (surimpression dans 1.143), onglet « User », « Workspace » ou « Folder » (dossier trunk),
 *  recherche du réglage. */
async function ouvrir(c, nom) {
  const p = c.page;
  if (!(await p.locator(".settings-editor").first().isVisible())) {
    await commande(p, "Preferences: Open Settings (UI)");
    await p.locator(".settings-editor").first().waitFor({ timeout: 15000 });
  }
  if (nom === "Folder") {
    await p.locator(".settings-tabs-widget a.folder-settings").click();
    await menu(p, "trunk");
  } else {
    await p.locator(`.settings-tabs-widget a[role=tab][aria-label="${nom}"]`).click();
  }
  await p.locator(".settings-header .suggest-input-container").click();
  await p.keyboard.press(`${process.platform === "darwin" ? "Meta" : "Control"}+A`);
  await p.keyboard.type(CLE);
  await p.waitForTimeout(1500);                    // filtrage différé de l'éditeur
}
/** Ferme l'éditeur des Paramètres (Échap n'y suffit pas). */
async function fermer(c) {
  await c.page.locator(".settings-header .suggest-input-container").click();
  await c.page.keyboard.press(`${process.platform === "darwin" ? "Meta" : "Control"}+W`);
  await c.page.locator(".settings-editor").first().waitFor({ state: "hidden", timeout: 10000 });
}
const propose = async (page) => (await page.locator(ENTREE).count()) > 0
  && (await page.locator(ENTREE).first().innerText()).includes(LIBELLE);
async function saisirValeur(c, nom, valeur) {
  await ouvrir(c, nom);
  const champ = c.page.locator(`${ENTREE} input[aria-label="${CLE}"]`).first();
  await champ.fill(valeur);
  await c.page.keyboard.press("Tab");
}
const ecrit = (c, lire) => attendre(`${CLE} écrit`, () => lire(c).includes(`"${CLE}": "${VALEUR}"`), 10000);

let vus = {}, motif = "";
export default {
  titre: "lepton.probeSerial : Paramètres (User, Workspace, pas Folder), motif, conservation par generate",
  source: "doc/espace-projet/rapports/ep-9-outillage.md §4 (H14) ; ep-10-debian.md §3",
  modele: "carte",
  preparer: (c) => { attendus = espace(c).split("adapter serial ${input:").length - 1; },
  etapes: [{
    nom: "réglage proposé par onglet",
    geste: async (c) => {
      for (const nom of ["User", "Workspace", "Folder"]) { await ouvrir(c, nom); vus[nom] = await propose(c.page); }
      await fermer(c);
    },
    fenetre: () => [{ quoi: "proposé dans User et Workspace, pas dans Folder",
      verifier: () => vus.User === true && vus.Workspace === true && vus.Folder === false }],
  }, {
    nom: "motif : « a b » refusé",
    geste: async (c) => {
      await saisirValeur(c, "Workspace", "a b");
      motif = await c.page.locator(`${ENTREE} .setting-item-validation-message`).first().innerText().catch(() => "");
      await fermer(c);
    },
    fenetre: () => [{ quoi: `message « ${MOTIF} »`, verifier: () => motif.includes(MOTIF) }],
  }, {
    nom: "valeur dans Workspace, puis generate",
    geste: async (c) => {
      await saisirValeur(c, "Workspace", VALEUR);
      await ecrit(c, espace);
      await fermer(c);
      await commande(c.page, "Lepton: generate presets and workspace");
    },
    journal: () => ["generate"],
    fenetre: (c) => [{ quoi: `réglage conservé ; ${attendus} « adapter serial ${VALEUR} » ; plus aucun choix au lancement ;`
      + " réglage utilisateur absent", verifier: () => {
      const e = espace(c);
      return attendus > 0 && e.includes(`"${CLE}": "${VALEUR}"`) && !e.includes("lepton.choisirSonde")
        && e.split(`adapter serial ${VALEUR}`).length - 1 === attendus && !e.includes("adapter serial ${input:")
        && !utilisateur(c).includes(CLE);
    } }],
  }],
  contreEpreuve: [
    { vsix: { commit: "b7ea392", version: "0.6.0" }, raison: "proposé dans User et Workspace" },
    { remplacer: { etape: "motif : « a b » refusé", geste: async (c) => {
      await saisirValeur(c, "Workspace", "ab");
      await fermer(c);
    } }, raison: MOTIF },
    { remplacer: { etape: "valeur dans Workspace, puis generate", geste: async (c) => {
      await saisirValeur(c, "User", VALEUR);
      await ecrit(c, utilisateur);
      await fermer(c);
      await commande(c.page, "Lepton: generate presets and workspace");
    } }, raison: "réglage conservé" },
  ],
};
