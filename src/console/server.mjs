import { createServer } from "node:http";
import { validateTaskEnvelope } from "../task-envelope/validate.mjs";
import { transitionTaskState } from "../task-envelope/lifecycle.mjs";
import { SERVICE_CATALOG } from "./registry.mjs";
import { InMemoryAtlasProjectRegistry, AtlasProjectError } from "../atlas/project-registry.mjs";

const MAX_BODY_BYTES = 64 * 1024;

function sendJson(response, statusCode, value) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  response.end(JSON.stringify(value));
}

function failure(code, message, details = [], correlationId) {
  return {
    error: {
      code,
      message,
      details,
      ...(correlationId ? { correlation_id: correlationId } : {})
    }
  };
}

function readJson(request, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;

    request.on("data", chunk => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        settled = true;
        reject(Object.assign(new Error("body_too_large"), { statusCode: 413 }));
        request.resume();
        return;
      }
      chunks.push(chunk);
    });

    request.on("end", () => {
      if (settled) return;
      if (size === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("invalid_json"), { statusCode: 400 }));
      }
    });

    request.on("error", error => {
      if (!settled) reject(error);
    });
  });
}

function stableStringify(value) {
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  if (value !== null && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key =>
      JSON.stringify(key) + ":" + stableStringify(value[key])
    ).join(",") + "}";
  }
  return JSON.stringify(value);
}

