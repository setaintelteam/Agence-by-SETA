#!/usr/bin/env node
/**
 * Safe offline Git bundle helper for SETA continuity.
 *
 * Commands:
 *   create <repository> <new-bundle-file>
 *   verify <bundle-file>
 *   clone <bundle-file> <new-destination>
 *
 * This tool never pushes, fetches, contacts GitHub, overwrites an existing
 * bundle, or replaces an existing clone destination.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { access, mkdir, stat } from "node:fs/promises";
import path from "node:path";

const run = promisify(execFile);

function usage() {
  return [
    "Usage:",
    "  node scripts/continuity/git-bundle.mjs create <repository> <new-bundle-file>",
    "  node scripts/continuity/git-bundle.mjs verify <bundle-file>",
    "  node scripts/continuity/git-bundle.mjs clone <bundle-file> <new-destination>"
  ].join("\n");
}

async function exists(target) {
  try { await access(target); return true; }
  catch (error) {
    if (error && error.code === "ENOENT") return false;
    throw error;
  }
}

async function git(args, options = {}) {
  try {
    return await run("git", args, {
      windowsHide: true,
      maxBuffer: 8 * 1024 * 1024,
      ...options
    });
  } catch (error) {
    const detail = error.stderr?.trim() || error.message;
    throw new Error(`git ${args[0]} failed: ${detail}`, { cause: error });
  }
}

async function createBundle(repository, bundleFile) {
  const repo = path.resolve(repository);
  const bundle = path.resolve(bundleFile);
  const info = await stat(repo);
  if (!info.isDirectory()) throw new Error("Repository path must be a directory.");

  const probe = await git(["-C", repo, "rev-parse", "--is-inside-work-tree"]);
  if (probe.stdout.trim() !== "true") throw new Error("Path is not a Git working tree.");

  if (await exists(bundle)) {
    throw new Error("Refusing to overwrite an existing bundle file.");
  }

  const parent = path.dirname(bundle);
  await mkdir(parent, { recursive: true });
  await git(["-C", repo, "bundle", "create", bundle, "--all"]);
  const verified = await git(["bundle", "verify", bundle]);
  return { command: "create", bundle, verification: verified.stderr.trim() || verified.stdout.trim() };
}

async function verifyBundle(bundleFile) {
  const bundle = path.resolve(bundleFile);
  if (!(await exists(bundle))) throw new Error("Bundle file does not exist.");
  const info = await stat(bundle);
  if (!info.isFile() || info.size === 0) throw new Error("Bundle must be a non-empty regular file.");
  const result = await git(["bundle", "verify", bundle]);
  return { command: "verify", bundle, verification: result.stderr.trim() || result.stdout.trim() };
}

async function cloneBundle(bundleFile, destination) {
  const bundle = path.resolve(bundleFile);
  const target = path.resolve(destination);
  await verifyBundle(bundle);
  if (await exists(target)) {
    throw new Error("Refusing to clone over an existing destination.");
  }
  await mkdir(path.dirname(target), { recursive: true });
  await git(["clone", bundle, target]);
  const head = await git(["-C", target, "rev-parse", "HEAD"]);
  return { command: "clone", destination: target, head: head.stdout.trim() };
}

async function main(argv) {
  const [command, first, second, extra] = argv;
  if (extra !== undefined) throw new Error(usage());

  if (command === "create" && first && second) return createBundle(first, second);
  if (command === "verify" && first && !second) return verifyBundle(first);
  if (command === "clone" && first && second) return cloneBundle(first, second);
  throw new Error(usage());
}

main(process.argv.slice(2))
  .then((result) => {
    process.stdout.write(`${JSON.stringify({ ok: true, ...result }, null, 2)}\n`);
  })
  .catch((error) => {
    process.stderr.write(`${JSON.stringify({ ok: false, error: error.message }, null, 2)}\n`);
    process.exitCode = 1;
  });
