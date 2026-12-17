import { closeSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";

const FORMAT = "seta-atlas-project-store";
const VERSION = 1;
const BACKUP_FORMAT = "seta-atlas-project-backup";
const BACKUP_VERSION = 1;
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_PROJECTS = 5000;
const MAX_HISTORY = 20000;
const PROJECT_FIELDS = new Set(["id","name","description","owner","workspace","tags","status","created_at","updated_at","revision"]);
const EVENT_FIELDS = new Set(["event_id","project_id","revision","operation","occurred_at","record"]);

export class AtlasFileStoreError extends Error {
  constructor(code, message) { super(message); this.name = "AtlasFileStoreError"; this.code = code; }
}

function validateProject(project) {
  if (!project || typeof project !== "object" || Array.isArray(project) ||
      Object.keys(project).some(key => !PROJECT_FIELDS.has(key)) ||
      typeof project.id !== "string" || !/^[a-z0-9][a-z0-9._-]{1,63}$/.test(project.id) ||
      typeof project.name !== "string" || !project.name.trim() || project.name.length > 120 ||
      typeof project.description !== "string" || !project.description.trim() || project.description.length > 2000 ||
      typeof project.owner !== "string" || !project.owner.trim() || project.owner.length > 120 ||
      typeof project.workspace !== "string" || !project.workspace.trim() || project.workspace.length > 80 ||
      !Array.isArray(project.tags) || project.tags.length > 20 ||
      project.tags.some(tag => typeof tag !== "string" || !tag.trim() || tag.length > 40) ||
      !["planned","active","paused","archived"].includes(project.status) ||
      typeof project.created_at !== "string" || Number.isNaN(Date.parse(project.created_at)) ||
      typeof project.updated_at !== "string" || Number.isNaN(Date.parse(project.updated_at)) ||
      !Number.isSafeInteger(project.revision) || project.revision < 1) {
    throw new AtlasFileStoreError("INVALID_SNAPSHOT", "Stored project record is invalid.");
  }
}

function validateSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot) ||
      Object.keys(snapshot).some(key => !["format","version","projects","history"].includes(key)) ||
      snapshot.format !== FORMAT || snapshot.version !== VERSION ||
      !Array.isArray(snapshot.projects) || snapshot.projects.length > MAX_PROJECTS ||
      !Array.isArray(snapshot.history) || snapshot.history.length > MAX_HISTORY) {
    throw new AtlasFileStoreError("INVALID_SNAPSHOT", "Stored ATLAS snapshot header or bounds are invalid.");
  }
  const ids = new Set();
  for (const project of snapshot.projects) {
    validateProject(project);
    if (ids.has(project.id)) throw new AtlasFileStoreError("INVALID_SNAPSHOT", "Stored project identifiers must be unique.");
    ids.add(project.id);
  }
  for (const event of snapshot.history) {
    if (!event || typeof event !== "object" || Array.isArray(event) ||
        Object.keys(event).some(key => !EVENT_FIELDS.has(key)) ||
        typeof event.event_id !== "string" || !event.event_id ||
        typeof event.project_id !== "string" || !ids.has(event.project_id) ||
        !Number.isSafeInteger(event.revision) || event.revision < 1 ||
        !["created","updated"].includes(event.operation) ||
        typeof event.occurred_at !== "string" || Number.isNaN(Date.parse(event.occurred_at))) {
      throw new AtlasFileStoreError("INVALID_SNAPSHOT", "Stored project history event is invalid.");
    }
    validateProject(event.record);
    if (event.record.id !== event.project_id || event.record.revision !== event.revision) {
      throw new AtlasFileStoreError("INVALID_SNAPSHOT", "History event and project revision do not match.");
    }
  }
  return snapshot;
}

