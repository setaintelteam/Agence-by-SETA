import { assertHealth, assertServiceList, assertTaskList, assertAuditEventList, assertAtlasProjectCatalogue, assertAtlasRepositorySnapshot, assertAtlasFilePreview, ContractError } from "./contracts.mjs";

const ALLOWED_PATHS = new Set(["/health", "/v1/services", "/v1/tasks", "/v1/audit/events", "/v1/atlas/projects", "/v1/atlas/repository-snapshot", "/v1/atlas/file-preview"]);
const DEFAULT_TIMEOUT_MS = 5000;
const MAX_RESPONSE_BYTES = 1024 * 1024;

export class ApiClientError extends Error {
  constructor(message, { code = "API_ERROR", status = 0 } = {}) {
    super(message); this.name = "ApiClientError"; this.code = code; this.status = status;
  }
}
export class ConsoleApiClient {
  constructor({ fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
    if (typeof fetchImpl !== "function") throw new TypeError("A Fetch-compatible function is required.");
    if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 30000) {
      throw new RangeError("timeoutMs must be an integer from 100 to 30000.");
    }
    this.fetchImpl = fetchImpl;
    this.timeoutMs = timeoutMs;
  }
  async #get(path, guard, allowedQuery = []) {
    let parsed;
    try { parsed = new URL(path, "http://agence.local"); }
    catch { throw new ApiClientError("Endpoint is not in the read-only allowlist.", { code: "PATH_NOT_ALLOWED" }); }
    if (parsed.origin !== "http://agence.local" || !ALLOWED_PATHS.has(parsed.pathname) ||
        (parsed.search && [...parsed.searchParams.keys()].some(key => !allowedQuery.includes(key)))) {
      throw new ApiClientError("Endpoint is not in the read-only allowlist.", { code: "PATH_NOT_ALLOWED" });
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetchImpl(path, {
        method: "GET",
        headers: { accept: "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        signal: controller.signal
      });
      if (!response || !response.ok) {
        throw new ApiClientError("The Console API returned an unsuccessful response.", {
          code: "HTTP_ERROR", status: response?.status ?? 0
        });
      }
      const declaredLength = Number(response.headers?.get?.("content-length") ?? 0);
      if (declaredLength > MAX_RESPONSE_BYTES) {
        throw new ApiClientError("The API response exceeded the configured size limit.", { code: "RESPONSE_TOO_LARGE" });
      }
      const text = await response.text();
      if (new TextEncoder().encode(text).byteLength > MAX_RESPONSE_BYTES) {
        throw new ApiClientError("The API response exceeded the configured size limit.", { code: "RESPONSE_TOO_LARGE" });
      }
      let data;
      try { data = JSON.parse(text); }
      catch { throw new ApiClientError("The Console API returned invalid JSON.", { code: "INVALID_JSON" }); }
      return guard(data);
    } catch (error) {
      if (error instanceof ApiClientError || error instanceof ContractError) throw error;
      if (error?.name === "AbortError") throw new ApiClientError("The Console API request timed out.", { code: "TIMEOUT" });
      throw new ApiClientError("The Console API could not be reached.", { code: "NETWORK_ERROR" });
    } finally {
      clearTimeout(timer);
    }
  }
  getHealth() { return this.#get("/health", assertHealth); }
  getServices() { return this.#get("/v1/services", assertServiceList); }
  getTasks() { return this.#get("/v1/tasks", assertTaskList); }
  getAtlasProjects() { return this.#get("/v1/atlas/projects", assertAtlasProjectCatalogue); }
  getAtlasRepositorySnapshot() { return this.#get("/v1/atlas/repository-snapshot", assertAtlasRepositorySnapshot); }
  getAtlasFilePreview(path) {
    if (typeof path !== "string" || !path || path.startsWith("/") || path.split("/").some(part => !part || part === "." || part === "..") || path.includes(String.fromCharCode(92))) {
      throw new ApiClientError("ATLAS preview path is invalid.", { code: "INVALID_ATLAS_PREVIEW_PATH" });
    }
    const query = new URLSearchParams({ path });
    return this.#get(`/v1/atlas/file-preview?${query}`, assertAtlasFilePreview, ["path"]);
  }
  getAuditEvents({ limit = 50, cursor = null } = {}) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
        !(cursor === null || (typeof cursor === "string" && /^(?:0|[1-9]\d{0,14})$/.test(cursor)))) {
      throw new ApiClientError("Audit pagination options are invalid.", { code: "INVALID_AUDIT_OPTIONS" });
    }
    const query = new URLSearchParams({ limit: String(limit) });
    if (cursor !== null) query.set("cursor", cursor);
    return this.#get(`/v1/audit/events?${query}`, assertAuditEventList, ["limit", "cursor"]);
  }
}
