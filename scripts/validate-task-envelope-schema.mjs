import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/task-envelope/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/task-envelope/test-only-example.json", import.meta.url), "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: true, validateFormats: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

if (!validate(fixture)) {
  console.error("Task Envelope schema validation failed:");
  console.error(JSON.stringify(validate.errors, null, 2));
  process.exitCode = 1;
} else {
  console.log("Task Envelope 1.0.0 schema: PASS (Draft 2020-12; formats asserted).");
}
