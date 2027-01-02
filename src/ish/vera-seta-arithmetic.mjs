const WIDTH = 3;
const MIN_VALUE = -13;
const MAX_VALUE = 13;

function normalizeInput(value, normalizeUnicodeMinus) {
  if (typeof value !== "string") {
    throw new TypeError("balanced-ternary input must be a string");
  }
  return normalizeUnicodeMinus ? value.replace(/\u2212/g, "-") : value;
}

export function parseBalancedTernary(value, { normalizeUnicodeMinus = false } = {}) {
  const input = normalizeInput(value, normalizeUnicodeMinus);
  if (input.length !== WIDTH) {
    throw new RangeError(`balanced-ternary input must contain exactly ${WIDTH} trits`);
  }
  if (!/^[+0-]{3}$/.test(input)) {
    throw new TypeError("balanced-ternary input contains a non-canonical symbol");
  }
  return [...input].map(symbol => symbol === "+" ? 1 : symbol === "-" ? -1 : 0);
}

export function decodeBalancedTernary(value, options) {
  const trits = parseBalancedTernary(value, options);
  return trits[0] * 9 + trits[1] * 3 + trits[2];
}

export function encodeBalancedTernary(value) {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError("balanced-ternary value must be a safe integer");
  }
  if (value < MIN_VALUE || value > MAX_VALUE) {
    throw new RangeError(`balanced-ternary value must be between ${MIN_VALUE} and ${MAX_VALUE}`);
  }

  let remaining = value;
  const trits = [];
  for (let place = 0; place < WIDTH; place += 1) {
    const trit = (((remaining + 1) % 3) + 3) % 3 - 1;
    trits.push(trit);
    remaining = (remaining - trit) / 3;
  }
  return trits.reverse().map(trit => trit === 1 ? "+" : trit === -1 ? "-" : "0").join("");
}

export function addBalancedTernaryRows(rows, options) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new TypeError("rows must be a non-empty array");
  }
  const rowValues = rows.map(row => decodeBalancedTernary(row, options));
  const sum = rowValues.reduce((total, value) => total + value, 0);
  return { rowValues, sum, answer: encodeBalancedTernary(sum) };
}
