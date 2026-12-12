/**
 * SETA-1000 competing-risk arithmetic prototype.
 *
 * EDUCATIONAL / SYNTHETIC ONLY:
 * This engine validates probability arithmetic and deterministic simulation
 * mechanics. It is not calibrated to human biology and must not be used for
 * clinical, actuarial, or lifespan predictions.
 */

const DEFAULT_MAX_AGE = 1100;

function assertFiniteNonNegative(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${name} must be a finite non-negative number`);
  }
}

export function validateHazards({ cancerHazardPerYear, otherHazardPerYear }) {
  assertFiniteNonNegative(cancerHazardPerYear, "cancerHazardPerYear");
  assertFiniteNonNegative(otherHazardPerYear, "otherHazardPerYear");
  if (cancerHazardPerYear + otherHazardPerYear <= 0) {
    throw new RangeError("At least one cause-specific hazard must be positive");
  }
  return true;
}

/**
 * Convert constant cause-specific hazards into exact one-interval
 * competing-event probabilities under a piecewise-constant hazard assumption.
 */
export function competingRiskProbabilities({
  cancerHazardPerYear,
  otherHazardPerYear,
  intervalYears = 1
}) {
  validateHazards({ cancerHazardPerYear, otherHazardPerYear });
  assertFiniteNonNegative(intervalYears, "intervalYears");
  if (intervalYears === 0) {
    return { survival: 1, cancerDeath: 0, otherDeath: 0, totalDeath: 0 };
  }

  const totalHazard = cancerHazardPerYear + otherHazardPerYear;
  const survival = Math.exp(-totalHazard * intervalYears);
  const totalDeath = -Math.expm1(-totalHazard * intervalYears);
  return {
    survival,
    cancerDeath: totalDeath * cancerHazardPerYear / totalHazard,
    otherDeath: totalDeath * otherHazardPerYear / totalHazard,
    totalDeath
  };
}

export function survivalProbability({ totalHazardPerYear, years }) {
  assertFiniteNonNegative(totalHazardPerYear, "totalHazardPerYear");
  assertFiniteNonNegative(years, "years");
  return Math.exp(-totalHazardPerYear * years);
}

/** Mulberry32: small deterministic PRNG for reproducible test fixtures only. */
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
    return ((value ^ (value >>> 14) >>> 0) >>> 0) / 4294967296;
  };
}

/**
 * Synthetic cohort simulation with constant hazards and annual intervals.
 * The 1,100-year cap is a numerical stress-test boundary, not a biological claim.
 * Survivors at maxAge are right-censored, not counted as deaths.
 */
export function simulateSyntheticCohort({
  cohortSize,
  startAge = 40,
  maxAge = DEFAULT_MAX_AGE,
  seed = 5001000,
  cancerHazardPerYear,
  otherHazardPerYear
}) {
  validateHazards({ cancerHazardPerYear, otherHazardPerYear });

  if (!Number.isInteger(cohortSize) || cohortSize < 1 || cohortSize > 1_000_000) {
    throw new RangeError("cohortSize must be an integer from 1 to 1,000,000");
  }
  if (!Number.isFinite(startAge) || startAge < 0) {
    throw new RangeError("startAge must be a finite non-negative number");
  }
  if (!Number.isInteger(maxAge) || maxAge <= startAge || maxAge > 5000) {
    throw new RangeError("maxAge must be an integer greater than startAge and at most 5000");
  }

  const random = createSeededRandom(seed);
  const result = {
    model: "SETA-1000-SYNTHETIC-COMPETING-RISKS-001",
    evidenceClass: "synthetic_unvalidated",
    cohortSize,
    startAge,
    maxAge,
    seed,
    cancerHazardPerYear,
    otherHazardPerYear,
    cancerDeaths: 0,
    otherDeaths: 0,
    censoredAtMaxAge: 0,
    annualIntervalsSimulated: 0
  };

  const totalHazard = cancerHazardPerYear + otherHazardPerYear;
  const eventProbability = -Math.expm1(-totalHazard);

  for (let person = 0; person < cohortSize; person += 1) {
    let died = false;
    for (let age = startAge; age < maxAge; age += 1) {
      result.annualIntervalsSimulated += 1;
      if (random() < eventProbability) {
        if (random() < cancerHazardPerYear / totalHazard) {
          result.cancerDeaths += 1;
        } else {
          result.otherDeaths += 1;
        }
        died = true;
        break;
      }
    }
    if (!died) result.censoredAtMaxAge += 1;
  }

  result.deaths = result.cancerDeaths + result.otherDeaths;
  result.probabilityMassCheck =
    result.deaths + result.censoredAtMaxAge === cohortSize;
  return result;
}
