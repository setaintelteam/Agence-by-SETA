export const TRIKA = Object.freeze({
  FALSE: "FALSE",
  UNKNOWN: "UNKNOWN",
  TRUE: "TRUE",
});

const VALUES = new Set(Object.values(TRIKA));

function assertValue(value) {
  if (!VALUES.has(value)) {
    throw new TypeError(`TRIKA value must be FALSE, UNKNOWN, or TRUE; received ${String(value)}`);
  }
}

export function trikaNot(value) {
  assertValue(value);
  if (value === TRIKA.UNKNOWN) return TRIKA.UNKNOWN;
  return value === TRIKA.TRUE ? TRIKA.FALSE : TRIKA.TRUE;
}

// Strong Kleene conjunction: FALSE dominates; TRUE requires both TRUE.
export function trikaAnd(left, right) {
  assertValue(left);
  assertValue(right);
  if (left === TRIKA.FALSE || right === TRIKA.FALSE) return TRIKA.FALSE;
  if (left === TRIKA.TRUE && right === TRIKA.TRUE) return TRIKA.TRUE;
  return TRIKA.UNKNOWN;
}

// Strong Kleene disjunction: TRUE dominates; FALSE requires both FALSE.
export function trikaOr(left, right) {
  assertValue(left);
  assertValue(right);
  if (left === TRIKA.TRUE || right === TRIKA.TRUE) return TRIKA.TRUE;
  if (left === TRIKA.FALSE && right === TRIKA.FALSE) return TRIKA.FALSE;
  return TRIKA.UNKNOWN;
}

// Material implication is defined as NOT(left) OR right.
export function trikaImplies(left, right) {
  return trikaOr(trikaNot(left), right);
}

// Equality is unknown if either operand is unknown.
export function trikaEqual(left, right) {
  assertValue(left);
  assertValue(right);
  if (left === TRIKA.UNKNOWN || right === TRIKA.UNKNOWN) return TRIKA.UNKNOWN;
  return left === right ? TRIKA.TRUE : TRIKA.FALSE;
}

export function trikaXor(left, right) {
  return trikaAnd(
    trikaOr(left, right),
    trikaNot(trikaAnd(left, right)),
  );
}

// Authorization is deliberately stricter than ordinary K3 evaluation:
// only an explicit TRUE grants; FALSE and UNKNOWN both deny.
export function trikaCanAuthorize(value) {
  assertValue(value);
  return value === TRIKA.TRUE;
}

export function trikaTruthTable(operator) {
  const operations = {
    NOT: (a) => trikaNot(a),
    AND: (a, b) => trikaAnd(a, b),
    OR: (a, b) => trikaOr(a, b),
    IMPLIES: (a, b) => trikaImplies(a, b),
    EQUAL: (a, b) => trikaEqual(a, b),
    XOR: (a, b) => trikaXor(a, b),
  };
  const operation = operations[operator];
  if (!operation) throw new TypeError(`Unsupported TRIKA operator: ${String(operator)}`);
  if (operator === "NOT") return [TRIKA.FALSE, TRIKA.UNKNOWN, TRIKA.TRUE].map((a) => ({ a, result: operation(a) }));
  return [TRIKA.FALSE, TRIKA.UNKNOWN, TRIKA.TRUE].flatMap((a) =>
    [TRIKA.FALSE, TRIKA.UNKNOWN, TRIKA.TRUE].map((b) => ({ a, b, result: operation(a, b) })),
  );
}
