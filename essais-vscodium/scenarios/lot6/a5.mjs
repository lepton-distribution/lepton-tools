// Sources : doc/devenv/rapports/env-12-lot5.md §4, n° 8 (L3-4) : lien supprimé dans l'explorateur,
// « Restaurer le lien » puis « Retirer du greffon » → les deux réponses ; env-12-lot6.md §9, A5 : « absent
// du clone et du trunk ».
import { change, CLONES, retire } from "../../socle/essai.mjs";
import { cliquerFichier, confirmer, menu, repondre } from "../../socle/fenetre.mjs";

const FICHIER = "essai_a5.c";
const rep = (c) => `sys/user/${c.projet}/etc`;
const lien = (c) => `${c.trunk}/${rep(c)}/${FICHIER}`;

const supprimer = (reponse) => async (c) => {
  await cliquerFichier(c.page, ["trunk", ...rep(c).split("/")], FICHIER, "right");
  await menu(c.page, "Delete Permanently");
  await confirmer(c.page, FICHIER, "Delete");
  await repondre(c.page, `${FICHIER} was deleted from the trunk only`, reponse);
};

export default {
  titre: "A5 — lien supprimé du trunk dans l'explorateur : restauré, puis retiré du greffon",
  source: "doc/devenv/rapports/env-12-lot6.md §9, A5 ; env-12-lot5.md §4, n° 8",
  preparer: (c) => c.lepton("file", "add", `trunk/${rep(c)}/${FICHIER}`),
  etapes: [{
    nom: "Restore the link",
    geste: supprimer("Restore the link"),
    journal: (c) => [`file owner ${lien(c)} --json`, `graft --path ${lien(c)}`],
    instantane: () => [],
  }, {
    nom: "Remove from the scion",
    geste: supprimer("Remove from the scion"),
    journal: (c) => [`file owner ${lien(c)} --json`, `file remove ${lien(c)}`],
    instantane: (c) => [...retire(CLONES.projet, `${rep(c)}/${FICHIER}`), change(CLONES.projet, rep(c))],
  }],
  contreEpreuve: [
    { omettre: "Restore the link", raison: "« file owner" },
    { omettre: "Remove from the scion", raison: "« file remove" },
  ],
};
