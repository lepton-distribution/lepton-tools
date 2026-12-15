// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 2 (activation) : ouverture de l'espace → canal « Lepton » :
// « observation de 5 greffons et du trunk ; base clangd observée ».
export default {
  titre: "Lot 3 n° 2 — ouverture de l'espace : 5 greffons, trunk et base de clangd observés",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 2",
  etapes: [{
    nom: "espace ouvert",
    geste: () => {},                       // le geste est l'ouverture, déjà faite par le socle
    canalDepuisOuverture: true,
    canal: (c) => [
      `Watching 5 scion(s) and the trunk ${c.trunk}`,
      /^clangd restarted when .*\/build\/\.active\/compile_commands\.json changes$/m,
    ],
  }],
  contreEpreuve: [
    { reglages: { "lepton.autoGraft.enabled": false }, raison: "Watching 5 scion" },
    { reglages: { "lepton.restartClangd": false }, raison: "clangd restarted when" },
  ],
};
