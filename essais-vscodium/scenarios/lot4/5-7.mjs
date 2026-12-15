// Source : doc/devenv/rapports/env-12-lot4.md §4, n° 5 : graine, `"bsp": "absent"` enregistré → « erreur GRA-2 sur
// la valeur dans Problèmes » ; n° 6 : palette « vérifier » → « "1 anomalie(s), voir Problèmes", Problèmes ouvert,
// clic → graine » ; n° 7 : valeur rétablie, enregistrée, « vérifier » → « erreur effacée, "terminé" ».
import fs from "node:fs";
import { GRAINE } from "../../socle/essai.mjs";
import {
  commande, curseur, enregistrer, fermerProblemes, notification, ongletActif, ouvrirFichier, ouvrirProblemes, placer,
  position, problemes, remplacer, repondre,
} from "../../socle/fenetre.mjs";

const BON = '"bsp": "qemu-mps2-an386"';
const FAUX = '"bsp": "absent"';
const fichier = (c) => `${c.racine}/${GRAINE}`;
const lire = (c) => fs.readFileSync(fichier(c), "utf8");
const ecrit = () => [`~\t${GRAINE}\tf`];

let origine, lieu;
const erreurGra2 = { quoi: "une seule anomalie : erreur GRA-2 de lepton, sur la valeur", verifier: async (p) => {
  const l = await problemes(p);
  return l.length === 1 && l[0].gravite === "erreur" && /BSP « absent » non greffé \(GRA-2\).*lepton/.test(l[0].texte)
    && l[0].texte.includes(`[Ln ${lieu.ligne}, Col ${lieu.colonne}]`);
} };
const aucune = { quoi: "plus aucune anomalie", verifier: async (p) => (await problemes(p)).length === 0 };

export default {
  titre: "Lot 4 n° 5 à 7 — BSP absent enregistré dans la graine : signalé, retrouvé par « check », puis effacé",
  source: "doc/devenv/rapports/env-12-lot4.md §4, n° 5 à 7",
  etapes: [{
    nom: "bsp absent, enregistré",
    geste: async (c) => {
      origine = lire(c);
      await ouvrirFichier(c.page, fichier(c));
      await ouvrirProblemes(c.page);
      await remplacer(c.page, origine, BON, FAUX);
      await enregistrer(c.page);
      lieu = position(lire(c), '"absent"');
    },
    journal: () => [{ args: "check --json", code: 1 }],
    instantane: ecrit,
    fenetre: () => [erreurGra2],
  }, {
    nom: "palette « check », puis « Show Problems »",
    geste: async (c) => {
      await fermerProblemes(c.page);
      await commande(c.page, "Lepton: check");
      await repondre(c.page, "lepton: check — 1 anomaly(ies), see Problems", "Show Problems");
    },
    journal: () => [{ args: "check --json", code: 1 }],
    instantane: () => [],
    fenetre: () => [{ quoi: "Problèmes ouvert", cible: (p) => p.locator(".markers-panel") }, erreurGra2],
  }, {
    nom: "clic sur l'anomalie",
    geste: async (c) => {
      await placer(c.page, { ligne: 1, colonne: 1 });
      await c.page.locator(".markers-panel .monaco-list-row").filter({ hasText: "GRA-2" }).first().click();
    },
    instantane: () => [],
    fenetre: () => [{ quoi: "graine active, curseur sur la valeur", verifier: async (p) =>
      (await ongletActif(p)) === "lepton-graine.json" && (await curseur(p)).startsWith(`Ln ${lieu.ligne}, Col `) }],
  }, {
    nom: "valeur rétablie, enregistrée",
    geste: async (c) => {
      await remplacer(c.page, lire(c), FAUX, BON);
      await enregistrer(c.page);
    },
    journal: () => ["check --json"],
    instantane: ecrit,
    fenetre: (c) => [aucune, { quoi: "graine revenue à son contenu d'origine", verifier: () => lire(c) === origine }],
  }, {
    nom: "palette « check » de nouveau",
    geste: (c) => commande(c.page, "Lepton: check"),
    journal: () => ["check --json"],
    instantane: () => [],
    fenetre: () => [{ quoi: "notification « lepton: check — done »",
      cible: (p) => notification(p, "lepton: check — done") }, aucune],
  }],
  contreEpreuve: [
    { reglages: { "lepton.diagnostics.enabled": false }, raison: "« check --json » absent" },
    { omettre: "palette « check », puis « Show Problems »", raison: "« check --json » absent" },
    { remplacer: { etape: "palette « check », puis « Show Problems »", geste: async (c) => {
      await fermerProblemes(c.page);
      await commande(c.page, "Lepton: check");        // bouton « Show Problems » laissé
    } }, raison: "Problèmes ouvert" },
    { remplacer: { etape: "clic sur l'anomalie", geste: (c) => placer(c.page, { ligne: 1, colonne: 1 }) },
      raison: "curseur sur la valeur" },
    { des: "valeur rétablie, enregistrée", reglages: { "lepton.diagnostics.enabled": false },
      raison: "« check --json » absent" },
    // modifier un manifeste retire aussitôt ses anomalies, contrôle coupé ou non : seule l'omission les laisse
    { omettre: "valeur rétablie, enregistrée", raison: "plus aucune anomalie" },
    { omettre: "palette « check » de nouveau", raison: "check — done" },
  ],
};
