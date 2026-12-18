// Gestes et lectures dans la fenêtre de VSCodium (interface en anglais), partagés par les scénarios.
import { Arret, attendre } from "./hote.mjs";

const CMD = process.platform === "darwin" ? "Meta" : "Control";
const ligneDeTexte = (s) => s.replace(/\s+/g, " ").trim();
/** Expression qui n'accepte que ce texte exact. */
const exact = (s) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);

// ------------------------------------------------------------------ explorateur

/** Nœud de l'explorateur, par son libellé et son niveau (1 : dossier de l'espace). */
export const noeud = (page, libelle, niveau) => page.locator(
  `.explorer-folders-view [role=treeitem][aria-level="${niveau}"][aria-label="${libelle}"]`).first();

/** Amène une ligne d'une liste virtuelle à l'écran : elle n'existe dans la page qu'une fois visible. */
async function amener(page, ligne, liste, libelle) {
  await ligne.waitFor({ timeout: 2000 }).catch(() => {});
  for (const sens of [1, -1]) {
    for (let i = 0; i < 80; i++) {
      if (await ligne.isVisible()) return ligne.scrollIntoViewIfNeeded();
      await page.locator(liste).first().hover();
      await page.mouse.wheel(0, sens * 150);
      await page.waitForTimeout(60);
    }
  }
  throw new Arret(`ligne introuvable : ${libelle}`);
}

const EXPLORATEUR = ".explorer-folders-view .monaco-list";

/** Déplie un chemin de l'explorateur depuis un dossier de l'espace, et sélectionne son dernier répertoire. */
export async function deplier(page, chemin) {
  let ligne;
  for (const [i, libelle] of chemin.entries()) {
    ligne = noeud(page, libelle, i + 1);
    await amener(page, ligne, EXPLORATEUR, libelle);
    if ((await ligne.getAttribute("aria-expanded")) === "false") await ligne.click();
    await attendre(`${libelle} déplié`, async () => (await ligne.getAttribute("aria-expanded")) === "true", 10000);
  }
  if ((await ligne.getAttribute("aria-selected")) !== "true") {      // déjà déplié : un clic le replie
    await ligne.click();
    if ((await ligne.getAttribute("aria-expanded")) === "false") await ligne.click();
  }
  await attendre(`${chemin.at(-1)} sélectionné`, async () => (await ligne.getAttribute("aria-selected")) === "true", 10000);
}

/** Clique un fichier de l'explorateur, dans le répertoire `chemin`. */
export async function cliquerFichier(page, chemin, nom, bouton = "left") {
  await deplier(page, chemin);
  const ligne = page.locator(`.explorer-folders-view [role=treeitem][aria-level="${chemin.length + 1}"]`)
    .filter({ has: page.locator(".label-name", { hasText: exact(nom) }) }).first();
  await amener(page, ligne, EXPLORATEUR, nom);
  await ligne.click({ button: bouton });
}

/** « New File… » ou « New Folder… » de la barre de l'explorateur, dans le répertoire `chemin`. */
async function nouveau(page, chemin, nom, action) {
  await deplier(page, chemin);
  await page.locator(".sidebar .pane-header").first().hover();
  await page.locator(`.sidebar .action-label[aria-label="${action}"]`).click();
  await page.locator(".explorer-folders-view .explorer-item-edited input").waitFor({ timeout: 10000 });
  await page.keyboard.type(nom);
  await page.keyboard.press("Enter");
}
export const nouveauFichier = (page, chemin, nom) => nouveau(page, chemin, nom, "New File...");
export const nouveauDossier = (page, chemin, nom) => nouveau(page, chemin, nom, "New Folder...");

// ------------------------------------------------------------------ palette, listes, saisies

const SAISIE = ".quick-input-widget input[type=text]";
const LIGNES = ".quick-input-list .monaco-list-row";
const ligneListe = (page, libelle) => page.locator(LIGNES)
  .filter({ has: page.locator(".label-name", { hasText: exact(libelle) }) }).first();

