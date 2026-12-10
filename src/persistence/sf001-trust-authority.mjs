import {
  createHash,
  createPublicKey,
  sign as cryptoSign,
  verify as cryptoVerify
} from "node:crypto";

const FORMAT = "SF-001-TRUST-AUTHORITY-001";
const VERSION = 1;
const ZERO_HASH = "0".repeat(64);
const HASH = /^[a-f0-9]{64}$/;
const KEY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const PURPOSE = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/;
const ACTIONS = new Set([
  "key_registered",
  "signer_authorized",
  "signer_unauthorized",
  "key_retired",
  "key_revoked"
]);

function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key =>
      JSON.stringify(key) + ":" + canonical(value[key])
    ).join(",") + "}";
  }
  return JSON.stringify(value);
}

function digest(value) {
  return createHash("sha256").update(canonical(value), "utf8").digest("hex");
}

function eventBody(record) {
  const {
    format, version, sequence, event_id, recorded_at, action, key_id,
    purpose, public_key_spki, reason, authority_key_id, previous_hash
  } = record;
  const body = {
    format, version, sequence, event_id, recorded_at, action, key_id,
    authority_key_id, previous_hash
  };
  if (purpose !== undefined) body.purpose = purpose;
  if (public_key_spki !== undefined) body.public_key_spki = public_key_spki;
  if (reason !== undefined) body.reason = reason;
  return body;
}

function recordHashBody(record) {
  return { ...eventBody(record), authority_signature: record.authority_signature };
}

function exactFields(record, expected) {
  const actual = Object.keys(record).sort();
  const wanted = [...expected].sort();
  return actual.length === wanted.length && actual.every((key, i) => key === wanted[i]);
}

function validateShape(record, sequence, previousHash, authorityKeyId) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new Error("trust authority record must be an object");
  }
  const base = [
    "format", "version", "sequence", "event_id", "recorded_at", "action",
    "key_id", "authority_key_id", "previous_hash", "authority_signature", "hash"
  ];
  const optional = ["purpose", "public_key_spki", "reason"];
  if (!base.every(key => Object.hasOwn(record, key)) ||
      Object.keys(record).some(key => !base.includes(key) && !optional.includes(key))) {
    throw new Error("trust authority record has missing or unknown fields");
  }
  if (record.format !== FORMAT || record.version !== VERSION ||
      record.sequence !== sequence || !Number.isSafeInteger(record.sequence) ||
      typeof record.event_id !== "string" || record.event_id.trim() === "" ||
      typeof record.recorded_at !== "string" || Number.isNaN(Date.parse(record.recorded_at)) ||
      !ACTIONS.has(record.action) || typeof record.key_id !== "string" ||
      !KEY_ID.test(record.key_id) || record.authority_key_id !== authorityKeyId ||
      record.previous_hash !== previousHash || typeof record.authority_signature !== "string" ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(record.authority_signature) ||
      typeof record.hash !== "string" || !HASH.test(record.hash)) {
    throw new Error("invalid trust authority record at sequence " + sequence);
  }
  if (record.action === "key_registered") {
    if (!exactFields(record, [...base, "public_key_spki"]) ||
        typeof record.public_key_spki !== "string" || !record.public_key_spki.includes("BEGIN PUBLIC KEY")) {
      throw new Error("invalid key_registered record");
    }
    const key = createPublicKey(record.public_key_spki);
    if (key.asymmetricKeyType !== "ed25519") throw new Error("registered signer key must be Ed25519");
  } else if (record.action === "signer_authorized" || record.action === "signer_unauthorized") {
    if (!exactFields(record, [...base, "purpose"]) ||
        typeof record.purpose !== "string" || !PURPOSE.test(record.purpose)) {
      throw new Error("invalid signer authorization record");
    }
  } else if (record.action === "key_retired" || record.action === "key_revoked") {
    if (!exactFields(record, [...base, "reason"]) ||
        typeof record.reason !== "string" || record.reason.trim() === "") {
      throw new Error("key lifecycle record requires a reason");
    }
  }
  if (digest(recordHashBody(record)) !== record.hash) {
    throw new Error("trust authority hash mismatch at sequence " + sequence);
  }
}

