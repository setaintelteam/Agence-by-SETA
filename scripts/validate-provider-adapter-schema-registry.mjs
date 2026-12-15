import { readFileSync } from "node:fs";
import { resolveProviderAdapterSchemas } from "../src/provider-adapter/schema-registry.mjs";

const root = new URL("../", import.meta.url);
const descriptor = JSON.parse(readFileSync(new URL("examples/provider-adapter/read-only-reference-adapter-1.0.0.json", root), "utf8"));
const result = resolveProviderAdapterSchemas(descriptor);
if (!result.valid) {
  console.error("FAIL: provider payload schema registry", result.errors);
  process.exit(1);
}
console.log("PASS: provider payload schema registry");
