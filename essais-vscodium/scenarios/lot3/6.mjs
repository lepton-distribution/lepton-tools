// Source : doc/devenv/rapports/env-12-lot3.md §2, n° 6 (F2) : `git checkout` d'une branche à fichier en plus,
// retour, suppression de la branche → « lien présent / absent selon la branche ; une regreffe par checkout ;
// clone propre ».
import path from "node:path";
import { ajoute, change, CLONES, REP_BSP, retire } from "../../socle/essai.mjs";

const REL = `${REP_BSP}/essai_6.c`;
const CLONE = path.posix.dirname(CLONES.bsp);
const git = (c, ...args) => c.terminal("git", ["-c", "user.name=essai", "-c", "user.email=essai@invalid",
  "-c", "commit.gpgsign=false", ...args], CLONE);
const regreffe = {
  journal: (c) => [`graft --path ${c.racine}/${CLONES.bsp}/${REL}`],
  compte: () => [{ forme: /^graft /, n: 1 }],
};

export default {
  titre: "Lot 3 n° 6 — changement de branche d'un clone : lien selon la branche, une regreffe par checkout",
  source: "doc/devenv/rapports/env-12-lot3.md §2, n° 6",
  preparer: (c) => {
    git(c, "checkout", "-q", "-b", "essai-branche");
    c.terminal("touch", [`${CLONES.bsp}/${REL}`]);
    git(c, "add", `scion/${REL}`);
    git(c, "commit", "-q", "-m", "essai");
    git(c, "checkout", "-q", "master");
  },
  etapes: [{
    nom: "checkout de la branche",
    geste: (c) => git(c, "checkout", "-q", "essai-branche"),
    ...regreffe,
    instantane: () => [...ajoute(CLONES.bsp, REL), change(CLONES.bsp, REP_BSP)],
  }, {
    nom: "retour à master",
    geste: (c) => git(c, "checkout", "-q", "master"),
    ...regreffe,
    instantane: () => [...retire(CLONES.bsp, REL), change(CLONES.bsp, REP_BSP)],
  }, {
    nom: "suppression de la branche",
    geste: (c) => git(c, "branch", "-q", "-D", "essai-branche"),
    compte: () => [{ forme: /^graft /, n: 0 }],
    instantane: () => [],
    fenetre: (c) => [{ quoi: "clone propre", verifier: () => git(c, "status", "--porcelain") === "" }],
  }],
  contreEpreuve: [
    { reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { des: "retour à master", reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { remplacer: { etape: "suppression de la branche", geste: (c) => c.terminal("touch", [`${CLONES.bsp}/${REL}`]) },
      raison: "attendu 0" },
  ],
};
