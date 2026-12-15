// Source : doc/devenv/rapports/env-12-lot6.md §9, A4 (F3, FIC-3) : « Nouveau fichier … dans le trunk »
// → « déplacé dans le clone, lien à sa place ».
import path from "node:path";
import { nouveauFichier } from "../../socle/fenetre.mjs";

const FICHIER = "essai_a4.c";
const VIDE = "e3b0c44298fc1c14";      // sha256 d'un fichier vide, 16 premiers caractères
const rep = (c) => `sys/user/${c.projet}/etc`;

export default {
  titre: "A4 — fichier créé dans le trunk par l'explorateur : déplacé dans le clone, lien à sa place",
  source: "doc/devenv/rapports/env-12-lot6.md §9, A4",
  etapes: [{
    nom: "nouveau fichier dans le trunk",
    geste: (c) => nouveauFichier(c.page, ["trunk", ...rep(c).split("/")], FICHIER),
    journal: (c) => [
      `file owner ${c.trunk}/${rep(c)}/${FICHIER} --json`,
      `file add ${c.trunk}/${rep(c)}/${FICHIER} --adopt`,
    ],
    instantane: (c) => [
      `+\t${c.clone}/${rep(c)}/${FICHIER}\tf\t${VIDE}`,
      `+\ttrunk/${rep(c)}/${FICHIER}\tl\t${path.posix.relative(`trunk/${rep(c)}`, `${c.clone}/${rep(c)}/${FICHIER}`)}`,
      `~\t${c.clone}/${rep(c)}\td`,
    ],
    // texte de l'extension, affiché 5 s. Le nom du fichier dans l'explorateur ne prouverait rien : il y
    // est aussi quand la redirection est coupée, et le badge de lien n'y paraît pas aussitôt.
    fenetre: () => [{ quoi: "« moved to its scion » dans la barre d'état",
      cible: (p) => p.locator(".statusbar").getByText(`lepton: ${FICHIER} moved to its scion`) }],
  }],
  contreEpreuve: { reglages: { "lepton.redirectTrunkCreations": false }, raison: "« file owner" },
};
