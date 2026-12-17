import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createConsoleServer } from "../src/console/server.mjs";

const fixture = JSON.parse(
  await readFile(new URL("../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);
const { server } = createConsoleServer();
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});

const address = server.address();
assert.ok(address && typeof address === "object");
assert.equal(address.address, "127.0.0.1", "console must bind to loopback");
const base = `http://127.0.0.1:${address.port}`;

async function request(path, options) {
  return fetch(base + path, options);
}

try {
  const consoleResponse = await request("/console");
  assert.equal(consoleResponse.status, 200);
  assert.match(consoleResponse.headers.get("content-security-policy"), /default-src 'self'/);
  const consoleHtml = await consoleResponse.text();
  assert.match(consoleHtml, /Local operator console/);

  const clientResponse = await request("/console/app.js");
  assert.equal(clientResponse.status, 200);
  assert.match(clientResponse.headers.get("content-type"), /javascript/);

  const healthResponse = await request("/health");
  assert.equal(healthResponse.status, 200);
  const health = await healthResponse.json();
  assert.equal(health.production_ready, false);
  assert.equal(health.external_dispatch, false);
  assert.equal(health.storage, "ephemeral-memory");

  const servicesResponse = await request("/v1/services");
  assert.equal(servicesResponse.status, 200);
  const services = await servicesResponse.json();
  assert.ok(services.items.some(item => item.service_id === "agence-core"));
  assert.equal(services.live_health_probed, false);

  const intakeResponse = await request("/v1/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(fixture)
  });
  assert.equal(intakeResponse.status, 201);
  const intake = await intakeResponse.json();
  assert.equal(intake.task.status, "VALIDATED");
  assert.equal(intake.execution_status, "NOT_DISPATCHED");

  const replayResponse = await request("/v1/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(fixture)
  });
  assert.equal(replayResponse.status, 200);
  const replay = await replayResponse.json();
  assert.equal(replay.replayed, true);
  assert.equal(replay.task.task_id, fixture.task_id);

  const lookupResponse = await request("/v1/tasks/" + encodeURIComponent(fixture.task_id));
  assert.equal(lookupResponse.status, 200);
  const lookup = await lookupResponse.json();
  assert.equal(lookup.task.status, "VALIDATED");

  const listResponse = await request("/v1/tasks");
  assert.equal(listResponse.status, 200);
  const taskList = await listResponse.json();
  assert.equal(taskList.storage, "ephemeral-memory");
  assert.equal(taskList.count, 1, "an identical replay must not create a duplicate task");
  assert.equal(taskList.items[0].task_id, fixture.task_id);

  const unknownLookup = await request("/v1/tasks/SETA-BETA-SMOKE-UNKNOWN");
  assert.equal(unknownLookup.status, 404);
  const unknownResult = await unknownLookup.json();
  assert.equal(unknownResult.error.code, "TASK_NOT_FOUND");

  const malformedLookup = await request("/v1/tasks/%E0%A4%A");
  assert.equal(malformedLookup.status, 400);
  const malformedResult = await malformedLookup.json();
  assert.equal(malformedResult.error.code, "INVALID_TASK_ID_ENCODING");

  const live = {
    ...fixture,
    task_id: "SETA-BETA-SMOKE-LIVE-DENY",
    idempotency_key: "SETA-BETA-SMOKE-LIVE-DENY",
    mode: "live",
    authorization: {
      decision: "APPROVED",
      scope: ["docs.validate"],
      approver: "SYNTHETIC-TEST-APPROVER",
      approved_at: "2026-12-15T00:00:00Z",
      expires_at: "2026-12-16T00:00:00Z"
    }
  };
  const liveResponse = await request("/v1/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(live)
  });
  assert.equal(liveResponse.status, 403);
  const liveResult = await liveResponse.json();
  assert.equal(liveResult.error.code, "EXECUTION_MODE_NOT_ENABLED");

  const finalListResponse = await request("/v1/tasks");
  const finalList = await finalListResponse.json();
  assert.equal(finalListResponse.status, 200);
  assert.equal(finalList.count, 1, "a denied live request must not create a task");
  assert.equal(finalList.items[0].task_id, fixture.task_id);

  console.log("console.seta smoke test passed: loopback, health, catalogue, TEST_ONLY intake, replay, list, lookup, error handling, live-mode denial and no-dispatch boundaries.");
} finally {
  await new Promise(resolve => server.close(resolve));
}
