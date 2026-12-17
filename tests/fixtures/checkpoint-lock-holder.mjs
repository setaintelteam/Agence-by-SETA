import { writeSync } from "node:fs";
import { acquireLocalCheckpointLock } from "../src/books/local-checkpoint-lock.mjs";

const lockDirectory = process.argv[2];
if (!lockDirectory) throw new Error("lock directory argument required");
const result = await acquireLocalCheckpointLock(lockDirectory);
if (!result.acquired) {
  process.stdout.write(`HELD:${result.ownerStatus}\n`);
  process.exit(2);
}
writeSync(1, "ACQUIRED\n");
// Deliberately exit without release to model an interrupted owner.
process.exit(0);
