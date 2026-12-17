const MAX_CAPACITY = 1_000_000_000_000n;
const MAX_ACTIVE_ENTRIES = 1_000_000;
const MAX_VALUE_BITS = 256;
const ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,199}$/;

function fail(message, code = "INVALID_SEMANTIC_PACKET") {
  const error = new TypeError(message);
  error.code = code;
  throw error;
}

function finiteNumber(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) fail(`${name} must be finite`);
  return value;
}

function canonicalInteger(value, name) {
  if (typeof value === "bigint") return value;
  if (typeof value === "string" && /^-?(0|[1-9][0-9]*)$/.test(value)) return BigInt(value);
  fail(`${name} must be a BigInt or canonical integer string`);
}

function boundedBigInt(value, maxBits, name) {
  const absolute = value < 0n ? -value : value;
  if (absolute.toString(2).length > maxBits) {
    const error = new RangeError(`${name} exceeds configured bit width`);
    error.code = "VALUE_OUT_OF_RANGE";
    throw error;
  }
  return value;
}

export function validateSemanticPacket(packet) {
  if (!packet || typeof packet !== "object" || Array.isArray(packet)) fail("packet must be an object");
  const top = ["packet_version", "packet_id", "intent", "encoder", "scope", "units", "relations", "provenance"];
  if (Object.keys(packet).some((key) => !top.includes(key)) || top.some((key) => !Object.hasOwn(packet, key))) fail("packet has missing or unsupported fields");
  if (packet.packet_version !== "1.0.0" || typeof packet.packet_id !== "string" || !ID_PATTERN.test(packet.packet_id)) fail("invalid packet identity or version");
  if (!packet.intent || typeof packet.intent.domain !== "string" || !packet.intent.domain.length || packet.intent.domain.length > 100 || typeof packet.intent.action !== "string" || !packet.intent.action.length || packet.intent.action.length > 100 || Object.keys(packet.intent).some((k) => !["domain", "action"].includes(k))) fail("invalid intent");
  if (!packet.encoder || typeof packet.encoder.encoder_id !== "string" || !packet.encoder.encoder_id.length || typeof packet.encoder.feature_schema_id !== "string" || !packet.encoder.feature_schema_id.length || !Number.isInteger(packet.encoder.dimension) || packet.encoder.dimension < 1 || packet.encoder.dimension > 4096 || Object.keys(packet.encoder).some((k) => !["encoder_id", "feature_schema_id", "dimension"].includes(k))) fail("invalid encoder declaration");
  if (!packet.scope || !["user", "workspace", "session", "task", "simulation", "public"].includes(packet.scope.scope_type) || typeof packet.scope.scope_id !== "string" || !packet.scope.scope_id.length || packet.scope.scope_id.length > 200 || Object.keys(packet.scope).some((k) => !["scope_type", "scope_id"].includes(k))) fail("invalid scope");
  if (!Array.isArray(packet.units) || packet.units.length < 1 || packet.units.length > 256) fail("units must contain 1 to 256 entries");
  const ids = new Set();
  for (const unit of packet.units) {
    if (!unit || typeof unit !== "object" || Array.isArray(unit)) fail("unit must be an object");
    const keys = ["unit_id", "unit_type", "features", "phase_radians", "frequency_hz", "confidence_micros"];
    if (Object.keys(unit).some((k) => !keys.includes(k)) || keys.some((k) => !Object.hasOwn(unit, k))) fail("unit has missing or unsupported fields");
    if (typeof unit.unit_id !== "string" || !ID_PATTERN.test(unit.unit_id) || ids.has(unit.unit_id)) fail("unit IDs must be valid and unique");
    ids.add(unit.unit_id);
    if (typeof unit.unit_type !== "string" || !unit.unit_type.length || unit.unit_type.length > 80) fail("invalid unit type");
    if (!Array.isArray(unit.features) || unit.features.length !== packet.encoder.dimension) fail("feature vector dimension mismatch");
    for (const feature of unit.features) if (!Number.isInteger(feature) || feature < -1_000_000 || feature > 1_000_000) fail("feature value outside permitted integer range");
    finiteNumber(unit.phase_radians, "phase_radians");
    if (unit.phase_radians < -2 * Math.PI || unit.phase_radians > 2 * Math.PI) fail("phase_radians outside permitted range");
    finiteNumber(unit.frequency_hz, "frequency_hz");
    if (unit.frequency_hz <= 0 || unit.frequency_hz > 1e12) fail("frequency_hz outside permitted range");
    if (!Number.isInteger(unit.confidence_micros) || unit.confidence_micros < 0 || unit.confidence_micros > 1_000_000) fail("confidence_micros outside permitted range");
  }
  if (!Array.isArray(packet.relations) || packet.relations.length > 1024) fail("relations must be an array of at most 1024 entries");
  for (const relation of packet.relations) {
    if (!relation || typeof relation !== "object" || Object.keys(relation).length !== 3 || !Object.hasOwn(relation, "from") || !Object.hasOwn(relation, "to") || !Object.hasOwn(relation, "relation_type")) fail("invalid relation shape");
    if (!ids.has(relation.from) || !ids.has(relation.to) || typeof relation.relation_type !== "string" || !relation.relation_type.length || relation.relation_type.length > 80) fail("relation references missing unit or invalid type");
  }
  const provenance = packet.provenance;
  if (!provenance || typeof provenance !== "object" || Object.keys(provenance).some((k) => !["source_type", "source_id", "transformation_id"].includes(k)) || !["human", "model", "parser", "simulation", "import"].includes(provenance.source_type) || ["source_id", "transformation_id"].some((k) => typeof provenance[k] !== "string" || !provenance[k].length || provenance[k].length > 200)) fail("invalid provenance");
  return true;
}

