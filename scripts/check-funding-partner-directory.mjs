import { readFileSync } from "node:fs";
import { validatePartnerDirectory } from "./validate-funding-partner-directory.mjs";

const fixture = JSON.parse(readFileSync(new URL("../examples/funding/partner-directory-synthetic-1.0.0.json", import.meta.url), "utf8"));
const result = validatePartnerDirectory(fixture);
if (!result.valid) {
  console.error("FAIL: funding partner directory", result.errors);
  process.exit(1);
}
console.log("PASS: funding partner directory");
