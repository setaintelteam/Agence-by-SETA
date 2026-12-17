import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createConsoleServer } from "../../src/console/server.mjs";

const fixture = JSON.parse(
  readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);

let server;
let baseUrl;

before(async () => {
  ({ server } = createConsoleServer({ now: () => new Date("2026-12-09T20:00:00.000Z") }));
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
});

async function get(path) {
  return fetch(baseUrl + path);
}

async function post(envelope, headers = {}) {
  return fetch(baseUrl + "/v1/tasks", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(envelope)
  });
}

test("health reports local-only ephemeral storage and no production readiness", async () => {
  const response = await get("/health");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.service, "console.seta");
  assert.equal(body.storage, "ephemeral-memory");
  assert.equal(body.production_ready, false);
  assert.equal(body.external_dispatch, false);
});

test("service catalogue is explicit and does not claim live health probes", async () => {
  const response = await get("/v1/services");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.ok(body.items.some(item => item.service_id === "sf-001"));
  assert.equal(body.live_health_probed, false);
});

test("accepts a valid TEST_ONLY envelope into local memory without dispatch", async () => {
  const response = await post(fixture);
  const body = await response.json();
  assert.equal(response.status, 201);
  assert.equal(body.task.status, "VALIDATED");
  assert.equal(body.execution_status, "NOT_DISPATCHED");
  assert.equal(body.task.events.length, 1);
  assert.equal(body.task.events[0].from, "RECEIVED");
});

test("replays an identical idempotent request without creating a second task", async () => {
  const response = await post(fixture);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.replayed, true);
  assert.equal(body.task.task_id, fixture.task_id);
});

test("rejects reuse of an idempotency key for a different envelope", async () => {
  const changed = { ...fixture, task_id: "SETA-TASK-EXAMPLE-CONFLICT" };
  const response = await post(changed);
  const body = await response.json();
  assert.equal(response.status, 409);
  assert.equal(body.error.code, "IDEMPOTENCY_CONFLICT");
});

test("rejects live mode even when envelope structure is otherwise valid", async () => {
  const live = {
    ...fixture,
    task_id: "SETA-TASK-LIVE-REJECTED",
    idempotency_key: "SETA-LIVE-REJECTED",
    mode: "live",
    authorization: {
      decision: "APPROVED",
      scope: ["docs.validate"],
      approver: "TEST-APPROVER",
      approved_at: "2026-12-09T20:00:00Z",
      expires_at: "2026-12-10T20:00:00Z"
    }
  };
  const response = await post(live);
  const body = await response.json();
  assert.equal(response.status, 403);
  assert.equal(body.error.code, "EXECUTION_MODE_NOT_ENABLED");
});

test("rejects malformed envelopes", async () => {
  const response = await post({ ...fixture, task_type: "not valid" });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "VALIDATION_FAILED");
});

test("rejects non-JSON request bodies", async () => {
  const response = await fetch(baseUrl + "/v1/tasks", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: "not-json"
  });
  assert.equal(response.status, 415);
});

test("task lookup returns accepted local record", async () => {
  const response = await get("/v1/tasks/SETA-TASK-EXAMPLE-0001");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.task.status, "VALIDATED");
  assert.equal(body.storage, "ephemeral-memory");
});

test("unknown routes return 404", async () => {
  const response = await get("/v1/not-a-route");
  const body = await response.json();
  assert.equal(response.status, 404);
  assert.equal(body.error.code, "ROUTE_NOT_FOUND");
});


test("rejects APPROVED authorization even when the requested mode is test", async () => {
  const approved = {
    ...fixture,
    task_id: "SETA-TASK-APPROVED-REJECTED",
    idempotency_key: "SETA-APPROVED-REJECTED",
    mode: "test",
    authorization: {
      decision: "APPROVED",
      scope: ["docs.validate"],
      approver: "TEST-APPROVER",
      approved_at: "2026-12-09T20:00:00Z",
      expires_at: "2026-12-10T20:00:00Z"
    }
  };
  const response = await post(approved);
  const body = await response.json();
  assert.equal(response.status, 403);
  assert.equal(body.error.code, "TEST_ONLY_AUTHORIZATION_REQUIRED");
});

test("rejects request bodies larger than 64 KiB", async () => {
  const response = await fetch(baseUrl + "/v1/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ padding: "x".repeat(65 * 1024) })
  });
  const body = await response.json();
  assert.equal(response.status, 413);
  assert.equal(body.error.code, "REQUEST_TOO_LARGE");
});


test("serves the local operator console with restrictive browser security headers", async () => {
  const response = await get("/console");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.match(response.headers.get("content-security-policy"), /default-src 'self'/);
  assert.match(html, /Local operator console/);
  assert.match(html, /NOT_DISPATCHED/);
});

test("serves the console client script from the same origin", async () => {
  const response = await get("/console/app.js");
  const script = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /javascript/);
  assert.match(script, /TEST_ONLY/);
  assert.match(script, /TEST_ONLY/);
  assert.match(script, /\/v1\/tasks/);
});


test("rejects a duplicate task identifier with a different idempotency key", async () => {
  const first = { ...fixture, task_id: "SETA-TASK-DUPLICATE-ID", idempotency_key: "SETA-IDEMPOTENCY-FIRST" };
  const second = { ...fixture, task_id: "SETA-TASK-DUPLICATE-ID", idempotency_key: "SETA-IDEMPOTENCY-SECOND" };
  const accepted = await post(first);
  const rejected = await post(second);
  const body = await rejected.json();
  assert.equal(accepted.status, 201);
  assert.equal(rejected.status, 409);
  assert.equal(body.error.code, "TASK_ID_CONFLICT");
});

test("rejects unsupported HTTP methods with an explicit Allow header", async () => {
  const response = await fetch(baseUrl + "/v1/tasks", { method: "DELETE" });
  const body = await response.json();
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, POST");
  assert.equal(body.error.code, "METHOD_NOT_ALLOWED");
});


test("console client renders untrusted service/task values as text, not HTML", async () => {
  const response = await get("/console/app.js");
  const script = await response.text();
  assert.equal(response.status, 200);
  assert.match(script, /textContent/);
  assert.match(script, /replaceChildren/);
  assert.doesNotMatch(script, /\.innerHTML\s*=/);
});


test("console responses are not cached and suppress referrer leakage", async () => {
  const response = await get("/console");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
});


test("malformed percent-encoding in task lookup returns a client error, not an internal error", async () => {
  const response = await get("/v1/tasks/%E0%A4%A");
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "INVALID_TASK_ID_ENCODING");
  assert.equal(body.error.message, "The task identifier must use valid URL encoding.");
});

test("well-formed but unknown task identifiers return a not-found response", async () => {
  const response = await get("/v1/tasks/SETA-TASK-DOES-NOT-EXIST");
  const body = await response.json();
  assert.equal(response.status, 404);
  assert.equal(body.error.code, "TASK_NOT_FOUND");
});
