// Processus de débogage (adaptateur, gdb, QEMU) lancés par la fenêtre d'essai. La ligne de commande de gdb ne
// porte aucun chemin d'essai : seule la filiation depuis le VSCodium lancé ici les distingue (VIA-3).
import { attendre } from "./hote.mjs";
import { executer } from "./rootstock.mjs";

const DEBOGUEUR = /qemu-system|gdb|debugadapter\.js|openocd/;

/** Table pid → { parent, commande } de l'hôte. */
const lister = () => new Map(executer("ps", ["-axww", "-o", "pid=,ppid=,command="], { maxBuffer: 1 << 26 })
  .split("\n").map((l) => /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(l)).filter(Boolean)
  .map(([, pid, parent, commande]) => [Number(pid), { parent: Number(parent), commande }]));

/** Suit les processus de débogage descendants de `racine()` ; un processus vu reste suivi une fois orphelin. */
export function suivreDebogueurs(racine) {
  const vus = new Map();
  const vivants = () => {
    const table = lister();
    const descend = (pid) => {
      for (let p = pid; p > 1 && table.has(p); p = table.get(p).parent) if (p === racine()) return true;
      return false;
    };
    for (const [pid, { commande }] of table) {
      if (DEBOGUEUR.test(commande) && descend(pid)) vus.set(pid, commande);
    }
    // même pid et même commande : un pid réattribué n'est pas le nôtre
    return [...vus].filter(([pid, commande]) => table.get(pid)?.commande === commande)
      .map(([pid, commande]) => ({ pid, commande }));
  };
  /** Après la fermeture : laisse le temps de sortir, puis arrête les restants et les rend. */
  const arreterRestants = async () => {
    if (!vus.size) return [];
    await attendre("sortie des processus de débogage", () => !vivants().length, 10000, 500).catch(() => {});
    return vivants().map(({ pid, commande }) => {
      try { process.kill(pid, "SIGKILL"); } catch { /* sorti entre-temps */ }
      return `${pid} ${commande}`;
    });
  };
  return { vivants, arreterRestants };
}
