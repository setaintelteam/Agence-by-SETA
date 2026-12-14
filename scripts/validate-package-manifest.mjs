import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const packagePath = resolve(root, "package.json");
const lockPath = resolve(root, "package-lock.json");
const raw = readFileSync(packagePath, "utf8");
const manifest = JSON.parse(raw);
assert.ok(existsSync(lockPath), "package-lock.json must exist for reproducible installs");
const lock = JSON.parse(readFileSync(lockPath, "utf8"));
assert.equal(lock.lockfileVersion, 3, "package-lock.json must use lockfile version 3");
assert.equal(lock.name, manifest.name, "lockfile package name must match package.json");
assert.equal(lock.version, manifest.version, "lockfile package version must match package.json");
assert.deepEqual(lock.packages?.[""]?.devDependencies, manifest.devDependencies, "lockfile direct devDependencies must match package.json");
assert.equal(lock.packages?.[""]?.engines?.node, manifest.engines.node, "lockfile Node engine must match package.json");
for (const name of Object.keys(manifest.devDependencies ?? {})) {
  assert.ok(lock.packages?.[`node_modules/${name}`], `lockfile is missing direct dependency: ${name}`);
}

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

console.log("Package manifest and npm lockfile agree; Node engine, module mode, script targets and exact devDependency pins are valid.");