export function createConsoleServer({ now = () => new Date(), services = SERVICE_CATALOG, atlasProjects = new InMemoryAtlasProjectRegistry() } = {}) {
  const tasks = new Map();
  const idempotency = new Map();

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    const method = request.method ?? "GET";

    try {
      if (method === "GET" && url.pathname === "/health") {
        sendJson(response, 200, {
          service: "console.seta",
          status: "ok",
          environment: "local-development",
          storage: atlasProjects.storage,
          atlas_durable: false,
          production_ready: false,
          external_dispatch: false
        });
        return;
      }

      if (method === "GET" && url.pathname === "/v1/services") {
        sendJson(response, 200, {
          items: services,
          count: services.length,
          source: "static-repository-catalogue",
          live_health_probed: false
        });
        return;
      }

      if (method === "GET" && url.pathname === "/v1/atlas/projects") {
        const allowed = new Set(["status", "workspace", "tag", "limit"]);
        const queryKeys = [...url.searchParams.keys()];
        for (const key of queryKeys) {
          if (!allowed.has(key) || queryKeys.filter(candidate => candidate === key).length > 1) {
            sendJson(response, 400, failure("INVALID_PROJECT_QUERY", "Only status, workspace, tag and limit query parameters are supported."));
            return;
          }
        }
        try {
          const rawLimit = url.searchParams.get("limit");
          if (rawLimit !== null && !/^(?:[1-9]\d{0,2})$/.test(rawLimit)) {
            sendJson(response, 400, failure("INVALID_PROJECT_QUERY", "Project limit must be an integer from 1 to 500."));
            return;
          }
          const result = atlasProjects.list({
            ...(url.searchParams.has("status") ? { status: url.searchParams.get("status") } : {}),
            ...(url.searchParams.has("workspace") ? { workspace: url.searchParams.get("workspace") } : {}),
            ...(url.searchParams.has("tag") ? { tag: url.searchParams.get("tag") } : {}),
            ...(rawLimit !== null ? { limit: Number(rawLimit) } : {})
          });
          sendJson(response, 200, { ...result, source: "atlas-project-registry", storage: atlasProjects.storage, durable: false });
        } catch (error) {
          if (!(error instanceof AtlasProjectError)) throw error;
          sendJson(response, 400, failure(error.code, error.message));
        }
        return;
      }

      const historyPrefix = "/v1/atlas/projects/";
      const historySuffix = "/history";
      const isHistoryRoute = url.pathname.startsWith(historyPrefix) && url.pathname.endsWith(historySuffix);
      if (method === "GET" && isHistoryRoute) {
        let projectId;
        try { projectId = decodeURIComponent(url.pathname.slice(historyPrefix.length, url.pathname.length - historySuffix.length)); }
        catch { sendJson(response, 400, failure("INVALID_PROJECT_ID", "Project identifier encoding is invalid.")); return; }
        const allowed = new Set(["limit","before_revision"]);
        const keys = [...url.searchParams.keys()];
        if (keys.some(key => !allowed.has(key) || keys.filter(candidate=>candidate===key).length>1)) {
          sendJson(response, 400, failure("INVALID_HISTORY_QUERY", "Only unique limit and before_revision parameters are supported.")); return;
        }
        const rawLimit=url.searchParams.get("limit"), rawBefore=url.searchParams.get("before_revision");
        if ((rawLimit!==null && (!/^(?:[1-9]\d{0,2})$/.test(rawLimit) || Number(rawLimit)>100)) || (rawBefore!==null && !/^[1-9]\d{0,14}$/.test(rawBefore))) {
          sendJson(response, 400, failure("INVALID_HISTORY_QUERY", "History limit must be 1–100 and before_revision a positive integer.")); return;
        }
        try {
          const history=atlasProjects.history(projectId,{...(rawLimit!==null?{limit:Number(rawLimit)}:{}),...(rawBefore!==null?{beforeRevision:Number(rawBefore)}:{})});
          sendJson(response,200,{project_id:projectId,...history});
        } catch(error) {
          if (!(error instanceof AtlasProjectError)) throw error;
          sendJson(response,error.code==="PROJECT_NOT_FOUND"?404:400,failure(error.code,error.message));
        }
        return;
      }

      if (method === "GET" && url.pathname.startsWith("/v1/atlas/projects/")) {
        let projectId;
        try { projectId = decodeURIComponent(url.pathname.slice("/v1/atlas/projects/".length)); }
        catch {
          sendJson(response, 400, failure("INVALID_PROJECT_ID", "Project identifier encoding is invalid."));
          return;
        }
        try {
          const project = atlasProjects.get(projectId);
          sendJson(response, 200, { project, source: "atlas-project-registry", storage: atlasProjects.storage, durable: false });
        } catch (error) {
          if (!(error instanceof AtlasProjectError)) throw error;
          sendJson(response, error.code === "PROJECT_NOT_FOUND" ? 404 : 400, failure(error.code, error.message));
        }
        return;
      }

      if (url.pathname === "/v1/atlas/projects" || url.pathname.startsWith("/v1/atlas/projects/")) {
        response.setHeader("allow", "GET");
        sendJson(response, 405, failure("METHOD_NOT_ALLOWED", "ATLAS project routes are read-only."));
        return;
      }

      if (method === "GET" && url.pathname === "/v1/audit/events") {
        const allowedParameters = new Set(["limit", "cursor"]);
        for (const key of url.searchParams.keys()) {
          if (!allowedParameters.has(key)) {
            sendJson(response, 400, failure("INVALID_AUDIT_QUERY", "Only limit and cursor query parameters are supported."));
            return;
          }
        }
        const rawLimit = url.searchParams.get("limit") ?? "50";
        const rawCursor = url.searchParams.get("cursor") ?? "0";
        if (!/^(?:[1-9]\d{0,2})$/.test(rawLimit) || Number(rawLimit) > 100 ||
            !/^(?:0|[1-9]\d{0,14})$/.test(rawCursor) || !Number.isSafeInteger(Number(rawCursor))) {
          sendJson(response, 400, failure("INVALID_AUDIT_QUERY", "Use a limit from 1 to 100 and a non-negative numeric cursor."));
          return;
        }
        const limit = Number(rawLimit);
        const offset = Number(rawCursor);
        const items = [];
        let total = 0;
        for (const task of tasks.values()) {
          for (const event of task.events) {
            if (total >= offset && items.length < limit) {
              items.push({
                event_id: `${task.task_id}:${event.sequence}`,
                task_id: task.task_id,
                sequence: event.sequence,
                from: event.from,
                to: event.to,
                at: event.at,
                actor: event.actor,
                reason: event.reason
              });
            }
            total += 1;
          }
        }
        if (offset > total) {
          sendJson(response, 400, failure("INVALID_AUDIT_QUERY", "The cursor is beyond the end of the available event feed."));
          return;
        }
        const nextOffset = offset + items.length;
        const nextCursor = nextOffset < total ? String(nextOffset) : null;
        sendJson(response, 200, {
          items,
          count: items.length,
          total,
          limit,
          next_cursor: nextCursor,
          truncated: nextCursor !== null,
          source: "task-lifecycle-records",
          storage: "ephemeral-memory",
          durable: false
        });
        return;
      }

      if (method === "GET" && url.pathname === "/v1/tasks") {
        const items = Array.from(tasks.values());
        sendJson(response, 200, { items, count: items.length, storage: "ephemeral-memory" });
        return;
      }

      if (method === "GET" && url.pathname.startsWith("/v1/tasks/")) {
        const taskId = decodeURIComponent(url.pathname.slice("/v1/tasks/".length));
        const task = tasks.get(taskId);
        if (!task) {
          sendJson(response, 404, failure("TASK_NOT_FOUND", "No task with that identifier exists in this process."));
          return;
        }
        sendJson(response, 200, { task, storage: "ephemeral-memory" });
        return;
      }

      if (method === "POST" && url.pathname === "/v1/tasks") {
        const contentType = request.headers["content-type"] ?? "";
        if (!contentType.toLowerCase().startsWith("application/json")) {
          sendJson(response, 415, failure("UNSUPPORTED_MEDIA_TYPE", "Use application/json."));
          return;
        }

        const envelope = await readJson(request, MAX_BODY_BYTES);
        const validation = validateTaskEnvelope(envelope);
        if (!validation.valid) {
          sendJson(response, 400, failure("VALIDATION_FAILED", "The task envelope is invalid.", validation.errors, envelope?.correlation_id));
          return;
        }

        if (!["simulation", "test"].includes(envelope.mode)) {
          sendJson(response, 403, failure("EXECUTION_MODE_NOT_ENABLED", "This local server does not accept live execution.", [], envelope.correlation_id));
          return;
        }

        if (envelope.authorization.decision !== "TEST_ONLY") {
          sendJson(response, 403, failure("TEST_ONLY_AUTHORIZATION_REQUIRED", "This local server accepts only TEST_ONLY authorization.", [], envelope.correlation_id));
          return;
        }

        const key = envelope.idempotency_key;
        const fingerprint = stableStringify(envelope);
        const previous = idempotency.get(key);
        if (previous) {
          if (previous.fingerprint !== fingerprint) {
            sendJson(response, 409, failure("IDEMPOTENCY_CONFLICT", "The idempotency key was already used for a different request.", [], envelope.correlation_id));
            return;
          }
          sendJson(response, 200, { task: tasks.get(previous.task_id), replayed: true, execution_status: "NOT_DISPATCHED" });
          return;
        }

        if (tasks.has(envelope.task_id)) {
          sendJson(response, 409, failure("TASK_ID_CONFLICT", "The task identifier is already present in this process.", [], envelope.correlation_id));
          return;
        }

        const receivedAt = now().toISOString();
        const initial = { task_id: envelope.task_id, status: "RECEIVED", events: [] };
        const moved = transitionTaskState(initial, "VALIDATED", {
          at: receivedAt,
          actor: "console.seta.local-development",
          reason: "Envelope schema and local TEST_ONLY policy validation passed."
        });
        if (!moved.ok) {
          sendJson(response, 500, failure("LIFECYCLE_TRANSITION_FAILED", "The local task lifecycle transition failed."));
          return;
        }

        const record = {
          task_id: envelope.task_id,
          task_type: envelope.task_type,
          envelope,
          status: moved.task.status,
          events: moved.task.events,
          received_at: receivedAt,
          execution_status: "NOT_DISPATCHED",
          storage: "ephemeral-memory"
        };
        tasks.set(envelope.task_id, record);
        idempotency.set(key, { task_id: envelope.task_id, fingerprint });
        sendJson(response, 201, { task: record, replayed: false, execution_status: "NOT_DISPATCHED" });
        return;
      }

      if (method === "GET" && url.pathname === "/") {
        sendJson(response, 200, {
          service: "console.seta",
          api_version: "v1",
          documentation: "console/README.md",
          health: "/health",
          services: "/v1/services",
          tasks: "/v1/tasks",
          atlas_projects: "/v1/atlas/projects",
          production_ready: false
        });
        return;
      }

      if (["GET", "POST"].includes(method)) {
        sendJson(response, 404, failure("ROUTE_NOT_FOUND", "No route matches this request."));
        return;
      }

      response.setHeader("allow", "GET, POST");
      sendJson(response, 405, failure("METHOD_NOT_ALLOWED", "This method is not supported."));
    } catch (error) {
      const statusCode = error.statusCode ?? 500;
      const code = statusCode === 413 ? "REQUEST_TOO_LARGE" : statusCode === 400 ? "INVALID_JSON" : "INTERNAL_ERROR";
      sendJson(response, statusCode, failure(code, statusCode === 500 ? "The request could not be completed." : error.message));
    }
  });

  return { server, tasks };
}
