// Greffon projet du rootstock d'essai (EP-1, EP-7, ENV-68 D29) : XML mklepton sorti du projet, import par la palette.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOTSTOCK_REF } from "./hote.mjs";
import { executer, PROJET } from "./rootstock.mjs";

export const ETC = `sys/user/${PROJET}/etc`;
export const XML_PROJET = `${ETC}/mkconf_${PROJET}.xml`;
export const GRAINE = `depots/lepton-seed/${PROJET}/scion/.scion/lepton-graine.json`;
const CLONE = `depots/lepton-project/${PROJET}`;
/** XML de référence importé (EP-7 §6), lu dans <ROOTSTOCK> ; écrit en `~/…` (D29) s'il est sous le dossier personnel. */
const XML_REF = path.join(ROOTSTOCK_REF, "trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml");
export const XML_SAISI = XML_REF.startsWith(os.homedir() + path.sep) ? `~/${path.relative(os.homedir(), XML_REF)}` : XML_REF;

/** Préparation `XMLOUT` d'EP-7 (`doc/espace-projet/rapports/ep-7-lepton/audit.sh`) : XML, `.boot`, `.init` retirés du
 *  greffon projet et du trunk, graine pointée ailleurs ; sinon l'import est refusé (« déjà fourni »). Puis espace
 *  régénéré (EP-1 §6.6, EP-7 §6) : les presets citent l'autre XML, l'import les dit « à régénérer ». */
export function xmlHorsDuProjet(c) {
  const fichiers = ["mkconf_essai.xml", ".boot", ".init"].map((f) => `scion/${ETC}/${f.replace("essai", PROJET)}`);
  executer("git", ["-C", path.join(c.racine, CLONE), "rm", "-q", ...fichiers]);
  c.terminal("scion", ["graft", "--scion", `lepton@project-${PROJET}`, c.racine]);
  const g = path.join(c.racine, GRAINE);
  const d = JSON.parse(fs.readFileSync(g, "utf8"));
  d.mklepton_xml = "sys/user/ailleurs/etc/mkconf_ailleurs.xml";
  fs.writeFileSync(g, JSON.stringify(d, null, 2) + "\n");
  c.lepton("generate");
}

/** Fichiers importés : dans le greffon projet, liés dans le trunk vers lui ; graine pointée sur le XML du projet. */
export function importFait(c) {
  return ["mkconf_essai.xml", ".boot", ".init"].map((f) => f.replace("essai", PROJET)).every((f) => {
    const lien = path.join(c.trunk, ETC, f);
    return fs.existsSync(path.join(c.racine, CLONE, "scion", ETC, f)) && fs.existsSync(lien)
      && fs.lstatSync(lien).isSymbolicLink()
      && fs.realpathSync(lien).startsWith(fs.realpathSync(path.join(c.racine, CLONE)));
  }) && JSON.parse(fs.readFileSync(path.join(c.racine, GRAINE), "utf8")).mklepton_xml === XML_PROJET;
}

/** Liens cassés du trunk. */
export const liensCasses = (c) => Number(executer("sh", ["-c", "find -L trunk -type l | wc -l"], { cwd: c.racine }).trim());
