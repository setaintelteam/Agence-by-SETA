import { createHash, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import {
  createBackupManifest,
  verifyBackupBundle,
  verifyBackupManifest
} from './backup-manifest.mjs';

const MANIFEST_FILE = 'manifest.json';

function fail(message) {
  throw new TypeError('SF-001 filesystem backup: ' + message);
}

function requireText(value, label) {
  if (typeof value !== 'string' || value.trim() === '') fail(label + ' must be a non-empty string');
  return value;
}

function validateArtifactPath(value) {
  requireText(value, 'artifact path');
  if (value.startsWith('/') || value.includes('\\') || value.includes('\0') || /^[A-Za-z]:/.test(value)) {
    fail('unsafe artifact path: ' + value);
  }
  const parts = value.split('/');
  if (parts.some((part) => part === '' || part === '.' || part === '..')) fail('unsafe artifact path segment: ' + value);
  if (value === MANIFEST_FILE) fail('artifact path is reserved: ' + MANIFEST_FILE);
  return value;
}

function resolveInside(root, relativePath) {
  const resolvedRoot = path.resolve(root);
  const resolved = path.resolve(resolvedRoot, ...relativePath.split('/'));
  if (resolved !== resolvedRoot && !resolved.startsWith(resolvedRoot + path.sep)) fail('path escapes bundle root');
  return resolved;
}

async function assertDirectoryNotSymlink(directory, label) {
  const stat = await fs.lstat(directory);
  if (!stat.isDirectory() || stat.isSymbolicLink()) fail(label + ' must be a real directory, not a symlink');
}

async function writeBytes(filePath, bytes) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const handle = await fs.open(filePath, 'wx', 0o600);
  try {
    await handle.writeFile(bytes);
    await handle.sync();
  } finally {
    await handle.close();
  }
}

async function enumerateFiles(root, relative = '') {
  const entries = await fs.readdir(path.join(root, relative), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = relative ? relative + '/' + entry.name : entry.name;
    const absolute = path.join(root, ...rel.split('/'));
    const stat = await fs.lstat(absolute);
    if (stat.isSymbolicLink()) fail('symbolic links are not allowed in a backup bundle: ' + rel);
    if (stat.isDirectory()) files.push(...await enumerateFiles(root, rel));
    else if (stat.isFile()) files.push(rel);
    else fail('unsupported filesystem object in backup bundle: ' + rel);
  }
  return files.sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
}

async function readManifest(bundlePath) {
  const manifestPath = path.join(bundlePath, MANIFEST_FILE);
  const stat = await fs.lstat(manifestPath);
  if (!stat.isFile() || stat.isSymbolicLink()) fail('manifest.json must be a regular file');
  let manifest;
  try {
    manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  } catch (error) {
    fail('manifest.json is unreadable or invalid JSON: ' + error.message);
  }
  verifyBackupManifest(manifest);
  return manifest;
}

/**
 * Export an immutable-by-convention bundle using a staging directory and a
 * same-filesystem rename. The caller supplies a consistent snapshot; this
 * adapter does not create a database transaction or quiesce writers.
 */
