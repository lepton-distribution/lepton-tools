#!/usr/bin/env node
// Lance des scénarios dans VSCodium. Mode d'emploi : README.md.
// Codes : 0 chaque scénario a le verdict attendu ; 1 un écart (verdict, profil réel, <ROOTSTOCK>) ;
// 2 usage, ou arrêt avant le premier scénario.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Arret, ESSAIS, HOTE, LEPTON, pause } from "./socle/hote.mjs";
import { contreEpreuves, jouer } from "./socle/moteur.mjs";
import { creerModele, etatReference, executer, supprimer } from "./socle/rootstock.mjs";
import { releverProfilReel, verifierPort } from "./socle/vscodium.mjs";

const USAGE = `usage : lancer.mjs [--rejeux N] [--contre-epreuve] <scénario>|<grille>|tout ...
        lancer.mjs --liste
  <scénario> : chemin sous scenarios/, sans .mjs (lot6/a4) ; <grille> : répertoire (lot6)
  avec --contre-epreuve, <scénario>#<n> : la seule contre-épreuve n (env69/d36#10)`;
const SCENARIOS = path.join(import.meta.dirname, "scenarios");
const tous = fs.readdirSync(SCENARIOS, { recursive: true }).filter((f) => f.endsWith(".mjs"))
  .map((f) => f.slice(0, -4).split(path.sep).join("/")).sort();

