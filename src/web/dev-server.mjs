import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createConsoleServer } from "../console/server.mjs";
import { InMemoryAtlasProjectRegistry } from "../atlas/project-registry.mjs";
import { FileAtlasProjectStore } from "../atlas/file-project-store.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = resolve(HERE, "../../web");
const STATIC_FILES = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/app.mjs", ["app.mjs", "text/javascript; charset=utf-8"]],
  ["/api-client.mjs", ["api-client.mjs", "text/javascript; charset=utf-8"]],
  ["/contracts.mjs", ["contracts.mjs", "text/javascript; charset=utf-8"]],
  ["/operator-workbench.mjs", ["operator-workbench.mjs", "text/javascript; charset=utf-8"]]
]);
const API_PATHS = new Set(["/health", "/v1/services", "/v1/tasks", "/v1/audit/events", "/v1/atlas/projects"]);
const MAX_RESPONSE_BYTES = 1024 * 1024;

function headers(response, type = "application/json; charset=utf-8") {
  response.setHeader("content-type", type);
  response.setHeader("cache-control", "no-store");
  response.setHeader("x-content-type-options", "nosniff");
  response.setHeader("referrer-policy", "no-referrer");
  response.setHeader("x-frame-options", "DENY");
  response.setHeader("permissions-policy", "camera=(), microphone=(), geolocation=()");
  response.setHeader("content-security-policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
}
function json(response, status, value) {
  headers(response);
  response.writeHead(status);
  response.end(JSON.stringify(value));
}
function isSafePort(value) {
  return Number.isInteger(value) && value >= 1 && value <= 65535;
}

export function createAgenceWebServer({ consolePort = 8787, timeoutMs = 5000, fetchImpl = globalThis.fetch } = {}) {
  if (!isSafePort(consolePort)) throw new RangeError("consolePort must be an integer from 1 to 65535.");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 30000) throw new RangeError("timeoutMs must be from 100 to 30000.");
  if (typeof fetchImpl !== "function") throw new TypeError("A Fetch-compatible function is required.");

  const server = createServer(async (request, response) => {
    const method = request.method ?? "GET";
    let parsedUrl;
    let pathname;
    try { parsedUrl = new URL(request.url ?? "/", "http://127.0.0.1"); pathname = parsedUrl.pathname; }
    catch { json(response, 400, { error: { code: "INVALID_URL", message: "The request URL is invalid." } }); return; }

    if (method !== "GET" && method !== "HEAD") {
      response.setHeader("allow", "GET, HEAD");
      json(response, 405, { error: { code: "METHOD_NOT_ALLOWED", message: "Only GET and HEAD are supported by this development gateway." } });
      return;
    }

    if (STATIC_FILES.has(pathname)) {
      const [filename, contentType] = STATIC_FILES.get(pathname);
      try {
        const body = await readFile(resolve(WEB_ROOT, filename));
        headers(response, contentType);
        response.writeHead(200, { "content-length": body.byteLength });
        response.end(method === "HEAD" ? undefined : body);
      } catch {
        json(response, 500, { error: { code: "STATIC_FILE_ERROR", message: "The requested application asset could not be read." } });
      }
      return;
    }

    const atlasDetail = /^\/v1\/atlas\/projects\/[a-z0-9][a-z0-9._-]{1,63}$/.test(pathname);
    const atlasHistory = /^\\/v1\\/atlas\\/projects\\/[a-z0-9][a-z0-9._-]{1,63}\\/history$/.test(pathname);
    if (API_PATHS.has(pathname) || atlasDetail || atlasHistory) {
      const allowedQuery = pathname === "/v1/audit/events" ? ["limit","cursor"]
        : pathname === "/v1/atlas/projects" ? ["limit","status","workspace","tag"]
        : atlasHistory ? ["limit","before_revision"] : [];
      if (parsedUrl.search && [...parsedUrl.searchParams.keys()].some(key => !allowedQuery.includes(key))) {
        json(response, 400, { error: { code: "INVALID_QUERY", message: "Query parameters are not allowed for this route." } });
        return;
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const upstream = await fetchImpl(`http://127.0.0.1:${consolePort}${pathname}${parsedUrl.search}`, {
          method: "GET", headers: { accept: "application/json" },
          redirect: "error", cache: "no-store", signal: controller.signal
        });
        const body = await upstream.text();
        if (new TextEncoder().encode(body).byteLength > MAX_RESPONSE_BYTES) {
          json(response, 502, { error: { code: "UPSTREAM_RESPONSE_TOO_LARGE", message: "The Console response exceeded the gateway limit." } });
          return;
        }
        headers(response);
        response.writeHead(upstream.status);
        response.end(body);
      } catch (error) {
        json(response, error?.name === "AbortError" ? 504 : 502, {
          error: { code: error?.name === "AbortError" ? "UPSTREAM_TIMEOUT" : "CONSOLE_API_UNAVAILABLE",
            message: "The loopback Console development API could not complete this request." }
        });
      } finally {
        clearTimeout(timer);
      }
      return;
    }

    json(response, 404, { error: { code: "ROUTE_NOT_FOUND", message: "No application or read-only API route matches this request." } });
  });

  return { server };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.env.NODE_ENV === "production") {
    process.stderr.write("Refusing to start the Agence development environment in production mode.\\n");
    process.exitCode = 1;
  } else {
    const port = Number(process.env.WEB_PORT ?? 8080);
    const consolePort = Number(process.env.CONSOLE_PORT ?? 8787);
    if (!isSafePort(port) || !isSafePort(consolePort) || port === consolePort) {
      process.stderr.write("WEB_PORT and CONSOLE_PORT must be valid, distinct TCP ports.\\n");
      process.exitCode = 1;
    } else {
      const storePath = process.env.ATLAS_PROJECT_STORE_PATH;
      const atlasProjects = new InMemoryAtlasProjectRegistry({ ...(storePath ? {store:new FileAtlasProjectStore({filePath:storePath})} : {}) });
      const consoleServer = createConsoleServer({atlasProjects}).server;
      const { server: webServer } = createAgenceWebServer({ consolePort });
      consoleServer.listen(consolePort, "127.0.0.1", () => {
        webServer.listen(port, "127.0.0.1", () => {
          process.stdout.write(`Agence local development app: http://127.0.0.1:${port}\\n`);
          process.stdout.write(`Read-only Console API proxy target: http://127.0.0.1:${consolePort}\\n`);
          process.stdout.write("Both services are loopback-only. No authentication, production deployment or task execution.\\n");
        });
      });
      const stop = () => {
        webServer.close(() => consoleServer.close(() => process.exit(0)));
      };
      process.on("SIGINT", stop);
      process.on("SIGTERM", stop);
    }
  }
}
