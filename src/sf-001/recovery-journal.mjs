import { promises as fs } from 'node:fs';
import path from 'node:path';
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
 * File-backed append journal. Appends are serialized within this instance;
 * cross-process locking and power-loss durability require a later backend.
 */
export function createRecoveryJournal({ journalPath, clock = () => new Date() }) {
  requireText(journalPath, 'journalPath');
  if (typeof clock !== 'function') fail('clock must be a function');
  const filePath = path.resolve(journalPath);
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
    return verifyRecoveryJournalText(await readText());
  }

  function append(input) {
    const task = queue.then(async () => {
      const normalized = validateEventInput(input);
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
    });
    queue = task.catch(() => {});
    return task;
  }

  return Object.freeze({ append, inspect, path: filePath });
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