function lireArguments(args) {
  const o = { rejeux: 1, contre: false, liste: false, noms: [], seules: {} };
  while (args.length) {
    const a = args.shift();
    if (a === "--liste") o.liste = true;
    else if (a === "--contre-epreuve") o.contre = true;
    else if (a === "--rejeux") {
      o.rejeux = Number(args.shift());
      if (!Number.isInteger(o.rejeux) || o.rejeux < 1) throw new Arret(USAGE);
    } else if (a.startsWith("-")) throw new Arret(USAGE);
    else {
      const [, base, n] = a.match(/^(.*?)(?:#(\d+))?$/);
      if (n) {
        if (!tous.includes(base)) throw new Arret(`scénario inconnu : ${base}`);
        (o.seules[base] ??= []).push(Number(n));
        if (!o.noms.includes(base)) o.noms.push(base);
        continue;
      }
      const choisis = tous.filter((n) => a === "tout" || n === a || n.startsWith(`${a.replace(/\/$/, "")}/`));
      if (!choisis.length) throw new Arret(`scénario ou grille inconnu : ${a}`);
      o.noms.push(...choisis.filter((n) => !o.noms.includes(n)));
    }
  }
  if (!o.liste && !o.noms.length) throw new Arret(USAGE);
  if (Object.keys(o.seules).length && !o.contre) throw new Arret(USAGE);
  return o;
}

/** Supprime ; un fichier encore écrit par un processus qui se ferme demande un second essai. */
async function nettoyer(...cibles) {
  const presentes = cibles.filter((c) => fs.existsSync(c));
  try {
    supprimer(...presentes);
  } catch {
    await pause(2000);
    supprimer(...presentes.filter((c) => fs.existsSync(c)));
  }
}

async function principal() {
  const o = lireArguments(process.argv.slice(2));
  const charges = [];
  for (const nom of o.liste ? tous : o.noms) {
    const s = (await import(pathToFileURL(path.join(SCENARIOS, `${nom}.mjs`)).href)).default;
    if (o.contre) charges.push(...contreEpreuves(s).map((scenario, i) => ({ nom: `${nom}#${i + 1}`, scenario }))
      .filter((_, i) => !o.seules[nom] || o.seules[nom].includes(i + 1)));
    else charges.push({ nom, scenario: s });
  }
  if (o.liste) {
    for (const { nom, scenario } of charges) console.log(`${nom}\t${scenario.titre}`);
    return 0;
  }

  await verifierPort();                    // avant toute suppression : une autre exécution tient peut-être ses essais
  fs.mkdirSync(ESSAIS, { recursive: true });
  const restes = fs.readdirSync(ESSAIS, { recursive: false }).flatMap((e) => {
    const d = path.join(ESSAIS, e);
    if (!fs.statSync(d).isDirectory()) return [];
    return fs.readdirSync(d).filter((s) => /^modele(-\w+)?$/.test(s) || /^t\d+$/.test(s)).map((s) => path.join(d, s));
  });
  await nettoyer(...restes);

  const t = new Date();
  const horodatage = new Date(t - t.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-");
  const dir = path.join(ESSAIS, horodatage);
  fs.mkdirSync(dir);
  console.log(`exécution : ${dir}`);
  const execution = { date: t.toISOString(), node: process.version, scenarios: [] };
  // modèles créés au premier scénario qui les demande (`modele` du scénario ; défaut : qemu)
  const modeles = new Map();
  const modeleDe = (sorte = "qemu") => {
    if (!modeles.has(sorte)) {
      const m = path.join(dir, sorte === "qemu" ? "modele" : `modele-${sorte}`);
      modeles.set(sorte, m);
      creerModele(m, sorte);
    }
    return modeles.get(sorte);
  };
  const ecrire = () => fs.writeFileSync(path.join(dir, "execution.json"), JSON.stringify(execution, null, 2) + "\n");
  let code = 0;
  try {
    const { version, release } = JSON.parse(fs.readFileSync(HOTE.produit, "utf8"));
    execution.vscodium = [version, release].filter(Boolean).join(".");
    if (!fs.existsSync(LEPTON)) throw new Arret(`lepton introuvable : ${LEPTON}`);
    execution.lepton = executer(LEPTON, ["--version"]).split("\n")[0];
    const avant = { profil: releverProfilReel(), reference: etatReference() };

    fs.writeFileSync(path.join(dir, "synthese.tsv"), "scénario\trejeu\tverdict\tattendu\ttenu\tdurée_s\tcause\n");
    for (let rejeu = 1; rejeu <= o.rejeux; rejeu++) {
      for (const { nom, scenario } of charges) {
        const d = path.join(dir, nom.replace(/[/#]/g, "-") + (o.rejeux > 1 ? `-${String(rejeu).padStart(2, "0")}` : ""));
        const travail = path.join(dir, `t${String(execution.scenarios.length + 1).padStart(2, "0")}`);
        fs.mkdirSync(d);
        const r = await jouer(scenario, d, travail, modeleDe(scenario.modele));
        const cause = (r.erreur ?? r.raisons[0] ?? "").split("\n")[0];
        execution.scenarios.push({ nom, rejeu, verdict: r.verdict, attendu: r.attendu, tenu: r.tenu, duree_s: r.duree_s, cause });
        fs.appendFileSync(path.join(dir, "synthese.tsv"),
          `${nom}\t${rejeu}\t${r.verdict}\t${r.attendu}\t${r.tenu ? "oui" : "NON"}\t${r.duree_s}\t${cause}\n`);
        console.log(`${r.tenu ? "tenu " : "ÉCART"} ${nom} : ${r.verdict}${r.attendu === "conforme" ? "" : ` (attendu : ${r.attendu})`}, ${r.duree_s} s${cause ? ` — ${cause}` : ""}`);
        if (r.tenu) await nettoyer(travail);
        else code = 1;
        ecrire();
      }
    }

    const apres = { profil: releverProfilReel(), reference: etatReference() };
    for (const [cle, quoi] of [["profil", "profil réel de VSCodium"], ["reference", "clones lus de <ROOTSTOCK>"]]) {
      execution[cle] = avant[cle] === apres[cle] ? "identique" : "CHANGÉ";
      fs.writeFileSync(path.join(dir, `${cle}-avant.txt`), avant[cle]);
      fs.writeFileSync(path.join(dir, `${cle}-apres.txt`), apres[cle]);
      console.log(`${quoi} : ${execution[cle]}`);
      if (execution[cle] !== "identique") code = 1;
    }
  } catch (e) {
    execution.erreur = e instanceof Arret ? e.message : e.stack;
    console.error(`arrêt : ${execution.erreur}`);
    code = execution.scenarios.length ? 1 : 2;
  } finally {
    ecrire();
    await nettoyer(...modeles.values());
  }
  return code;
}

process.exitCode = await principal().catch((e) => {
  console.error(e instanceof Arret ? e.message : e.stack);
  return 2;
});
