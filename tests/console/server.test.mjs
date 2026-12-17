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


test("read-only audit feed exposes bounded lifecycle events without claiming durable storage", async () => {
  const response = await get("/v1/audit/events");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.source, "task-lifecycle-records");
  assert.equal(body.storage, "ephemeral-memory");
  assert.equal(body.durable, false);
  assert.equal(body.truncated, false);
  assert.equal(body.count, body.items.length);
  assert.equal(body.limit, 50);
  assert.equal(body.total, body.items.length);
  assert.equal(body.next_cursor, null);
  const event = body.items.find(item => item.task_id === fixture.task_id);
  assert.ok(event);
  assert.equal(event.event_id, `${fixture.task_id}:1`);
  assert.equal(event.from, "RECEIVED");
  assert.equal(event.to, "VALIDATED");
  assert.equal(event.actor, "console.seta.local-development");
});


test("audit feed paginates with a bounded page and deterministic cursor", async () => {
  const second = { ...fixture, task_id: "SETA-TASK-AUDIT-PAGE-0002", idempotency_key: "SETA-AUDIT-PAGE-KEY-0002" };
  const third = { ...fixture, task_id: "SETA-TASK-AUDIT-PAGE-0003", idempotency_key: "SETA-AUDIT-PAGE-KEY-0003" };
  assert.equal((await post(second)).status, 201);
  assert.equal((await post(third)).status, 201);
  const firstPage = await (await get("/v1/audit/events?limit=1")).json();
  assert.equal(firstPage.count, 1);
  assert.equal(firstPage.limit, 1);
  assert.equal(firstPage.total, 3);
  assert.equal(firstPage.next_cursor, "1");
  assert.equal(firstPage.truncated, true);
  const secondPage = await (await get("/v1/audit/events?limit=1&cursor=1")).json();
  assert.equal(secondPage.count, 1);
  assert.notEqual(secondPage.items[0].event_id, firstPage.items[0].event_id);
  assert.equal(secondPage.next_cursor, "2");
  const finalPage = await (await get("/v1/audit/events?limit=1&cursor=2")).json();
  assert.equal(finalPage.next_cursor, null);
  assert.equal(finalPage.truncated, false);
});

test("audit feed rejects malformed, excessive and unsupported pagination parameters", async () => {
  for (const path of [
    "/v1/audit/events?limit=0",
    "/v1/audit/events?limit=101",
    "/v1/audit/events?cursor=-1",
    "/v1/audit/events?cursor=999",
    "/v1/audit/events?offset=1"
  ]) {
    const response = await get(path);
    const body = await response.json();
    assert.equal(response.status, 400, path);
    assert.equal(body.error.code, "INVALID_AUDIT_QUERY", path);
  }
});


test("task list and detail expose only an explicit safe projection", async () => {
  const sentinel = "DO_NOT_EXPOSE_AUTH_SECRET_038";
  const privateFixture = {
    ...fixture,
    task_id: "SETA-TASK-SAFE-PROJECTION-0038",
    idempotency_key: "PRIVATE-IDEMPOTENCY-KEY-0038",
    authorization: { ...fixture.authorization, approver: sentinel }
  };
  const accepted = await post(privateFixture);
  assert.equal(accepted.status, 201);

  for (const path of ["/v1/tasks", "/v1/tasks/SETA-TASK-SAFE-PROJECTION-0038"]) {
    const response = await get(path);
    const raw = await response.text();
    const body = JSON.parse(raw);
    assert.equal(response.status, 200);
    assert.equal(raw.includes(sentinel), false);
    assert.equal(raw.includes("PRIVATE-IDEMPOTENCY-KEY-0038"), false);
    const task = path === "/v1/tasks" ? body.items.find(item => item.task_id === privateFixture.task_id) : body.task;
    assert.ok(task);
    assert.equal(Object.hasOwn(task, "envelope"), false);
    assert.equal(Object.hasOwn(task, "authorization"), false);
    assert.equal(Object.hasOwn(task, "idempotency_key"), false);
    assert.equal(task.execution_status, "NOT_DISPATCHED");
    assert.equal(task.events.length, 1);
  }
});


test("ATLAS project catalogue is versioned, synthetic and explicitly read-only", async () => {
  const response = await get("/v1/atlas/projects");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.schema_version, "1.0.0");
  assert.equal(body.source, "checked-in-synthetic-catalogue");
  assert.equal(body.live_repository_connection, false);
  assert.equal(body.count, body.items.length);
  assert.ok(body.items.some(project => project.project_id === "atlas-workspace"));
  for (const project of body.items) {
    assert.equal(project.capabilities.repository_api, false);
    assert.equal(project.capabilities.clone, false);
    assert.equal(project.capabilities.build, false);
    assert.equal(project.capabilities.deploy, false);
    assert.equal(project.capabilities.external_execution, false);
    assert.ok(project.repository.path);
    assert.ok(project.repository.ref);
  }
});

test("ATLAS catalogue rejects unsupported query parameters", async () => {
  const response = await get("/v1/atlas/projects?state=active");
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "INVALID_ATLAS_QUERY");
});


test("ATLAS repository snapshot endpoint exposes bounded imported metadata only", async () => {
  const response = await get("/v1/atlas/repository-snapshot");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.schema_version, "1.1.0");
  assert.equal(body.source, "github-read-snapshot");
  assert.equal(body.live_connection, false);
  assert.equal(body.repository.full_name, "setaintelteam/Agence-by-SETA");
  assert.equal(body.branch_snapshot.observed_count, 127);
  assert.equal(body.branch_snapshot.items.length, 127);
  assert.equal(body.branch_snapshot.truncated, false);
  assert.equal(body.tree_snapshot.total_entries, 516);
  assert.equal(body.tree_snapshot.items.length, 516);
  assert.equal(body.tree_snapshot.truncated, false);
  assert.equal(body.preview_catalogue.count, 5);
  assert.equal(body.capabilities.read_file_preview, true);
  assert.equal(body.capabilities.write_repository, false);
  assert.equal(body.capabilities.clone, false);
  assert.equal(body.capabilities.build, false);
  assert.equal(body.capabilities.deploy, false);
  assert.equal(body.capabilities.external_execution, false);
});

test("ATLAS repository snapshot rejects query parameters", async () => {
  const response = await get("/v1/atlas/repository-snapshot?ref=main");
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "INVALID_ATLAS_SNAPSHOT_QUERY");
});


test("ATLAS file preview returns only a bounded explicitly indexed text file", async () => {
  const response = await get("/v1/atlas/file-preview?path=package.json");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.path, "package.json");
  assert.equal(body.content_type, "text/plain; charset=utf-8");
  assert.ok(body.content_bytes <= 12000);
  assert.match(body.content, /\"scripts\"/);
  assert.equal(body.source_commit, "2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a");
});

test("ATLAS file preview rejects arbitrary paths, duplicates and unsupported query parameters", async () => {
  const unknown = await get("/v1/atlas/file-preview?path=src/console/server.mjs");
  assert.equal(unknown.status, 404);
  assert.equal((await unknown.json()).error.code, "ATLAS_PREVIEW_NOT_FOUND");
  const duplicate = await get("/v1/atlas/file-preview?path=README.md&path=package.json");
  assert.equal(duplicate.status, 400);
  const extra = await get("/v1/atlas/file-preview?path=README.md&ref=main");
  assert.equal(extra.status, 400);
});
