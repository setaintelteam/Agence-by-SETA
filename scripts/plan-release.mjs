import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

function arg(name) { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; }
function fail(message) { process.stderr.write("Release planner error: " + message + "\n"); process.exit(1); }
const manifestArg = arg("--manifest");
const artifactsArg = arg("--artifacts-dir");
if (!manifestArg || !artifactsArg) fail("usage: node scripts/plan-release.mjs --manifest <manifest.json> --artifacts-dir <directory>");
const manifestPath = path.resolve(manifestArg);
const artifactsPath = path.resolve(artifactsArg);
let manifest;
try { manifest = JSON.parse(await readFile(manifestPath, "utf8")); } catch (error) { fail("cannot read manifest: " + error.message); }
const schema = JSON.parse(await readFile(new URL("../schemas/release-manifest/1.0.0.schema.json", import.meta.url), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
if (!validate(manifest)) fail("manifest schema invalid: " + validate.errors.map(e => e.message).join("; "));
let artifactRoot;
try { artifactRoot = await realpath(artifactsPath); if (!(await stat(artifactRoot)).isDirectory()) fail("artifact path is not a directory"); }
catch (error) { fail("artifact directory unavailable: " + error.message); }
const results = [];
for (const artifact of manifest.artifacts) {
  const candidate = path.resolve(artifactRoot, artifact.filename);
  if (path.dirname(candidate) !== artifactRoot) { results.push({ platform: artifact.platform, filename: artifact.filename, status: "rejected_unsafe_path" }); continue; }
  try {
    const actualPath = await realpath(candidate);
    if (path.dirname(actualPath) !== artifactRoot) { results.push({ platform: artifact.platform, filename: artifact.filename, status: "rejected_symlink_escape" }); continue; }
    if (!(await stat(actualPath)).isFile()) { results.push({ platform: artifact.platform, filename: artifact.filename, status: "not_a_file" }); continue; }
    const digest = createHash("sha256").update(await readFile(actualPath)).digest("hex");
    results.push({ platform: artifact.platform, filename: artifact.filename, expected_sha256: artifact.sha256, actual_sha256: digest, status: digest === artifact.sha256 ? "verified" : "digest_mismatch" });
  } catch (error) {
    results.push({ platform: artifact.platform, filename: artifact.filename, status: error.code === "ENOENT" ? "missing" : "unreadable", ...(error.code === "ENOENT" ? {} : { detail: error.message }) });
  }
}
const verified = results.filter(x => x.status === "verified").length;
const plan = { plan_version: "1.0.0", product: manifest.product, release_version: manifest.release_version, source_commit: manifest.source_commit, channel: manifest.channel, execution_mode: "local_dry_run", network_access: "not_used", publication_authorized: false, result: verified === results.length ? "ready_for_human_review" : "blocked", summary: { total: results.length, verified, blocked: results.length - verified }, artifacts: results };
const planSchema = JSON.parse(await readFile(new URL("../schemas/release-plan/1.0.0.schema.json", import.meta.url), "utf8"));
const validatePlan = new Ajv2020({ allErrors: true, strict: true }).compile(planSchema);
if (!validatePlan(plan)) fail("internal release plan schema invalid: " + validatePlan.errors.map(e => e.message).join("; "));
process.stdout.write(JSON.stringify(plan, null, 2) + "\n");
if (plan.result === "blocked") process.exitCode = 2;
