// Experimental TRIKA visibility checker for module/package metadata.
// This is a static reference check, not a compiler, identity service, or runtime sandbox.

const VISIBILITIES = new Set(["@pub", "@int", "@sec"]);
const isText = (value) => typeof value === "string" && value.length > 0;
const isList = (value) => Array.isArray(value) && value.every(isText);

export function checkVisibilityAccess(symbols, references) {
  const errors = [];
  if (!Array.isArray(symbols) || !Array.isArray(references)) {
    return { valid: false, errors: [{ code: "invalid_visibility_input" }] };
  }
  const byId = new Map();
  for (const symbol of symbols) {
    if (!symbol || typeof symbol !== "object" || !isText(symbol.symbol_id) ||
        !isText(symbol.module_id) || !isText(symbol.package_id) ||
        !isText(symbol.security_domain) || !VISIBILITIES.has(symbol.visibility) ||
        (symbol.visibility === "@sec" && !isText(symbol.required_capability))) {
      errors.push({ code: "invalid_symbol_declaration", symbol_id: symbol?.symbol_id ?? null });
      continue;
    }
    if (byId.has(symbol.symbol_id)) errors.push({ code: "duplicate_symbol", symbol_id: symbol.symbol_id });
    else byId.set(symbol.symbol_id, symbol);
  }

  for (const reference of references) {
    if (!reference || typeof reference !== "object" ||
        !isText(reference.from_module) || !isText(reference.from_package) ||
        !isText(reference.from_security_domain) || !isText(reference.symbol_id) ||
        !isList(reference.supplied_capabilities)) {
      errors.push({ code: "invalid_reference", symbol_id: reference?.symbol_id ?? null });
      continue;
    }
    const symbol = byId.get(reference.symbol_id);
    if (!symbol) {
      errors.push({ code: "unknown_symbol", symbol_id: reference.symbol_id });
      continue;
    }
    if (symbol.visibility === "@int" && symbol.package_id !== reference.from_package) {
      errors.push({ code: "internal_visibility_denied", symbol_id: symbol.symbol_id });
    }
    if (symbol.visibility === "@sec") {
      if (symbol.security_domain !== reference.from_security_domain) {
        errors.push({ code: "security_domain_mismatch", symbol_id: symbol.symbol_id });
      }
      if (!reference.supplied_capabilities.includes(symbol.required_capability)) {
        errors.push({ code: "security_capability_required", symbol_id: symbol.symbol_id, capability: symbol.required_capability });
      }
    }
  }
  return { valid: errors.length === 0, errors };
}
