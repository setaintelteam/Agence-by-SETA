import { readFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED_PATHS = ["/", "/health", "/v1/services", "/v1/tasks", "/v1/tasks/{task_id}"];

export async function validateConsoleOpenApiContract({
  root = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
} = {}) {
  const errors = [];
  const specPath = resolve(root, "openapi/console-v1.openapi.json");
  let document;

  try {
    document = JSON.parse(await readFile(specPath, "utf8"));
  } catch (error) {
    return { valid: false, errors: [`OpenAPI document could not be parsed: ${error.message}`] };
  }

  if (document.openapi !== "3.1.0") errors.push("OpenAPI version must be 3.1.0.");
  if (!Array.isArray(document.servers) || !document.servers.some(server =>
    typeof server.url === "string" && server.url.startsWith("http://127.0.0.1:")
  )) errors.push("A loopback-only development server URL must be declared.");

  for (const path of REQUIRED_PATHS) {
    if (!Object.hasOwn(document.paths ?? {}, path)) errors.push(`Required path is missing: ${path}`);
  }

  const postDescription = document.paths?.["/v1/tasks"]?.post?.description ?? "";
  if (!postDescription.includes("never dispatch")) {
    errors.push("Task intake description must explicitly state that it never dispatches.");
  }
  if (document.components?.schemas?.TaskAcceptance?.properties?.execution_status?.const !== "NOT_DISPATCHED") {
    errors.push("Task acceptance must declare execution_status as NOT_DISPATCHED.");
  }

  const refs = new Set();
  function collectRefs(value) {
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      if (key === "$ref" && typeof child === "string" && !child.startsWith("#")) refs.add(child);
      else collectRefs(child);
    }
  }
  collectRefs(document);

  for (const ref of refs) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(ref)) {
      errors.push(`Network or scheme-based reference is not permitted: ${ref}`);
      continue;
    }
    const relativePath = ref.split("#", 1)[0];
    const target = resolve(dirname(specPath), relativePath);
    const fromRoot = relative(root, target);
    if (isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(`..${process.platform === "win32" ? "\\" : "/"}`)) {
      errors.push(`Reference escapes repository root: ${ref}`);
      continue;
    }
    try {
      JSON.parse(await readFile(target, "utf8"));
    } catch (error) {
      errors.push(`Reference could not be read as JSON (${ref}): ${error.message}`);
    }
  }

  return { valid: errors.length === 0, errors, version: document.openapi, paths: Object.keys(document.paths ?? {}), externalReferences: [...refs] };
}
