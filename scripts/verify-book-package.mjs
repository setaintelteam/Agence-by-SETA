import { createHash } from "node:crypto";
import { readFile, lstat, realpath, readdir } from "node:fs/promises";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(await readFile(new URL("../schemas/book-package-index/1.0.0.schema.json", import.meta.url), "utf8"));
const validateIndex = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const canonicalEntries = (files) => JSON.stringify([...files]
  .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
  .map(({ path: filePath, sha256: digest, size_bytes: size }) => [filePath, digest, size]));

export async function verifyBookPackage(packageDirectory) {
  const root = await realpath(packageDirectory);
  const index = JSON.parse(await readFile(path.join(root, "package-index.json"), "utf8"));
  if (!validateIndex(index)) {
    const details = (validateIndex.errors ?? []).map((e) => (e.instancePath || "/") + " " + e.message).join("; ");
    throw new Error("Invalid package index: " + details);
  }
  const seen = new Set();
  for (const entry of index.files) {
    if (seen.has(entry.path)) throw new Error("Duplicate package path: " + entry.path);
    seen.add(entry.path);
    const candidate = path.resolve(root, entry.path);
    if (!candidate.startsWith(root + path.sep)) throw new Error("Path escapes package root: " + entry.path);
    const stat = await lstat(candidate);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error("Package entry is not a regular file: " + entry.path);
    const actualPath = await realpath(candidate);
    if (!actualPath.startsWith(root + path.sep)) throw new Error("Resolved path escapes package root: " + entry.path);
    const bytes = await readFile(actualPath);
    if (bytes.length !== entry.size_bytes) throw new Error("Size mismatch: " + entry.path);
    if (sha256(bytes) !== entry.sha256) throw new Error("SHA-256 mismatch: " + entry.path);
  }
  const expectedFiles = new Set(index.files.map((entry) => entry.path));
  const actualFiles = new Set();
  async function collectFiles(directory, relative = "") {
    for (const item of await readdir(directory, { withFileTypes: true })) {
      const rel = relative ? relative + "/" + item.name : item.name;
      const full = path.join(directory, item.name);
      if (item.isSymbolicLink()) throw new Error("Symbolic links are not permitted in a package: " + rel);
      if (item.isDirectory()) await collectFiles(full, rel);
      else if (item.isFile()) { if (rel !== "package-index.json" && rel !== index.manifest_path) actualFiles.add(rel); }
      else throw new Error("Unsupported package filesystem entry: " + rel);
    }
  }
  await collectFiles(root);
  for (const rel of actualFiles) if (!expectedFiles.has(rel)) throw new Error("Unlisted package file: " + rel);
  for (const rel of expectedFiles) if (!actualFiles.has(rel)) throw new Error("Missing indexed package file: " + rel);

  const digest = sha256(canonicalEntries(index.files));
  if (digest !== index.package_digest) throw new Error("Package digest mismatch");
  const manifestPath = path.resolve(root, index.manifest_path);
  const manifestStat = await lstat(manifestPath);
  if (!manifestStat.isFile() || manifestStat.isSymbolicLink()) throw new Error("Manifest is not a regular file");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest.book_id !== index.package_id) throw new Error("Package ID does not match book manifest");
  return { valid: true, package_id: index.package_id, files_verified: index.files.length, package_digest: digest, authenticated: false, execution_authorized: false };
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const target = process.argv[2];
  if (!target) { console.error("Usage: node scripts/verify-book-package.mjs <package-directory>"); process.exit(2); }
  try { console.log(JSON.stringify(await verifyBookPackage(target), null, 2)); }
  catch (error) { console.error("BOOK_PACKAGE_INVALID: " + error.message); process.exit(1); }
}