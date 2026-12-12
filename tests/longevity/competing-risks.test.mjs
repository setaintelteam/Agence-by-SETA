import test from "node:test";
import assert from "node:assert/strict";
import {
  competingRiskProbabilities,
  createSeededRandom,
  simulateSyntheticCohort,
  survivalProbability,
  validateHazards
} from "../../src/longevity/competing-risks.mjs";

test("competing-risk probabilities conserve probability mass", () => {
  const p = competingRiskProbabilities({
    cancerHazardPerYear: 0.006,
    otherHazardPerYear: 0.0094
  });
  assert.ok(Math.abs(p.survival + p.cancerDeath + p.otherDeath - 1) < 1e-12);
  assert.ok(Math.abs(p.cancerDeath + p.otherDeath - p.totalDeath) < 1e-12);
});

test("zero-length interval has no event probability", () => {
  assert.deepEqual(
    competingRiskProbabilities({
      cancerHazardPerYear: 0.01,
      otherHazardPerYear: 0.02,
      intervalYears: 0
    }),
    { survival: 1, cancerDeath: 0, otherDeath: 0, totalDeath: 0 }
  );
});

test("survival arithmetic reproduces the exponential hazard identity", () => {
  const hazard = Math.log(2) / 45;
  assert.ok(Math.abs(survivalProbability({ totalHazardPerYear: hazard, years: 45 }) - 0.5) < 1e-12);
});

test("hazard validation rejects invalid or zero-total hazards", () => {
  assert.throws(() => validateHazards({ cancerHazardPerYear: -1, otherHazardPerYear: 1 }), /non-negative/);
  assert.throws(() => validateHazards({ cancerHazardPerYear: 0, otherHazardPerYear: 0 }), /positive/);
});

test("seeded random generator is deterministic", () => {
  const a = createSeededRandom(5001000);
  const b = createSeededRandom(5001000);
  assert.deepEqual(Array.from({ length: 20 }, a), Array.from({ length: 20 }, b));
});

test("synthetic cohort is reproducible and conserves cohort counts", () => {
  const input = {
    cohortSize: 2500,
    startAge: 40,
    maxAge: 1100,
    seed: 5001000,
    cancerHazardPerYear: 0.006,
    otherHazardPerYear: 0.0094
  };
  const first = simulateSyntheticCohort(input);
  const second = simulateSyntheticCohort(input);
  assert.deepEqual(first, second);
  assert.equal(first.probabilityMassCheck, true);
  assert.equal(first.deaths + first.censoredAtMaxAge, input.cohortSize);
  assert.equal(first.evidenceClass, "synthetic_unvalidated");
});

test("cohort input bounds fail closed", () => {
  assert.throws(() => simulateSyntheticCohort({
    cohortSize: 0,
    cancerHazardPerYear: 0.01,
    otherHazardPerYear: 0.02
  }), /cohortSize/);
  assert.throws(() => simulateSyntheticCohort({
    cohortSize: 10,
    maxAge: 40,
    cancerHazardPerYear: 0.01,
    otherHazardPerYear: 0.02
  }), /maxAge/);
});
