import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createConsoleServer } from "../../src/console/server.mjs";

let server;
let baseUrl;

before(async () => {
  ({ server } = createConsoleServer({ now: () => new Date("2026-12-29T18:00:00.000Z") }));
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
});

test("POST /v1/chat returns a deterministic Agence Bot response", async () => {
  const response = await fetch(baseUrl + "/v1/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "hello" })
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.bot_id, "AGENCE-BOT-001");
  assert.equal(body.intent, "greeting");
  assert.equal(body.mode, "LOCAL_RULES_ONLY");
  assert.equal(body.generated_at, "2026-12-29T18:00:00.000Z");
  assert.equal(body.external_model_used, false);
  assert.equal(body.external_tools_used, false);
  assert.equal(body.persistence, "none");
});

test("chat endpoint rejects non-JSON requests", async () => {
  const response = await fetch(baseUrl + "/v1/chat", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: "hello"
  });
  const body = await response.json();
  assert.equal(response.status, 415);
  assert.equal(body.error.code, "UNSUPPORTED_MEDIA_TYPE");
});

test("chat endpoint rejects empty messages", async () => {
  const response = await fetch(baseUrl + "/v1/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "   " })
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "INVALID_MESSAGE");
});

test("chat endpoint rejects messages over 4000 characters", async () => {
  const response = await fetch(baseUrl + "/v1/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(4001) })
  });
  const body = await response.json();
  assert.equal(response.status, 413);
  assert.equal(body.error.code, "MESSAGE_TOO_LONG");
});

test("root advertises the chat endpoint without claiming production readiness", async () => {
  const response = await fetch(baseUrl + "/");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.chat, "/v1/chat");
  assert.equal(body.production_ready, false);
});
