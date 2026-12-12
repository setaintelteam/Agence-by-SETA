import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSyntheticResearchRecorder, ResearchRecordError } from "../../src/saidr-sads/recorder.mjs";

function fixture(name) {
  return JSON.parse(readFileSync(new URL(`../../examples/saidrsads/${name}`, import.meta.url), "utf8"));
}

function seededRecorder() {
  const recorder = createSyntheticResearchRecorder();
  recorder.recordAnimalProfile(fixture("animal-profile.valid.json"));
  recorder.recordResearchSession(fixture("research-session.valid.json"));
  return recorder;
}

test("records a synthetic animal profile and session in dependency order", () => {
  const recorder = seededRecorder();
  assert.deepEqual(recorder.counts(), {
    animalProfile: 1,
    researchSession: 1,
    observation: 0,
    welfareEvent: 0,
    defensiveAlert: 0
  });
});

test("rejects records without an explicit synthetic marker", () => {
  const recorder = createSyntheticResearchRecorder();
  const profile = fixture("animal-profile.valid.json");
  delete profile.synthetic_data;
  assert.throws(
    () => recorder.recordAnimalProfile(profile),
    error => error instanceof ResearchRecordError && error.code === "synthetic_data_required"
  );
});

test("rejects invalid schema fixtures", () => {
  const recorder = createSyntheticResearchRecorder();
  assert.throws(
    () => recorder.recordAnimalProfile(fixture("animal-profile.invalid.json")),
    error => error instanceof ResearchRecordError && error.code === "schema_invalid"
  );
});

test("requires an active animal profile before a research session", () => {
  const recorder = createSyntheticResearchRecorder();
  assert.throws(
    () => recorder.recordResearchSession(fixture("research-session.valid.json")),
    error => error instanceof ResearchRecordError && error.code === "animal_profile_required"
  );
});

test("records an observation only for a known matching session", () => {
  const recorder = seededRecorder();
  const saved = recorder.recordObservation(fixture("observation.valid.json"));
  assert.equal(saved.event_id, "OBS-SYNTH-001");
  assert.equal(recorder.counts().observation, 1);
});

test("rejects observation that references an unknown session", () => {
  const recorder = seededRecorder();
  const observation = fixture("observation.valid.json");
  observation.session_id = "SESSION-DOES-NOT-EXIST";
  assert.throws(
    () => recorder.recordObservation(observation),
    error => error instanceof ResearchRecordError && error.code === "session_reference_not_found"
  );
});

test("rejects animal/session reference mismatch", () => {
  const recorder = seededRecorder();
  const observation = fixture("observation.valid.json");
  observation.animal_ref = "ANIMAL-SYNTH-OTHER";
  assert.throws(
    () => recorder.recordObservation(observation),
    error => error instanceof ResearchRecordError && error.code === "animal_session_mismatch"
  );
});

test("records welfare events as append-only events", () => {
  const recorder = seededRecorder();
  recorder.recordWelfareEvent(fixture("welfare-event.valid.json"));
  assert.equal(recorder.counts().welfareEvent, 1);
});

test("records defensive alerts without exposing an actuation interface", () => {
  const recorder = createSyntheticResearchRecorder();
  recorder.recordDefensiveAlert(fixture("defensive-alert.valid.json"));
  assert.equal(recorder.counts().defensiveAlert, 1);
  assert.equal("dispatchAnimal" in recorder, false);
  assert.equal("controlDevice" in recorder, false);
});

test("rejects duplicate identifiers instead of overwriting source records", () => {
  const recorder = seededRecorder();
  const observation = fixture("observation.valid.json");
  recorder.recordObservation(observation);
  assert.throws(
    () => recorder.recordObservation(observation),
    error => error instanceof ResearchRecordError && error.code === "duplicate_record"
  );
});

test("returned values and list results cannot mutate stored records", () => {
  const recorder = createSyntheticResearchRecorder();
  const profile = fixture("animal-profile.valid.json");
  const returned = recorder.recordAnimalProfile(profile);
  returned.care_context.notes = "caller mutation";
  const listed = recorder.list("animalProfile");
  listed[0].care_context.notes = "list mutation";
  assert.equal(recorder.list("animalProfile")[0].care_context.notes, "Synthetic fixture; not a real animal record.");
});

test("rejects unsupported record types", () => {
  const recorder = createSyntheticResearchRecorder();
  assert.throws(
    () => recorder.list("realTimeLocation"),
    error => error instanceof ResearchRecordError && error.code === "unknown_record_type"
  );
});
