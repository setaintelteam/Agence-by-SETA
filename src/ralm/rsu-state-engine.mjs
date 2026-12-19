import { validateSemanticPacket } from "./semantic-runtime.mjs";

const MAX_FEATURE = 1_000_000;
const MAX_FREQUENCY_HZ = 1e12;
const ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,199}$/;

function fail(message, code = "INVALID_RSU_STATE") {
  const error = new TypeError(message);
  error.code = code;
  throw error;
}

function finite(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) fail(`${name} must be finite`);
  return value;
}

function phaseWrap(value) {
  const wrapped = Math.atan2(Math.sin(value), Math.cos(value));
  return Object.is(wrapped, -0) ? 0 : Number(wrapped.toFixed(12));
}

function clone(value) {
  return structuredClone(value);
}

function validateState(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) fail("state must be an object");
  const keys = ["state_version", "state_id", "revision", "encoder", "scope", "units", "relations", "provenance"];
  if (Object.keys(state).length !== keys.length || keys.some((key) => !Object.hasOwn(state, key))) fail("state has missing or unsupported fields");
  if (state.state_version !== "1.0.0" || typeof state.state_id !== "string" || !ID_PATTERN.test(state.state_id)) fail("invalid state identity or version");
  if (!Number.isSafeInteger(state.revision) || state.revision < 0) fail("revision must be a non-negative safe integer");
  if (!state.encoder || typeof state.encoder.encoder_id !== "string" || typeof state.encoder.feature_schema_id !== "string" || !Number.isInteger(state.encoder.dimension) || state.encoder.dimension < 1 || state.encoder.dimension > 4096) fail("invalid encoder declaration");
  if (!state.scope || typeof state.scope.scope_type !== "string" || typeof state.scope.scope_id !== "string" || !state.scope.scope_id.length) fail("invalid state scope");
  if (!Array.isArray(state.units) || state.units.length < 1 || state.units.length > 256) fail("state units must contain 1 to 256 entries");
  const ids = new Set();
  for (const unit of state.units) {
    if (!unit || typeof unit !== "object" || typeof unit.unit_id !== "string" || !ID_PATTERN.test(unit.unit_id) || ids.has(unit.unit_id)) fail("invalid or duplicate state unit ID");
    ids.add(unit.unit_id);
    if (!Array.isArray(unit.features) || unit.features.length !== state.encoder.dimension || unit.features.some((value) => !Number.isInteger(value) || value < -MAX_FEATURE || value > MAX_FEATURE)) fail("invalid state feature vector");
    finite(unit.phase_radians, "phase_radians");
    if (unit.phase_radians < -Math.PI || unit.phase_radians > Math.PI) fail("state phase must be normalized to [-pi, pi]");
    finite(unit.frequency_hz, "frequency_hz");
    if (unit.frequency_hz <= 0 || unit.frequency_hz > MAX_FREQUENCY_HZ) fail("state frequency outside permitted range");
    if (!Number.isInteger(unit.confidence_micros) || unit.confidence_micros < 0 || unit.confidence_micros > 1_000_000) fail("invalid confidence_micros");
  }
  if (!Array.isArray(state.relations) || state.relations.some((r) => !ids.has(r.from) || !ids.has(r.to) || typeof r.relation_type !== "string")) fail("invalid state relations");
  if (!state.provenance || typeof state.provenance.source_type !== "string" || typeof state.provenance.source_id !== "string" || typeof state.provenance.transformation_id !== "string") fail("invalid state provenance");
  return true;
}

export function createRsuState(packet, { stateId = packet?.packet_id } = {}) {
  validateSemanticPacket(packet);
  if (typeof stateId !== "string" || !ID_PATTERN.test(stateId)) fail("stateId must be a valid identifier");
  const state = {
    state_version: "1.0.0",
    state_id: stateId,
    revision: 0,
    encoder: clone(packet.encoder),
    scope: clone(packet.scope),
    units: packet.units.map((unit) => ({ ...clone(unit), phase_radians: phaseWrap(unit.phase_radians) })),
    relations: clone(packet.relations),
    provenance: {
      source_type: packet.provenance.source_type,
      source_id: packet.provenance.source_id,
      transformation_id: packet.provenance.transformation_id
    }
  };
  validateState(state);
  return state;
}

export function applyRsuTransition(state, event) {
  validateState(state);
  if (!event || typeof event !== "object" || Array.isArray(event)) fail("event must be an object");
  if (event.scope_type !== state.scope.scope_type || event.scope_id !== state.scope.scope_id) {
    const error = new Error("event scope does not match state scope");
    error.code = "SCOPE_MISMATCH";
    throw error;
  }
  if (event.expected_revision !== state.revision) {
    const error = new Error("event expected_revision does not match current state revision");
    error.code = "REVISION_CONFLICT";
    throw error;
  }
  if (typeof event.event_id !== "string" || !ID_PATTERN.test(event.event_id)) fail("event_id must be a valid identifier");
  if (typeof event.unit_id !== "string") fail("unit_id is required");
  const next = clone(state);
  const unit = next.units.find((candidate) => candidate.unit_id === event.unit_id);
  if (!unit) fail("event unit_id does not exist", "UNKNOWN_UNIT");

  switch (event.operation) {
    case "feature-delta": {
      if (!Array.isArray(event.delta) || event.delta.length !== unit.features.length) fail("feature delta dimension mismatch");
      unit.features = unit.features.map((value, index) => {
        const delta = event.delta[index];
        if (!Number.isSafeInteger(delta)) fail("feature deltas must be safe integers");
        const updated = value + delta;
        if (!Number.isSafeInteger(updated) || updated < -MAX_FEATURE || updated > MAX_FEATURE) fail("updated feature outside permitted range", "VALUE_OUT_OF_RANGE");
        return updated;
      });
      break;
    }
    case "phase-shift": {
      finite(event.delta_radians, "delta_radians");
      unit.phase_radians = phaseWrap(unit.phase_radians + event.delta_radians);
      break;
    }
    case "frequency-scale": {
      finite(event.factor, "factor");
      if (event.factor <= 0) fail("frequency scale factor must be positive");
      const frequency = unit.frequency_hz * event.factor;
      if (!Number.isFinite(frequency) || frequency <= 0 || frequency > MAX_FREQUENCY_HZ) fail("updated frequency outside permitted range", "VALUE_OUT_OF_RANGE");
      unit.frequency_hz = frequency;
      break;
    }
    case "confidence-delta": {
      if (!Number.isInteger(event.delta_micros)) fail("confidence delta must be an integer");
      const confidence = unit.confidence_micros + event.delta_micros;
      if (confidence < 0 || confidence > 1_000_000) fail("updated confidence outside permitted range", "VALUE_OUT_OF_RANGE");
      unit.confidence_micros = confidence;
      break;
    }
    default:
      fail("unsupported transition operation", "UNSUPPORTED_OPERATION");
  }

  next.revision += 1;
  next.provenance = {
    source_type: "model",
    source_id: state.state_id,
    transformation_id: `rsu-transition:${event.event_id}`
  };
  validateState(next);
  return next;
}

export function replayRsuTransitions(initialState, events) {
  validateState(initialState);
  if (!Array.isArray(events) || events.length > 100_000) fail("events must be an array of at most 100000 entries");
  let state = clone(initialState);
  for (const event of events) state = applyRsuTransition(state, event);
  return state;
}
