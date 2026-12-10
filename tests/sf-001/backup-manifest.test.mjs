import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canonicalJson, createBackupManifest, verifyBackupManifest, verifyBackupBundle,
  createRestorePlan, encodeBalancedTernary, sha256
} from '../../src/sf-001/backup-manifest.mjs';

const payload = Buffer.from('sf001-checkpoint-payload');
const input = (overrides = {}) => ({
  backupId: 'backup-2026-12-10T01-00-00Z',
  createdAt: '2026-12-10T06:00:00.000Z',
  source: { databaseId: 'sf001-primary', engine: 'SF-001-reference', engineVersion: '0.1.0' },
  checkpoint: { sequence: '4', sequenceTrits: encodeBalancedTernary(4n), headHash: 'a'.repeat(64) },
  artifacts: [{ path: 'snapshot/records.json', sizeBytes: payload.length, sha256: sha256(payload) }],
  ...overrides
});

test('canonical JSON sorts object keys recursively but preserves array order', () => {
  assert.equal(canonicalJson({ z: 1, a: { y: 2, b: 3 }, list: [2, 1] }), '{"a":{"b":3,"y":2},"list":[2,1],"z":1}');
});
test('canonical JSON rejects cycles and non-JSON values', () => {
  const cyclic = {}; cyclic.self = cyclic;
  assert.throws(() => canonicalJson(cyclic), /circular reference/);
  assert.throws(() => canonicalJson({ n: Number.NaN }), /non-finite/);
  assert.throws(() => canonicalJson({ n: 1n }), /not JSON data/);
  const sparse = []; sparse.length = 1;
  assert.throws(() => canonicalJson(sparse), /array hole/);
  const symbolKey = {}; symbolKey[Symbol('hidden')] = true;
  assert.throws(() => canonicalJson(symbolKey), /symbol key/);
  let getterCalled = false;
  const accessor = {};
  Object.defineProperty(accessor, 'unsafe', { enumerable: true, get() { getterCalled = true; return 1; } });
  assert.throws(() => canonicalJson(accessor), /plain data property/);
  assert.equal(getterCalled, false);
});
test('balanced ternary checkpoint sequence vectors are correct', () => {
  assert.equal(encodeBalancedTernary(0n), '0');
  assert.equal(encodeBalancedTernary(1n), '+');
  assert.equal(encodeBalancedTernary(2n), '+-');
  assert.equal(encodeBalancedTernary(3n), '+0');
  assert.equal(encodeBalancedTernary(4n), '++');
  assert.equal(encodeBalancedTernary(5n), '+--');
});
test('manifest creation sorts artifacts and verifies its checksum', () => {
  const manifest = createBackupManifest(input({ artifacts: [
    { path: 'z/data.bin', sizeBytes: 0, sha256: sha256(Buffer.alloc(0)) },
    { path: 'a/data.bin', sizeBytes: payload.length, sha256: sha256(payload) }
  ] }));
  assert.deepEqual(manifest.artifacts.map((a) => a.path), ['a/data.bin', 'z/data.bin']);
  const caseOrder = createBackupManifest(input({ artifacts: [
    { path: 'a.bin', sizeBytes: 0, sha256: sha256(Buffer.alloc(0)) },
    { path: 'Z.bin', sizeBytes: 0, sha256: sha256(Buffer.alloc(0)) }
  ] }));
  assert.deepEqual(caseOrder.artifacts.map((a) => a.path), ['Z.bin', 'a.bin']);
  assert.equal(verifyBackupManifest(manifest).valid, true);
});
test('manifest checksum detects changed metadata and artifact inventory', () => {
  const manifest = createBackupManifest(input());
  assert.throws(() => verifyBackupManifest({ ...manifest, backupId: 'substituted' }), /checksum mismatch/);
  assert.throws(() => verifyBackupManifest({ ...manifest, artifacts: [] }), /artifacts must be a non-empty array/);
  assert.throws(() => verifyBackupManifest({ ...manifest, unexpected: true }), /unsupported fields/);
});
test('manifest rejects unsupported input format versions', () => {
  assert.throws(() => createBackupManifest(input({ format: 'SF001-BACKUP-MANIFEST-0' })), /unsupported format/);
});

