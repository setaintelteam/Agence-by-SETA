import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/atlas/project/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/atlas/projects-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
if (!validate(fixture)) {
  console.error("FAIL: ATLAS project registry fixture", validate.errors);
  process.exit(1);
}
const ids = fixture.projects.map(project => project.id);
if (new Set(ids).size !== ids.length) {
  console.error("FAIL: duplicate project identifiers");
  process.exit(1);
}
const duplicate = { ...fixture, projects: [...fixture.projects, fixture.projects[0]] };
if (validate(duplicate)) {
  console.error("FAIL: duplicate project records were accepted by structural validation");
  process.exit(1);
}
console.log(`PASS: ${fixture.projects.length} synthetic ATLAS project record(s) satisfy schema 1.0.0`);
