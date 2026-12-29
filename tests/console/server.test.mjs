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


test("ISH module registry is exposed as a read-only capability catalogue", async () => {
  const response = await get("/v1/ish/modules");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.product.name, "Intelligent Systems Hub");
  assert.equal(body.write_actions_enabled, false);
  assert.equal(body.external_game_integrations, false);
  assert.ok(body.modules.some(item => item.module_id === "artifacts" && item.enabled));
});

test("ISH policy endpoint declares default-deny and no production authorization", async () => {
  const response = await get("/v1/ish/policy");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.default_decision, "DENY");
  assert.equal(body.production_authorization_available, false);
});

test("ISH artifact validation accepts a valid draft without storing or activating it", async () => {
  const artifact = JSON.parse(readFileSync(new URL("../../examples/ish/profile-draft-example.json", import.meta.url), "utf8"));
  const response = await fetch(baseUrl + "/v1/ish/artifacts/validate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(artifact)
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.valid, true);
  assert.equal(body.stored, false);
  assert.equal(body.activated, false);
  assert.equal(body.external_effects, false);
});

test("ISH artifact validation rejects unknown artifact properties", async () => {
  const artifact = {
    artifact_id: "ISH-PROFILE-0002",
    artifact_type: "ish.profile",
    schema_version: "1.0.0",
    scope: { environment: "test", resource_id: "server-test-01" },
    lifecycle: "draft",
    provenance: { created_at: "2026-12-29T12:00:00.000Z", created_by: "TEST-OPERATOR", policy_version: "1.0.0" },
    content: {},
    elevated: true
  };
  const response = await fetch(baseUrl + "/v1/ish/artifacts/validate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(artifact)
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.valid, false);
  assert.equal(body.stored, false);
});

test("ISH artifact validation rejects non-JSON content types", async () => {
  const response = await fetch(baseUrl + "/v1/ish/artifacts/validate", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: "{}"
  });
  assert.equal(response.status, 415);
});
