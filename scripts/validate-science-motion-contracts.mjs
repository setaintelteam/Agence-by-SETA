import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const here = path.dirname(fileURLToPath(import.meta.url));
const schemaRoot = path.resolve(here, "../schemas/science-motion");
const files = fs.readdirSync(schemaRoot).map((name) => path.join(schemaRoot, name, "1.0.0.schema.json"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
if (files.length !== 8) throw new Error(`Expected 8 Science Motion schemas; found ${files.length}`);
for (const file of files) {
  const schema = JSON.parse(fs.readFileSync(file, "utf8"));
  ajv.compile(schema);
  process.stdout.write(`PASS schema compile: ${path.relative(process.cwd(), file)}\\n`);
}
