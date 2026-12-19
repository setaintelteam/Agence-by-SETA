import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRsuState, applyRsuTransition, replayRsuTransitions } from "../src/ralm/rsu-state-engine.mjs";

const packet = JSON.parse(readFileSync(new URL("../examples/ralm/semantic-packet-synthetic-1.0.0.json", import.meta.url), "utf8"));
const base = () => createRsuState(packet);

function event(overrides = {}) {
  return {
    event_id: "event:001",
    expected_revision: 0,
    scope_type: "simulation",
    scope_id: "sprint-023-demo",
    unit_id: "unit:alpha",
    operation: "feature-delta",
    delta: [1, -2, 3],
    ...overrides
  };
}

test("packet creates a normalized revision-zero RSU state without mutating input", () => {
  const before = structuredClone(packet);
  const state = base();
  assert.equal(state.state_version, "1.0.0");
  assert.equal(state.revision, 0);
  assert.deepEqual(packet, before);
  assert.ok(state.units[0].phase_radians >= -Math.PI && state.units[0].phase_radians <= Math.PI);
});

test("feature transition updates only the selected unit and increments revision", () => {
  const state = base();
  const next = applyRsuTransition(state, event());
  assert.deepEqual(next.units[0].features, [101, 198, 303]);
  assert.deepEqual(next.units[1], state.units[1]);
  assert.equal(next.revision, 1);
  assert.equal(state.revision, 0);
  assert.equal(next.provenance.transformation_id, "rsu-transition:event:001");
});

test("phase shift wraps into the normalized interval", () => {
  const state = base();
  const next = applyRsuTransition(state, event({ operation: "phase-shift", delta_radians: 10, delta: undefined }));
  assert.ok(next.units[0].phase_radians >= -Math.PI && next.units[0].phase_radians <= Math.PI);
});

test("frequency and confidence transitions apply bounded updates", () => {
  const state = base();
  const frequency = applyRsuTransition(state, event({ operation: "frequency-scale", factor: 2, delta: undefined }));
  assert.equal(frequency.units[0].frequency_hz, 880);
  const confidence = applyRsuTransition(state, event({ operation: "confidence-delta", delta_micros: 1000, delta: undefined }));
  assert.equal(confidence.units[0].confidence_micros, 901000);
});

test("scope and revision conflicts fail closed", () => {
  const state = base();
  assert.throws(() => applyRsuTransition(state, event({ scope_id: "other" })), (error) => error.code === "SCOPE_MISMATCH");
  assert.throws(() => applyRsuTransition(state, event({ expected_revision: 2 })), (error) => error.code === "REVISION_CONFLICT");
});

test("unknown units, unsupported operations and malformed dimensions are rejected", () => {
  const state = base();
  assert.throws(() => applyRsuTransition(state, event({ unit_id: "unit:missing" })), (error) => error.code === "UNKNOWN_UNIT");
  assert.throws(() => applyRsuTransition(state, event({ operation: "execute-code" })), (error) => error.code === "UNSUPPORTED_OPERATION");
  assert.throws(() => applyRsuTransition(state, event({ delta: [1] })), /dimension mismatch/);
});

test("out-of-range updates do not mutate the original state", () => {
  const state = base();
  assert.throws(() => applyRsuTransition(state, event({ delta: [2_000_000, 0, 0] })), (error) => error.code === "VALUE_OUT_OF_RANGE");
  assert.equal(state.revision, 0);
  assert.equal(state.units[0].features[0], 100);
});

test("transition replay is deterministic for a fixed ordered event sequence", () => {
  const state = base();
  const events = [
    event(),
    event({ event_id: "event:002", expected_revision: 1, operation: "phase-shift", delta_radians: 0.5, delta: undefined })
  ];
  assert.deepEqual(replayRsuTransitions(state, events), replayRsuTransitions(state, events));
});
