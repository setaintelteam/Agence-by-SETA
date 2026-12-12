import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const SCHEMAS = {
  animalProfile: "../../schemas/saidr/animal-profile/1.0.0.schema.json",
  researchSession: "../../schemas/saidr/research-session/1.0.0.schema.json",
  observation: "../../schemas/saidr/observation/1.0.0.schema.json",
  welfareEvent: "../../schemas/saidr/welfare-event/1.0.0.schema.json",
  defensiveAlert: "../../schemas/sads/defensive-alert/1.0.0.schema.json"
};

const IDS = {
  animalProfile: "animal_ref",
  researchSession: "session_id",
  observation: "event_id",
  welfareEvent: "welfare_event_id",
  defensiveAlert: "alert_id"
};

export class ResearchRecordError extends Error {
  constructor(code, message, details = []) {
    super(message);
    this.name = "ResearchRecordError";
    this.code = code;
    this.details = details;
  }
}

function cloneJson(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    throw new ResearchRecordError("non_json_record", "Records must contain JSON-compatible values.");
  }
}

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

/**
 * Creates a process-local, append-only recorder for synthetic SAIDR/SADS test data.
 * It intentionally has no filesystem, network, device, or live-animal data interface.
 */
export function createSyntheticResearchRecorder() {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv, { mode: "full" });

  const validators = Object.fromEntries(
    Object.entries(SCHEMAS).map(([name, path]) => {
      const schema = JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
      return [name, ajv.compile(schema)];
    })
  );

  const records = Object.fromEntries(Object.keys(SCHEMAS).map(name => [name, []]));
  const identifiers = Object.fromEntries(Object.keys(SCHEMAS).map(name => [name, new Set()]));

  function validateAndClone(type, input) {
    if (!Object.hasOwn(SCHEMAS, type)) {
      throw new ResearchRecordError("unknown_record_type", `Unsupported record type: ${type}`);
    }
    const value = cloneJson(input);
    if (value?.synthetic_data !== true) {
      throw new ResearchRecordError("synthetic_data_required", "This prototype accepts synthetic fixtures only.");
    }
    const validate = validators[type];
    if (!validate(value)) {
      throw new ResearchRecordError("schema_invalid", `Record failed the ${type} schema.`, cloneJson(validate.errors ?? []));
    }
    const id = value[IDS[type]];
    if (identifiers[type].has(id)) {
      throw new ResearchRecordError("duplicate_record", `Duplicate ${type} identifier: ${id}`);
    }
    return value;
  }

  function append(type, input) {
    const value = validateAndClone(type, input);

    if (type === "researchSession") {
      const animal = records.animalProfile.find(item => item.animal_ref === value.animal_ref);
      if (!animal || animal.profile_status !== "active") {
        throw new ResearchRecordError("animal_profile_required", "An active animal profile must be recorded before its session.");
      }
    }

    if (type === "observation" || type === "welfareEvent") {
      const session = records.researchSession.find(item => item.session_id === value.session_id);
      if (!session) {
        throw new ResearchRecordError("session_reference_not_found", "The referenced research session does not exist in this recorder.");
      }
      if (session.animal_ref !== value.animal_ref) {
        throw new ResearchRecordError("animal_session_mismatch", "The record animal_ref does not match its session.");
      }
    }

    identifiers[type].add(value[IDS[type]]);
    records[type].push(deepFreeze(value));
    return cloneJson(value);
  }

  function list(type) {
    if (!Object.hasOwn(records, type)) {
      throw new ResearchRecordError("unknown_record_type", `Unsupported record type: ${type}`);
    }
    return records[type].map(cloneJson);
  }

  function counts() {
    return Object.fromEntries(Object.entries(records).map(([type, items]) => [type, items.length]));
  }

  return Object.freeze({
    recordAnimalProfile: value => append("animalProfile", value),
    recordResearchSession: value => append("researchSession", value),
    recordObservation: value => append("observation", value),
    recordWelfareEvent: value => append("welfareEvent", value),
    recordDefensiveAlert: value => append("defensiveAlert", value),
    list,
    counts
  });
}
