// Source : doc/devenv/rapports/env-69-extension.md §4 (D36, extension 0.5.4) :
// §4.1 T3 : `seed add` au terminal → `seed status --json` et un greffon observé de plus ; clone supprimé →
//   `seed status --json` code 1 et **une** notification « Clone de … supprimé hors de lepton » ;
// §4.2 cas.sh : opérations de graine au terminal → greffons observés 6→5→6→5→6, regreffe ordinaire du témoin
//   (`graft --path` code 0, deux fois), aucun appel pour `seed remove` d'un greffon non greffé, aucune notification ;
//   les deux `rmdir` de cas.sh sont caducs (D42 : lepton retire le répertoire vide), constatés ici ;
// §4.3 U4 : `seed remove --purge` par la palette → une notification « … — terminé », aucun `graft --path`, un
//   greffon observé de moins.
// §1.2 (T3 avant correction, 0.5.3) : contre-épreuve T2 de la première étape. Les autres contre-épreuves : geste
// omis, regreffe coupée, ou geste fautif. Le nombre de `seed status` n'est jamais compté (pièges de la fiche).
import fs from "node:fs";
import path from "node:path";
import { creerBibliotheque, origine } from "../../socle/bibliotheque.mjs";
import { CLONES, REP_BSP } from "../../socle/essai.mjs";
import { choisir, commande, confirmer, effacerNotifications, notifiees } from "../../socle/fenetre.mjs";
import { DEPOT } from "../../socle/hote.mjs";

const NOM = "env69lib";
const SCION = `lepton@library-${NOM}`;
const TEMOIN = `${CLONES.bsp}/${REP_BSP}/via4_env69_temoin.h`;
const OBSERVATION = /Watching (\d+) scion\(s\)/g;
let lib, base, lignes;

/** Greffons observés selon la dernière ligne « Watching N scion(s) » du canal, et nombre de ces lignes. */
const observes = (c) => {
  const l = [...c.canal().matchAll(OBSERVATION)];
  return { n: Number(l.at(-1)?.[1]), lignes: l.length };
};
const AUCUNE = notifiees(/./, 0, "notification");
const repertoireRetire = (c) => ({ quoi: `répertoire ${lib.cle} absent de depots/lepton (D42 ; rmdir de cas.sh caduc)`,
  verifier: () => !fs.existsSync(path.join(c.racine, "depots/lepton", lib.cle)) });
const observesValent = (c, ecart) => ({ quoi: `greffons observés : ${ecart >= 0 ? "+" : ""}${ecart} par rapport au départ`,
  verifier: () => observes(c).n === base + ecart });
const sansNouvelleObservation = (c) => ({ quoi: "aucune nouvelle ligne « Watching … » (liste observée inchangée)",
  verifier: () => observes(c).lignes === lignes });
/** Geste au terminal, après effacement des notifications ; retient le nombre de lignes « Watching » d'avant. */
const terminal = (geste) => async (c) => {
  await effacerNotifications(c.page);
  lignes = observes(c).lignes;
  geste(c);
};
const ajouter = (c) => c.lepton("seed", "add", NOM, origine(lib.depot), "--type", "bibliotheque", "--no-cmake");
const supprimerClone = (c) => c.terminal(path.join(DEPOT, "scripts/supprimer-essai.sh"), [path.join(c.racine, lib.clone)]);
const remplacer = (depot) => (c) => c.lepton("seed", "replace", NOM, origine(lib[depot]), "--no-cmake");
async function retirer(c) {
  await effacerNotifications(c.page);
  await commande(c.page, "Lepton: remove a scion from the seed");
  await choisir(c.page, NOM);
  await choisir(c.page, "also delete the clone (--purge)");
  await confirmer(c.page, `Remove ${NOM} from the seed and delete its clone?`, "Remove");
}
const ajout = (nom) => ({
  nom, geste: terminal(ajouter), journal: () => ["seed status --json"],
  fenetre: (c) => [observesValent(c, 1), AUCUNE],
});
const remplacement = (nom, depot) => ({
  nom, geste: terminal(remplacer(depot)), absence: 5000, journal: () => ["seed status --json"],
  fenetre: (c) => [sansNouvelleObservation(c), AUCUNE],
});
const regreffe = (programme) => ({
  nom: `cas : témoin, ${programme}`, geste: terminal((c) => c.terminal(programme, [TEMOIN])),
  journal: (c) => [`graft --path ${c.racine}/${TEMOIN}`], fenetre: () => [AUCUNE],
});

