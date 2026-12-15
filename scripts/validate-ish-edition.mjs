import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");

const registry = JSON.parse(read("ish/config/engines.json"));
assert.equal(registry.registry_id, "SETA-ISH-ENGINE-REGISTRY-001");
assert.equal(registry.operating_principles.offline_first, true);
assert.equal(registry.operating_principles.secrets_in_repository, false);
const ids = registry.engines.map((engine) => engine.id);
for (const required of ["AGENCE-CORE", "LLM-REGISTRY", "BOOK-OS", "ATLAS", "SETA-CONSOLE", "SETA-ARITHMETIC", "SF-001", "SREEK-OS"]) {
  assert.ok(ids.includes(required), `Missing engine registry entry: ${required}`);
}

for (const path of ["ish/bin/seta", "ish/install.sh"]) {
  const result = spawnSync("sh", ["-n", resolve(root, path)], { encoding: "utf8" });
  assert.equal(result.status, 0, `POSIX shell syntax failed for ${path}: ${result.stderr}`);
}

const cli = read("ish/bin/seta");
for (const command of ["status", "books", "engines", "atlas", "console", "arithmetic", "validate"]) {
  assert.ok(cli.includes(`${command})`), `CLI command missing: ${command}`);
}
assert.ok(read("ish/README.md").includes("iSH"));
assert.ok(read("docs/architecture/ISH-EDITION-001.md").includes("Acceptance criteria"));

console.log(`iSH edition validation passed: ${ids.length} registry entries; POSIX shell syntax valid.`);
