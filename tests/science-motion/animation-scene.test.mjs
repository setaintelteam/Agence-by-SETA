import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateAnimationScene } from "../../src/science-motion/scene-validator.mjs";

const fixture = JSON.parse(readFileSync(
  new URL("../../examples/science-motion/animation-scene-balanced-ternary-001.json", import.meta.url),
  "utf8"
));

test("balanced-ternary scene fixture passes schema and semantic validation", () => {
  const result = validateAnimationScene(fixture);
  assert.equal(result.valid, true, JSON.stringify(result.errors, null, 2));
  assert.equal(result.stage, "complete");
});

test("scene validator rejects a dangling motion target", () => {
  const invalid = structuredClone(fixture);
  invalid.scenes[0].motions[0].target_visual_id = "missing-visual";
  const result = validateAnimationScene(invalid);
  assert.equal(result.valid, false);
  assert.equal(result.stage, "semantic");
  assert.ok(result.errors.some((error) => error.includes("motion target does not exist")));
});

test("scene validator rejects duplicate visual identifiers", () => {
  const invalid = structuredClone(fixture);
  invalid.scenes[0].visuals.push(structuredClone(invalid.scenes[0].visuals[0]));
  const result = validateAnimationScene(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("duplicate visual_id")));
});

test("scene validator rejects caption timing beyond scene duration", () => {
  const invalid = structuredClone(fixture);
  invalid.scenes[0].captions[0].end_ms = 7000;
  const result = validateAnimationScene(invalid);
  assert.equal(result.valid, false);
  assert.equal(result.stage, "semantic");
});

test("scene validator rejects a mismatch between scene total and target duration", () => {
  const invalid = structuredClone(fixture);
  invalid.profile.target_duration_ms = 13000;
  const result = validateAnimationScene(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("does not equal profile target")));
});
