/**
 * SETA-1000 cellular clone transition toy model.
 *
 * SYNTHETIC / UNVALIDATED / EDUCATIONAL ONLY.
 * This models abstract cell-state bookkeeping, not human cancer biology.
 * It is not calibrated to tissue data and cannot estimate cancer risk,
 * clinical incidence, treatment benefit, or lifespan.
 */

export function createSeededRandom(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError("seed must be an unsigned 32-bit integer");
  }
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    value = (value ^ (value >>> 14)) >>> 0;
    return value / 4294967296;
  };
}

function probability(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1) {
    throw new RangeError(`${name} must be a finite probability from 0 to 1`);
  }
}

function count(value, name, max = 100_000) {
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new RangeError(`${name} must be an integer from 0 to ${max}`);
  }
}

export function sampleBinomial(trials, p, random) {
  count(trials, "trials");
  probability(p, "p");
  if (typeof random !== "function") throw new TypeError("random must be a function");
  let successes = 0;
  for (let i = 0; i < trials; i += 1) {
    if (random() < p) successes += 1;
  }
  return successes;
}

/**
 * Abstract one-step clone transitions.
 * The progression and clearance inputs are competing event hazards per year.
 * Birth and malignant immune-clearance inputs are per-step probabilities.
 */
export function simulateCellClone({
  initialNormalCells = 10_000,
  initialAlteredCells = 0,
  initialMalignantCells = 0,
  steps = 20,
  seed = 5001000,
  transformationProbabilityPerNormalCellPerStep,
  alteredClearanceHazardPerYear,
  malignantEscapeHazardPerYear,
  malignantBirthProbabilityPerStep,
  malignantImmuneClearanceProbabilityPerStep,
  cellCapacity = 100_000
}) {
  count(initialNormalCells, "initialNormalCells");
  count(initialAlteredCells, "initialAlteredCells");
  count(initialMalignantCells, "initialMalignantCells");
  count(steps, "steps", 1_000);
  count(cellCapacity, "cellCapacity", 100_000);
  if (cellCapacity < 1 || initialNormalCells + initialAlteredCells + initialMalignantCells > cellCapacity) {
    throw new RangeError("initial cell counts must fit within cellCapacity");
  }
  probability(transformationProbabilityPerNormalCellPerStep, "transformationProbabilityPerNormalCellPerStep");
  probability(malignantBirthProbabilityPerStep, "malignantBirthProbabilityPerStep");
  probability(malignantImmuneClearanceProbabilityPerStep, "malignantImmuneClearanceProbabilityPerStep");
  for (const [value, name] of [
    [alteredClearanceHazardPerYear, "alteredClearanceHazardPerYear"],
    [malignantEscapeHazardPerYear, "malignantEscapeHazardPerYear"]
  ]) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
      throw new RangeError(`${name} must be finite and non-negative`);
    }
  }
  if (alteredClearanceHazardPerYear + malignantEscapeHazardPerYear === 0 && initialAlteredCells > 0) {
    // A zero-event state is valid: altered cells simply persist.
  }

  if (steps * cellCapacity > 5_000_000) {\n    throw new RangeError("steps multiplied by cellCapacity must not exceed 5,000,000 work units");\n  }\n\n  const random = createSeededRandom(seed);
  let normal = initialNormalCells;
  let altered = initialAlteredCells;
  let malignant = initialMalignantCells;
  let cumulativeTransformations = 0;
  let cumulativeAlteredClearances = 0;
  let cumulativeMalignantClearances = 0;
  let cumulativeMalignantBirths = 0;
  let firstMalignantCloneStep = malignant > 0 ? 0 : null;
  const history = [];

  for (let step = 1; step <= steps; step += 1) {
    const newlyAltered = sampleBinomial(normal, transformationProbabilityPerNormalCellPerStep, random);
    normal -= newlyAltered;
    altered += newlyAltered;
    cumulativeTransformations += newlyAltered;

    const totalAlteredHazard = alteredClearanceHazardPerYear + malignantEscapeHazardPerYear;
    if (totalAlteredHazard > 0 && altered > 0) {
      const eventProbability = -Math.expm1(-totalAlteredHazard);
      const events = sampleBinomial(altered, eventProbability, random);
      const progressionShare = malignantEscapeHazardPerYear / totalAlteredHazard;
      const progressed = sampleBinomial(events, progressionShare, random);
      const cleared = events - progressed;
      altered -= events;
      malignant += progressed;
      cumulativeAlteredClearances += cleared;
    }

    const availableCapacity = Math.max(0, cellCapacity - normal - altered - malignant);
    const potentialBirths = sampleBinomial(malignant, malignantBirthProbabilityPerStep, random);
    const births = Math.min(potentialBirths, availableCapacity);
    malignant += births;
    cumulativeMalignantBirths += births;

    const malignantClearances = sampleBinomial(malignant, malignantImmuneClearanceProbabilityPerStep, random);
    malignant -= malignantClearances;
    cumulativeMalignantClearances += malignantClearances;

    if (firstMalignantCloneStep === null && malignant > 0) firstMalignantCloneStep = step;
    history.push({
      step,
      normalCells: normal,
      alteredCells: altered,
      malignantCells: malignant,
      totalCells: normal + altered + malignant
    });
  }

  const result = {
    model: "SETA-1000-CELL-CLONE-TOY-001",
    evidenceClass: "synthetic_unvalidated",
    seed,
    steps,
    finalState: { normalCells: normal, alteredCells: altered, malignantCells: malignant },
    cumulative: {
      transformations: cumulativeTransformations,
      alteredCellClearances: cumulativeAlteredClearances,
      malignantCellBirths: cumulativeMalignantBirths,
      malignantCellClearances: cumulativeMalignantClearances
    },
    firstMalignantCloneStep,
    malignantCloneEverObserved: firstMalignantCloneStep !== null,
    clinicalCancerIncidence: null,
    cancerMortality: null,
    cellCapacity,
    history
  };
  result.invariants = {
    nonNegativeCounts: [normal, altered, malignant].every((n) => n >= 0),
    capacityRespected: normal + altered + malignant <= cellCapacity,
    finalStateReconciles: normal + altered + malignant === result.finalState.normalCells + result.finalState.alteredCells + result.finalState.malignantCells
  };
  return result;
}
