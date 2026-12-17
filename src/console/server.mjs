import { createServer } from "node:http";
import { validateTaskEnvelope } from "../task-envelope/validate.mjs";
import { transitionTaskState } from "../task-envelope/lifecycle.mjs";
import { SERVICE_CATALOG } from "./registry.mjs";
import { getAtlasProjectCatalogue } from "../atlas/catalog.mjs";
import { getAtlasRepositorySnapshot } from "../atlas/repository-snapshot.mjs";
import { getAtlasFilePreview } from "../atlas/file-previews.mjs";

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

function projectTask(task) {
  return {
    task_id: String(task.task_id ?? ""),
    task_type: String(task.task_type ?? ""),
    status: String(task.status ?? "UNKNOWN"),
    events: Array.isArray(task.events) ? task.events.map(event => ({
      sequence: Number(event.sequence),
      from: String(event.from ?? ""),
      to: String(event.to ?? ""),
      at: String(event.at ?? ""),
      actor: String(event.actor ?? ""),
      reason: String(event.reason ?? "")
    })) : [],
    received_at: String(task.received_at ?? ""),
    execution_status: String(task.execution_status ?? "UNKNOWN"),
    storage: String(task.storage ?? "unknown")
  };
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

export function createConsoleServer({ now = () => new Date(), services = SERVICE_CATALOG } = {}) {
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
          storage: "ephemeral-memory",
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
        if ([...url.searchParams.keys()].length) {
          sendJson(response, 400, failure("INVALID_ATLAS_QUERY", "The ATLAS catalogue endpoint does not accept query parameters."));
          return;
        }
        sendJson(response, 200, getAtlasProjectCatalogue());
        return;
      }

      if (method === "GET" && url.pathname === "/v1/atlas/repository-snapshot") {
        if ([...url.searchParams.keys()].length) {
          sendJson(response, 400, failure("INVALID_ATLAS_SNAPSHOT_QUERY", "The imported ATLAS repository snapshot does not accept query parameters."));
          return;
        }
        sendJson(response, 200, getAtlasRepositorySnapshot());
        return;
      }

      if (method === "GET" && url.pathname === "/v1/atlas/file-preview") {
        const paths = url.searchParams.getAll("path");
        if ([...url.searchParams.keys()].length !== 1 || paths.length !== 1 || !paths[0]) {
          sendJson(response, 400, failure("INVALID_ATLAS_PREVIEW_QUERY", "Supply exactly one path parameter and no other query parameters."));
          return;
        }
        const preview = getAtlasFilePreview(paths[0]);
        if (!preview) {
          sendJson(response, 404, failure("ATLAS_PREVIEW_NOT_FOUND", "This path is not in the explicitly indexed text-preview catalogue."));
          return;
        }
        sendJson(response, 200, preview);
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
        const items = Array.from(tasks.values(), projectTask);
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
        sendJson(response, 200, { task: projectTask(task), storage: "ephemeral-memory" });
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
