// Source : doc/espace-projet/rapports/ep-7-lepton.md §6 (essai VSCodium, lepton 0.5.1) sur un trunk déjà
// incohérent (bibliothèque `ep7lib` sans clone : 3 liens cassés ; XML sorti du greffon projet) :
// (1) import d'un XML de référence → avertissement « opération faite ; trunk déjà incohérent avant elle, sans
//     anomalie nouvelle » + action `lepton seed remove ep7lib`, code 1 ; seconde notification, même avis, de la
//     regreffe automatique ; fichiers dans le greffon projet ; 3 liens cassés, aucun nouveau ; dans le canal, l'avis
//     après les lignes de sortie standard (c5937ed) ;
// (2) D42 : retrait de `library-ep7lib` avec --purge → « terminé », répertoire vide retiré, 0 lien cassé.
// doc/devenv/rapports/env-68-lepton.md §4.5, D37 : même geste que (2) ; « répertoire vide restant » caduc (H16).
// Contre-épreuves : gestes omis (la correction de l'ordre du canal est dans lepton : pas de .vsix d'avant).
import fs from "node:fs";
import path from "node:path";
import { creerBibliotheque } from "../../socle/bibliotheque.mjs";
import { choisir, commande, confirmer, effacerNotifications, notifiees, saisir } from "../../socle/fenetre.mjs";
import { DEPOT } from "../../socle/hote.mjs";
import { importFait, liensCasses, XML_SAISI, xmlHorsDuProjet } from "../../socle/projet.mjs";

const NOM = "ep7lib";
const AVIS = "opération faite ; trunk déjà incohérent avant elle";
let lib, canalAvant = 0;

export default {
  titre: "Trunk déjà incohérent : import fait et signalé ; greffon sans clone retiré, répertoire vide compris",
  source: "doc/espace-projet/rapports/ep-7-lepton.md §6 ; doc/devenv/rapports/env-68-lepton.md §4.5 (D37)",
  preparer: (c) => {
    lib = creerBibliotheque(c, NOM);
    xmlHorsDuProjet(c);                          // generate compris : avant l'incohérence
    c.terminal(path.join(DEPOT, "scripts/supprimer-essai.sh"), [path.join(c.racine, lib.clone)]);
  },
  etapes: [{
    nom: "import d'un XML sur trunk incohérent",
    geste: async (c) => {
      await effacerNotifications(c.page);
      canalAvant = c.canal().length;
      await commande(c.page, "Lepton: import a reference mklepton XML into the project scion");
      await saisir(c.page, "Reference mklepton XML to import", XML_SAISI);
    },
    journal: () => [{ args: `seed mkconf import ${XML_SAISI}`, code: 1 },
      { args: /^graft --path .*\/depots\/lepton-project\//, code: 1 }],
    fenetre: (c) => [
      notifiees(new RegExp(`${AVIS}.*lepton seed remove ${NOM}`), 2, "avertissement de l'import et de la regreffe"),
      { quoi: "fichiers importés dans le greffon projet", verifier: () => importFait(c) },
      { quoi: "3 liens cassés, aucun nouveau", verifier: () => liensCasses(c) === 3 },
      { quoi: "dans le canal, l'avis après la sortie standard de l'import (« XML du projet »)", verifier: () => {
        const t = c.canal().slice(canalAvant);
        const fin = t.indexOf("→ code");
        return fin > 0 && t.lastIndexOf("XML du projet", fin) >= 0
          && t.indexOf(`lepton: attention: ${AVIS}`) > t.lastIndexOf("XML du projet", fin);
      } },
    ],
  }, {
    nom: "retrait du greffon sans clone, --purge",
    geste: async (c) => {
      await effacerNotifications(c.page);
      await commande(c.page, "Lepton: remove a scion from the seed");
      await choisir(c.page, lib.cle);
      await choisir(c.page, "also delete the clone (--purge)");
      await confirmer(c.page, `Remove ${lib.cle} from the seed and delete its clone?`, "Remove");
    },
    journal: () => [{ args: "seed status --json", code: 1 }, `seed remove ${lib.cle} --purge`],
    canal: () => ["répertoire vide retiré : depots/lepton/library-ep7lib", "trunk de nouveau cohérent"],
    fenetre: (c) => [
      notifiees(`remove ${lib.cle} — done`, 1),
      { quoi: `depots/lepton/${lib.cle} absent ; aucun lien cassé`,
        verifier: () => !fs.existsSync(path.join(c.racine, "depots/lepton", lib.cle)) && liensCasses(c) === 0 },
    ],
  }],
  contreEpreuve: [
    { omettre: "import d'un XML sur trunk incohérent", raison: "« seed mkconf import" },
    { omettre: "retrait du greffon sans clone, --purge", raison: "« seed remove" },
  ],
};
