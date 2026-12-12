import test from "node:test";
import assert from "node:assert/strict";
import { createSeededRandom, sampleBinomial, simulateCellClone } from "../../src/longevity/cellular-cancer-toy.mjs";

const base = {
  initialNormalCells: 250,
  steps: 12,
  seed: 77,
  transformationProbabilityPerNormalCellPerStep: 0.01,
  alteredClearanceHazardPerYear: 0.2,
  malignantEscapeHazardPerYear: 0.05,
  malignantBirthProbabilityPerStep: 0.1,
  malignantImmuneClearanceProbabilityPerStep: 0.15,
  cellCapacity: 500
};

test("seeded random generator is reproducible and bounded", () => {
  const a = createSeededRandom(19);
  const b = createSeededRandom(19);
  for (let i = 0; i < 20; i += 1) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test("binomial sampler respects edge probabilities", () => {
  const random = createSeededRandom(1);
  assert.equal(sampleBinomial(20, 0, random), 0);
  assert.equal(sampleBinomial(20, 1, random), 20);
});

test("cell state counts stay nonnegative and within capacity", () => {
  const result = simulateCellClone(base);
  assert.equal(result.evidenceClass, "synthetic_unvalidated");
  assert.equal(result.invariants.nonNegativeCounts, true);
  assert.equal(result.invariants.capacityRespected, true);
  for (const row of result.history) {
    assert.ok(row.normalCells >= 0 && row.alteredCells >= 0 && row.malignantCells >= 0);
    assert.ok(row.totalCells <= base.cellCapacity);
  }
});

test("same seed and parameters reproduce identical output", () => {
  assert.deepEqual(simulateCellClone(base), simulateCellClone(base));
});

test("no transformation or malignant starting cells means no malignant clone", () => {
  const result = simulateCellClone({
    ...base,
    transformationProbabilityPerNormalCellPerStep: 0,
    initialAlteredCells: 0,
    initialMalignantCells: 0
  });
  assert.equal(result.malignantCloneEverObserved, false);
  assert.equal(result.finalState.malignantCells, 0);
});

test("altered clearance can remove all altered cells without progression", () => {
  const result = simulateCellClone({
    ...base,
    initialNormalCells: 0,
    initialAlteredCells: 100,
    steps: 1,
    transformationProbabilityPerNormalCellPerStep: 0,
    alteredClearanceHazardPerYear: 100,
    malignantEscapeHazardPerYear: 0,
    malignantBirthProbabilityPerStep: 0,
    malignantImmuneClearanceProbabilityPerStep: 0
  });
  assert.equal(result.finalState.alteredCells, 0);
  assert.equal(result.finalState.malignantCells, 0);
});

test("clinical incidence and mortality are deliberately not inferred", () => {
  const result = simulateCellClone(base);
  assert.equal(result.clinicalCancerIncidence, null);
  assert.equal(result.cancerMortality, null);
});

test("invalid probabilities and over-capacity states are rejected", () => {
  assert.throws(() => simulateCellClone({ ...base, malignantBirthProbabilityPerStep: 1.1 }), /probability/);
  assert.throws(() => simulateCellClone({ ...base, cellCapacity: 100 }), /fit within/);
});
