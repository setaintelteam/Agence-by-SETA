import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/seta-mathematical-language-registry/1.0.0.schema.json");
const fixture = readJson("../examples/seta-mathematical-language-registry/1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateSchema = ajv.compile(schema);

export function validateMathRegistry(value) {
  const errors = [];
  if (!validateSchema(value)) errors.push(...(validateSchema.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`));
  const languageIds = new Set();
  const systemIds = new Set();
  for (const item of value?.languages ?? []) {
    if (languageIds.has(item.id)) errors.push(`duplicate language id: ${item.id}`);
    languageIds.add(item.id);
  }
  for (const item of value?.arithmetic_systems ?? []) {
    if (systemIds.has(item.id)) errors.push(`duplicate arithmetic system id: ${item.id}`);
    systemIds.add(item.id);
  }
  for (const id of languageIds) if (systemIds.has(id)) errors.push(`identifier is shared by language and arithmetic system: ${id}`);
  const known = new Set([...languageIds, ...systemIds]);
  for (const item of value?.languages ?? []) {
    for (const dependency of item.depends_on ?? []) if (!known.has(dependency)) errors.push(`${item.id}: unresolved dependency ${dependency}`);
  }
  for (const item of value?.arithmetic_systems ?? []) {
    for (const dependency of item.dependencies ?? []) if (!known.has(dependency)) errors.push(`${item.id}: unresolved dependency ${dependency}`);
  }
  return { valid: errors.length === 0, errors };
}

const result = validateMathRegistry(fixture);
assert.equal(result.valid, true, result.errors.join("\n"));
console.log(`SETA math registry valid: ${fixture.languages.length} languages/profiles, ${fixture.arithmetic_systems.length} arithmetic systems.`);