export async function exportFilesystemBackup({
  backupRoot,
  backupId,
  createdAt,
  source,
  checkpoint,
  artifacts
}) {
  requireText(backupRoot, 'backupRoot');
  requireText(backupId, 'backupId');
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(backupId) || backupId === '.' || backupId === '..') {
    fail('backupId must be a safe single path component');
  }
  if (!Array.isArray(artifacts) || artifacts.length === 0) fail('artifacts must be a non-empty array');

  const root = path.resolve(backupRoot);
  await fs.mkdir(root, { recursive: true });
  await assertDirectoryNotSymlink(root, 'backupRoot');
  const finalPath = path.join(root, backupId);
  try {
    await fs.lstat(finalPath);
    fail('backup destination already exists: ' + backupId);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const seen = new Set();
  const prepared = artifacts.map((item) => {
    if (!item || typeof item !== 'object') fail('each artifact must contain path and bytes');
    const artifactPath = validateArtifactPath(item.path);
    if (seen.has(artifactPath)) fail('duplicate artifact path: ' + artifactPath);
    seen.add(artifactPath);
    if (!(item.bytes instanceof Uint8Array)) fail('artifact bytes must be a Uint8Array: ' + artifactPath);
    const bytes = Buffer.from(item.bytes);
    return { path: artifactPath, bytes };
  }).sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

  const manifest = createBackupManifest({
    backupId, createdAt, source, checkpoint,
    artifacts: prepared.map(({ path: artifactPath, bytes }) => ({
      path: artifactPath,
      sizeBytes: bytes.byteLength,
      sha256: (awaitHash(bytes))
    }))
  });

  const stagingPath = path.join(root, '.staging-' + randomUUID());
  await fs.mkdir(stagingPath, { mode: 0o700 });
  try {
    for (const artifact of prepared) {
      await writeBytes(resolveInside(stagingPath, artifact.path), artifact.bytes);
    }
    await writeBytes(path.join(stagingPath, MANIFEST_FILE), Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
    await fs.rename(stagingPath, finalPath);
    return {
      backupId,
      bundlePath: finalPath,
      manifest,
      artifactCount: prepared.length,
      status: 'exported'
    };
  } catch (error) {
    await fs.rm(stagingPath, { recursive: true, force: true });
    throw error;
  }
}

// Kept local to avoid exposing a second hashing API from this adapter.
function awaitHash(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** Independently enumerate the bundle and reject both missing and extra files. */
export async function inspectFilesystemBackup(bundlePath) {
  requireText(bundlePath, 'bundlePath');
  const root = path.resolve(bundlePath);
  await assertDirectoryNotSymlink(root, 'bundlePath');
  const manifest = await readManifest(root);
  const actualFiles = await enumerateFiles(root);
  const expectedFiles = [...manifest.artifacts.map((item) => item.path), MANIFEST_FILE]
    .sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  if (actualFiles.length !== expectedFiles.length || actualFiles.some((file, index) => file !== expectedFiles[index])) {
    const missing = expectedFiles.filter((file) => !actualFiles.includes(file));
    const unexpected = actualFiles.filter((file) => !expectedFiles.includes(file));
    fail('bundle inventory mismatch; missing=[' + missing.join(', ') + '], unexpected=[' + unexpected.join(', ') + ']');
  }
  const verification = await verifyBackupBundle(manifest, async (relativePath) => {
    const filePath = resolveInside(root, relativePath);
    const stat = await fs.lstat(filePath);
    if (!stat.isFile() || stat.isSymbolicLink()) fail('artifact is not a regular file: ' + relativePath);
    return fs.readFile(filePath);
  });
  return {
    valid: true,
    backupId: manifest.backupId,
    artifactCount: manifest.artifacts.length,
    artifactsVerified: verification.artifactsVerified,
    manifest
  };
}

/**
 * Restore only to a new, absent directory. All bundle checks complete before
 * staging begins; the final target appears only after a verified rename.
 * onArtifactWritten is an optional fault-injection/progress hook for drills.
 */
export async function restoreFilesystemBackupToNewTarget({
  bundlePath,
  targetPath,
  onArtifactWritten
}) {
  requireText(targetPath, 'targetPath');
  const inspection = await inspectFilesystemBackup(bundlePath);
  const bundleRoot = path.resolve(bundlePath);
  const target = path.resolve(targetPath);
  const relativeTarget = path.relative(bundleRoot, target);
  if (relativeTarget === '' || (!relativeTarget.startsWith('..' + path.sep) && relativeTarget !== '..' && !path.isAbsolute(relativeTarget))) {
    fail('restore target must be outside the source backup bundle');
  }
  try {
    await fs.lstat(target);
    fail('restore target already exists; this adapter never overwrites');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const parent = path.dirname(target);
  await fs.mkdir(parent, { recursive: true });
  const staging = path.join(parent, '.' + path.basename(target) + '.restore-' + randomUUID());
  await fs.mkdir(staging, { mode: 0o700 });
  try {
    for (const artifact of inspection.manifest.artifacts) {
      const sourcePath = resolveInside(path.resolve(bundlePath), artifact.path);
      const bytes = await fs.readFile(sourcePath);
      await writeBytes(resolveInside(staging, artifact.path), bytes);
      if (onArtifactWritten) await onArtifactWritten(artifact.path);
    }
    const copied = await inspectFilesystemBackupFromManifest(staging, inspection.manifest);
    if (!copied.valid) fail('staged restore verification failed');
    await fs.rename(staging, target);
    return {
      status: 'restored',
      backupId: inspection.backupId,
      targetPath: target,
      artifactCount: inspection.artifactCount,
      destructive: false
    };
  } catch (error) {
    await fs.rm(staging, { recursive: true, force: true });
    throw error;
  }
}

async function inspectFilesystemBackupFromManifest(root, manifest) {
  const actualFiles = await enumerateFiles(root);
  const expectedFiles = manifest.artifacts.map((item) => item.path)
    .sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  if (actualFiles.length !== expectedFiles.length || actualFiles.some((file, index) => file !== expectedFiles[index])) {
    fail('staged restore inventory mismatch');
  }
  const verification = await verifyBackupBundle(manifest, async (relativePath) => fs.readFile(resolveInside(root, relativePath)));
  return { valid: true, artifactsVerified: verification.artifactsVerified };
}
