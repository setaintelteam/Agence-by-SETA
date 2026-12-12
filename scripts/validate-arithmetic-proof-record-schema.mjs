import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/arithmetic-proof-record/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/arithmetic-proof-record/integer-addition-001.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);
let failures = 0;

function expect(name, record, shouldBeValid) {
  const valid = validate(record);
  if (valid !== shouldBeValid) {
    failures += 1;
    console.error(`FAIL: ${name}`, shouldBeValid ? validate.errors : "unexpectedly validated");
  } else {
    console.log(`PASS: ${name}`);
  }
}

expect("integer addition fixture", fixture, true);
expect("rejects unknown top-level property", { ...fixture, hidden: true }, false);
expect("rejects malformed integer encoding", {
  ...fixture,
  inputs: fixture.inputs.map((input, index) => index === 0
    ? { ...input, value: { kind: "integer", integer: "02" } }
    : input)
}, false);
expect("rejects zero rational denominator", {
  ...fixture,
  inputs: [{ ...fixture.inputs[0], value: { kind: "rational", numerator: "1", denominator: "0" } }, fixture.inputs[1]]
}, false);
expect("rejects unsupported status", { ...fixture, status: "CERTAIN" }, false);
expect("rejects missing provenance digest", {
  ...fixture,
  provenance: Object.fromEntries(Object.entries(fixture.provenance).filter(([key]) => key !== "content_digest"))
}, false);
expect("rejects malformed creation timestamp", {
  ...fixture,
  provenance: { ...fixture.provenance, created_at: "not-a-date" }
}, false);

if (failures) {
  console.error(`${failures} arithmetic proof schema case(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("All arithmetic proof-record schema cases passed.");
}
