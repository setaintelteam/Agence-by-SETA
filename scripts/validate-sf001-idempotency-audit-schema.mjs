import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/sf-001/idempotency-audit-event/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/sf-001/idempotency-audit-event-test.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);
const cases = [
  ["valid claim event", fixture, true],
  ["reject raw key field", { ...fixture, idempotency_key: "secret" }, false],
  ["reject execution authorization", { ...fixture, execution_authorized: true }, false],
  ["reject transition/state mismatch", { ...fixture, transition: "claim_created", prior_state: "outcome_unknown" }, false],
  ["reject malformed digest", { ...fixture, idempotency_key_digest: "plain-key" }, false],
  ["reject duplicate evidence refs", { ...fixture, evidence_refs: [...fixture.evidence_refs, ...fixture.evidence_refs] }, false]
];
let failed = 0;
for (const [name, value, expected] of cases) {
  const actual = validate(value);
  if (actual !== expected) {
    failed += 1;
    console.error("FAIL", name, validate.errors);
  } else console.log("PASS", name);
}
if (failed) process.exitCode = 1;
else console.log("All SF-001 idempotency audit schema cases passed.");
