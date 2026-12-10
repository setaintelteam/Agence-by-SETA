import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { canonicalJson, sha256 } from './backup-manifest.mjs';

const GENESIS = '0'.repeat(64);
const EVENT_TYPES = new Set([
  'transaction.prepared',
  'transaction.committed',
  'transaction.aborted',
  'recovery.started',
  'recovery.completed',
  'recovery.failed'
]);
const HASH = /^[a-f0-9]{64}$/;

function fail(message) {
  throw new TypeError('SF-001 recovery journal: ' + message);
}
function requireText(value, label) {
  if (typeof value !== 'string' || value.trim() === '') fail(label + ' must be a non-empty string');
  return value;
}
function validateEventInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('event must be an object');
  const allowed = ['eventType', 'operationId', 'payload'];
  const extras = Object.keys(input).filter((key) => !allowed.includes(key));
  if (extras.length) fail('unsupported event fields: ' + extras.join(', '));
  const eventType = requireText(input.eventType, 'eventType');
  if (!EVENT_TYPES.has(eventType)) fail('unsupported eventType: ' + eventType);
  const operationId = requireText(input.operationId, 'operationId');
  const payload = input.payload === undefined ? {} : input.payload;
  canonicalJson(payload);
  return { eventType, operationId, payload };
}
function eventHash(body) {
  return sha256(canonicalJson(body));
}
function parseLine(line, lineNumber) {
  let event;
  try {
    event = JSON.parse(line);
  } catch {
    fail('invalid JSON at line ' + lineNumber);
  }
  if (!event || typeof event !== 'object' || Array.isArray(event)) fail('invalid event at line ' + lineNumber);
  const keys = ['sequence', 'timestamp', 'eventType', 'operationId', 'payload', 'previousHash', 'hash'];
  if (Object.keys(event).sort().join('|') !== keys.slice().sort().join('|')) fail('unexpected event shape at line ' + lineNumber);
  if (!Number.isSafeInteger(event.sequence) || event.sequence < 1) fail('invalid sequence at line ' + lineNumber);
  if (typeof event.timestamp !== 'string' || Number.isNaN(Date.parse(event.timestamp)) || new Date(event.timestamp).toISOString() !== event.timestamp) fail('invalid timestamp at line ' + lineNumber);
  if (!EVENT_TYPES.has(event.eventType)) fail('unsupported event type at line ' + lineNumber);
  requireText(event.operationId, 'operationId at line ' + lineNumber);
  canonicalJson(event.payload);
  if (typeof event.previousHash !== 'string' || !HASH.test(event.previousHash)) fail('invalid previous hash at line ' + lineNumber);
  if (typeof event.hash !== 'string' || !HASH.test(event.hash)) fail('invalid event hash at line ' + lineNumber);
  return event;
}

export function verifyRecoveryJournalText(text) {
  if (typeof text !== 'string') fail('journal content must be text');
  if (text === '') return { valid: true, eventCount: 0, headHash: GENESIS, events: [] };
  if (!text.endsWith('\n')) fail('journal has an incomplete final record');
  const lines = text.slice(0, -1).split('\n');
  const events = [];
  let previousHash = GENESIS;
  for (let index = 0; index < lines.length; index += 1) {
    if (!lines[index]) fail('empty record at line ' + (index + 1));
    const event = parseLine(lines[index], index + 1);
    if (event.sequence !== index + 1) fail('sequence discontinuity at line ' + (index + 1));
    if (event.previousHash !== previousHash) fail('previous-hash mismatch at line ' + (index + 1));
    const { hash, ...body } = event;
    if (eventHash(body) !== hash) fail('event hash mismatch at line ' + (index + 1));
    previousHash = hash;
    events.push(event);
  }
  return { valid: true, eventCount: events.length, headHash: previousHash, events };
}

/**
 * File-backed append journal with an atomic mkdir lock. Stale locks are never
 * automatically stolen; filesystem and power-loss behavior require qualification.
 */
