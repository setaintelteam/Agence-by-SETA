import { readFileSync } from "node:fs";
import {
  validateProviderAdapterDescriptor,
  validateReferenceLookupInput,
  validateReferenceLookupOutput
} from "../src/provider-adapter/validate.mjs";

const root = new URL("../", import.meta.url);
const descriptor = JSON.parse(readFileSync(new URL("examples/provider-adapter/read-only-reference-adapter-1.0.0.json", root), "utf8"));
const input = JSON.parse(readFileSync(new URL("examples/provider-adapter/reference-lookup-input.synthetic.json", root), "utf8"));
const output = JSON.parse(readFileSync(new URL("examples/provider-adapter/reference-lookup-output.synthetic.json", root), "utf8"));
const checks = [
  ["adapter descriptor", validateProviderAdapterDescriptor(descriptor)],
  ["reference lookup input", validateReferenceLookupInput(input)],
  ["reference lookup output", validateReferenceLookupOutput(output)]
];
let failed = false;
for (const [name, result] of checks) {
  if (!result.valid) {
    failed = true;
    console.error(`FAIL: ${name}`, result.errors);
  } else {
    console.log(`PASS: ${name}`);
  }
}
if (failed) process.exit(1);