/** Palette de commandes, filtrée par `filtre`. */
export async function palette(page, filtre) {
  await page.keyboard.press("F1");
  await page.locator(SAISIE).first().waitFor({ timeout: 10000 });
  await page.keyboard.type(filtre);
}

/** Commande de palette, par son titre complet (« Lepton: check »). */
export async function commande(page, titre) {
  await palette(page, titre);
  await choisir(page, titre);
}

/** Choisit dans la liste ouverte la ligne dont le libellé principal est `libelle`. */
export async function choisir(page, libelle) {
  const ligne = ligneListe(page, libelle);
  await ligne.waitFor({ timeout: 15000 });
  await ligne.click();
}

/** Libellés principaux de la liste ouverte, parcourue au clavier (liste virtuelle). */
export async function lireListe(page) {
  await page.locator(LIGNES).first().waitFor({ timeout: 10000 });
  await page.waitForTimeout(500);                  // la liste se réduit après la saisie
  const total = Number(await page.locator(LIGNES).first().getAttribute("aria-setsize"));
  const vus = new Map();
  for (let i = 0; i < total + 2 && vus.size < total; i++) {
    for (const [rang, libelle] of await page.locator(LIGNES).evaluateAll((ls) => ls.map((l) =>
      [Number(l.getAttribute("aria-posinset")), l.querySelector(".label-name")?.textContent ?? ""]))) {
      vus.set(rang, ligneDeTexte(libelle));
    }
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(40);
  }
  return [...vus.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
}

/** Saisie ouverte dont l'invite contient `invite` : valeur, puis Entrée. */
export async function saisir(page, invite, valeur) {
  await page.locator(".quick-input-widget").filter({ hasText: invite }).waitFor({ timeout: 15000 });
  await page.locator(SAISIE).first().fill(valeur);
  await page.keyboard.press("Enter");
}

// ------------------------------------------------------------------ CMake Tools

const PRESET = "CMake: Select Configure Preset";

/** Presets de configuration que CMake Tools propose. */
export async function lirePresets(page) {
  await commande(page, PRESET);
  const l = await lireListe(page);
  await page.keyboard.press("Escape");
  return l;
}

/** Choisit le preset dont le libellé contient `nom` ; CMake Tools configure aussitôt. */
export async function choisirPreset(page, nom) {
  await commande(page, PRESET);
  await page.locator(LIGNES).first().waitFor({ timeout: 30000 });
  await page.keyboard.type(nom);
  const ligne = page.locator(LIGNES).filter({ hasText: nom }).first();
  await ligne.waitFor({ timeout: 30000 });
  await ligne.click();
}

// ------------------------------------------------------------------ notifications, confirmations, menus

/** Notification affichée dont le message contient `message`. */
export const notification = (page, message) =>
  page.locator(".notifications-toasts .notification-list-item").filter({ hasText: message }).first();

const textes = (page, zone) => page.locator(`${zone} .notification-list-item`)
  .evaluateAll((ls) => ls.map((l) => l.textContent.replace(/\s+/g, " ").trim()));

/** Notifications de la fenêtre, lues dans la surimpression **et** dans le centre de notifications (D44 : une
 *  notification peut n'être que dans le centre) : [{ ou, texte }]. Le centre est refermé après lecture. */
export async function notifications(page) {
  const lues = (await textes(page, ".notifications-toasts")).map((texte) => ({ ou: "surimpression", texte }));
  await commande(page, "Notifications: Show Notifications");
  await page.locator(".notifications-center.visible").waitFor({ timeout: 10000 });
  lues.push(...(await textes(page, ".notifications-center")).map((texte) => ({ ou: "centre", texte })));
  await commande(page, "Notifications: Hide Notifications");
  await page.locator(".notifications-center.visible").waitFor({ state: "hidden", timeout: 10000 });
  return lues;
}

/** Vide le centre de notifications (avant une étape qui en compte ou en exclut). */
export async function effacerNotifications(page) {
  await commande(page, "Notifications: Clear All Notifications");
  await attendre("notifications effacées", async () => (await notifications(page)).length === 0, 10000);
}

/** Preuves de fenêtre sur les notifications : `n` contenant `texte` (expression ou chaîne), lues dans la
 *  surimpression et le centre ; la raison d'un écart dit où elles ont été vues. */
export function notifiees(texte, n, quoi = `notification « ${texte} »`) {
  let vues = [];
  const correspond = (t) => (texte instanceof RegExp ? texte.test(t) : t.includes(texte));
  return {
    // lu après la vérification : dit où les notifications ont été vues
    get quoi() {
      const ou = vues.length ? vues.map((v) => v.ou).join(", ") : "nulle part";
      return `${quoi} : attendu ${n === 0 ? "aucune" : n}, vue(s) : ${ou}`;
    },
    verifier: async (page) => {
      vues = (await notifications(page)).filter((x) => correspond(x.texte));
      // le centre reprend les surimpressions : une notification se compte une fois, par le centre
      return vues.filter((x) => x.ou === "centre").length === n;
    },
  };
}

export async function repondre(page, message, bouton) {
  const n = notification(page, message);
  await n.waitFor({ timeout: 20000 });
  await n.locator(".monaco-button", { hasText: bouton }).first().click();
}

/** Confirmation modale dont le texte contient `message`. */
export async function confirmer(page, message, bouton) {
  const d = page.locator(".monaco-dialog-box").filter({ hasText: message });
  await d.waitFor({ timeout: 15000 });
  await d.locator(".monaco-button", { hasText: exact(bouton) }).first().click();
}

/** Entrée du menu contextuel ouvert. */
export async function menu(page, libelle) {
  const entree = page.locator(".monaco-menu .action-label", { hasText: exact(libelle) }).first();
  await entree.waitFor({ timeout: 10000 });
  // un clic trop proche de l'ouverture est ignoré : on recommence tant que le menu reste ouvert
  await attendre(`menu « ${libelle} »`, async () => {
    await page.waitForTimeout(250);
    if (await entree.isVisible()) await entree.click({ timeout: 2000 }).catch(() => {});
    return !(await entree.isVisible());
  }, 10000);
}

// ------------------------------------------------------------------ éditeur

const ACTIF = ".editor-group-container.active .tab.active";

export const ongletActif = async (page) =>
  ligneDeTexte(await page.locator(`${ACTIF} .label-name`).first().innerText({ timeout: 1000 }).catch(() => ""));

/** Chemin de l'éditeur actif, tel que le fil d'Ariane le montre : segments joints par `/`. */
export const filAriane = (page) => page.locator(".editor-group-container.active .monaco-breadcrumb-item")
  .evaluateAll((l) => l.map((x) => x.textContent.trim()).filter(Boolean).join("/"));

const modifie = async (page) => (await page.locator(`${ACTIF}.dirty`).count()) > 0;

/** Ouvre un fichier par son chemin absolu (« Go to File »). */
export async function ouvrirFichier(page, chemin) {
  const nom = chemin.split("/").at(-1);
  await page.keyboard.press(`${CMD}+P`);
  await page.locator(SAISIE).first().waitFor({ timeout: 10000 });
  await page.locator(SAISIE).first().fill(chemin);
  await ligneListe(page, nom).waitFor({ timeout: 15000 });
  await page.keyboard.press("Enter");
  await attendre(`${nom} ouvert`, async () => (await ongletActif(page)) === nom, 15000);
  await page.locator(".editor-group-container.active .monaco-editor .view-line").first().waitFor({ timeout: 10000 });
}

/** Place le curseur en (ligne, colonne), à partir de 1, dans l'éditeur actif. */
export async function placer(page, { ligne, colonne }) {
  await page.keyboard.press("Control+G");
  await page.locator(SAISIE).first().waitFor({ timeout: 10000 });
  await page.locator(SAISIE).first().fill(`:${ligne}:${colonne}`);
  await page.keyboard.press("Enter");
  await page.locator(".quick-input-widget").first().waitFor({ state: "hidden", timeout: 5000 });
  await page.locator(".editor-group-container.active .monaco-editor.focused").first().waitFor({ timeout: 5000 });
  await attendre(`curseur en ${ligne}:${colonne}`,
    async () => (await curseur(page)).startsWith(`Ln ${ligne}, Col ${colonne}`), 5000);
}

/** Position et longueur sélectionnée, telles que la barre d'état les annonce. */
export const curseur = async (page) =>
  ligneDeTexte(await page.locator('.statusbar [id="status.editor.selection"]').first().innerText().catch(() => ""));

/** Position de `cherche` dans un texte. */
export function position(contenu, cherche) {
  const i = contenu.indexOf(cherche);
  if (i < 0) throw new Arret(`texte absent : ${cherche}`);
  const avant = contenu.slice(0, i).split("\n");
  return { ligne: avant.length, colonne: avant.at(-1).length + 1 };
}

/** Remplace dans l'éditeur actif la première occurrence d'`ancien`, repérée dans `contenu`, par `neuf`. */
export async function remplacer(page, contenu, ancien, neuf) {
  const { ligne, colonne } = position(contenu, ancien);
  await placer(page, { ligne, colonne });
  for (let i = 0; i < ancien.length; i++) await page.keyboard.press("Shift+ArrowRight");
  // une touche perdue laisserait un caractère de trop, et une faute que le scénario n'a pas voulue
  await attendre(`sélection de « ${ancien} »`,
    async () => (await curseur(page)).endsWith(`(${ancien.length} selected)`), 5000);
  await page.keyboard.press("Delete");         // remplacer la sélection doublerait le dernier caractère
  if (neuf) await page.keyboard.insertText(neuf);
  await page.keyboard.press("Escape");         // liste de suggestions
  await page.keyboard.press(process.platform === "darwin" ? "Meta+ArrowRight" : "End");
  const fin = contenu.split("\n")[ligne - 1].length + neuf.length - ancien.length + 1;
  await attendre(`ligne ${ligne} longue de ${fin - 1} caractères après la saisie`,
    async () => (await curseur(page)) === `Ln ${ligne}, Col ${fin}`, 5000);
  if (!(await modifie(page))) throw new Arret(`éditeur non modifié : ${ancien} → ${neuf}`);
}

/** Annule les modifications jusqu'au contenu enregistré. */
export async function annuler(page) {
  for (let i = 0; i < 30 && await modifie(page); i++) {
    await page.keyboard.press(`${CMD}+Z`);
    await page.waitForTimeout(100);
  }
  if (await modifie(page)) throw new Arret("éditeur encore modifié après annulation");
}

export async function enregistrer(page) {
  await page.keyboard.press(`${CMD}+S`);
  await attendre("fichier enregistré", async () => !(await modifie(page)), 10000);
}

/** Valeurs que l'éditeur propose au curseur ; la liste est refermée sans rien insérer. */
export async function textesSuggeres(page) {
  await page.keyboard.press("Control+Space");
  const lignes = page.locator(".suggest-widget.visible .monaco-list-row .label-name");
  await lignes.first().waitFor({ timeout: 15000 });
  const l = (await lignes.allTextContents()).map(ligneDeTexte);
  await page.keyboard.press("Escape");
  return l;
}

/** Pose la souris sur le premier fragment de l'éditeur actif dont le texte est `texte`. */
export async function survoler(page, texte) {
  const f = page.locator(".editor-group-container.active .view-line span:not(:has(span))")
    .filter({ hasText: exact(texte) }).first();
  await page.mouse.move(0, 0);
  await f.hover({ timeout: 10000 });
}

/** Définition du symbole sous le curseur (F12) ; redemandée tant que le serveur de langage n'est pas prêt. */
export async function definition(page, delai = 60000) {
  const depart = await ongletActif(page);
  await attendre(`définition depuis ${depart}`, async () => {
    await page.keyboard.press("F12");
    await page.waitForTimeout(1000);
    return (await ongletActif(page)) !== depart;
  }, delai);
}

export const revenirA = (page, nom) =>
  page.locator(".editor-group-container.active .tab").filter({ hasText: nom }).first().click();

/** Tâche de l'espace, par son nom. */
export async function tache(page, nom) {
  await commande(page, "Tasks: Run Task");
  await page.locator(LIGNES).first().waitFor({ timeout: 15000 });
  await page.keyboard.type(nom);
  await choisir(page, nom);
}

// ------------------------------------------------------------------ Problèmes

const PROBLEMES = (page) => page.locator(".markers-panel").first();

export async function ouvrirProblemes(page) {
  if (!(await PROBLEMES(page).isVisible())) await page.locator('.statusbar [id="status.problems"]').click();
  await PROBLEMES(page).waitFor({ timeout: 10000 });
}

export async function fermerProblemes(page) {
  if (await PROBLEMES(page).isVisible()) await page.locator('.statusbar [id="status.problems"]').click();
  await PROBLEMES(page).waitFor({ state: "hidden", timeout: 10000 });
}

/** Entrées de *Problèmes* : { gravite, texte }. La liste est virtuelle : celles que le compteur de la barre
 *  d'état annonce et que le panneau ne montre pas sont rendues « non lue », pour fausser tout décompte. */
export async function problemes(page) {
  const lues = await lireProblemes(page);
  const barre = await page.locator('.statusbar [id="status.problems"]').first().innerText();
  const total = (barre.match(/\d+/g) ?? []).reduce((n, x) => n + Number(x), 0);
  while (lues.length < total) lues.push({ gravite: "non lue", texte: "" });
  return lues;
}
const lireProblemes = (page) => PROBLEMES(page).locator(".monaco-list-row").evaluateAll((lignes) => lignes
  .filter((l) => l.querySelector(".marker-icon"))
  .map((l) => {
    const icone = l.querySelector(".marker-icon").outerHTML;
    return {
      gravite: /codicon-error/.test(icone) ? "erreur" : /codicon-warning/.test(icone) ? "avertissement" : "autre",
      texte: l.textContent.replace(/\s+/g, " ").trim(),
    };
  }));

// ------------------------------------------------------------------ vue « Architecture »

const VUE = ".sidebar .monaco-list";

/** Ligne de la vue, par son libellé exact ; la première montrée si plusieurs branches l'ont. */
export const ligneVue = (page, libelle) => page.locator(`${VUE}-row[role=treeitem]`)
  .filter({ has: page.locator(".label-name", { hasText: exact(libelle) }) }).first();

export async function ouvrirVue(page) {
  await page.locator('.activitybar .action-label[aria-label^="Lepton"]').first().click();
  await ligneVue(page, "Scions of the seed").waitFor({ timeout: 30000 });
}

/** Lignes montrées par la vue, de haut en bas : { niveau, libelle, description }. */
export const lireVue = (page) => page.locator(`${VUE}-row[role=treeitem]`).evaluateAll((ls) => ls
  .map((l) => ({
    haut: l.getBoundingClientRect().top, niveau: Number(l.getAttribute("aria-level")),
    libelle: l.querySelector(".label-name")?.textContent.trim() ?? "",
    description: l.querySelector(".label-description")?.textContent.trim() ?? "",
  })).sort((a, b) => a.haut - b.haut).map(({ haut, ...r }) => r));

/** Déplie (ou replie) un nœud de la vue. */
export async function ouvrirNoeud(page, libelle, ouvert = true) {
  const l = ligneVue(page, libelle);
  await amener(page, l, VUE, libelle);
  if ((await l.getAttribute("aria-expanded")) !== String(ouvert)) await l.click();
  await attendre(`${libelle} ${ouvert ? "déplié" : "replié"}`,
    async () => (await l.getAttribute("aria-expanded")) === String(ouvert), 10000);
  return l;
}
