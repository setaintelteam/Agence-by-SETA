import test from "node:test";
import assert from "node:assert/strict";
import { respondToAgenceMessage } from "../../src/agence-bot/respond.mjs";

const fixedNow = () => new Date("2026-12-29T18:00:00.000Z");

test("greets the user and identifies the local prototype", () => {
  const result = respondToAgenceMessage("hello", { now: fixedNow });
  assert.equal(result.bot_name, "Agence Bot");
  assert.equal(result.intent, "greeting");
  assert.equal(result.mode, "LOCAL_RULES_ONLY");
  assert.match(result.reply, /local prototype/i);
});

test("help lists the supported starter intents", () => {
  const result = respondToAgenceMessage("help", { now: fixedNow });
  assert.equal(result.intent, "help");
  assert.match(result.reply, /greetings/);
  assert.match(result.reply, /status/);
  assert.match(result.reply, /not yet/i);
});

test("status reports unimplemented integrations accurately", () => {
  const result = respondToAgenceMessage("status", { now: fixedNow });
  assert.equal(result.intent, "status");
  assert.match(result.reply, /not connected or verified/i);
  assert.equal(result.external_model_used, false);
  assert.equal(result.external_tools_used, false);
});

test("about response distinguishes the project from this bot prototype", () => {
  const result = respondToAgenceMessage("What is Agence?", { now: fixedNow });
  assert.equal(result.intent, "about");
  assert.match(result.reply, /does not yet operate the wider Agence system/i);
});

test("unknown requests receive an honest capability boundary", () => {
  const result = respondToAgenceMessage("Build me a new compiler", { now: fixedNow });
  assert.equal(result.intent, "unmatched");
  assert.match(result.reply, /does not yet understand open-ended requests/i);
});

test("messages are normalized and timestamped", () => {
  const result = respondToAgenceMessage("  status  ", { now: fixedNow });
  assert.equal(result.generated_at, "2026-12-29T18:00:00.000Z");
  assert.equal(result.persistence, "none");
});

test("rejects empty, non-text, and over-limit messages", () => {
  assert.throws(() => respondToAgenceMessage("   "), /must not be empty/);
  assert.throws(() => respondToAgenceMessage(null), /must be a string/);
  assert.throws(() => respondToAgenceMessage("x".repeat(4001)), /4000 character limit/);
});

test("rejects an invalid injected clock", () => {
  assert.throws(
    () => respondToAgenceMessage("status", { now: () => new Date("invalid") }),
    /valid Date/
  );
});
