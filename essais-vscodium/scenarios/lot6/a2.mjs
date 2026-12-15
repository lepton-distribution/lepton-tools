// Sources : doc/devenv/rapports/env-12-lot6.md §9, A2 (F6, IDE-1) : « exécutif lepton · <preset>, 5 greffons
// identiques à seed status » ; env-12-lot5.md §4, n° 1 (état git, nom du preset sur l'exécutif) et n° 2
// (vue comparée à `lepton seed tree` et `lepton seed status`).
// Comparés : exécutifs, bibliothèques et greffons de `lepton`, greffons de la graine ; pas les fichiers.
import { presetDe } from "../../socle/essai.mjs";
import { lireVue, ouvrirNoeud, ouvrirVue } from "../../socle/fenetre.mjs";

const git = (s) => (s?.commit ? `${s.branch ?? "HEAD"} ${s.commit}${s.dirty ? ` ●${s.dirty}` : ""}` : "");

/** Lignes que la vue doit montrer, d'après lepton : `lepton` et la graine dépliés, le reste replié. */
function attendues(c) {
  const arbre = JSON.parse(c.lepton("seed", "tree", "--json"));
  const statut = JSON.parse(c.lepton("seed", "status", "--json"));
  const de = (cle) => statut.scions.find((s) => s.key === cle);
  return [
    ...arbre.executables.flatMap((e) => [
      { niveau: 1, libelle: e.name, description: `executable · ${arbre.preset}` },
      ...(e.name !== "lepton" ? [] : e.libraries.flatMap((b) => [
        { niveau: 2, libelle: b.name === e.name ? `${b.name} (own sources)` : b.name, description: b.type },
        ...b.scions.map((s) => ({ niveau: 3, libelle: s.name ?? "generated", description: git(de(s.key)) })),
      ])),
    ]),
    { niveau: 1, libelle: "Scions of the seed", description: String(statut.scions.length) },
    ...statut.scions.map((s) => ({ niveau: 2, libelle: s.name,
      description: [s.role, git(s)].filter(Boolean).join(" · ") })),
  ];
}

export default {
  titre: "A2 — vue « Architecture » : preset, bibliothèques, greffons et état git identiques à lepton",
  source: "doc/devenv/rapports/env-12-lot6.md §9, A2 ; env-12-lot5.md §4, n° 1 et 2",
  preparer: (c) => c.configurer(presetDe("debug-qemu")),
  etapes: [{
    nom: "vue ouverte et dépliée",
    geste: async (c) => {
      await ouvrirVue(c.page);
      const { executables } = JSON.parse(c.lepton("seed", "tree", "--json"));
      for (const b of executables.find((e) => e.name === "lepton").libraries) {
        await ouvrirNoeud(c.page, b.name === "lepton" ? "lepton (own sources)" : b.name);
      }
      await ouvrirNoeud(c.page, "Scions of the seed");
    },
    journal: () => ["seed tree --json"],
    instantane: () => [],
    fenetre: (c) => {
      const voulues = attendues(c);
      return [
        { quoi: `exécutif « lepton », preset ${presetDe("debug-qemu")}, 5 greffons`, verifier: () =>
          voulues[0].description === `executable · ${presetDe("debug-qemu")}`
          && voulues.some((l) => l.libelle === "Scions of the seed" && l.description === "5") },
        { quoi: `les ${voulues.length} lignes de la vue, identiques à seed tree et seed status`,
          verifier: async (p) => JSON.stringify(await lireVue(p)) === JSON.stringify(voulues) },
      ];
    },
  }],
  contreEpreuve: { omettre: "vue ouverte et dépliée", raison: "« seed tree --json » absent" },
};
