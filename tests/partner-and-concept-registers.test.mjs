import { spawnSync } from "node:child_process";
import test from "node:test";
import assert from "node:assert/strict";

test("partner and research concept register invariants pass", () => {
  const result = spawnSync(process.execPath, ["scripts/validate-partner-and-concept-registers.mjs"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /checks passed/);
});
