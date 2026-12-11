// Cohérence du paquet : commandes déclarées enregistrées par le code ; `.vsix` versionné de la version
// courante, seul dans dist/ (installé par scripts/install-vscodium.sh, décision du 2026-10-27).
import * as assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = join(__dirname, "..", "..");            // out/test → extension/
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

test("toute commande de package.json est enregistrée dans src/", () => {
  const sources = readdirSync(join(root, "src")).filter((n) => n.endsWith(".ts"))
    .map((n) => readFileSync(join(root, "src", n), "utf8")).join("\n");
  const declared: string[] = pkg.contributes.commands.map((c: { command: string }) => c.command);
  assert.ok(declared.length > 20);
  assert.deepEqual(declared.filter((id) => !sources.includes(`"${id}"`)), []);
});

test("dist/ : un seul .vsix, celui de la version de package.json", () => {
  assert.deepEqual(readdirSync(join(root, "dist")).filter((n) => n.endsWith(".vsix")),
    [`${pkg.name}-${pkg.version}.vsix`]);
});

test("lepton.probeSerial déclaré (H14, EP-9) : chaîne, portée window, motif de lepton generate", () => {
  // Surcharge de sonde lue par `lepton generate` dans le fichier d'espace seulement (PA-E12 (4)) :
  // portée window (utilisateur et espace, jamais par dossier : pas de .vscode/ dans le trunk).
  const r = pkg.contributes.configuration.properties["lepton.probeSerial"];
  assert.ok(r, "lepton.probeSerial absent de contributes.configuration");
  assert.equal(r.type, "string");
  assert.equal(r.default, "");
  assert.equal(r.scope, "window");
  // _PROBE_SERIAL de lepton/generate.py (^[^\s"'\\]+$), vide admis (aucune surcharge).
  const generate = readFileSync(join(root, "..", "lepton", "generate.py"), "utf8");
  const motif = /_PROBE_SERIAL = re\.compile\(r"""(.*)"""\)/.exec(generate);
  assert.ok(motif, "_PROBE_SERIAL introuvable dans lepton/generate.py");
  assert.equal(r.pattern, motif[1].replace("]+$", "]*$"));
  assert.ok(r.patternErrorMessage);
  const re = new RegExp(r.pattern);
  for (const ok of ["", "066DFF575251717867114355", "0670FF3632"]) assert.ok(re.test(ok), ok);
  for (const ko of ["a b", "a\"b", "a'b", "a\\b"]) assert.ok(!re.test(ko), ko);
});
