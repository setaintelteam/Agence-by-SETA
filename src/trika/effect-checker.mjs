// Experimental TRIKA static effect-graph checker.
// This checks declared call/effect metadata; it is not a parser, type checker,
// authorization service, or runtime sandbox.
const KNOWN_EFFECTS = new Set([
  "state.read", "state.write", "storage.read", "storage.write",
  "network.connect", "network.send", "clock.read", "random.read",
  "model.infer", "compute.allocate", "process.spawn", "secret.use",
  "identity.assert"
]);
const isStringArray = (value) => Array.isArray(value) && value.every((item) => typeof item === "string" && item.length > 0);

export function analyzeEffectGraph(functions, effectToCapability = {}) {
  const errors = [];
  if (!Array.isArray(functions) || functions.length === 0) {
    return { valid: false, errors: [{ code: "function_list_required" }], inferredEffects: {} };
  }
  const byName = new Map();
  for (const fn of functions) {
    if (!fn || typeof fn !== "object" || Array.isArray(fn) ||
        typeof fn.name !== "string" || !fn.name ||
        !isStringArray(fn.effects) || !isStringArray(fn.calls) ||
        !isStringArray(fn.capabilities) ||
        !["pure", "effectful"].includes(fn.purity)) {
      errors.push({ code: "invalid_function_declaration", function: fn?.name ?? null });
      continue;
    }
    if (byName.has(fn.name)) errors.push({ code: "duplicate_function", function: fn.name });
    else byName.set(fn.name, fn);
    for (const effect of fn.effects) {
      if (!KNOWN_EFFECTS.has(effect)) errors.push({ code: "unknown_effect", function: fn.name, effect });
    }
  }
  for (const fn of byName.values()) {
    for (const callee of fn.calls) {
      if (!byName.has(callee)) errors.push({ code: "unknown_callee", function: fn.name, callee });
    }
  }
  const inferred = new Map([...byName.keys()].map((name) => [
    name, new Set(byName.get(name).effects.filter((effect) => KNOWN_EFFECTS.has(effect)))
  ]));
  // Monotone fixed-point propagation handles shared callees and recursive graphs.
  for (let pass = 0; pass <= byName.size; pass += 1) {
    let changed = false;
    for (const [name, fn] of byName) {
      const effects = inferred.get(name);
      for (const callee of fn.calls) {
        for (const effect of inferred.get(callee) ?? []) {
          if (!effects.has(effect)) { effects.add(effect); changed = true; }
        }
      }
    }
    if (!changed) break;
  }
  for (const [name, fn] of byName) {
    const actual = inferred.get(name);
    const declared = new Set(fn.effects);
    for (const effect of actual) {
      if (!declared.has(effect)) errors.push({ code: "missing_transitive_effect", function: name, effect });
    }
    if (fn.purity === "pure" && actual.size > 0) {
      errors.push({ code: "pure_function_has_effect", function: name, effects: [...actual].sort() });
    }
    for (const effect of actual) {
      const capability = effectToCapability[effect];
      if (typeof capability !== "string" || !capability) {
        errors.push({ code: "effect_has_no_capability_mapping", function: name, effect });
      } else if (!fn.capabilities.includes(capability)) {
        errors.push({ code: "missing_effect_capability", function: name, effect, capability });
      }
    }
  }
  const inferredEffects = Object.fromEntries(
    [...inferred.entries()].map(([name, effects]) => [name, [...effects].sort()])
  );
  return { valid: errors.length === 0, errors, inferredEffects };
}
export { KNOWN_EFFECTS };
