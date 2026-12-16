// Gestes et lectures d'une session de débogage (Cortex-Debug, QEMU), partagés par les scénarios de F8.
// Le texte d'un cadre ne dit pas quel fichier il ouvre : Cortex-Debug le nomme d'après le DWARF, déjà sous le
// trunk, et VSCodium ouvre un autre champ, celui que F8 réécrit. On lit donc le fichier ouvert (VIA-3, PA-V7).
import fs from "node:fs";
import path from "node:path";
import { ESPACE, presetDe, REP_BSP } from "./essai.mjs";
import { choisir, commande, curseur, filAriane, ongletActif, ouvrirFichier, placer } from "./fenetre.mjs";
import { Arret, attendre } from "./hote.mjs";

export const PRESET = presetDe("debug-qemu");
export const LANCEMENT = `Déboguer ${PRESET} (QEMU mps2-an386)`;
export const CARTE = "qemu_mps2_board.c";
export const LIGNE = 48;                      // `if(enable)` de qemu_mps2_uart_irq_enable
export const FONCTION = "qemu_mps2_uart_irq_enable";
export const TIERCE = "Cortex-Debug, gdb, QEMU";
const DELAI_ARRET = 60000;

// ------------------------------------------------------------------ lectures

const ACTIF = ".editor-group-container.active";
const BARRE = ".debug-toolbar";

/** Session arrêtée sur une instruction : la barre de débogage propose « continuer ». */
export const enPause = async (page) => (await page.locator(`${BARRE} .codicon-debug-continue:visible`).count()) > 0;
export const sansSession = async (page) => (await page.locator(`${BARRE}:visible`).count()) === 0;

/** Cadres de la pile d'appels, du plus profond au plus ancien : { fonction, ligne, fichier }, textes affichés. */
export const cadres = (page) => page.locator(".debug-call-stack .monaco-list-row").evaluateAll((l) => l
  .map((x) => /^Stack Frame (.+)@0x[0-9a-f]+, line (\d+), (.+)$/.exec(x.getAttribute("aria-label") ?? ""))
  .filter(Boolean).map(([, fonction, ligne, fichier]) => ({ fonction, ligne: Number(ligne), fichier })));

/** Fichier de l'éditeur actif, relatif au rootstock : le premier segment du fil d'Ariane nomme un dossier de
 *  l'espace, dont le chemin est dans le fichier d'espace. */
export async function fichierOuvert(c) {
  const [dossier, ...reste] = (await filAriane(c.page)).split("/");
  const espace = fs.readFileSync(path.join(c.racine, ESPACE), "utf8").split("\n")
    .filter((l) => !l.trimStart().startsWith("//")).join("\n");
  const trouve = JSON.parse(espace).folders.find((d) => d.name === dossier);
  return trouve ? path.posix.join(trouve.path, ...reste) : "";
}

/** Chemins qu'un fichier du trunk doit avoir une fois ouvert : le lien avec F8, sa cible sans F8. */
const attendu = {
  trunk: (c, rel) => rel,
  clone: (c, rel) => path.relative(fs.realpathSync(c.racine), fs.realpathSync(path.join(c.racine, rel))),
};

const arreteEn = async (c, fonction, ligne) => {
  const [cadre] = await cadres(c.page);
  return (await enPause(c.page)) && cadre?.fonction === fonction && (!ligne || cadre.ligne === ligne);
};

// ------------------------------------------------------------------ gestes

/** Pose un point d'arrêt à la ligne 48 du fichier de la carte, ouvert par le trunk. */
export async function poserPoint(c) {
  await ouvrirFichier(c.page, path.join(c.trunk, REP_BSP, CARTE));
  await placer(c.page, { ligne: LIGNE, colonne: 1 });
  await c.page.keyboard.press("F9");
  await c.page.locator(`${ACTIF} .codicon-debug-breakpoint`).first().waitFor({ timeout: 10000 });
}

export async function lancer(c) {
  await commande(c.page, "Debug: Select and Start Debugging");
  await choisir(c.page, LANCEMENT);
}

/** Lance dès que VSCodium l'accepte. À l'ouverture, F5 n'ouvre d'abord que la vue de débogage, puis reste sans
 *  effet jusqu'à la prise en compte des débogueurs : on le répète jusqu'au terminal de la tâche préalable, qui
 *  signe le départ (F5 est sans effet pendant un départ). Rend vrai si l'extension Lepton n'avait pas encore posé
 *  son observateur. */
