// Source : doc/devenv/rapports/env-64-extension.md §5.2, D31 : « Créer un fichier dans le greffon » avec un chemin
// `~/…` → « file add rend le code 0, puis le fichier s'ouvre dans l'éditeur, sans boîte d'erreur ; la création est
// ensuite regreffée par F2 (code 0) ». Le fichier d'origine était dans une bibliothèque d'essai ; ici dans le BSP.
// Contre-épreuve (T2) : extension 0.5.2, qui ouvrait `/~/…` (chemin pris pour absolu).
import os from "node:os";
import path from "node:path";
import { ajoute, change, CLONES, REP_BSP } from "../../socle/essai.mjs";
import { commande, filAriane, notifiees, ongletActif, saisir } from "../../socle/fenetre.mjs";

const NOM = "via4_d31.h";
const REL = `${REP_BSP}/${NOM}`;
const tilde = (c) => `~/${path.relative(os.homedir(), path.join(c.trunk, REL))}`;

export default {
  titre: "D31 — fichier créé par la palette avec un chemin ~/… : ouvert, sans erreur, regreffé",
  source: "doc/devenv/rapports/env-64-extension.md §5.2 (D31)",
  etapes: [{
    nom: "créer un fichier, chemin en ~/",
    geste: async (c) => {
      await commande(c.page, "Lepton: create a file in the scion");
      await saisir(c.page, "Path of the new file", tilde(c));
    },
    journal: (c) => [`file owner ${tilde(c)} --json`, `file add ${tilde(c)}`,
      `graft --path ${c.racine}/${CLONES.bsp}/${REL}`],
    instantane: () => [...ajoute(CLONES.bsp, REL), change(CLONES.bsp, REP_BSP)],
    fenetre: () => [
      { quoi: `onglet ${NOM} ouvert depuis le trunk (fil d'Ariane trunk/${REL})`,
        verifier: async (p) => (await ongletActif(p)) === NOM && (await filAriane(p)) === `trunk/${REL}` },
      notifiees(`create ${NOM} — done`, 1),
      notifiees(/error|not found|Unable|cannot/i, 0, "notification d'erreur"),
    ],
  }],
  contreEpreuve: { vsix: { commit: "c27fc54", version: "0.5.2" }, raison: "fil d'Ariane" },
};
