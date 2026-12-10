import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { receiveCommand } from "../../src/agence/command-intake.mjs";
import { createAppendOnlyJsonlStore } from "../../src/ledger/append-only-jsonl-store.mjs";

const command = {
  command_id: "SF001-CMD-INT-001",
  actor_id: "MEMBER-TEST-001",
  source: "native-test",
  division: "SETA",
  action: "simulate",
  command: "run a non-executing resource simulation"
};

test("SF-MOD-001 persists command intake before returning pending approval", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sf001-command-intake-"));
  try {
    const auditStore = createAppendOnlyJsonlStore({ filePath: join(directory, "audit.jsonl") });
    const result = await receiveCommand(command, { auditStore });
    assert.equal(result.status, 202);
    assert.equal(result.body.status, "RECEIVED_PENDING_APPROVAL");
    assert.equal(result.body.execution, "NOT_EXECUTED");

    const stored = await auditStore.getById(command.command_id);
    assert.equal(stored.record.command_id, command.command_id);
    assert.equal(stored.record.approval_required, true);
    assert.equal(stored.record.execution, "NOT_EXECUTED");
    assert.equal((await auditStore.verifyChain()).valid, true);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("SF-MOD-001 rejects a repeated command ID through the persistent ledger", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sf001-command-dedupe-"));
  try {
    const auditStore = createAppendOnlyJsonlStore({ filePath: join(directory, "audit.jsonl") });
    const first = await receiveCommand(command, { auditStore });
    const second = await receiveCommand(command, { auditStore });
    assert.equal(first.status, 202);
    assert.equal(second.status, 409);
    assert.equal(second.body.error, "duplicate_command_id");
    assert.equal((await auditStore.list()).length, 1);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