export class FileAtlasProjectStore {
  #filePath;
  #maxBytes;
  #fs;
  constructor({ filePath, maxBytes = MAX_BYTES, fs = { closeSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } } = {}) {
    if (typeof filePath !== "string" || !filePath.trim()) throw new TypeError("filePath is required.");
    if (!Number.isInteger(maxBytes) || maxBytes < 1024 || maxBytes > MAX_BYTES) throw new RangeError("maxBytes is outside the supported range.");
    this.#filePath = filePath;
    this.#maxBytes = maxBytes;
    this.#fs = fs;
  }
  load() {
    let raw;
    try { raw = this.#fs.readFileSync(this.#filePath, "utf8"); }
    catch (error) {
      if (error.code === "ENOENT") return { format: FORMAT, version: VERSION, projects: [], history: [] };
      throw new AtlasFileStoreError("STORE_READ_FAILED", "ATLAS project store could not be read.");
    }
    if (Buffer.byteLength(raw, "utf8") > this.#maxBytes) throw new AtlasFileStoreError("STORE_TOO_LARGE", "ATLAS project store exceeds the configured size limit.");
    let snapshot;
    try { snapshot = JSON.parse(raw); }
    catch { throw new AtlasFileStoreError("INVALID_SNAPSHOT", "ATLAS project store is not valid JSON."); }
    return structuredClone(validateSnapshot(snapshot));
  }
  createBackup() {
    const snapshot = this.load();
    const canonical = JSON.stringify(snapshot);
    const checksum = createHash("sha256").update(canonical, "utf8").digest("hex");
    return JSON.stringify({ format: BACKUP_FORMAT, version: BACKUP_VERSION, checksum, snapshot }, null, 2);
  }
  restoreBackup(backupText) {
    if (typeof backupText !== "string" || Buffer.byteLength(backupText, "utf8") > this.#maxBytes) {
      throw new AtlasFileStoreError("INVALID_BACKUP", "ATLAS backup is missing or exceeds the configured size limit.");
    }
    let backup;
    try { backup = JSON.parse(backupText); }
    catch { throw new AtlasFileStoreError("INVALID_BACKUP", "ATLAS backup is not valid JSON."); }
    if (!backup || typeof backup !== "object" || Array.isArray(backup) ||
        Object.keys(backup).some(key => !["format", "version", "checksum", "snapshot"].includes(key)) ||
        backup.format !== BACKUP_FORMAT || backup.version !== BACKUP_VERSION ||
        typeof backup.checksum !== "string" || !/^[a-f0-9]{64}$/.test(backup.checksum)) {
      throw new AtlasFileStoreError("INVALID_BACKUP", "ATLAS backup envelope is unsupported or invalid.");
    }
    let snapshot;
    try { snapshot = validateSnapshot(backup.snapshot); }
    catch { throw new AtlasFileStoreError("INVALID_BACKUP", "ATLAS backup snapshot failed structural validation."); }
    const actual = createHash("sha256").update(JSON.stringify(snapshot), "utf8").digest();
    const expected = Buffer.from(backup.checksum, "hex");
    if (!timingSafeEqual(actual, expected)) {
      throw new AtlasFileStoreError("BACKUP_CHECKSUM_MISMATCH", "ATLAS backup checksum does not match its contents.");
    }
    this.save(snapshot);
    return { restored: true, projects: snapshot.projects.length, history_events: snapshot.history.length, checksum: backup.checksum };
  }
  save(snapshot) {
    validateSnapshot(snapshot);
    const raw = JSON.stringify(snapshot) + "\n";
    if (Buffer.byteLength(raw, "utf8") > this.#maxBytes) throw new AtlasFileStoreError("STORE_TOO_LARGE", "ATLAS project store exceeds the configured size limit.");
    const parent = dirname(this.#filePath);
    const temporary = this.#filePath + ".tmp-" + randomUUID();
    let descriptor;
    try {
      this.#fs.mkdirSync(parent, { recursive: true });
      descriptor = this.#fs.openSync(temporary, "wx", 0o600);
      this.#fs.writeFileSync(descriptor, raw, "utf8");
      this.#fs.closeSync(descriptor);
      descriptor = undefined;
      this.#fs.renameSync(temporary, this.#filePath);
    } catch {
      if (descriptor !== undefined) { try { this.#fs.closeSync(descriptor); } catch {} }
      try { this.#fs.unlinkSync(temporary); } catch {}
      throw new AtlasFileStoreError("STORE_WRITE_FAILED", "ATLAS project store could not be committed.");
    }
  }
}
