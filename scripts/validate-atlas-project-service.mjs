import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/atlas/project/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/atlas/project-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
if (!validate(fixture)) {
  console.error("FAIL: ATLAS project fixture does not match schema 1.0.0", validate.errors);
  process.exit(1);
}
console.log("PASS: synthetic ATLAS project fixture matches schema 1.0.0");
