import { readFileSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../../schemas/book-manifest/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validateManifest = ajv.compile(schema);
const MAX_INDEX_BYTES = 256 * 1024;

function isWithin(parent, child) {
  const rel = relative(parent, child);
  return rel !== "" && rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

/**
 * Load a local arithmetic book package as inert text.
 * This resolver validates structure and path containment only; it does not verify
 * package digests, signatures, signer authority, dependencies or execution rights.
 */
export function resolveBookPackage(packageDirectory) {
  if (typeof packageDirectory !== "string" || packageDirectory.length === 0) {
    throw new TypeError("package_directory_required");
  }

  const packageRoot = realpathSync(packageDirectory);
  if (!statSync(packageRoot).isDirectory()) throw new Error("package_root_not_directory");

  const manifestPath = resolve(packageRoot, "book.manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (manifest.manifest_version !== "1.0.0") throw new Error("unsupported_manifest_version");
  if (!validateManifest(manifest)) {
    const error = new Error("invalid_book_manifest");
    error.validationErrors = validateManifest.errors;
    throw error;
  }

  const contentPath = resolve(packageRoot, manifest.content_root);
  const contentRealPath = realpathSync(contentPath);
  if (!isWithin(packageRoot, contentRealPath)) throw new Error("content_root_outside_package");
  if (!statSync(contentRealPath).isDirectory()) throw new Error("content_root_not_directory");

  const indexPath = resolve(contentRealPath, "README.md");
  const indexRealPath = realpathSync(indexPath);
  if (!isWithin(contentRealPath, indexRealPath)) throw new Error("content_index_outside_content_root");
  const indexStat = statSync(indexRealPath);
  if (!indexStat.isFile()) throw new Error("content_index_not_file");
  if (indexStat.size > MAX_INDEX_BYTES) throw new Error("content_index_too_large");

  return Object.freeze({
    book_id: manifest.book_id,
    title: manifest.title,
    version: manifest.version,
    manifest_version: manifest.manifest_version,
    execution_mode: "read_only",
    trust_status: "unverified",
    signature_verified: false,
    content: readFileSync(indexRealPath, "utf8")
  });
}
