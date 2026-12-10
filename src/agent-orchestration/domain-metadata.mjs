const TRINE_DIGITS = /^[+0-]+$/;
const TRIKA_LAWS = new Set(["totality", "purity", "isolation"]);
const TRIKA_VISIBILITY = new Set(["pub", "int", "sec"]);

export function validateDomainMetadata(metadata) {
  const errors = [];
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return { valid:false, errors:["metadata_object_required"] };
  if (Object.keys(metadata).some((key) => !["trine", "trika"].includes(key))) errors.push("unknown_metadata_field");
  if (metadata.trine !== undefined) {
    const value = metadata.trine;
    if (!value || typeof value !== "object" || value.version !== "1.0.0") errors.push("trine_version_unsupported");
    if (value?.encoding !== "balanced-ternary") errors.push("trine_encoding_unsupported");
    if (typeof value?.digits !== "string" || !TRINE_DIGITS.test(value.digits) ||
        (value.digits.length > 1 && value.digits[0] === "0")) errors.push("trine_digits_invalid");
  }
  if (metadata.trika !== undefined) {
    const value = metadata.trika;
    if (!value || typeof value !== "object" || value.version !== "1.0.0") errors.push("trika_version_unsupported");
    if (!TRIKA_LAWS.has(value?.law)) errors.push("trika_law_invalid");
    if (!TRIKA_VISIBILITY.has(value?.visibility)) errors.push("trika_visibility_invalid");
  }
  return { valid:errors.length === 0, errors };
}

export function normalizeDomainMetadata(metadata) {
  const validation = validateDomainMetadata(metadata);
  if (!validation.valid) throw new TypeError("domain_metadata_invalid:" + validation.errors.join(","));
  const normalized = {};
  if (metadata.trine) normalized.trine = { version:metadata.trine.version, encoding:metadata.trine.encoding, digits:metadata.trine.digits };
  if (metadata.trika) normalized.trika = { version:metadata.trika.version, law:metadata.trika.law, visibility:metadata.trika.visibility };
  return Object.freeze(normalized);
}
