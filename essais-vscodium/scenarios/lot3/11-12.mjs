// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 11 (F3 d) : « Nouveau fichier » à la racine du trunk, Échap →
// « fichier laissé (régulier) », message affiché (D-a, D-d, corrigés dans le lot) ; n° 12 : tâche « lepton :
// vérifier » → « erreur "lepton check" sur trunk/… dans Problèmes » (D-b, corrigé dans le lot).
// Le fichier régulier reste dans le trunk de l'essai : le rootstock est jeté (PA-V3, T1).
import { VIDE } from "../../socle/essai.mjs";
import { nouveauFichier, notification, ouvrirProblemes, problemes, tache } from "../../socle/fenetre.mjs";

const FICHIER = "essai_11.txt";

export default {
  titre: "Lot 3 n° 11, 12 — choix du propriétaire abandonné : fichier laissé, signalé par « lepton : vérifier »",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 11 et 12",
  etapes: [{
    nom: "nouveau fichier à la racine, Échap",
    geste: async (c) => {
      await nouveauFichier(c.page, ["trunk"], FICHIER);
      await c.page.locator(`.quick-input-widget input[placeholder*="choose its owner"]`).waitFor({ timeout: 20000 });
      await c.page.keyboard.press("Escape");
    },
    journal: (c) => [{ args: `file owner ${c.trunk}/${FICHIER} --json`, code: 1 }],
    compte: () => [{ forme: /^file add /, n: 0 }],
    instantane: () => [`+\ttrunk/${FICHIER}\tf\t${VIDE}`],
    fenetre: () => [{ quoi: "notification « stays a regular file of the trunk », encore affichée",
      verifier: (p) => notification(p, `${FICHIER} stays a regular file of the trunk`).isVisible() }],
  }, {
    nom: "tâche « lepton : vérifier »",
    geste: async (c) => {
      await tache(c.page, "lepton : vérifier");
      await ouvrirProblemes(c.page);
    },
    instantane: () => [],
    fenetre: () => [{ quoi: "une erreur « lepton check » sur le fichier", verifier: async (p) => {
      const l = await problemes(p);
      return l.length === 1 && l[0].gravite === "erreur" && l[0].texte.includes("lepton check")
        && (await p.locator(".markers-panel").first().innerText()).includes(FICHIER);
    } }],
  }],
  contreEpreuve: [
    { omettre: "nouveau fichier à la racine, Échap", raison: "« file owner" },
    { remplacer: { etape: "nouveau fichier à la racine, Échap", geste: async (c) => {
      await nouveauFichier(c.page, ["trunk"], FICHIER);
      await c.page.locator(`.quick-input-widget input[placeholder*="choose its owner"]`).waitFor({ timeout: 20000 });
      await c.page.keyboard.press("Enter");           // propriétaire choisi au lieu d'Échap
    } }, raison: "appel(s) /^file add /" },
    { omettre: "tâche « lepton : vérifier »", raison: "une erreur « lepton check »" },
  ],
};
