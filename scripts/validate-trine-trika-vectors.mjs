import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/trine-trika/conformance-vectors/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/trine-trika/conformance-vectors-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
let failures = 0;

function expect(name, value, expected) {
  const actual = validate(value);
  if (actual !== expected) {
    failures += 1;
    console.error(`FAIL: ${name}`, validate.errors ?? "unexpectedly valid");
  } else {
    console.log(`PASS: ${name}`);
  }
}

expect("versioned TRINE/TRIKA design fixture", fixture, true);
expect("rejects unknown root property", { ...fixture, bypass: true }, false);
expect("rejects incorrect TAM width", { ...fixture, trine_tam: { ...fixture.trine_tam, word_width_trits: 26 } }, false);
expect("rejects duplicate unresolved decisions", { ...fixture, trika: { ...fixture.trika, required_unresolved_decisions: ["ownership", "ownership"] } }, false);
expect("rejects missing K3 row", { ...fixture, kleene_k3: { ...fixture.kleene_k3, and: { FALSE: fixture.kleene_k3.and.FALSE, UNKNOWN: fixture.kleene_k3.and.UNKNOWN } } }, false);

if (failures > 0) process.exitCode = 1;
