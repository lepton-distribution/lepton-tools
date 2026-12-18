// Joue un scénario et calcule son verdict. Forme d'un scénario : README.md.
// Verdicts : conforme ; échec (une preuve manque ou est en trop) ; enveloppe contournée (des appels de
// lepton échappent au journal : les preuves du journal ne valent rien) ; erreur (pas de verdict).
import fs from "node:fs";
import path from "node:path";
import { Arret, attendre, DEPOT, LEPTON, lireSiPresent, pause } from "./hote.mjs";
import { configurer, construire, copierModele, ecarts, executer, instantane, PROJET } from "./rootstock.mjs";
import { suivreDebogueurs } from "./processus.mjs";
import { canalLepton, creerProfil, ouvrir, recenserLangues, regler } from "./vscodium.mjs";

const DELAI_PREUVE = 20000;    // attente de chaque ligne du journal et de chaque texte
const OBSERVATEUR = /^(Watching \d+ scion|Observation de \d+ greffon)/m;     // anglais, ou pack français
const CALME = 3000;            // fin des appels : aucun en cours, aucune ligne nouvelle depuis CALME

/** Le scénario, rendu défectueux par chacune de ses contre-épreuves (PA-V3, T2 ; PA-V6) : il doit échouer, à
 *  l'étape visée s'il y en a une. Formes : README.md. */
export function contreEpreuves(s) {
  const liste = [s.contreEpreuve ?? []].flat();
  if (!liste.length) throw new Arret(`aucune contre-épreuve déclarée : ${s.titre}`);
  return liste.map((c) => {
    const visee = c.omettre ?? c.des ?? c.remplacer?.etape;
    if (visee && !s.etapes.some((e) => e.nom === visee)) throw new Arret(`étape visée inconnue : ${visee}`);
    return { ...s, titre: `${s.titre} — contre-épreuve`, attendu: c.attendu ?? "échec", raison: c.raison, visee, vsix: c.vsix,
      omettre: c.omettre, remplacer: c.remplacer, langue: c.langue ?? s.langue, extensions: c.extensions ?? s.extensions,
      reglages: c.des ? s.reglages : { ...s.reglages, ...c.reglages },
      couper: c.des && { etape: c.des, reglages: c.reglages } };
  });
}

/** Appels lus dans le journal de l'enveloppe. */
function lireJournal(fichier) {
  return lireSiPresent(fichier).split("\n").filter(Boolean).map((l) => {
    const [, ms, quoi, pid, code, args] = /^(\d+) (début|fin) (\d+) (\S+) ?(.*)$/.exec(l) ?? [];
    if (!ms) throw new Arret(`ligne du journal illisible : ${l}`);
    return { ms: Number(ms), quoi, pid, code, args };
  });
}

const vivant = (pid) => {
  try { process.kill(Number(pid), 0); return true; } catch { return false; }
};

/** Un appel commencé, sans fin au journal, dont le processus vit encore. Un contrôle à la saisie dépassé est
 *  interrompu par l'extension : son appel n'a pas de fin. */
const appelEnCours = (l) => l.some((a) => a.quoi === "début" && vivant(a.pid)
  && !l.some((b) => b.quoi === "fin" && b.pid === a.pid));

// contrôle à la saisie : seul appel que l'extension ne note pas au canal (extension/src/diagnostics.ts)
const HORS_CANAL = /^check --json --stdin /;

/** Appels que l'extension dit avoir faits (canal « Lepton » : `$ <exécutable> <arguments>    (<cwd>)`). */
const appelsDuCanal = (profil) => canalLepton(profil).split("\n").filter((l) => /^\$ .* {4}\(.*\)$/.test(l));

