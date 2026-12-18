// Source : doc/devenv/rapports/env-64-extension.md §5.1, D23 : `lepton.path` réglé en `~/…/enveloppe`, puis
// fenêtre rechargée → « tous les appels de l'extension passent par l'enveloppe ». Le réglage est posé dans le
// profil d'essai (PA-V3), sous la forme `~/` ; la garde de l'enveloppe (moteur) juge qu'aucun appel n'y échappe.
// Contre-épreuve (T2) : extension 0.5.2, d'avant la correction (`~` non développé : « lepton not found »).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { commande } from "../../socle/fenetre.mjs";

const tilde = (chemin) => `~/${path.relative(os.homedir(), chemin)}`;

export default {
  titre: "D23 — lepton.path en ~/… : tous les appels passent par l'enveloppe",
  source: "doc/devenv/rapports/env-64-extension.md §5.1 (D23)",
  leptonPath: tilde,
  sansAttendre: true,            // contre-épreuve : sans lepton trouvé, l'observateur n'est jamais posé
  etapes: [{
    nom: "seed status par la palette",
    geste: (c) => commande(c.page, "Lepton: seed status"),
    journal: () => ["seed status"],
    fenetre: (c) => [{ quoi: "lepton.path du profil d'essai écrit en ~/",
      verifier: () => JSON.parse(fs.readFileSync(path.join(c.profil, "donnees/User/settings.json"), "utf8"))["lepton.path"]
        === tilde(c.enveloppe) }],
  }],
  // 0.5.2 n'appelle jamais l'enveloppe (« lepton not found: ~/… ») : c'est le défaut lui-même, que la garde nomme
  contreEpreuve: { vsix: { commit: "c27fc54", version: "0.5.2" }, attendu: "enveloppe contournée",
    raison: "« seed status » absent" },
};
