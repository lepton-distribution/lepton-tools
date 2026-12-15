// Critère de VIA-1 : l'espace régénéré en cours de scénario, les appels restent au journal.
// `seed config add` change l'espace et appelle `lepton generate` ; les gestes d'A4 suivent.
import a4 from "../lot6/a4.mjs";

export default {
  ...a4, titre: "Espace régénéré avant A4 : appels toujours au journal", contreEpreuve: undefined,
  etapes: [{
    nom: "lepton seed config add (lepton generate)",
    geste: (c) => c.lepton("seed", "config", "add", "regeneree", "--build-type", "Release", "--run", "qemu"),
    instantane: (c) => [
      `${c.clone}/CMakeUserPresets.json`,
      `depots/lepton-seed/${c.projet}/scion/.scion/lepton-graine.json`,
      `${c.projet}.code-workspace`,
    ].map((f) => `~\t${f}\tf`),
  }, ...a4.etapes],
};
