import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const packagePath = resolve(root, "package.json");
const raw = readFileSync(packagePath, "utf8");
const manifest = JSON.parse(raw);

assert.equal(manifest.private, true, "package must remain private");
assert.equal(manifest.type, "module", "repository runtime expects ES modules");
assert.match(manifest.engines?.node ?? "", /^>=20$/, "Node.js engine must be declared as >=20");

for (const [name, command] of Object.entries(manifest.scripts ?? {})) {
  const matches = [...command.matchAll(/\bnode\s+(?:--[\w-]+\s+)*([\w./-]+\.mjs)\b/g)];
  for (const match of matches) {
    const target = resolve(root, match[1]);
    assert.ok(existsSync(target), `script "${name}" references missing file: ${match[1]}`);
  }
}

for (const [name, version] of Object.entries(manifest.devDependencies ?? {})) {
  assert.match(version, /^\d+\.\d+\.\d+$/, `devDependency "${name}" must be exactly pinned`);
}

console.log("Package manifest parses; Node engine, module mode, script targets and exact devDependency pins are valid.");
