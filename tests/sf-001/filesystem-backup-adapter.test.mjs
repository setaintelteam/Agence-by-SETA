import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  exportFilesystemBackup,
  inspectFilesystemBackup,
  restoreFilesystemBackupToNewTarget
} from '../../src/sf-001/filesystem-backup-adapter.mjs';

const bytesA = Buffer.from('SF-001 record snapshot');
const bytesB = Buffer.from([0, 1, 2, 255]);
const metadata = {
  backupId: 'sf001-build007-fixture',
  createdAt: '2026-12-10T06:00:00.000Z',
  source: { databaseId: 'sf001-primary', engine: 'SF-001-reference', engineVersion: '0.1.0' },
  checkpoint: { sequence: '4', sequenceTrits: '++', headHash: 'b'.repeat(64) }
};
async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'sf001-build007-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const backupRoot = path.join(root, 'backups');
  const exported = await exportFilesystemBackup({
    backupRoot,
    ...metadata,
    artifacts: [
      { path: 'snapshot/records.json', bytes: bytesA },
      { path: 'indexes/primary.idx', bytes: bytesB }
    ]
  });
  return { root, backupRoot, exported };
}

test('filesystem export creates a complete, independently verifiable bundle', async (t) => {
  const { exported } = await fixture(t);
  assert.equal(exported.status, 'exported');
  assert.equal(exported.artifactCount, 2);
  const inspected = await inspectFilesystemBackup(exported.bundlePath);
  assert.equal(inspected.valid, true);
  assert.deepEqual(inspected.artifactsVerified, ['indexes/primary.idx', 'snapshot/records.json']);
});

test('export refuses duplicate, unsafe, reserved, and non-byte artifacts', async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'sf001-invalid-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const base = { backupRoot: path.join(root, 'backups'), ...metadata };
  await assert.rejects(() => exportFilesystemBackup({ ...base, artifacts: [
    { path: 'a.bin', bytes: bytesA }, { path: 'a.bin', bytes: bytesB }
  ] }), /duplicate artifact/);
  await assert.rejects(() => exportFilesystemBackup({ ...base, artifacts: [
    { path: '../escape.bin', bytes: bytesA }
  ] }), /unsafe artifact path/);
  await assert.rejects(() => exportFilesystemBackup({ ...base, artifacts: [
    { path: 'manifest.json', bytes: bytesA }
  ] }), /reserved/);
  await assert.rejects(() => exportFilesystemBackup({ ...base, artifacts: [
    { path: 'nested\\escape.bin', bytes: bytesA }
  ] }), /unsafe artifact path/);
  await assert.rejects(() => exportFilesystemBackup({ ...base, artifacts: [
    { path: 'nested\0escape.bin', bytes: bytesA }
  ] }), /unsafe artifact path/);
  await assert.rejects(() => exportFilesystemBackup({ ...base, artifacts: [
    { path: 'not-bytes.bin', bytes: 'text' }
  ] }), /Uint8Array/);
});

test('export does not overwrite an existing backup identifier', async (t) => {
  const { backupRoot } = await fixture(t);
  await assert.rejects(() => exportFilesystemBackup({
    backupRoot, ...metadata,
    artifacts: [{ path: 'snapshot/records.json', bytes: bytesA }]
  }), /already exists/);
});

test('independent inventory rejects unexpected files and missing artifacts', async (t) => {
  const { exported } = await fixture(t);
  await fs.writeFile(path.join(exported.bundlePath, 'unlisted.bin'), 'extra');
  await assert.rejects(() => inspectFilesystemBackup(exported.bundlePath), /inventory mismatch/);
  await fs.rm(path.join(exported.bundlePath, 'unlisted.bin'));
  await fs.rm(path.join(exported.bundlePath, 'indexes/primary.idx'));
  await assert.rejects(() => inspectFilesystemBackup(exported.bundlePath), /inventory mismatch/);
});

test('inspection rejects artifact tampering and symbolic links', async (t) => {
  const { exported } = await fixture(t);
  await fs.writeFile(path.join(exported.bundlePath, 'snapshot/records.json'), 'tampered');
  await assert.rejects(() => inspectFilesystemBackup(exported.bundlePath), /size mismatch|digest mismatch/);
  await fs.rm(path.join(exported.bundlePath, 'snapshot/records.json'));
  await fs.symlink(path.join(exported.bundlePath, 'manifest.json'), path.join(exported.bundlePath, 'snapshot/records.json'));
  await assert.rejects(() => inspectFilesystemBackup(exported.bundlePath), /symbolic link|regular file/);
});

test('restore creates a verified isolated target and never overwrites', async (t) => {
  const { root, exported } = await fixture(t);
  const targetPath = path.join(root, 'restored-db');
  const result = await restoreFilesystemBackupToNewTarget({ bundlePath: exported.bundlePath, targetPath });
  assert.equal(result.status, 'restored');
  assert.equal(result.destructive, false);
  assert.deepEqual(await fs.readFile(path.join(targetPath, 'snapshot/records.json')), bytesA);
  assert.deepEqual(await fs.readFile(path.join(targetPath, 'indexes/primary.idx')), bytesB);
  await assert.rejects(() => restoreFilesystemBackupToNewTarget({
    bundlePath: exported.bundlePath, targetPath
  }), /already exists/);
  await assert.rejects(() => restoreFilesystemBackupToNewTarget({
    bundlePath: exported.bundlePath,
    targetPath: path.join(exported.bundlePath, 'nested-restore')
  }), /outside the source backup bundle/);
});

test('interrupted restore removes staging and leaves no visible target', async (t) => {
  const { root, exported } = await fixture(t);
  const targetPath = path.join(root, 'interrupted-db');
  await assert.rejects(() => restoreFilesystemBackupToNewTarget({
    bundlePath: exported.bundlePath,
    targetPath,
    onArtifactWritten: async () => { throw new Error('simulated power loss'); }
  }), /simulated power loss/);
  await assert.rejects(() => fs.lstat(targetPath), { code: 'ENOENT' });
  const leftovers = (await fs.readdir(root)).filter((name) => name.includes('.restore-'));
  assert.deepEqual(leftovers, []);
});

test('restore validates the entire source bundle before creating a target', async (t) => {
  const { root, exported } = await fixture(t);
  await fs.writeFile(path.join(exported.bundlePath, 'extra.txt'), 'unexpected');
  const targetPath = path.join(root, 'must-not-exist');
  await assert.rejects(() => restoreFilesystemBackupToNewTarget({
    bundlePath: exported.bundlePath, targetPath
  }), /inventory mismatch/);
  await assert.rejects(() => fs.lstat(targetPath), { code: 'ENOENT' });
});
