# ATLAS Local Backup & Recovery Runbook 001

**Status:** operator rehearsal instructions; local development only  
**Applies to:** opt-in ATLAS local project store  
**Related:** [ATLAS Local Backup & Recovery 001](../architecture/ATLAS-LOCAL-BACKUP-RECOVERY-001.md)

## Before starting

- Confirm the exact `ATLAS_PROJECT_STORE_PATH` used by the local Console.
- Stop every Console process that could write to that store. This adapter is single-process/single-writer only.
- Confirm the live store is readable and that its contents are expected.
- Choose a backup destination separate from the live-store directory and protect it as unencrypted project data.
- Do not include credentials, access tokens, personal data or authorization records in project metadata.

## Create a backup

The store API returns a compact, versioned JSON backup with a SHA-256 checksum. This example deliberately uses exclusive file creation so it will not silently overwrite an earlier backup:

```js
import { writeFileSync } from "node:fs";
import { FileAtlasProjectStore } from "./src/atlas/file-project-store.mjs";

const store = new FileAtlasProjectStore({
  filePath: process.env.ATLAS_PROJECT_STORE_PATH
});
const backupText = store.createBackup();
writeFileSync("./atlas-projects-backup.json", backupText, {
  encoding: "utf8",
  flag: "wx",
  mode: 0o600
});
```

Choose a new backup filename each time. Copy the backup to a separate protected location. The example path is illustrative; the operator chooses the actual destination.

## Host operating-system notes\n\n- Prefer a local filesystem path for the live store; network shares, removable drives and cloud-synchronized folders are not qualified.\n- Use Node.js path APIs and environment variables rather than manually joining path separators.\n- POSIX shells commonly use `export ATLAS_PROJECT_STORE_PATH=/path/to/projects.json`.\n- PowerShell commonly uses `$env:ATLAS_PROJECT_STORE_PATH = 'C:\\path\\to\\projects.json'`.\n- The `0o600` creation mode is a POSIX permission request; Windows ACLs must be evaluated separately.\n- iPadOS Safari is a browser client, not a Node.js host for this local file-store adapter. Its acceptance covers the Console UI and operator workflow, not direct local execution of the Node.js store.\n\n## Restore rehearsal

1. Preserve a separate copy of the current live store before testing restore.
2. Keep the Console stopped; do not run concurrent writers.
3. Read the selected backup file and pass its text to `restoreBackup()`.
4. The method rejects malformed/unsupported envelopes, invalid snapshots and checksum mismatches before writing.
5. On successful restore, reopen the store and inspect project IDs, counts and revision history.
6. Compare the result with the expected pre-backup inventory.
7. Retain the pre-restore copy until the rehearsal is reviewed.

Example:

```js
import { readFileSync } from "node:fs";
import { FileAtlasProjectStore } from "./src/atlas/file-project-store.mjs";

const store = new FileAtlasProjectStore({
  filePath: process.env.ATLAS_PROJECT_STORE_PATH
});
const backupText = readFileSync("./atlas-projects-backup.json", "utf8");
const result = store.restoreBackup(backupText);
console.log(result);
```

The example replaces the configured destination after verification. Never point it at an unconfirmed path.

## Recovery checklist

- [ ] Console stopped and no competing writer exists.
- [ ] Live-store path confirmed.
- [ ] Pre-restore copy preserved separately.
- [ ] Backup copied to a separate protected location.
- [ ] Backup checksum and snapshot validation succeeded during restore.
- [ ] Restored project IDs and counts reviewed.
- [ ] Revision history reviewed for representative projects.
- [ ] Console restarted in local development mode and read-only project/history views checked.
- [ ] Pre-restore copy retained until acceptance.

## Failure response

- If backup creation fails, do not modify the live store; inspect the source store and filesystem.
- If restore rejects the checksum or envelope, do not edit the checksum to force acceptance. Return to the source backup and verify the copy.
- If restore reports a write failure, inspect the destination and temporary-file residue before retrying. The tests cover injected failures but do not prove behavior under power loss or every filesystem condition.
- If the destination is unexpectedly missing or malformed, stop and preserve all candidate files before attempting recovery.

## Important limits

Backups are not encrypted or signed. SHA-256 is an integrity check, not proof of who created the backup. No automated schedule, remote copy, retention service, key management, fsync, power-loss guarantee, cross-process lock, production recovery SLA or SF-001 semantics are provided. Manual platform-specific rehearsal remains required.
