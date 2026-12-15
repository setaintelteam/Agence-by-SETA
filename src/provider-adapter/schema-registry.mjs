import { readFileSync } from "node:fs";

const schemaFiles = new Map([
  ["urn:seta:schemas:reference-lookup-input:1.0.0", new URL("../../schemas/provider-adapter/reference-lookup-input/1.0.0.schema.json", import.meta.url)],
  ["urn:seta:schemas:reference-lookup-output:1.0.0", new URL("../../schemas/provider-adapter/reference-lookup-output/1.0.0.schema.json", import.meta.url)]
]);

export function resolveProviderAdapterSchema(schemaId) {
  if (typeof schemaId !== "string" || !schemaFiles.has(schemaId)) {
    return { valid: false, error: { code: "SCHEMA_ID_NOT_REGISTERED", schema_id: schemaId ?? null } };
  }
  const schema = JSON.parse(readFileSync(schemaFiles.get(schemaId), "utf8"));
  if (schema.$id !== schemaId) {
    return { valid: false, error: { code: "SCHEMA_ID_FILE_MISMATCH", schema_id: schemaId, file_schema_id: schema.$id } };
  }
  return { valid: true, schema };
}

export function resolveProviderAdapterSchemas(descriptor) {
  const input = resolveProviderAdapterSchema(descriptor?.input_schema_id);
  const output = resolveProviderAdapterSchema(descriptor?.output_schema_id);
  const errors = [];
  if (!input.valid) errors.push({ role: "input", ...input.error });
  if (!output.valid) errors.push({ role: "output", ...output.error });
  return { valid: errors.length === 0, errors, schemas: errors.length ? null : { input: input.schema, output: output.schema } };
}
