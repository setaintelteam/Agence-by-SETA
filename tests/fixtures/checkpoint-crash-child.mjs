import { writeSync, renameSync } from "node:fs";
import { saveTaskCheckpoint } from "../../src/books/task-engine-persistence.mjs";

const [checkpointPath, payloadJson, mode] = process.argv.slice(2);
if (!checkpointPath || !payloadJson || !mode) process.exit(64);
const payload = JSON.parse(payloadJson);

if (mode === "exit-before-rename") {
  saveTaskCheckpoint(checkpointPath, payload, {
    writeSync(fd, buffer, offset, length, position) {
      writeSync(fd, buffer, offset, Math.min(8, length), position);
      process.exit(73);
    }
  });
} else if (mode === "exit-after-rename") {
  saveTaskCheckpoint(checkpointPath, payload, {
    renameSync(source, destination) {
      renameSync(source, destination);
      process.exit(74);
    }
  });
} else {
  process.exit(64);
}
