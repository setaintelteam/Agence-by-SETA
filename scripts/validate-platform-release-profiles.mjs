import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(await readFile(new URL("../schemas/platform-release-profile/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(await readFile(new URL("../examples/platform-release-profile/platform-profiles-1.0.0.json", import.meta.url), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
const errors = [];
if (!validate(fixture)) errors.push(...validate.errors.map(error => error.message));
const platforms = fixture.profiles.map(profile => profile.platform);
if (new Set(platforms).size !== 6) errors.push("platform profiles must cover six unique platforms");
for (const profile of fixture.profiles) {
  if (!profile.minimum_evidence.includes("source_commit") || !profile.minimum_evidence.includes("artifact_sha256")) {
    errors.push(profile.platform + " is missing source or digest evidence");
  }
  if (!profile.signing_required) errors.push(profile.platform + " must require signing review");
}
if (errors.length) {
  process.stderr.write("Platform release profile invalid:\n" + errors.join("\n") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Six-platform release profile valid (requirements only; no binaries or signatures verified).\n");
}
