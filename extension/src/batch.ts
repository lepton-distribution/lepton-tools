// Regroupement d'événements et file d'exécution (F2, F3, F4) : un observateur qui appellerait
// lepton à chaque événement saturerait scion (fiche ENV-12, pièges connus).
// Module sans dépendance à l'API de l'éditeur : testé par node:test.
import * as path from "node:path";

/** Accumule des éléments distincts et les livre ensemble `delay()` ms après le dernier ajout. */
export class Batcher<T> {
  private readonly pending = new Set<T>();
  private timer: NodeJS.Timeout | undefined;

  constructor(
    private readonly delay: () => number,
    private readonly fire: (items: T[]) => void | Promise<void>,
  ) {}

  add(item: T): void {
    this.pending.add(item);
    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.timer = setTimeout(() => void this.flush(), this.delay());
  }

  async flush(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
    const items = [...this.pending];
    this.pending.clear();
    if (items.length) {
      await this.fire(items);
    }
  }

  /** Ne garde en attente que les éléments retenus par `keep` (D24 : greffons qui ne sont plus observés). */
  retain(keep: (item: T) => boolean): void {
    for (const item of [...this.pending]) {
      if (!keep(item)) {
        this.pending.delete(item);
      }
    }
    if (!this.pending.size && this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }

  dispose(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.pending.clear();
  }
}

/** Vrai si `p` est l'une des racines ou un chemin sous l'une d'elles. */
export function isUnder(p: string, roots: Iterable<string>): boolean {
  for (const r of roots) {
    if (p === r || p.startsWith(r + "/")) {
      return true;
    }
  }
  return false;
}

/** Chemins d'un lot F2 : racines `scion/` de greffons (clone entier créé ou supprimé : jamais
 *  regreffées, lepton les refuse, D24) et autres chemins (regreffés). */
export function splitRoots(paths: string[], roots: ReadonlySet<string>): { roots: string[]; others: string[] } {
  return { roots: paths.filter((p) => roots.has(p)), others: paths.filter((p) => !roots.has(p)) };
}

/** Greffons dont le clone a été supprimé hors de lepton : racine absente, greffon encore greffé
 *  (`seed status --json`). Racine présente (clone remplacé ou recréé) ou greffon retiré : rien. */
export function deletedClones(roots: string[], exists: (p: string) => boolean,
  grafted: { stem: string; name: string }[]): string[] {
  return roots.filter((r) => !exists(r)).flatMap((r) => grafted.filter((s) => s.stem === r).map((s) => s.name));
}

/** Exécute les tâches une à une, dans l'ordre d'arrivée : jamais deux lepton à la fois sur un rootstock. */
export class SerialQueue {
  private tail: Promise<unknown> = Promise.resolve();

  run<T>(task: () => Promise<T>): Promise<T> {
    const next = this.tail.then(task, task);
    this.tail = next.catch(() => undefined);
    return next;
  }
}

/** Répertoire de `--compile-commands-dir` dans les arguments de clangd (`=DIR` ou argument suivant). */
export function compileCommandsDir(args: unknown): string | undefined {
  if (!Array.isArray(args)) {
    return undefined;
  }
  const opt = "--compile-commands-dir";
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (typeof a !== "string") {
      continue;
    }
    if (a.startsWith(opt + "=")) {
      return a.slice(opt.length + 1) || undefined;
    }
    if (a === opt && typeof args[i + 1] === "string") {
      return args[i + 1];
    }
  }
  return undefined;
}

/** `${workspaceFolder}` (premier dossier) et `${workspaceFolder:<nom>}` développés dans `value`, chemin
 *  normalisé (EP-4 : l'espace cite `${workspaceFolder}/../build/.active`) ; dossier inconnu ou autre
 *  variable : undefined. */
export function expandFolders(value: string, folders: readonly { name: string; fsPath: string }[]): string | undefined {
  let unknown = false;
  const out = value.replace(/\$\{([^}]*)\}/g, (_m, v: string) => {
    const f = v === "workspaceFolder" ? folders[0]
      : v.startsWith("workspaceFolder:") ? folders.find((x) => x.name === v.slice("workspaceFolder:".length))
        : undefined;
    if (!f) {
      unknown = true;
      return "";
    }
    return f.fsPath;
  });
  return unknown ? undefined : path.normalize(out);
}

/** Répertoires de construction (`directory`) d'une base compile_commands.json, sans doublon. */
export function databaseDirectories(text: string): string[] {
  let entries: unknown;
  try {
    entries = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(entries)) {
    return [];
  }
  const dirs = new Set<string>();
  for (const e of entries) {
    if (e && typeof e.directory === "string" && e.directory) {
      dirs.add(e.directory);
    }
  }
  return [...dirs].sort();
}