export class SparseVirtualParameterBank {
  #capacity;
  #maxActive;
  #maxValueBits;
  #entries = new Map();

  constructor({ capacity = MAX_CAPACITY, maxActiveEntries = 100_000, maxValueBits = 128 } = {}) {
    this.#capacity = canonicalInteger(capacity, "capacity");
    if (this.#capacity < 1n || this.#capacity > MAX_CAPACITY) throw new RangeError("capacity must be between 1 and one trillion");
    if (!Number.isInteger(maxActiveEntries) || maxActiveEntries < 1 || maxActiveEntries > MAX_ACTIVE_ENTRIES) throw new RangeError("maxActiveEntries outside permitted range");
    if (!Number.isInteger(maxValueBits) || maxValueBits < 1 || maxValueBits > MAX_VALUE_BITS) throw new RangeError("maxValueBits outside permitted range");
    this.#maxActive = maxActiveEntries;
    this.#maxValueBits = maxValueBits;
  }

  get capacity() { return this.#capacity.toString(); }
  get activeCount() { return this.#entries.size; }
  get maxActiveEntries() { return this.#maxActive; }

  #address(value) {
    const address = canonicalInteger(value, "address");
    if (address < 0n || address >= this.#capacity) throw new RangeError("address outside virtual capacity");
    return address.toString();
  }

  read(address) {
    return this.#entries.get(this.#address(address)) ?? 0n;
  }

  write(address, value) {
    const key = this.#address(address);
    const numeric = boundedBigInt(canonicalInteger(value, "value"), this.#maxValueBits, "value");
    if (!this.#entries.has(key) && this.#entries.size >= this.#maxActive) {
      const error = new RangeError("active-entry quota exceeded");
      error.code = "ACTIVE_ENTRY_LIMIT";
      throw error;
    }
    this.#entries.set(key, numeric);
    return numeric;
  }

  delete(address) {
    return this.#entries.delete(this.#address(address));
  }

  clear() {
    this.#entries.clear();
  }

  addresses() {
    return [...this.#entries.keys()].sort((a, b) => BigInt(a) < BigInt(b) ? -1 : BigInt(a) > BigInt(b) ? 1 : 0);
  }
}

function round6(value) {
  return Number(value.toFixed(6));
}

export function compareResonance(left, right, weights = { feature: 0.6, phase: 0.25, frequency: 0.15 }) {
  for (const unit of [left, right]) {
    if (!unit || !Array.isArray(unit.features) || unit.features.length === 0) fail("resonance units require non-empty feature vectors");
    if (!Number.isFinite(unit.phase_radians) || !Number.isFinite(unit.frequency_hz) || unit.frequency_hz <= 0) fail("resonance units require finite phase and positive frequency");
  }
  if (left.features.length !== right.features.length) fail("feature dimensions must match");
  if (!weights || Object.keys(weights).some((k) => !["feature", "phase", "frequency"].includes(k)) || ["feature", "phase", "frequency"].some((k) => !Number.isFinite(weights[k]) || weights[k] < 0)) fail("weights must be finite non-negative feature, phase and frequency values");
  const weightTotal = weights.feature + weights.phase + weights.frequency;
  if (weightTotal <= 0) fail("at least one resonance weight must be positive");

  let dot = 0, leftNorm = 0, rightNorm = 0;
  for (let i = 0; i < left.features.length; i += 1) {
    const a = left.features[i], b = right.features[i];
    if (!Number.isFinite(a) || !Number.isFinite(b)) fail("feature values must be finite");
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  if (leftNorm === 0 || rightNorm === 0) fail("zero-norm feature vectors cannot be compared");
  const cosine = Math.max(-1, Math.min(1, dot / Math.sqrt(leftNorm * rightNorm)));
  const feature = (cosine + 1) / 2;
  const phaseDelta = Math.atan2(Math.sin(left.phase_radians - right.phase_radians), Math.cos(left.phase_radians - right.phase_radians));
  const phase = 1 - Math.abs(phaseDelta) / Math.PI;
  const relativeFrequencyDifference = Math.abs(left.frequency_hz - right.frequency_hz) / Math.max(left.frequency_hz, right.frequency_hz);
  const frequency = 1 / (1 + relativeFrequencyDifference);
  const score = (feature * weights.feature + phase * weights.phase + frequency * weights.frequency) / weightTotal;
  return {
    score: round6(score),
    components: {
      feature_similarity: round6(feature),
      cosine_similarity: round6(cosine),
      phase_alignment: round6(phase),
      frequency_affinity: round6(frequency)
    },
    weights: { ...weights },
    method: "cpu-reference-resonance-v1",
    interpretation: "heuristic similarity only; not a measure of truth, consciousness or intelligence"
  };
}

export function compareSemanticUnits(packet, leftUnitId, rightUnitId, weights) {
  validateSemanticPacket(packet);
  const left = packet.units.find((unit) => unit.unit_id === leftUnitId);
  const right = packet.units.find((unit) => unit.unit_id === rightUnitId);
  if (!left || !right) fail("both semantic unit IDs must exist in the packet");
  return compareResonance(left, right, weights);
}