export function createRecoveryJournal({ journalPath, clock = () => new Date(), lockTimeoutMs = 5000, lockPollMs = 20 }) {
  requireText(journalPath, 'journalPath');
  if (typeof clock !== 'function') fail('clock must be a function');
  if (!Number.isSafeInteger(lockTimeoutMs) || lockTimeoutMs < 0) fail('lockTimeoutMs must be a non-negative safe integer');
  if (!Number.isSafeInteger(lockPollMs) || lockPollMs < 1) fail('lockPollMs must be a positive safe integer');
  const filePath = path.resolve(journalPath);
  const lockPath = filePath + '.lock';
  const ownerPath = path.join(lockPath, 'owner.json');
  const lockToken = randomUUID();
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function acquireLock() {
    const started = Date.now();
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    while (true) {
      try {
        await fs.mkdir(lockPath);
        try {
          await fs.writeFile(ownerPath, JSON.stringify({ token: lockToken, pid: process.pid, acquiredAt: clock().toISOString() }), { flag: 'wx', mode: 0o600 });
        } catch (error) {
          await fs.rm(lockPath, { recursive: true, force: true });
          throw error;
        }
        return async () => {
          let owner;
          try { owner = JSON.parse(await fs.readFile(ownerPath, 'utf8')); }
          catch { fail('lock ownership record missing or invalid; manual operator review required'); }
          if (owner.token !== lockToken) fail('lock ownership changed; refusing to release another owner lock');
          await fs.rm(lockPath, { recursive: true, force: true });
        };
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        if (Date.now() - started >= lockTimeoutMs) {
          let owner = null;
          try { owner = JSON.parse(await fs.readFile(ownerPath, 'utf8')); } catch {}
          const detail = owner ? ' pid=' + owner.pid + ' acquiredAt=' + owner.acquiredAt : ' owner metadata unavailable';
          fail('lock timeout after ' + lockTimeoutMs + 'ms at ' + lockPath + '; possible stale lock:' + detail + '; inspect and resolve manually');
        }
        await delay(lockPollMs);
      }
    }
  }
  let queue = Promise.resolve();

  async function readText() {
    try {
      return await fs.readFile(filePath, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') return '';
      throw error;
    }
  }

  async function inspect() {
    const release = await acquireLock();
    try { return verifyRecoveryJournalText(await readText()); }
    finally { await release(); }
  }
  async function inspectLock() {
    try {
      const owner = JSON.parse(await fs.readFile(ownerPath, 'utf8'));
      return { locked: true, owner: { pid: owner.pid, acquiredAt: owner.acquiredAt }, recovery: 'manual-review-required-if-owner-is-gone' };
    } catch (error) {
      if (error.code === 'ENOENT') return { locked: false, owner: null, recovery: 'not-required' };
      return { locked: true, owner: null, recovery: 'owner-metadata-unreadable-manual-review-required' };
    }
  }

  function append(input) {
    const task = queue.then(async () => {
      const normalized = validateEventInput(input);
      const release = await acquireLock();
      try {
      const current = verifyRecoveryJournalText(await readText());
      const timestamp = clock().toISOString();
      const body = {
        sequence: current.eventCount + 1,
        timestamp,
        eventType: normalized.eventType,
        operationId: normalized.operationId,
        payload: normalized.payload,
        previousHash: current.headHash
      };
      const event = { ...body, hash: eventHash(body) };
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      const handle = await fs.open(filePath, 'a', 0o600);
      try {
        await handle.writeFile(canonicalJson(event) + '\n', 'utf8');
        await handle.sync();
      } finally {
        await handle.close();
      }
      return event;
      } finally { await release(); }
    });
    queue = task.catch(() => {});
    return task;
  }

  return Object.freeze({ append, inspect, inspectLock, path: filePath });
}

export function deriveRecoveryState(events) {
  if (!Array.isArray(events)) fail('events must be an array');
  const operations = new Map();
  for (const event of events) {
    if (!event || typeof event !== 'object') fail('each lifecycle event must be an object');
    const { eventType, operationId } = validateEventInput({ eventType: event.eventType, operationId: event.operationId, payload: event.payload });
    const current = operations.get(operationId) ?? { transaction: 'none', recovery: 'none' };
    if (eventType === 'transaction.prepared') {
      if (current.transaction !== 'none') fail('transaction cannot be prepared from state ' + current.transaction + ': ' + operationId);
      current.transaction = 'prepared';
    } else if (eventType === 'transaction.committed' || eventType === 'transaction.aborted') {
      if (current.transaction !== 'prepared') fail('transaction terminal event requires prepared state: ' + operationId);
      current.transaction = eventType === 'transaction.committed' ? 'committed' : 'aborted';
    } else if (eventType === 'recovery.started') {
      if (current.recovery === 'running') fail('recovery is already running: ' + operationId);
      if (current.recovery === 'completed') fail('completed recovery cannot be restarted under the same operation ID: ' + operationId);
      current.recovery = 'running';
    } else if (eventType === 'recovery.completed' || eventType === 'recovery.failed') {
      if (current.recovery !== 'running') fail('recovery terminal event requires running state: ' + operationId);
      current.recovery = eventType === 'recovery.completed' ? 'completed' : 'failed';
    }
    operations.set(operationId, current);
  }
  return Object.fromEntries([...operations.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([id, state]) => [id, { ...state }]));
}

export function reconcileRecoveryCheckpoint({ journal, expectedEventCount, expectedHeadHash }) {
  if (!journal || journal.valid !== true || !Array.isArray(journal.events)) fail('journal must be a verified inspection result');
  if (!Number.isSafeInteger(expectedEventCount) || expectedEventCount < 0) fail('expectedEventCount must be a non-negative safe integer');
  if (typeof expectedHeadHash !== 'string' || !HASH.test(expectedHeadHash)) fail('expectedHeadHash must be a SHA-256 hex digest');
  const countMatches = journal.eventCount === expectedEventCount;
  const headMatches = journal.headHash === expectedHeadHash;
  return {
    consistent: countMatches && headMatches,
    actualEventCount: journal.eventCount,
    expectedEventCount,
    actualHeadHash: journal.headHash,
    expectedHeadHash,
    mismatches: [...(countMatches ? [] : ['event-count']), ...(headMatches ? [] : ['head-hash'])]
  };
}
