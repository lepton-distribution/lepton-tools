// Sources : doc/espace-projet/rapports/ep-1-type-projet.md §6.6 : `lepton.seedMkconfImport` → « XML, .boot, .init
// copiés ; regreffe automatique de l'extension par le champ stem, graft --path … » ; `lepton.generate` →
// « LEPTON_MKCONF = XML du projet, rappel de commit du greffon projet » ; doc/devenv/rapports/env-68-lepton.md §4.5,
// D29 : chemin saisi en `~/…` (le message d'erreur d'alors est caduc : ordre des essais fautif, H16).
// Préparation `XMLOUT` d'EP-7 : XML sorti du greffon projet (sinon l'import est refusé), espace régénéré : les
// presets citent un autre XML, comme en EP-1 (celui du noyau), et `generate` les ramène au XML du projet.
// Contre-épreuves : gestes omis.
import fs from "node:fs";
import path from "node:path";
import { commande, notifiees, saisir } from "../../socle/fenetre.mjs";
import { importFait, XML_PROJET, XML_SAISI, xmlHorsDuProjet } from "../../socle/projet.mjs";

const NOM_XML = path.basename(XML_SAISI);
const presets = (c) => fs.readFileSync(path.join(c.trunk, "CMakeUserPresets.json"), "utf8");

export default {
  titre: "Import d'un XML de référence (chemin ~/…) dans le greffon projet, puis generate",
  source: "doc/espace-projet/rapports/ep-1-type-projet.md §6.6 ; doc/devenv/rapports/env-68-lepton.md §4.5 (D29)",
  preparer: xmlHorsDuProjet,
  etapes: [{
    nom: "import par la palette, chemin en ~/",
    geste: async (c) => {
      await commande(c.page, "Lepton: import a reference mklepton XML into the project scion");
      await saisir(c.page, "Reference mklepton XML to import", XML_SAISI);
    },
    journal: () => [`seed mkconf import ${XML_SAISI}`, /^graft --path .*\/depots\/lepton-project\//],
    fenetre: (c) => [
      { quoi: "XML, .boot, .init dans le greffon projet, liés dans le trunk ; graine sur le XML du projet",
        verifier: () => importFait(c) },
      notifiees(`import ${NOM_XML} — done`, 1),
    ],
  }, {
    nom: "generate par la palette",
    geste: (c) => commande(c.page, "Lepton: generate presets and workspace"),
    journal: () => ["generate"],
    canal: () => [/greffon projet modifié, non commité/],
    fenetre: (c) => [{ quoi: `LEPTON_MKCONF = ${XML_PROJET} dans les presets`,
      verifier: () => presets(c).includes(`"LEPTON_MKCONF": "${XML_PROJET}"`) }],
  }],
  contreEpreuve: [
    { omettre: "import par la palette, chemin en ~/", raison: "« seed mkconf import" },
    { omettre: "generate par la palette", raison: "« generate » absent" },
  ],
};
