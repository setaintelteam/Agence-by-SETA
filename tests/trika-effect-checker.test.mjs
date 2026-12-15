import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import { analyzeEffectGraph } from "../src/trika/effect-checker.mjs";

const mapping = {
  "storage.read": "storage.read",
  "network.send": "network.send",
  "model.infer": "model.infer"
};

test("accepts a pure function with no effects or capabilities", () => {
  const result = analyzeEffectGraph([
    { name: "sum", purity: "pure", effects: [], calls: [], capabilities: [] }
  ], mapping);
  assert.equal(result.valid, true);
  assert.deepEqual(result.inferredEffects.sum, []);
});

test("propagates transitive effects and requires caller declarations and capabilities", () => {
  const result = analyzeEffectGraph([
    { name: "readRecord", purity: "effectful", effects: ["storage.read"], calls: [], capabilities: ["storage.read"] },
    { name: "prepareReport", purity: "effectful", effects: ["storage.read"], calls: ["readRecord"], capabilities: ["storage.read"] }
  ], mapping);
  assert.equal(result.valid, true);
  assert.deepEqual(result.inferredEffects.prepareReport, ["storage.read"]);
});

test("rejects a pure function that calls an effectful function", () => {
  const result = analyzeEffectGraph([
    { name: "send", purity: "effectful", effects: ["network.send"], calls: [], capabilities: ["network.send"] },
    { name: "pretendPure", purity: "pure", effects: ["network.send"], calls: ["send"], capabilities: ["network.send"] }
  ], mapping);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.code === "pure_function_has_effect"));
});

test("rejects omitted transitive effect declarations", () => {
  const result = analyzeEffectGraph([
    { name: "read", purity: "effectful", effects: ["storage.read"], calls: [], capabilities: ["storage.read"] },
    { name: "caller", purity: "effectful", effects: [], calls: ["read"], capabilities: ["storage.read"] }
  ], mapping);
  assert.ok(result.errors.some((error) => error.code === "missing_transitive_effect" && error.function === "caller"));
});

test("rejects missing capability for an inferred effect", () => {
  const result = analyzeEffectGraph([
    { name: "send", purity: "effectful", effects: ["network.send"], calls: [], capabilities: [] }
  ], mapping);
  assert.ok(result.errors.some((error) => error.code === "missing_effect_capability"));
});

test("rejects unknown effects and unmapped effects", () => {
  const unknown = analyzeEffectGraph([
    { name: "unsafe", purity: "effectful", effects: ["host.escape"], calls: [], capabilities: [] }
  ], mapping);
  assert.ok(unknown.errors.some((error) => error.code === "unknown_effect"));
  const unmapped = analyzeEffectGraph([
    { name: "infer", purity: "effectful", effects: ["clock.read"], calls: [], capabilities: ["clock.read"] }
  ], mapping);
  assert.ok(unmapped.errors.some((error) => error.code === "effect_has_no_capability_mapping"));
});

test("rejects unknown callees and duplicate function names", () => {
  const missing = analyzeEffectGraph([
    { name: "caller", purity: "pure", effects: [], calls: ["missing"], capabilities: [] }
  ], mapping);
  assert.ok(missing.errors.some((error) => error.code === "unknown_callee"));
  const duplicate = analyzeEffectGraph([
    { name: "same", purity: "pure", effects: [], calls: [], capabilities: [] },
    { name: "same", purity: "pure", effects: [], calls: [], capabilities: [] }
  ], mapping);
  assert.ok(duplicate.errors.some((error) => error.code === "duplicate_function"));
});

test("rejects malformed function declarations", () => {
  const result = analyzeEffectGraph([{ name: "bad", purity: "pure", effects: "network.send", calls: [], capabilities: [] }], mapping);
  assert.ok(result.errors.some((error) => error.code === "invalid_function_declaration"));
});

const effectGraphFixture = JSON.parse(readFileSync(new URL("../examples/trika/effect-graph-safe-synthetic-0.1.0.json", import.meta.url), "utf8"));
const effectGraphSchema = JSON.parse(readFileSync(new URL("../schemas/trika/effect-graph/0.1.0.schema.json", import.meta.url), "utf8"));
const validateEffectGraphFixture = new Ajv2020({ allErrors: true, strict: true }).compile(effectGraphSchema);

test("TRIKA effect graph fixture validates and passes static analysis", () => {
  assert.equal(validateEffectGraphFixture(effectGraphFixture), true, JSON.stringify(validateEffectGraphFixture.errors));
  const result = analyzeEffectGraph(effectGraphFixture.functions, effectGraphFixture.effect_to_capability);
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.deepEqual(result.inferredEffects.prepare_report, ["storage.read"]);
});

test("TRIKA effect graph schema rejects unknown effect labels and extra authority fields", () => {
  const unknownEffect = {
    ...effectGraphFixture,
    functions: effectGraphFixture.functions.map((fn) => fn.name === "read_record" ? { ...fn, effects: ["host.escape"] } : fn)
  };
  assert.equal(validateEffectGraphFixture(unknownEffect), false);
  assert.equal(validateEffectGraphFixture({ ...effectGraphFixture, privileged: true }), false);
});
