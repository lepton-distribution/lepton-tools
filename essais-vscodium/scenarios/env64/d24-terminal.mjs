// Source : doc/devenv/rapports/env-64-extension.md §5.3, D24, cas T2, T4, T4b, T3 (gestes au terminal) :
// T2 témoin créé puis supprimé dans le clone → `graft --path` code 0, deux fois, aucune notification ;
// T4 `scion graft-remove --purge` et T4b clone recréé → `seed status --json`, aucun `graft --path`, aucune
// notification ; T3 clone supprimé à la main → `seed status --json` code 1 et la notification « Clone de … supprimé
// hors de lepton ». Absences observées 5 s après le geste, puis jusqu'au calme (PA-V9).
// Contre-épreuves : regreffe coupée (T2) ; extension 0.5.2 (T4) ; gestes omis (T4b, T3).
import path from "node:path";
import { creerBibliotheque } from "../../socle/bibliotheque.mjs";
import { effacerNotifications, notifiees } from "../../socle/fenetre.mjs";
import { DEPOT } from "../../socle/hote.mjs";

const NOM = "env64lib";
const SCION = `lepton@library-${NOM}`;
let lib;
const temoin = () => `${lib.clone}/scion/sys/root/src/lib/${NOM}/via4_t2.h`;
const AUCUNE = notifiees(/./, 0, "notification");
const avant = (geste) => async (c) => { await effacerNotifications(c.page); await geste(c); };

const t2 = (programme) => ({
  nom: `T2 ${programme} d'un témoin dans le clone`,
  geste: avant((c) => c.terminal(programme, [temoin()])),
  absence: 5000,
  journal: (c) => [`graft --path ${c.racine}/${temoin()}`],
  fenetre: () => [AUCUNE],
});

export default {
  titre: "D24 — clone retiré, recréé ou supprimé au terminal : contrôle des racines, aucune regreffe refusée",
  source: "doc/devenv/rapports/env-64-extension.md §5.3 (D24 : T2, T4, T4b, T3)",
  preparer: (c) => { lib = creerBibliotheque(c, NOM); },
  etapes: [t2("touch"), t2("rm"), {
    nom: "T4 scion graft-remove --purge",
    geste: avant((c) => c.terminal("scion", ["graft-remove", "--purge", SCION, c.racine])),
    absence: 5000,
    journal: () => [{ args: "seed status --json", code: 1 }],
    compte: () => [{ forme: /^graft --path /, n: 0 }],
    fenetre: () => [AUCUNE],
  }, {
    nom: "T4b clone recréé",
    geste: avant((c) => {
      c.terminal("scion", ["seed-clone", "--seed", path.join(c.racine, "depots/lepton-seed", c.projet), c.racine]);
      c.terminal("scion", ["graft", "--scion", SCION, c.racine]);
    }),
    absence: 5000,
    journal: () => ["seed status --json"],
    compte: () => [{ forme: /^graft --path /, n: 0 }],
    fenetre: () => [AUCUNE],
  }, {
    nom: "T3 clone supprimé à la main",
    geste: avant((c) => c.terminal(path.join(DEPOT, "scripts/supprimer-essai.sh"), [path.join(c.racine, lib.clone)])),
    absence: 5000,
    journal: () => [{ args: "seed status --json", code: 1 }],
    compte: () => [{ forme: /^graft --path /, n: 0 }],
    fenetre: () => [notifiees(`Clone of ${lib.cle} deleted outside lepton`, 1)],
  }],
  contreEpreuve: [
    { reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { des: "T2 rm d'un témoin dans le clone", reglages: { "lepton.autoGraft.enabled": false }, raison: "« graft --path" },
    { vsix: { commit: "c27fc54", version: "0.5.2" }, raison: "/^graft --path /" },
    { omettre: "T4b clone recréé", raison: "« seed status --json » absent" },
    { omettre: "T3 clone supprimé à la main", raison: "Clone of" },
  ],
};
