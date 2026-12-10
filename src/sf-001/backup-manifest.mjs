import { createHash } from 'node:crypto';

const FORMAT = 'SF001-BACKUP-MANIFEST-1';
const HEX_256 = /^[a-f0-9]{64}$/;
function fail(message) { throw new TypeError('SF-001 backup: ' + message); }
function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function exactKeys(value, allowed, label) {
  const extra = Object.keys(value).filter((key) => !allowed.includes(key));
  if (extra.length) fail(label + ' contains unsupported fields: ' + extra.join(', '));
}
export function canonicalJson(value) {
  const seen = new Set();
  function encode(item, location) {
    if (item === null || typeof item === 'string' || typeof item === 'boolean') return JSON.stringify(item);
    if (typeof item === 'number') {
      if (!Number.isFinite(item)) fail(location + ' contains a non-finite number');
      return JSON.stringify(item);
    }
    if (Array.isArray(item)) {
      if (seen.has(item)) fail(location + ' contains a circular reference');
      seen.add(item);
      const parts = [];
      for (let i = 0; i < item.length; i += 1) {
        if (!Object.hasOwn(item, i)) fail(location + '[' + i + '] is an array hole');
        parts.push(encode(item[i], location + '[' + i + ']'));
      }
      seen.delete(item);
      return '[' + parts.join(',') + ']';
    }
    if (isPlainObject(item)) {
      const ownKeys = Reflect.ownKeys(item);
      if (ownKeys.some((key) => typeof key === 'symbol')) fail(location + ' contains a symbol key');
      for (const key of ownKeys) {
        const descriptor = Object.getOwnPropertyDescriptor(item, key);
        if (!descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) fail(location + '.' + key + ' is not a plain data property');
      }
      if (seen.has(item)) fail(location + ' contains a circular reference');
      seen.add(item);
      const parts = Object.keys(item).sort().map((key) => {
        const child = item[key];
        if (child === undefined || typeof child === 'function' || typeof child === 'symbol' || typeof child === 'bigint') fail(location + '.' + key + ' is not JSON data');
        return JSON.stringify(key) + ':' + encode(child, location + '.' + key);
      });
      seen.delete(item);
      return '{' + parts.join(',') + '}';
    }
    fail(location + ' is not plain JSON data');
  }
  return encode(value, '$');
}
export function sha256(value) { return createHash('sha256').update(value).digest('hex'); }
export function encodeBalancedTernary(value) {
  let n = BigInt(value);
  if (n < 0n) fail('checkpoint sequence must be non-negative');
  if (n === 0n) return '0';
  const digits = [];
  while (n !== 0n) {
    const remainder = ((n % 3n) + 3n) % 3n;
    if (remainder === 2n) { digits.push('-'); n = (n + 1n) / 3n; }
    else { digits.push(remainder === 0n ? '0' : '+'); n = (n - remainder) / 3n; }
  }
  return digits.reverse().join('');
}
function requireText(value, label) {
  if (typeof value !== 'string' || value.trim() === '') fail(label + ' must be a non-empty string');
  return value;
}
function validateRelativePath(value) {
  requireText(value, 'artifact path');
  if (value.startsWith('/') || value.includes('\\') || value.includes('\0') || /^[A-Za-z]:/.test(value)) fail('artifact path is not a safe relative POSIX path: ' + value);
  if (value.split('/').some((part) => part === '' || part === '.' || part === '..')) fail('artifact path contains an unsafe segment: ' + value);
  return value;
}
function validateTimestamp(value) {
  requireText(value, 'createdAt');
  const date = new Date(value);
  if (Number.isNaN(date.valueOf()) || date.toISOString() !== value) fail('createdAt must be a canonical UTC ISO-8601 timestamp');
  return value;
}
function normalizeArtifacts(artifacts) {
  if (!Array.isArray(artifacts) || artifacts.length === 0) fail('artifacts must be a non-empty array');
  const normalized = artifacts.map((artifact) => {
    if (!isPlainObject(artifact)) fail('each artifact must be a plain object');
    exactKeys(artifact, ['path', 'sizeBytes', 'sha256'], 'artifact');
    const path = validateRelativePath(artifact.path);
    if (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes < 0) fail('invalid sizeBytes for ' + path);
    if (typeof artifact.sha256 !== 'string' || !HEX_256.test(artifact.sha256)) fail('invalid SHA-256 for ' + path);
    return { path, sizeBytes: artifact.sizeBytes, sha256: artifact.sha256 };
  }).sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  for (let i = 1; i < normalized.length; i += 1) if (normalized[i - 1].path === normalized[i].path) fail('duplicate artifact path: ' + normalized[i].path);
  return normalized;
}
function manifestBody(input) {
  if (!isPlainObject(input)) fail('manifest input must be a plain object');
  exactKeys(input, ['format', 'backupId', 'createdAt', 'source', 'checkpoint', 'artifacts', 'checksum'], 'manifest');
  if (input.format !== undefined && input.format !== FORMAT) fail('unsupported format: ' + input.format);
  const source = input.source, checkpoint = input.checkpoint;
  if (!isPlainObject(source)) fail('source must be a plain object');
  if (!isPlainObject(checkpoint)) fail('checkpoint must be a plain object');
  exactKeys(source, ['databaseId', 'engine', 'engineVersion'], 'source');
  exactKeys(checkpoint, ['sequence', 'sequenceTrits', 'headHash'], 'checkpoint');
  const sequence = requireText(checkpoint.sequence, 'checkpoint.sequence');
  if (!/^(0|[1-9][0-9]*)$/.test(sequence)) fail('checkpoint.sequence must be a canonical non-negative decimal integer');
  const sequenceTrits = requireText(checkpoint.sequenceTrits, 'checkpoint.sequenceTrits');
  if (!/^[+0-]+$/.test(sequenceTrits) || sequenceTrits !== encodeBalancedTernary(sequence)) fail('checkpoint.sequenceTrits does not encode checkpoint.sequence');
  if (typeof checkpoint.headHash !== 'string' || !HEX_256.test(checkpoint.headHash)) fail('checkpoint.headHash must be a lowercase SHA-256 hex digest');
  return {
    format: FORMAT,
    backupId: requireText(input.backupId, 'backupId'),
    createdAt: validateTimestamp(input.createdAt),
    source: {
      databaseId: requireText(source.databaseId, 'source.databaseId'),
      engine: requireText(source.engine, 'source.engine'),
      engineVersion: requireText(source.engineVersion, 'source.engineVersion')
    },
    checkpoint: { sequence, sequenceTrits, headHash: checkpoint.headHash },
    artifacts: normalizeArtifacts(input.artifacts)
  };
}
export function createBackupManifest(input) {
  const body = manifestBody(input);
  return { ...body, checksum: sha256(canonicalJson(body)) };
}
export function verifyBackupManifest(manifest) {
  if (!isPlainObject(manifest)) fail('manifest must be a plain object');
  const body = manifestBody(manifest);
  if (manifest.format !== FORMAT) fail('unsupported format: ' + manifest.format);
  if (typeof manifest.checksum !== 'string' || !HEX_256.test(manifest.checksum)) fail('manifest checksum is missing or malformed');
  if (manifest.checksum !== sha256(canonicalJson(body))) fail('manifest checksum mismatch');
  return { valid: true, backupId: body.backupId, artifactCount: body.artifacts.length, checkpointSequence: body.checkpoint.sequence, headHash: body.checkpoint.headHash };
}
/** Verify each artifact through a caller-supplied reader. Performs no writes. */
export async function verifyBackupBundle(manifest, readArtifact) {
  const summary = verifyBackupManifest(manifest);
  if (typeof readArtifact !== 'function') fail('readArtifact callback is required');
  const verified = [];
  for (const artifact of manifest.artifacts) {
    const bytes = await readArtifact(artifact.path);
    if (!(bytes instanceof Uint8Array)) fail('reader did not return bytes for ' + artifact.path);
    if (bytes.byteLength !== artifact.sizeBytes) fail('artifact size mismatch: ' + artifact.path);
    if (sha256(bytes) !== artifact.sha256) fail('artifact digest mismatch: ' + artifact.path);
    verified.push(artifact.path);
  }
  return { ...summary, artifactsVerified: verified };
}
/** Produce a side-effect-free restore plan; this does not write to a database. */
export function createRestorePlan({ manifest, targetDatabaseId, mode, targetExists, allowOverwrite = false }) {
  const verified = verifyBackupManifest(manifest);
  requireText(targetDatabaseId, 'targetDatabaseId');
  if (!['new', 'replace'].includes(mode)) fail('mode must be "new" or "replace"');
  if (typeof targetExists !== 'boolean') fail('targetExists must be a boolean');
  if (mode === 'new' && targetExists) fail('new restore target already exists');
  if (mode === 'replace' && !targetExists) fail('replace mode requires an existing target');
  if (mode === 'replace' && allowOverwrite !== true) fail('replace mode requires explicit allowOverwrite=true');
  if (mode === 'new' && targetDatabaseId === manifest.source.databaseId) fail('new restore target must have a different databaseId');
  if (mode === 'replace' && targetDatabaseId !== manifest.source.databaseId) fail('replace target databaseId must match the backup source');
  return {
    planVersion: '1.0.0', backupId: verified.backupId, targetDatabaseId, mode,
    destructive: mode === 'replace', requiresOperatorApproval: mode === 'replace',
    artifactVerificationRequired: true, checkpointSequence: verified.checkpointSequence,
    checkpointHeadHash: verified.headHash,
    artifacts: manifest.artifacts.map(({ path, sizeBytes, sha256: digest }) => ({ path, sizeBytes, sha256: digest }))
  };
}