function applyRecord(state, record) {
  const current = state.keys.get(record.key_id);
  if (record.action === "key_registered") {
    if (current) throw new Error("key identifier cannot be registered more than once: " + record.key_id);
    state.keys.set(record.key_id, {
      publicKeySpki: record.public_key_spki,
      status: "active",
      authorizations: new Set()
    });
    return;
  }
  if (!current) throw new Error("trust authority event references an unknown key: " + record.key_id);
  if (record.action === "signer_authorized") {
    if (current.status !== "active") throw new Error("only active keys may be authorized");
    current.authorizations.add(record.purpose);
  } else if (record.action === "signer_unauthorized") {
    current.authorizations.delete(record.purpose);
  } else if (record.action === "key_retired") {
    if (current.status !== "active") throw new Error("only active keys may be retired");
    current.status = "retired";
    current.authorizations.clear();
  } else if (record.action === "key_revoked") {
    if (current.status === "revoked") throw new Error("key is already revoked");
    current.status = "revoked";
    current.authorizations.clear();
  }
}

function rebuild(records, { authorityKeyId, resolveAuthorityPublicKey }) {
  if (!Array.isArray(records)) throw new Error("trust authority store must return an array");
  const state = { keys: new Map(), eventIds: new Set() };
  let previousHash = ZERO_HASH;
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    validateShape(record, index + 1, previousHash, authorityKeyId);
    if (state.eventIds.has(record.event_id)) throw new Error("duplicate trust authority event_id");
    const authorityPublicKey = resolveAuthorityPublicKey(authorityKeyId);
    if (!authorityPublicKey || !cryptoVerify(
      null,
      Buffer.from(canonical(eventBody(record)), "utf8"),
      authorityPublicKey,
      Buffer.from(record.authority_signature, "base64")
    )) {
      throw new Error("trust authority signature verification failed at sequence " + (index + 1));
    }
    applyRecord(state, record);
    state.eventIds.add(record.event_id);
    previousHash = record.hash;
  }
  return { ...state, headHash: previousHash, sequence: records.length };
}

/**
 * Append-only trust registry. The authority private key is the offline/root
 * administrative signer and must be held outside this module. Store append
 * must be atomic. This registry does not implement hardware key custody,
 * quorum approval, or multi-process locking.
 */