/** Joue `scenario` : pièces dans `dir` ; profil et rootstock dans `travail` (chemin court : SOCKET_MAX). */
export async function jouer(scenario, dir, travail, modele) {
  const racine = path.join(travail, "rootstock");
  const profil = path.join(travail, "p");
  const enveloppe = path.join(travail, "lepton-journal.sh");
  const journal = path.join(travail, "appels.log");
  const raisons = [];
  const etapes = [];
  const debut = Date.now();
  let vscodium, page, erreur, extension, contournee = false, survivants = [];
  const debogueurs = suivreDebogueurs(() => vscodium?.pid);

  const appelsFinis = () => attendre("fin des appels de lepton", async () => {
    const l = lireJournal(journal);
    if (appelEnCours(l)) return false;
    await pause(CALME);
    return lireJournal(journal).length === l.length;
  }, 60000);

  try {
    fs.mkdirSync(travail, { recursive: true });
    copierModele(modele, racine);
    fs.copyFileSync(path.join(DEPOT, "essais-vscodium/outils/lepton-journal.sh"), enveloppe);
    fs.chmodSync(enveloppe, 0o755);
    fs.symlinkSync(LEPTON, path.join(travail, "lepton-reel"));
    const ctx = {
      racine, profil, travail, enveloppe, projet: PROJET, trunk: path.join(racine, "trunk"),
      clone: `depots/lepton-project/${PROJET}/scion`,
      /** Geste fait au terminal dans l'essai d'origine : vrai lepton, hors du journal de l'extension. */
      lepton: (...args) => executer(LEPTON, args, { cwd: racine }),
      /** Autre geste au terminal, dans `cwd` (relatif au rootstock). */
      terminal: (programme, args, cwd = ".") => executer(programme, args, { cwd: path.join(racine, cwd) }),
      configurer: (preset) => configurer(racine, preset),
      construire: (preset) => construire(racine, preset),
      canal: () => canalLepton(profil),
      appels: () => lireJournal(journal),
      debogueurs: debogueurs.vivants,
    };
    await scenario.preparer?.(ctx);

    // leptonPath : autre forme du même chemin (D23 : `~/…`) ; la garde de l'enveloppe en juge
    const leptonPath = scenario.leptonPath?.(enveloppe) ?? enveloppe;
    extension = creerProfil(profil, { ...scenario, reglages: { "lepton.path": leptonPath, ...scenario.reglages } });

    if (scenario.langue) await recenserLangues(profil, path.join(dir, "vscodium.log"));
    vscodium = await ouvrir(profil, path.join(racine, `${PROJET}.code-workspace`), path.join(dir, "vscodium.log"),
      scenario.langue);
    page = ctx.page = vscodium.page;
    // avant que l'observateur soit posé, un geste dans le trunk passe inaperçu (H7)
    ctx.observateurPose = () => OBSERVATEUR.test(canalLepton(profil));
    if (!scenario.sansAttendre) {
      await attendre("observateur de l'extension posé (canal « Lepton »)", ctx.observateurPose, 60000);
      await appelsFinis();
    }

    for (const [i, etape] of scenario.etapes.entries()) {
      const prefixe = path.join(dir, `etape-${i + 1}`);
      if (scenario.couper?.etape === etape.nom) {
        for (const [cle, valeur] of Object.entries(scenario.couper.reglages)) regler(profil, cle, valeur);
        await pause(CALME);                // relecture du settings.json, puis réaction de l'extension
        await appelsFinis();
      }
      const avant = etape.instantane && instantane(racine, `${prefixe}-avant.tsv`);
      const deja = lireJournal(journal).length;
      const dejaCanal = etape.canalDepuisOuverture ? 0 : canalLepton(profil).length;
      const r = { nom: etape.nom, preuves: 0, manquees: 0 };
      etapes.push(r);
      const constater = (ok, raison) => { r.preuves++; if (!ok) { r.manquees++; raisons.push(`${etape.nom} : ${raison}`); } };
      if (scenario.remplacer?.etape === etape.nom) await scenario.remplacer.geste(ctx);
      else if (scenario.omettre !== etape.nom) await etape.geste(ctx);
      // absence attendue (PA-V9) : observée `absence` ms après le geste, puis jusqu'au calme
      if (etape.absence) {
        r.absence_ms = etape.absence;
        await pause(etape.absence);
      }
      // fenêtre : les présences se guettent dès la fin du geste (message bref de la barre d'état,
      // notification) ; les absences et les preuves calculées se
      // jugent après la fin des appels
      const fenetre = etape.fenetre?.(ctx) ?? [];
      const voir = ({ cible, verifier, present = true, delai = DELAI_PREUVE }) => (verifier
        ? attendre("preuve calculée", () => verifier(page), delai)
        : cible(page).first().waitFor({ state: present ? "visible" : "hidden", timeout: delai })
      ).then(() => true, () => false);
      const tiers = (f) => (f.tierce ? `[extension tierce : ${f.tierce}] ` : "");
      const vus = fenetre.filter((f) => f.present !== false && !f.verifier).map((f) => [f, voir(f)]);

      // journal : appels attendus, dans l'ordre, terminés avec le code attendu (0 par défaut)
      let rang = deja - 1;
      for (const attendu of etape.journal?.(ctx) ?? []) {
        const { args, code = 0 } = attendu.args ? attendu : { args: attendu };
        const trouve = await attendre(args, () => {
          const n = lireJournal(journal).findIndex((a, k) => k > rang && a.quoi === "fin"
            && (args instanceof RegExp ? args.test(a.args) : a.args === args));
          return n >= 0 && { n };
        }, DELAI_PREUVE).catch(() => null);
        if (trouve) rang = trouve.n;
        const obtenu = trouve && lireJournal(journal)[trouve.n].code;
        constater(trouve && Number(obtenu) === code, trouve
          ? `journal : « ${args} » : code ${obtenu}, attendu ${code}` : `journal : « ${args} » absent`);
      }
      for (const texte of etape.canal?.(ctx) ?? []) {
        const la = () => {
          const suite = canalLepton(profil).slice(dejaCanal);
          return texte instanceof RegExp ? texte.test(suite) : suite.includes(texte);
        };
        constater(await attendre("canal", la, DELAI_PREUVE).catch(() => false), `canal : absent : « ${texte} »`);
      }
      await appelsFinis();
      // nombre d'appels d'une forme, une fois le calme revenu ; zéro compris
      for (const { forme, n } of etape.compte?.(ctx) ?? []) {
        const obtenus = lireJournal(journal).slice(deja).filter((a) => a.quoi === "début" && forme.test(a.args));
        constater(obtenus.length === n, `journal : ${obtenus.length} appel(s) ${forme}, attendu ${n}`);
      }
      for (const [f, vu] of vus) constater(await vu, `fenêtre : ${tiers(f)}absent : ${f.quoi}`);
      for (const f of fenetre.filter((x) => x.verifier)) constater(await voir(f), `fenêtre : ${tiers(f)}non vérifié : ${f.quoi}`);
      for (const f of fenetre.filter((x) => x.present === false)) {
        constater(await voir(f), `fenêtre : ${tiers(f)}présent : ${f.quoi}`);
      }
      // instantané : exactement ces écarts, rien d'autre
      if (avant) {
        const attendus = etape.instantane(ctx);
        const obtenus = ecarts(avant, instantane(racine, `${prefixe}-apres.tsv`));
        fs.writeFileSync(`${prefixe}-ecarts.tsv`, obtenus.join("\n") + "\n");
        for (const l of attendus) constater(obtenus.includes(l), `instantané : attendu et absent : ${l}`);
        for (const l of obtenus) if (!attendus.includes(l)) constater(false, `instantané : en trop : ${l}`);
      }
      await page.screenshot({ path: `${prefixe}.png` });
      debogueurs.vivants();              // filiation à relever avant la fermeture : elle se perd ensuite
      if (!r.preuves) throw new Arret(`étape sans preuve : ${etape.nom}`);
      if (raisons.length) break;       // les étapes suivantes partiraient d'un état faux
    }
    if (!etapes.length) throw new Arret("scénario sans étape");
  } catch (e) {
    erreur = e instanceof Arret ? e.message : e.stack;
    await page?.screenshot({ path: path.join(dir, "erreur.png") }).catch(() => {});
  } finally {
    try { debogueurs.vivants(); } catch (e) { erreur ??= e.message; }       // sans empêcher la fermeture
    await vscodium?.fermer().catch((e) => { erreur ??= `fermeture : ${e.message}`; });
    survivants = await debogueurs.arreterRestants().catch((e) => { erreur ??= e.message; return []; });
    raisons.push(...survivants.map((p) => `processus de débogage resté après la fermeture, arrêté : ${p}`));
  }

  // garde de l'enveloppe : tout appel annoncé par l'extension doit être dans le journal. Sans elle, un
  // lepton.path perdu ferait taire le journal, et une absence d'appel passerait pour prouvée.
  let appels = [];
  try {
    appels = lireJournal(journal);
    const annonces = appelsDuCanal(profil);
    const ailleurs = annonces.filter((l) => !l.startsWith(`$ ${enveloppe} `));
    const notes = appels.filter((a) => a.quoi === "début" && !HORS_CANAL.test(a.args)).length;
    contournee = Boolean(vscodium) && (ailleurs.length > 0 || annonces.length !== notes || !notes);
    if (contournee) {
      raisons.push(`enveloppe : ${annonces.length} appel(s) dans le canal, ${notes} dans le journal`,
        ...ailleurs.slice(0, 3).map((l) => `enveloppe : appel hors enveloppe : ${l}`));
    }
    fs.writeFileSync(path.join(dir, "canal-lepton.log"), canalLepton(profil));
    if (fs.existsSync(journal)) fs.copyFileSync(journal, path.join(dir, "appels.log"));
  } catch (e) {
    erreur ??= e.message;
  }
  const verdict = erreur ? "erreur" : contournee ? "enveloppe contournée" : raisons.length ? "échec" : "conforme";
  // un échec attendu doit l'être pour la raison attendue, à l'étape visée
  const attendu = scenario.attendu ?? "conforme";
  const bonneRaison = !scenario.raison || raisons.some((r) => r.includes(scenario.raison)
    && (!scenario.visee || r.startsWith(`${scenario.visee} : `)));
  const resultat = {
    titre: scenario.titre, source: scenario.source, verdict, attendu,
    tenu: verdict === attendu && bonneRaison && !survivants.length,
    raisonAttendue: scenario.raison, visee: scenario.visee, raisons, erreur,
    duree_s: (Date.now() - debut) / 1000, travail, extension, reglages: scenario.reglages, etapes,
    journal: appels.filter((a) => a.quoi === "fin").map((a) => `${a.code} ${a.args}`),
  };
  fs.writeFileSync(path.join(dir, "resultat.json"), JSON.stringify(resultat, null, 2) + "\n");
  return resultat;
}
