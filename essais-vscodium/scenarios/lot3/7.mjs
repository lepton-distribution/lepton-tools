// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 7 (F2) : `CMakeLists.txt` créé dans le clone → « regreffe et
// reconfiguration des 4 répertoires build/* ; un .c : aucune reconfiguration ». Ici, 2 répertoires configurés.
import { ajoute, change, CLONES, presetDe, REP_BSP } from "../../socle/essai.mjs";

const REP = `${REP_BSP}/tests`;                 // répertoire du BSP dont le CMakeLists.txt existe déjà
const CMAKE = `${REP_BSP}/include/CMakeLists.txt`;
const SOURCE = `${REP}/essai_7.c`;
const PRESETS = [presetDe("debug-qemu"), presetDe("release-qemu")];
const etape = (nom, rel, rep) => ({
  nom,
  geste: (c) => { c.repere = c.canal().length; c.terminal("touch", [`${CLONES.bsp}/${rel}`]); },
  journal: (c) => [`graft --path ${c.racine}/${CLONES.bsp}/${rel}`],
  compte: () => [{ forme: /^graft /, n: 1 }],
  instantane: () => [...ajoute(CLONES.bsp, rel), change(CLONES.bsp, rep)],
});
const reconfigures = (c) => [...c.canal().slice(c.repere).matchAll(/^CMake reconfiguré : .*\/build\/(\S+)$/gm)]
  .map((m) => m[1]).sort();

export default {
  titre: "Lot 3 n° 7 — CMakeLists.txt créé dans un clone : presets reconfigurés ; un .c : non",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 7",
  preparer: (c) => {
    c.lepton("seed", "config", "add", "release-qemu", "--build-type", "Release", "--run", "qemu");
    PRESETS.forEach(c.configurer);
  },
  etapes: [{
    ...etape("CMakeLists.txt", CMAKE, `${REP_BSP}/include`),
    fenetre: (c) => [{ quoi: "les 2 répertoires configurés, reconfigurés",
      verifier: () => JSON.stringify(reconfigures(c)) === JSON.stringify(PRESETS) }],
  }, {
    ...etape("fichier .c", SOURCE, REP),
    fenetre: (c) => [{ quoi: "aucune reconfiguration", verifier: () => reconfigures(c).length === 0 }],
  }],
  contreEpreuve: [
    { reglages: { "lepton.autoGraft.enabled": false }, raison: "les 2 répertoires configurés" },
    { des: "fichier .c", reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { remplacer: { etape: "fichier .c", geste: etape("", `${REP_BSP}/ld/CMakeLists.txt`, "").geste },
      raison: "aucune reconfiguration" },
  ],
};
