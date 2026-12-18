// Source : doc/devenv/rapports/env-64-extension.md §5.3, D24, cas U2, U3, U4 (gestes dans l'extension) :
// `seed replace` vers une autre origine, retour, puis `seed remove --purge` → « aucun graft --path ; seule
// notification : "… — terminé" » (avant correction : 1 ou 2 graft --path refusés et l'avertissement « regreffe
// automatique »). Absence observée 5 s après le geste, puis jusqu'au calme (PA-V9).
// Contre-épreuve (T2) : extension 0.5.2 ; pour U3 et U4, geste fautif : une regreffe provoquée dans la fenêtre.
import fs from "node:fs";
import path from "node:path";
import { creerBibliotheque, origine } from "../../socle/bibliotheque.mjs";
import { CLONES, REP_BSP } from "../../socle/essai.mjs";
import { choisir, commande, confirmer, effacerNotifications, notifiees, saisir } from "../../socle/fenetre.mjs";

const NOM = "env64lib";
let lib;
const SANS_REGREFFE = [{ forme: /^graft --path /, n: 0 }];

async function remplacerOrigine(c, depot) {
  await effacerNotifications(c.page);
  await commande(c.page, "Lepton: replace the origin of a scion");
  await choisir(c.page, NOM);
  await saisir(c.page, "New origin", origine(depot));
  await saisir(c.page, "Version", "");
  await saisir(c.page, "Path of the scion in the repository", "");
}
const remplacement = (nom, depot) => ({
  nom,
  geste: (c) => remplacerOrigine(c, lib[depot]),
  absence: 5000,
  journal: () => ["seed status --json", `seed replace ${NOM} ${origine(lib[depot])}`],
  compte: () => SANS_REGREFFE,
  fenetre: (c) => [
    { quoi: `clone de ${NOM} à la tête de ${depot}`,
      verifier: () => lib.tete(path.join(c.racine, lib.clone)) === lib.tete(lib[depot]) },
    notifiees(`replace ${NOM} — done`, 1),
    notifiees("automatic regraft", 0),
  ],
});
async function retirer(c) {
  await effacerNotifications(c.page);
  await commande(c.page, "Lepton: remove a scion from the seed");
  await choisir(c.page, NOM);
  await choisir(c.page, "also delete the clone (--purge)");
  await confirmer(c.page, `Remove ${NOM} from the seed and delete its clone?`, "Remove");
}
/** Geste fautif : le geste, puis une regreffe ordinaire provoquée au terminal (la preuve d'absence doit la voir). */
const puisRegreffe = (geste) => async (c) => {
  await geste(c);
  c.terminal("touch", [`${CLONES.bsp}/${REP_BSP}/via4_fautif.h`]);
};

export default {
  titre: "D24 — seed replace et seed remove --purge par la palette : aucune regreffe refusée",
  source: "doc/devenv/rapports/env-64-extension.md §5.3 (D24 : U2, U3, U4)",
  preparer: (c) => { lib = creerBibliotheque(c, NOM); },
  etapes: [
    remplacement("U2 seed replace vers depot2", "depot2"),
    remplacement("U3 seed replace vers depot", "depot"),
    {
      nom: "U4 seed remove --purge",
      geste: retirer,
      absence: 5000,
      journal: () => ["seed status --json", `seed remove ${NOM} --purge`],
      compte: () => SANS_REGREFFE,
      fenetre: (c) => [
        { quoi: `clone et répertoire ${lib.cle} retirés`,
          verifier: () => !fs.existsSync(path.join(c.racine, "depots/lepton", lib.cle)) },
        notifiees(`remove ${NOM} — done`, 1),
        notifiees("automatic regraft", 0),
      ],
    },
  ],
  contreEpreuve: [
    { vsix: { commit: "c27fc54", version: "0.5.2" }, raison: "/^graft --path /" },
    { remplacer: { etape: "U3 seed replace vers depot", geste: puisRegreffe((c) => remplacerOrigine(c, lib.depot)) },
      raison: "/^graft --path /" },
    { remplacer: { etape: "U4 seed remove --purge", geste: puisRegreffe(retirer) }, raison: "/^graft --path /" },
  ],
};
