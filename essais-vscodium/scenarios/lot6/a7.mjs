// Sources : doc/devenv/rapports/env-12-lot4.md §4, n° 4 : `<inconnu/>` sans enregistrer → « erreur lemminx
// seule, sans doublon » ; env-12-lot6.md §9, A7 : « enregistré puis retiré » → conforme.
// L'erreur à la saisie vient de l'extension XML (redhat.vscode-xml, lemminx).
import fs from "node:fs";
import { XML_PROJET } from "../../socle/essai.mjs";
import { enregistrer, ouvrirFichier, ouvrirProblemes, problemes, remplacer } from "../../socle/fenetre.mjs";

const REPERE = '<process max="16" />';
const lire = (c) => fs.readFileSync(`${c.racine}/${XML_PROJET}`, "utf8");

export default {
  titre: "A7 — élément inconnu dans le XML mklepton : erreur à la saisie, à l'enregistrement, puis retirée",
  source: "doc/devenv/rapports/env-12-lot6.md §9, A7 ; env-12-lot4.md §4, n° 4",
  extensions: ["redhat.vscode-xml"],
  etapes: [{
    nom: "<inconnu/>, sans enregistrer",
    geste: async (c) => {
      await ouvrirFichier(c.page, `${c.racine}/${XML_PROJET}`);
      await ouvrirProblemes(c.page);
      await remplacer(c.page, lire(c), REPERE, `<inconnu/>${REPERE}`);
    },
    compte: () => [{ forme: /^check /, n: 0 }],
    instantane: () => [],
    fenetre: () => [{ quoi: "une seule erreur, de l'extension XML", tierce: "XML (lemminx)",
      verifier: async (p) => {
        const l = await problemes(p);
        return l.length === 1 && l[0].gravite === "erreur" && /inconnu.*xml/i.test(l[0].texte);
      } }],
  }, {
    nom: "enregistré",
    geste: (c) => enregistrer(c.page),
    journal: () => [{ args: "check --json", code: 1 }],
    fenetre: () => [{ quoi: "erreur de lepton sur « inconnu »",
      verifier: async (p) => (await problemes(p)).some((l) => l.gravite === "erreur" && /inconnu.*lepton/.test(l.texte)) }],
  }, {
    nom: "retiré et enregistré",
    geste: async (c) => {
      await remplacer(c.page, lire(c), "<inconnu/>", "");
      await enregistrer(c.page);
    },
    journal: () => ["check --json"],
    fenetre: () => [{ quoi: "plus aucune anomalie", verifier: async (p) => (await problemes(p)).length === 0 }],
  }],
  contreEpreuve: [
    { extensions: [], raison: "[extension tierce : XML" },
    { remplacer: { etape: "<inconnu/>, sans enregistrer", geste: async (c) => {
      await ouvrirFichier(c.page, `${c.racine}/${XML_PROJET}`);
      await ouvrirProblemes(c.page);
      await remplacer(c.page, lire(c), REPERE, `<inconnu/>${REPERE}`);
      await enregistrer(c.page);
    } }, raison: "appel(s) /^check /" },
    { des: "enregistré", reglages: { "lepton.diagnostics.enabled": false }, raison: "« check --json » absent" },
    { des: "retiré et enregistré", reglages: { "lepton.diagnostics.enabled": false }, raison: "plus aucune anomalie" },
  ],
};
