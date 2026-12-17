import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schemaPath = new URL("../schemas/release-manifest/1.0.0.schema.json", import.meta.url);
const fixturePath = new URL("../examples/release-manifest/release-candidate-synthetic-1.0.0.json", import.meta.url);
const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
const manifest = JSON.parse(readFileSync(fixturePath, "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);

if (!validate(manifest)) {
  process.stderr.write("Release manifest invalid:\\n" + ajv.errorsText(validate.errors) + "\\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Release manifest valid (synthetic fixture; dry-run only).\\n");
}