test('manifest rejects an invalid balanced-ternary checkpoint sequence', () => {
  assert.throws(() => createBackupManifest(input({
    checkpoint: { ...input().checkpoint, sequenceTrits: '+-' }
  })), /does not encode/);
});
test('manifest rejects duplicate and traversal artifact paths', () => {
  const a = { path: 'snapshot/a.json', sizeBytes: 0, sha256: sha256(Buffer.alloc(0)) };
  assert.throws(() => createBackupManifest(input({ artifacts: [a, a] })), /duplicate artifact path/);
  assert.throws(() => createBackupManifest(input({ artifacts: [{ ...a, path: '../outside.json' }] })), /unsafe segment/);
  assert.throws(() => createBackupManifest(input({ artifacts: [{ ...a, path: '/absolute.json' }] })), /safe relative/);
});
test('manifest rejects malformed timestamp, digest, and byte count', () => {
  assert.throws(() => createBackupManifest(input({ createdAt: 'yesterday' })), /canonical UTC/);
  assert.throws(() => createBackupManifest(input({
    checkpoint: { ...input().checkpoint, headHash: 'bad' }
  })), /SHA-256/);
  assert.throws(() => createBackupManifest(input({
    artifacts: [{ path: 'a', sizeBytes: -1, sha256: sha256(payload) }]
  })), /sizeBytes/);
});
test('bundle verification checks artifact bytes, size, and digest', async () => {
  const manifest = createBackupManifest(input());
  const result = await verifyBackupBundle(manifest, async (path) => {
    assert.equal(path, 'snapshot/records.json');
    return payload;
  });
  assert.deepEqual(result.artifactsVerified, ['snapshot/records.json']);
  await assert.rejects(() => verifyBackupBundle(manifest, async () => Buffer.from('tampered')), /size mismatch/);
  await assert.rejects(() => verifyBackupBundle(manifest, async () => Buffer.alloc(payload.length)), /digest mismatch/);
});
test('bundle verification requires a byte reader', async () => {
  const manifest = createBackupManifest(input());
  await assert.rejects(() => verifyBackupBundle(manifest, null), /callback is required/);
  await assert.rejects(() => verifyBackupBundle(manifest, async () => 'not bytes'), /did not return bytes/);
});
test('new restore plan is non-destructive and requires a distinct target', () => {
  const manifest = createBackupManifest(input());
  const plan = createRestorePlan({
    manifest, targetDatabaseId: 'sf001-restore-copy', mode: 'new', targetExists: false
  });
  assert.equal(plan.destructive, false);
  assert.equal(plan.requiresOperatorApproval, false);
  assert.equal(plan.artifactVerificationRequired, true);
  assert.equal(plan.checkpointSequence, '4');
  assert.throws(() => createRestorePlan({
    manifest, targetDatabaseId: 'sf001-primary', mode: 'new', targetExists: false
  }), /different databaseId/);
  assert.throws(() => createRestorePlan({
    manifest, targetDatabaseId: 'sf001-restore-copy', mode: 'new', targetExists: true
  }), /already exists/);
});
test('replace restore plan requires exact identity and explicit overwrite approval', () => {
  const manifest = createBackupManifest(input());
  const base = { manifest, targetDatabaseId: 'sf001-primary', mode: 'replace', targetExists: true };
  assert.throws(() => createRestorePlan(base), /explicit allowOverwrite/);
  assert.throws(() => createRestorePlan({
    ...base, allowOverwrite: true, targetDatabaseId: 'other-db'
  }), /must match/);
  const plan = createRestorePlan({ ...base, allowOverwrite: true });
  assert.equal(plan.destructive, true);
  assert.equal(plan.requiresOperatorApproval, true);
});
test('restore plan rejects invalid mode and missing target state', () => {
  const manifest = createBackupManifest(input());
  assert.throws(() => createRestorePlan({
    manifest, targetDatabaseId: 'copy', mode: 'merge', targetExists: false
  }), /mode must/);
  assert.throws(() => createRestorePlan({
    manifest, targetDatabaseId: 'copy', mode: 'new'
  }), /targetExists/);
});