export default {
  titre: "D36 — opérations de graine au terminal : greffons observés rafraîchis, clone supprimé signalé une fois",
  source: "doc/devenv/rapports/env-69-extension.md §4.1, §4.2 (cas.sh), §4.3 ; §1.2 (contre-épreuve)",
  preparer: (c) => { lib = creerBibliotheque(c, NOM, { ajouter: false }); },
  etapes: [{
    nom: "T3 : seed add au terminal",
    geste: async (c) => { base = observes(c).n; await terminal(ajouter)(c); },
    journal: () => ["seed status --json"],
    fenetre: (c) => [observesValent(c, 1)],
  }, {
    nom: "T3 : clone supprimé",
    geste: terminal(supprimerClone),
    journal: () => [{ args: "seed status --json", code: 1 }],
    fenetre: () => [notifiees(`Clone of ${lib.cle} deleted outside lepton`, 1)],
  }, {
    nom: "cas : seed remove, déclaré sans clone",
    geste: terminal((c) => c.lepton("seed", "remove", NOM, "--no-cmake")),
    journal: () => ["seed status --json"],
    fenetre: (c) => [observesValent(c, 0), repertoireRetire(c), AUCUNE],
  },
  regreffe("touch"), regreffe("rm"),
  ajout("cas : seed add"),
  remplacement("cas : seed replace vers depot2", "depot2"),
  remplacement("cas : seed replace vers depot", "depot"),
  {
    nom: "cas : scion graft-remove --purge",
    geste: terminal((c) => c.terminal("scion", ["graft-remove", "--purge", SCION, c.racine])),
    journal: () => [{ args: "seed status --json", code: 1 }],
    fenetre: (c) => [observesValent(c, 0), AUCUNE],
  }, {
    nom: "cas : seed remove, déclaré non greffé",
    geste: terminal((c) => c.lepton("seed", "remove", NOM, "--no-cmake")),
    absence: 5000,
    compte: () => [{ forme: /./, n: 0 }],
    fenetre: (c) => [repertoireRetire(c), AUCUNE],
  },
  ajout("cas : seed add, pour U4"),
  {
    nom: "U4 : seed remove --purge par la palette",
    geste: retirer,
    absence: 5000,
    journal: () => ["seed status --json", `seed remove ${NOM} --purge`],
    compte: () => [{ forme: /^graft --path /, n: 0 }],
    fenetre: (c) => [observesValent(c, 0), notifiees(`remove ${NOM} — done`, 1), notifiees("automatic regraft", 0)],
  }],
  contreEpreuve: [
    { vsix: { commit: "56cd33f", version: "0.5.3" }, raison: "« seed status --json » absent" },
    { omettre: "T3 : clone supprimé", raison: "Clone of" },
    { omettre: "cas : seed remove, déclaré sans clone", raison: "greffons observés" },
    { des: "cas : témoin, touch", reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { des: "cas : témoin, rm", reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { omettre: "cas : seed add", raison: "greffons observés" },
    { remplacer: { etape: "cas : seed replace vers depot2",
      geste: terminal((c) => c.terminal("scion", ["graft-remove", SCION, c.racine])) }, raison: "aucune nouvelle ligne" },
    { remplacer: { etape: "cas : seed replace vers depot",
      geste: terminal((c) => c.terminal("scion", ["graft-remove", SCION, c.racine])) }, raison: "aucune nouvelle ligne" },
    { omettre: "cas : scion graft-remove --purge", raison: "« seed status --json » absent" },
    { remplacer: { etape: "cas : seed remove, déclaré non greffé",
      geste: terminal((c) => c.terminal("touch", [TEMOIN])) }, raison: "attendu 0" },
    { omettre: "cas : seed add, pour U4", raison: "greffons observés" },
    { remplacer: { etape: "U4 : seed remove --purge par la palette", geste: async (c) => {
      await retirer(c);
      c.terminal("touch", [TEMOIN]);
    } }, raison: "/^graft --path /" },
  ],
};
