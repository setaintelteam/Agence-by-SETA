import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  createRecoveryJournal,
  deriveRecoveryState,
  reconcileRecoveryCheckpoint,
  verifyRecoveryJournalText
} from '../../src/sf-001/recovery-journal.mjs';

async function temp(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'sf001-journal-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  return path.join(root, 'journal', 'events.jsonl');
}
const fixedClock = () => new Date('2026-12-10T16:00:00.000Z');

test('new journal is a valid empty chain', async (t) => {
  const journal = createRecoveryJournal({ journalPath: await temp(t), clock: fixedClock });
  assert.deepEqual(await journal.inspect(), { valid: true, eventCount: 0, headHash: '0'.repeat(64), events: [] });
});

test('append creates sequential hash-linked durable records', async (t) => {
  const journal = createRecoveryJournal({ journalPath: await temp(t), clock: fixedClock });
  const first = await journal.append({ eventType: 'transaction.prepared', operationId: 'op-1', payload: { amount: 3 } });
  const second = await journal.append({ eventType: 'transaction.committed', operationId: 'op-1' });
  assert.equal(first.sequence, 1);
  assert.equal(second.sequence, 2);
  assert.equal(second.previousHash, first.hash);
  const inspected = await journal.inspect();
  assert.equal(inspected.eventCount, 2);
  assert.equal(inspected.headHash, second.hash);
  assert.deepEqual(deriveRecoveryState(inspected.events)['op-1'], { transaction: 'committed', recovery: 'none' });
});

test('concurrent appends through one journal instance serialize without sequence collision', async (t) => {
  const journal = createRecoveryJournal({ journalPath: await temp(t), clock: fixedClock });
  await Promise.all(Array.from({ length: 12 }, (_, i) => journal.append({
    eventType: 'recovery.started', operationId: 'recover-' + i
  })));
  const inspected = await journal.inspect();
  assert.deepEqual(inspected.events.map((event) => event.sequence), Array.from({ length: 12 }, (_, i) => i + 1));
});

test('verification rejects a truncated final record', () => {
  assert.throws(() => verifyRecoveryJournalText('{"sequence":1'), /incomplete final record/);
});

test('verification rejects tampering and broken hash links', async (t) => {
  const journal = createRecoveryJournal({ journalPath: await temp(t), clock: fixedClock });
  await journal.append({ eventType: 'transaction.prepared', operationId: 'op-2' });
  const raw = await fs.readFile(journal.path, 'utf8');
  const tampered = raw.replace('op-2', 'op-X');
  assert.throws(() => verifyRecoveryJournalText(tampered), /event hash mismatch/);
  const event = JSON.parse(raw);
  event.previousHash = 'a'.repeat(64);
  assert.throws(() => verifyRecoveryJournalText(JSON.stringify(event) + '\n'), /previous-hash mismatch/);
});

test('journal refuses unsupported event types and non-JSON payloads', async (t) => {
  const journal = createRecoveryJournal({ journalPath: await temp(t), clock: fixedClock });
  await assert.rejects(() => journal.append({ eventType: 'transaction.magic', operationId: 'op' }), /unsupported eventType/);
  await assert.rejects(() => journal.append({ eventType: 'transaction.prepared', operationId: 'op', payload: { bad: 1n } }), /not JSON data/);
  assert.equal((await journal.inspect()).eventCount, 0);
});

test('transaction lifecycle requires prepare before one terminal event', () => {
  const base = { operationId: 'op-3', payload: {} };
  assert.deepEqual(deriveRecoveryState([
    { ...base, eventType: 'transaction.prepared' },
    { ...base, eventType: 'transaction.committed' }
  ])['op-3'], { transaction: 'committed', recovery: 'none' });
  assert.throws(() => deriveRecoveryState([{ ...base, eventType: 'transaction.committed' }]), /requires prepared state/);
  assert.throws(() => deriveRecoveryState([
    { ...base, eventType: 'transaction.prepared' },
    { ...base, eventType: 'transaction.aborted' },
    { ...base, eventType: 'transaction.committed' }
  ]), /requires prepared state/);
});

test('recovery lifecycle detects incomplete and terminal states', () => {
  const e = (eventType) => ({ eventType, operationId: 'restore-1', payload: {} });
  assert.deepEqual(deriveRecoveryState([e('recovery.started')])['restore-1'], { transaction: 'none', recovery: 'running' });
  assert.deepEqual(deriveRecoveryState([e('recovery.started'), e('recovery.completed')])['restore-1'], { transaction: 'none', recovery: 'completed' });
  assert.throws(() => deriveRecoveryState([e('recovery.completed')]), /requires running state/);
});

test('append fails closed when journal already contains a partial record', async (t) => {
  const journalPath = await temp(t);
  await fs.mkdir(path.dirname(journalPath), { recursive: true });
  await fs.writeFile(journalPath, '{"partial":');
  const journal = createRecoveryJournal({ journalPath, clock: fixedClock });
  await assert.rejects(() => journal.append({ eventType: 'recovery.started', operationId: 'r-2' }), /incomplete final record/);
});

test('independent journal instances serialize cross-instance appends', async (t) => {
  const journalPath = await temp(t);
  const journals = Array.from({ length: 4 }, () => createRecoveryJournal({ journalPath, clock: fixedClock, lockTimeoutMs: 4000 }));
  await Promise.all(journals.flatMap((journal, worker) => Array.from({ length: 5 }, (_, i) =>
    journal.append({ eventType: 'recovery.started', operationId: 'worker-' + worker + '-' + i })
  )));
  const inspected = await journals[0].inspect();
  assert.equal(inspected.eventCount, 20);
  assert.deepEqual(inspected.events.map((event) => event.sequence), Array.from({ length: 20 }, (_, i) => i + 1));
});
test('lock timeout reports owner and never silently steals the lock', async (t) => {
  const journalPath = await temp(t), lockPath = journalPath + '.lock';
  await fs.mkdir(lockPath, { recursive: true });
  await fs.writeFile(path.join(lockPath, 'owner.json'), JSON.stringify({ token: 'other', pid: 999, acquiredAt: fixedClock().toISOString() }));
  const journal = createRecoveryJournal({ journalPath, clock: fixedClock, lockTimeoutMs: 30, lockPollMs: 5 });
  await assert.rejects(() => journal.append({ eventType: 'recovery.started', operationId: 'blocked' }), /possible stale lock/);
  assert.equal(JSON.parse(await fs.readFile(path.join(lockPath, 'owner.json'), 'utf8')).token, 'other');
  assert.equal((await journal.inspectLock()).locked, true);
});
test('checkpoint reconciliation reports count and head mismatches', async (t) => {
  const journal = createRecoveryJournal({ journalPath: await temp(t), clock: fixedClock });
  await journal.append({ eventType: 'recovery.started', operationId: 'checkpoint-op' });
  const inspected = await journal.inspect();
  assert.equal(reconcileRecoveryCheckpoint({ journal: inspected, expectedEventCount: 1, expectedHeadHash: inspected.headHash }).consistent, true);
  assert.deepEqual(reconcileRecoveryCheckpoint({ journal: inspected, expectedEventCount: 2, expectedHeadHash: 'f'.repeat(64) }).mismatches, ['event-count', 'head-hash']);
});