export async function lancerAuPlusTot(c) {
  await attendre("départ du débogage", async () => {
    if (await c.page.locator(".part.panel").isVisible()) return true;
    await c.page.keyboard.press("F5");
    return false;
  }, 30000, 400);
  return !c.observateurPose();
}

export const continuer = (c) => c.page.keyboard.press("F5");

/** Ouvre chaque cadre de la pile, du plus ancien au plus profond ; rend les cadres et le fichier ouvert. */
export async function ouvrirCadres(c) {
  await attendre(`arrêt ligne ${LIGNE}`, () => arreteEn(c, FONCTION, LIGNE), DELAI_ARRET);
  const pile = await cadres(c.page);
  const lignes = c.page.locator(".debug-call-stack .monaco-list-row");
  if ((await lignes.count()) !== pile.length) throw new Arret("pile d'appels : lignes qui ne sont pas des cadres");
  for (let i = pile.length - 1; i >= 0; i--) {
    await lignes.nth(i).click();
    await attendre(`cadre ${pile[i].fonction} ouvert`, async () =>
      (await ongletActif(c.page)) === path.basename(pile[i].fichier)
      && (await curseur(c.page)).startsWith(`Ln ${pile[i].ligne},`)
      && (await filAriane(c.page)).endsWith(`/${path.basename(pile[i].fichier)}`), 15000);
    pile[i].ouvert = await fichierOuvert(c);
  }
  return pile;
}

export async function arreter(c) {
  await c.page.keyboard.press("Shift+F5");
}

// ------------------------------------------------------------------ preuves (`ou` : "trunk" ou "clone")

/** Arrêt sur `main` ; le fichier ouvert est celui du cadre, par le trunk ou par le clone. */
export const preuveMain = (c, ou) => [
  { quoi: "arrêt sur main", tierce: TIERCE, delai: DELAI_ARRET, verifier: () => arreteEn(c, "main") },
  { quoi: `source de l'arrêt ouverte par le ${ou}`, verifier: async () => {
    const [{ fichier }] = await cadres(c.page);
    const rel = path.relative(c.racine, fichier);
    return rel.startsWith("trunk/") && (await fichierOuvert(c)) === attendu[ou](c, rel);
  } },
];

const REL = `trunk/${REP_BSP}/${CARTE}`;
const onglets = (page) => page.locator(`.tabs-container .tab[data-resource-name="${CARTE}"]`).count();

/** Arrêt sur le point posé par le trunk. Avec F8 : même onglet, point rouge visible. Sans : second onglet. */
export const preuveLigne = (c, ou) => [
  { quoi: `arrêt ligne ${LIGNE} de ${CARTE}`, tierce: TIERCE, delai: DELAI_ARRET, verifier: async () =>
    (await arreteEn(c, FONCTION, LIGNE)) && (await curseur(c.page)).startsWith(`Ln ${LIGNE},`) },
  { quoi: `${CARTE} ouvert par le ${ou}`, verifier: async () => (await fichierOuvert(c)) === attendu[ou](c, REL) },
  { quoi: `${ou === "trunk" ? "un seul onglet" : "deux onglets"} ${CARTE}`,
    verifier: async () => (await onglets(c.page)) === (ou === "trunk" ? 1 : 2) },
  { quoi: "point d'arrêt sur la ligne de l'arrêt", present: ou === "trunk",
    cible: (p) => p.locator(`${ACTIF} .codicon-debug-breakpoint.codicon-debug-stackframe`) },
];

/** Cadres relevés par ouvrirCadres() : de la fonction de l'arrêt à main, chacun ouvert du bon côté. */
export const preuveCadres = (c, ou, pile) => [
  { quoi: `pile de ${FONCTION} à main`, tierce: TIERCE, verifier: () =>
    pile()?.length > 1 && pile()[0].fonction === FONCTION && pile().at(-1).fonction === "main" },
  { quoi: `chaque cadre ouvert par le ${ou}`, verifier: () => pile()?.length > 0 && pile().every((x) =>
    x.ouvert === attendu[ou](c, path.relative(c.racine, x.fichier))) },
];

export const preuveFin = (c) => [
  { quoi: "session terminée", tierce: TIERCE, verifier: () => sansSession(c.page) },
  { quoi: "aucun processus de débogage", tierce: TIERCE, verifier: () => c.debogueurs().length === 0 },
];

export const CANAL_SESSION = `Debug session ${LANCEMENT}: sources shown through the trunk (5 scion(s))`;
