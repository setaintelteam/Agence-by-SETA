const VALUES = new Set(["-", "0", "+"]);

function assertValue(value) {
  if (!VALUES.has(value)) throw new TypeError("invalid_kleene_k3_value");
}

export function k3Not(value) {
  assertValue(value);
  if (value === "-") return "+";
  if (value === "+") return "-";
  return "0";
}

// Strong Kleene conjunction: the minimum in false < unknown < true.
export function k3And(left, right) {
  assertValue(left); assertValue(right);
  const rank = { "-": 0, "0": 1, "+": 2 };
  return rank[left] <= rank[right] ? left : right;
}

// Strong Kleene disjunction: the maximum in false < unknown < true.
export function k3Or(left, right) {
  assertValue(left); assertValue(right);
  const rank = { "-": 0, "0": 1, "+": 2 };
  return rank[left] >= rank[right] ? left : right;
}

// Material implication is defined as not(left) OR right in Strong Kleene K3.
export function k3Implies(left, right) {
  return k3Or(k3Not(left), right);
}
