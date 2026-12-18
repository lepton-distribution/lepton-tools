// **Simule `lepton probe list`** (PA-V9) : aucune carte, aucune écriture flash, aucun vrai OpenOCD.
// Sources : doc/espace-projet/rapports/ep-6-sondes.md §2.6 (choix au lancement, `lepton.choisirSonde`) et §6.2,
// tests 3 et 4 (plusieurs sondes : liste, choix, « mémoriser » ; une seule : sans question), joués là avec des
// cartes ; le cas « aucune sonde » et « cette fois seulement » viennent de la fiche VIA-4 §2 (sans essai d'origine).
// Garde, avant l'ouverture de VSCodium (socle/sondes.mjs) : le vrai `lepton probe list` ne voit aucune sonde, sinon
// arrêt ; numéros simulés VIA4-FICTIF-<n>, jamais ceux de DEVENV-STATUS ; OpenOCD factice dans le fichier de poste
// du rootstock d'essai (il note ses arguments et rend 1), contrôlé dans l'espace après chaque régénération.
// Ne prouve pas (VIA-9) : la lecture d'ioreg, le filtre --sonde de lepton, OpenOCD et la sonde, l'écriture.
import fs from "node:fs";
import path from "node:path";
import { choisir, commande, effacerNotifications, notifiees, saisir, tache } from "../../socle/fenetre.mjs";
import { attendre } from "../../socle/hote.mjs";
import { appelsOpenocd, fictif, garder, simuler, stlink, verifierFactice } from "../../socle/sondes.mjs";

const BSP = "nucleo-f429zi";
const PRESET = "essai-debug-board";
const TACHE = `lepton : flasher ${PRESET} (ST-LINK)`;
const LANCEMENT = `Déboguer ${PRESET} (carte, OpenOCD, ST-LINK)`;
const MEMORISE = `Déboguer ${PRESET} (${BSP}, OpenOCD, ST-LINK)`;
const MEMORISER = `Remember for ${BSP} (lepton probe set)`;
const LISTE = "probe list --json --sonde stlink";
const PLUSIEURS = [1, 2, 3].map((n) => stlink(n));
let vus = 0;          // lignes de l'OpenOCD factice avant le geste

/** Le geste, après la liste simulée, l'effacement des notifications et le relevé de l'OpenOCD factice. */
const avec = (sondes, geste) => async (c) => {
  simuler(c, sondes);
  await effacerNotifications(c.page);
  vus = appelsOpenocd(c).length;
  await geste(c);
};
const flasher = (c) => tache(c.page, TACHE);
/** Lancement F5 ; l'OpenOCD factice rend 1, Cortex-Debug l'annonce par une boîte modale, fermée ici. */
const deboguer = async (c) => {
  await commande(c.page, "Debug: Select and Start Debugging");
  await choisir(c.page, LANCEMENT);
  await attendre("OpenOCD factice appelé", () => appelsOpenocd(c).length > vus, 30000).catch(() => {});
  const boite = c.page.locator(".monaco-dialog-box", { hasText: "GDB Server Quit Unexpectedly" });
  await boite.waitFor({ timeout: 15000 }).catch(() => {});
  if (await boite.isVisible()) await boite.locator(".monaco-button", { hasText: /^Cancel$/ }).click();
};
/** Choix dans la liste des sondes, puis réponse à « mémoriser ? ». */
const choisirSonde = (n, reponse) => async (c) => {
  await choisir(c.page, fictif(n));
  await choisir(c.page, reponse);
  if (reponse.startsWith("Remember")) await saisir(c.page, "Board name", BSP);
};
const listeSimulee = (c) => ({ quoi: `${LISTE} simulé (journal : « simulé »)`,
  verifier: () => c.appels().some((a) => a.quoi === "début" && a.code === "simulé" && a.args === LISTE) });
const openocdRecoit = (c, n) => ({
  quoi: `OpenOCD factice appelé avec « adapter serial ${fictif(n)} »`,
  verifier: () => appelsOpenocd(c).slice(vus).some((l) => l.includes(`adapter serial ${fictif(n)}`)),
});
const openocdMuet = (c) => ({ quoi: "OpenOCD factice non appelé", verifier: () => appelsOpenocd(c).length === vus });
const factice = (c) => ({ quoi: "l'espace ne cite que l'OpenOCD factice",
  verifier: () => { verifierFactice(c); return true; } });
const espace = (c) => fs.readFileSync(path.join(c.racine, `${c.projet}.code-workspace`), "utf8");

export default {
  titre: "Choix de la sonde au lancement, liste simulée : aucune, une, plusieurs (cette fois, mémoriser)",
  source: "doc/espace-projet/rapports/ep-6-sondes.md §2.6, §6.2 (tests 3, 4) ; fiche VIA-4 §2",
  modele: "carte",
  extensions: ["marus25.cortex-debug"],
  preparer: (c) => {
    garder(c);                                   // barrières 1 et 3 ; la 2 à chaque liste simulée
    c.construire(PRESET);                        // sinon la tâche préalable masque le constat (fiche VIA-4)
  },
  etapes: [{
    nom: "aucune sonde : tâche « flasher »",
    geste: avec([], flasher),
    journal: () => [LISTE],
    compte: () => [{ forme: /^probe set /, n: 0 }],
    fenetre: (c) => [listeSimulee(c), notifiees("No stlink probe connected: launch cancelled", 1), openocdMuet(c)],
  }, {
    nom: "une sonde : lancement F5, sans question",
    geste: avec([stlink(1)], deboguer),
    journal: () => [LISTE],
    compte: () => [{ forme: /^probe set /, n: 0 }],
    fenetre: (c) => [listeSimulee(c), openocdRecoit(c, 1)],
  }, {
    nom: "plusieurs : tâche « flasher », cette fois seulement",
    geste: avec(PLUSIEURS, async (c) => { await flasher(c); await choisirSonde(3, "This time only")(c); }),
    journal: () => [LISTE],
    compte: () => [{ forme: /^probe set /, n: 0 }],
    fenetre: (c) => [listeSimulee(c), openocdRecoit(c, 3), factice(c)],
  }, {
    nom: "plusieurs : tâche « flasher », mémoriser",
    geste: avec(PLUSIEURS, async (c) => { await flasher(c); await choisirSonde(2, MEMORISER)(c); }),
    journal: () => [LISTE, `probe set ${BSP} --bsp ${BSP} --serie ${fictif(2)} --sonde stlink`],
    fenetre: (c) => [listeSimulee(c), openocdRecoit(c, 2), factice(c),
      { quoi: `lancement « ${MEMORISE} » écrit dans l'espace, sans choix au lancement`,
        verifier: () => espace(c).includes(`"name": "${MEMORISE}"`) && !espace(c).includes("lepton.choisirSonde") }],
  }],
  contreEpreuve: [
    { remplacer: { etape: "aucune sonde : tâche « flasher »", geste: avec([stlink(1)], flasher) },
      raison: "No stlink probe connected" },
    { remplacer: { etape: "une sonde : lancement F5, sans question", geste: avec(PLUSIEURS, deboguer) },
      raison: `adapter serial ${fictif(1)}` },
    { remplacer: { etape: "plusieurs : tâche « flasher », cette fois seulement",
      geste: avec(PLUSIEURS, async (c) => { await flasher(c); await choisirSonde(3, MEMORISER)(c); }) },
    raison: "/^probe set /" },
    { omettre: "plusieurs : tâche « flasher », mémoriser", raison: "« probe set" },
  ],
};
