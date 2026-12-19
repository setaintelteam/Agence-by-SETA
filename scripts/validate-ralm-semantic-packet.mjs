import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { validateSemanticPacket } from "../src/ralm/semantic-runtime.mjs";

const schema = JSON.parse(readFileSync(new URL("../schemas/ralm/semantic-packet/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/ralm/semantic-packet-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);
if (!validate(fixture)) {
  process.stderr.write(JSON.stringify(validate.errors, null, 2) + "\n");
  process.exit(1);
}
validateSemanticPacket(fixture);
process.stdout.write("PASS: semantic packet schema and runtime validation\n");