export function createSf001TrustAuthority({
  store,
  authorityKeyId,
  authorityPrivateKey,
  resolveAuthorityPublicKey,
  clock = () => new Date()
}) {
  if (!store || typeof store.readRecords !== "function" ||
      typeof store.appendRecord !== "function") {
    throw new TypeError("store must implement readRecords() and atomic appendRecord(record)");
  }
  if (typeof authorityKeyId !== "string" || !KEY_ID.test(authorityKeyId) ||
      !authorityPrivateKey || typeof resolveAuthorityPublicKey !== "function") {
    throw new TypeError("valid authority key ID, private key, and public-key resolver are required");
  }
  const rootPublicKey = resolveAuthorityPublicKey(authorityKeyId);
  if (!rootPublicKey || rootPublicKey.asymmetricKeyType !== "ed25519") {
    throw new TypeError("authority public key must resolve to Ed25519");
  }
  let queue = Promise.resolve();
  const serialize = operation => {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  };

  async function verifiedState() {
    const records = await store.readRecords();
    return rebuild(records, { authorityKeyId, resolveAuthorityPublicKey });
  }

  async function append(action, fields, eventId) {
    if (typeof eventId !== "string" || eventId.trim() === "") {
      throw new TypeError("eventId must be a non-empty string");
    }
    return serialize(async () => {
      const state = await verifiedState();
      if (state.eventIds.has(eventId)) throw new Error("trust authority event_id already exists");
      const date = clock();
      if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        throw new TypeError("clock must return a valid Date");
      }
      const body = {
        format: FORMAT,
        version: VERSION,
        sequence: state.sequence + 1,
        event_id: eventId,
        recorded_at: date.toISOString(),
        action,
        key_id: fields.key_id,
        authority_key_id: authorityKeyId,
        previous_hash: state.headHash
      };
      if (fields.purpose !== undefined) body.purpose = fields.purpose;
      if (fields.public_key_spki !== undefined) body.public_key_spki = fields.public_key_spki;
      if (fields.reason !== undefined) body.reason = fields.reason;
      const signature = cryptoSign(
        null,
        Buffer.from(canonical(body), "utf8"),
        authorityPrivateKey
      ).toString("base64");
      const record = {
        ...body,
        authority_signature: signature,
        hash: digest({ ...body, authority_signature: signature })
      };
      // Validate state transition before committing the event.
      const simulated = await store.readRecords();
      const next = rebuild(simulated, { authorityKeyId, resolveAuthorityPublicKey });
      applyRecord(next, record);
      await store.appendRecord(structuredClone(record));
      return structuredClone(record);
    });
  }

  return Object.freeze({
    registerKey({ eventId, keyId, publicKey }) {
      if (typeof keyId !== "string" || !KEY_ID.test(keyId)) throw new TypeError("invalid keyId");
      if (!publicKey) throw new TypeError("publicKey is required");
      const parsed = createPublicKey(publicKey);
      if (parsed.asymmetricKeyType !== "ed25519") throw new TypeError("signer public key must be Ed25519");
      const publicKeySpki = parsed.export({ type: "spki", format: "pem" });
      return append("key_registered", { key_id: keyId, public_key_spki: publicKeySpki }, eventId);
    },
    authorizeSigner({ eventId, keyId, purpose }) {
      if (typeof purpose !== "string" || !PURPOSE.test(purpose)) throw new TypeError("invalid purpose");
      return append("signer_authorized", { key_id: keyId, purpose }, eventId);
    },
    unauthorizeSigner({ eventId, keyId, purpose }) {
      if (typeof purpose !== "string" || !PURPOSE.test(purpose)) throw new TypeError("invalid purpose");
      return append("signer_unauthorized", { key_id: keyId, purpose }, eventId);
    },
    retireKey({ eventId, keyId, reason }) {
      if (typeof reason !== "string" || reason.trim() === "") throw new TypeError("reason is required");
      return append("key_retired", { key_id: keyId, reason }, eventId);
    },
    revokeKey({ eventId, keyId, reason }) {
      if (typeof reason !== "string" || reason.trim() === "") throw new TypeError("reason is required");
      return append("key_revoked", { key_id: keyId, reason }, eventId);
    },
    async verify() {
      try {
        const state = await verifiedState();
        return { status: "valid", record_count: state.sequence, head_hash: state.headHash };
      } catch (error) {
        return { status: "invalid", reason: error.message };
      }
    },
    async resolveVerificationKey(keyId) {
      const state = await verifiedState();
      const entry = state.keys.get(keyId);
      if (!entry) return null;
      return {
        publicKey: createPublicKey(entry.publicKeySpki),
        status: entry.status
      };
    },
    async isSignerAuthorized(keyId, purpose) {
      const state = await verifiedState();
      const entry = state.keys.get(keyId);
      return Boolean(entry && entry.status === "active" && entry.authorizations.has(purpose));
    },
    async readAuditLog() {
      return structuredClone(await store.readRecords());
    }
  });
}

export const SF001_TRUST_AUTHORITY_FORMAT = FORMAT;
export const SF001_CHECKPOINT_SIGNING_PURPOSE = "sf001.checkpoint.sign";
