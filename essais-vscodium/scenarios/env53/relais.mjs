// Source : doc/devenv/rapports/env-53-debian.md §5.3 et doc/devenv/consignes/env-53-debian.md §9.3 (relais des
// messages de scion, VM) : ajout de la famille stm32f7xx (clones F7 déjà présents : rien n'est réextrait), retrait
// en gardant le clone, puis ajout d'une origine absente → notifications « … — terminé », « … — terminé », puis
// « … — échec (code 2) … → corriger la cause signalée par scion, puis relancer », **sans aucune ligne `scion:`** ;
// dans le canal, 3 + 3 + 2 lignes `scion: `. Origine F7 : `file://` de <ROOTSTOCK> au lieu de GitHub (modèle « f7 »,
// PA-V9) ; le nombre de feuilles n'est pas exigé.
// Contre-épreuves : gestes omis.
import { ORIGINE_F7 } from "../../socle/rootstock.mjs";
import { choisir, commande, confirmer, effacerNotifications, notifiees, saisir } from "../../socle/fenetre.mjs";

const F7 = "stm32f7xx";
const URL_F7 = ORIGINE_F7.replace(/@master$/, "");
let canalAvant = 0;

/** Lignes `scion: ` du bloc de canal de la commande `lepton <debut>…`, jusqu'à son « → code ». */
const lignesScion = (c, debut) => {
  const t = c.canal().slice(canalAvant);
  const i = t.search(new RegExp(`^\\$ \\S+ ${debut}`, "m"));
  if (i < 0) return -1;
  const bloc = t.slice(i, t.indexOf("→ code", i));
  return (bloc.match(/^scion: /gm) ?? []).length;
};
const canalScion = (c, debut, n) => ({ quoi: `canal : ${n} lignes « scion: » pour « ${debut} »`,
  verifier: () => lignesScion(c, debut) === n });
const SANS_SCION = notifiees(/scion: /, 0, "notification contenant « scion: »");
const avant = (geste) => async (c) => {
  await effacerNotifications(c.page);
  canalAvant = c.canal().length;
  await geste(c);
};
async function ajouter(c, nom, origine, type) {
  await commande(c.page, "Lepton: add a scion to the seed");
  await saisir(c.page, "Scion name", nom);
  await saisir(c.page, "Origin", origine);
  await choisir(c.page, type);
  await saisir(c.page, "Version", "master");
  await saisir(c.page, "Path of the scion in the repository", "");
}
const absente = (c) => `file://localhost${c.travail}/env-53-absent.git`;

export default {
  titre: "Relais des messages de scion : dans le canal, jamais dans la notification",
  source: "doc/devenv/rapports/env-53-debian.md §5.3 ; doc/devenv/consignes/env-53-debian.md §9.3",
  modele: "f7",
  etapes: [{
    nom: "ajout de la famille F7",
    geste: avant((c) => ajouter(c, F7, URL_F7, "famille")),
    journal: () => [`seed add ${F7} ${URL_F7} --type famille --version master`],
    fenetre: (c) => [notifiees(`add ${F7} — done`, 1), SANS_SCION, canalScion(c, `seed add ${F7}`, 3)],
  }, {
    nom: "retrait, clone gardé",
    geste: avant(async (c) => {
      await commande(c.page, "Lepton: remove a scion from the seed");
      await choisir(c.page, F7);
      await choisir(c.page, "keep the clone");
      await confirmer(c.page, `Remove ${F7} from the seed?`, "Remove");
    }),
    journal: () => ["seed status --json", `seed remove ${F7}`],
    fenetre: (c) => [notifiees(`remove ${F7} — done`, 1), SANS_SCION, canalScion(c, `seed remove ${F7}`, 3)],
  }, {
    nom: "ajout d'une origine absente",
    geste: avant((c) => ajouter(c, "absent", absente(c), "bibliotheque")),
    journal: (c) => [{ args: `seed add absent ${absente(c)} --type bibliotheque --version master`, code: 2 }],
    fenetre: (c) => [
      notifiees(/add absent — failed \(code 2\).*corriger la cause signalée par scion, puis relancer/, 1),
      SANS_SCION, canalScion(c, "seed add absent", 2)],
  }],
  contreEpreuve: [
    { omettre: "ajout de la famille F7", raison: "« seed add" },
    { omettre: "retrait, clone gardé", raison: "« seed remove" },
    { omettre: "ajout d'une origine absente", raison: "« seed add absent" },
  ],
};
