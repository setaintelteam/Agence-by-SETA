const OWNER_TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function fail(message, code) {
  const error = new Error(message);
  error.code = code;
  throw error;
}

function validateOwner(owner) {
  const expectedKeys = ["schema_version", "owner_token", "process_id", "hostname", "acquired_at", "purpose"];
  if (!owner || typeof owner !== "object" || Array.isArray(owner)
    || Object.keys(owner).sort().join("|") !== expectedKeys.sort().join("|")
    || owner.schema_version !== "1.0.0"
    || typeof owner.owner_token !== "string" || !OWNER_TOKEN.test(owner.owner_token)
    || !Number.isSafeInteger(owner.process_id) || owner.process_id < 1
    || typeof owner.hostname !== "string" || owner.hostname.length < 1 || owner.hostname.length > 255
    || typeof owner.acquired_at !== "string"
    || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?(?:Z|[+-]\\d{2}:\\d{2})$/.test(owner.acquired_at)
    || Number.isNaN(Date.parse(owner.acquired_at))
    || owner.purpose !== "checkpoint-write") {
    fail("Malformed checkpoint owner record", "INVALID_CHECKPOINT_OWNER");
  }
}

function validateState(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)
    || state.schema_version !== "1.0.0"
    || !Number.isSafeInteger(state.generation) || state.generation < 0
    || !(state.owner === null || (typeof state.owner === "object" && !Array.isArray(state.owner)))) {
    fail("Malformed checkpoint ownership state", "INVALID_CHECKPOINT_OWNERSHIP_STATE");
  }
  if (state.owner !== null) validateOwner(state.owner);
}

/** Create a new unowned reference state. This is not a filesystem lock. */
export function createCheckpointOwnershipState() {
  return { schema_version: "1.0.0", generation: 0, owner: null };
}

/** Return a defensive snapshot. No clock or process inspection is performed. */
export function inspectCheckpointOwnership(state) {
  validateState(state);
  return {
    status: state.owner === null ? "UNOWNED" : "HELD",
    generation: state.generation,
    owner: state.owner === null ? null : { ...state.owner }
  };
}

/**
 * Deterministic reference transition. A held claim never expires automatically.
 * The caller supplies a validated synthetic owner record; this function does not
 * authenticate the process or acquire an operating-system resource.
 */
export function acquireCheckpointOwnership(state, ownerRecord) {
  validateState(state);
  validateOwner(ownerRecord);
  if (state.owner !== null) {
    return {
      acquired: false,
      code: "CHECKPOINT_LOCK_HELD",
      state: { ...state, owner: { ...state.owner } }
    };
  }
  if (state.generation >= Number.MAX_SAFE_INTEGER) {
    fail("Checkpoint ownership generation exhausted", "CHECKPOINT_GENERATION_EXHAUSTED");
  }
  return {
    acquired: true,
    code: "CHECKPOINT_LOCK_ACQUIRED",
    state: {
      schema_version: "1.0.0",
      generation: state.generation + 1,
      owner: { ...ownerRecord }
    }
  };
}

/** Release only when the supplied token matches the current owner claim. */
export function releaseCheckpointOwnership(state, ownerToken) {
  validateState(state);
  if (state.owner === null) {
    return { released: false, code: "CHECKPOINT_LOCK_NOT_HELD", state: { ...state, owner: null } };
  }
  if (typeof ownerToken !== "string" || ownerToken !== state.owner.owner_token) {
    return {
      released: false,
      code: "CHECKPOINT_LOCK_OWNER_MISMATCH",
      state: { ...state, owner: { ...state.owner } }
    };
  }
  return {
    released: true,
    code: "CHECKPOINT_LOCK_RELEASED",
    state: { schema_version: "1.0.0", generation: state.generation, owner: null }
  };
}
