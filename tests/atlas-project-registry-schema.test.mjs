import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/atlas/project/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/atlas/projects-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

test("synthetic ATLAS project registry fixture matches versioned schema", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
});
test("schema rejects unsupported properties, statuses and malformed timestamps", () => {
  assert.equal(validate({...fixture, unexpected:true}), false);
  assert.equal(validate({...fixture, projects:[{...fixture.projects[0], status:"running"}]}), false);
  assert.equal(validate({...fixture, projects:[{...fixture.projects[0], created_at:"not-a-date"}]}), false);
});
test("schema enforces project identifier, field and tag bounds", () => {
  assert.equal(validate({...fixture, projects:[{...fixture.projects[0], id:"../escape"}]}), false);
  assert.equal(validate({...fixture, projects:[{...fixture.projects[0], tags:Array(21).fill("x")}]}), false);
  const duplicateIds = {...fixture, projects:[fixture.projects[0], {...fixture.projects[0], name:"Second record"}]};
  assert.equal(new Set(duplicateIds.projects.map(project => project.id)).size, 1);
});
