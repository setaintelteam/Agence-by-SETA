import { spawnSync } from "node:child_process";
import test from "node:test";
import assert from "node:assert/strict";

test("evidence provenance and review registry invariants pass", () => {
  const result = spawnSync(process.execPath, ["scripts/validate-evidence-review-registry.mjs"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /checks passed/);
});
