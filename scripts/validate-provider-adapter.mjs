import { readFileSync } from "node:fs";
import { validateProviderAdapterContract } from "../src/provider-adapter/validate.mjs";
const descriptor = JSON.parse(readFileSync(new URL("../examples/provider-adapter/read-only-reference-adapter-1.0.0.json", import.meta.url), "utf8"));
const result = validateProviderAdapterContract(descriptor);
if (!result.valid) {
  console.error("FAIL: provider adapter descriptor", result.errors);
  process.exit(1);
}
console.log("PASS: read-only reference adapter descriptor conforms to Provider Adapter Contract 1.0.0");
