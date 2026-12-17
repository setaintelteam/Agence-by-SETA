import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(await readFile(new URL("../schemas/artifact-provenance/1.0.0.schema.json", import.meta.url), "utf8"));
const record = JSON.parse(await readFile(new URL("../examples/artifact-provenance/provenance-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const errors = [];
if (!validate(record)) errors.push(...validate.errors.map(error => error.message));
if (record.verification.review_status === "passed" && (!record.verification.digest_checked || !record.verification.signature_checked || record.builder.identity_status !== "verified_by_trusted_system")) {
  errors.push("passed review requires digest, signature and trusted builder identity checks");
}
if (record.build.completed_at < record.build.started_at) errors.push("build completion precedes build start");
if (errors.length) {
  process.stderr.write("Artifact provenance invalid:\n" + errors.join("\n") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Artifact provenance record valid (synthetic trust state; no independent verification implied).\n");
}
