import { writeSync } from "node:fs";
import { acquireLocalCheckpointLock, releaseLocalCheckpointLock } from "../../src/books/local-checkpoint-lock.mjs";

const lockDirectory = process.argv[2];
if (!lockDirectory) throw new Error("lock directory argument required");
const result = await acquireLocalCheckpointLock(lockDirectory);
if (!result.acquired) {
  writeSync(1, `HELD:${result.ownerStatus}\n`);
  process.exit(2);
}
if (process.argv[3] === "--hold") {
  writeSync(1, "ACQUIRED\n");
  process.stdin.once("data", async () => {
    await releaseLocalCheckpointLock(lockDirectory, result.ownerToken);
    process.exit(0);
  });
} else {
  // Deliberately exit without release to model an interrupted owner.
  writeSync(1, "ACQUIRED\n");
  process.exit(0);
}
