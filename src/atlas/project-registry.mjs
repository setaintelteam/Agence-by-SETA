const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const STATUSES = new Set(["planned", "active", "paused", "archived"]);
const MAX_PROJECTS = 5000;
const MAX_HISTORY = 20000;
const STORE_FORMAT = "seta-atlas-project-store";
const STORE_VERSION = 1;

export class AtlasProjectError extends Error {
  constructor(code, message) { super(message); this.name = "AtlasProjectError"; this.code = code; }
}
function validId(id) {
  if (typeof id !== "string" || !ID_PATTERN.test(id)) throw new AtlasProjectError("INVALID_PROJECT_ID", "Project identifier is invalid.");
  return id;
}
function text(value, field, max) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new AtlasProjectError("INVALID_PROJECT", field + " must be a non-empty string of at most " + max + " characters.");
  return value.trim();
}
function tags(value = []) {
  if (!Array.isArray(value) || value.length > 20 || value.some(item => typeof item !== "string" || !item.trim() || item.length > 40)) {
    throw new AtlasProjectError("INVALID_PROJECT", "Project tags must contain at most 20 bounded non-empty strings.");
  }
  return [...new Set(value.map(item => item.trim().toLowerCase()))];
}
function clone(value) { return structuredClone(value); }
function normalize(project) {
  if (!project || typeof project !== "object" || Array.isArray(project)) throw new AtlasProjectError("INVALID_PROJECT", "A project record is required.");
  const allowed = new Set(["id","name","description","owner","workspace","tags","status"]);
  if (Object.keys(project).some(key => !allowed.has(key))) throw new AtlasProjectError("UNKNOWN_FIELD", "Project record contains unsupported fields.");
  const record = {
    id: validId(project.id),
    name: text(project.name,"name",120),
    description: text(project.description,"description",2000),
    owner: text(project.owner,"owner",120),
    workspace: text(project.workspace,"workspace",80),
    tags: tags(project.tags),
    status: project.status ?? "planned"
  };
  if (!STATUSES.has(record.status)) throw new AtlasProjectError("INVALID_STATUS", "Project status is unsupported.");
  return record;
}
function normalizePatch(patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) throw new AtlasProjectError("INVALID_PROJECT", "A project update is required.");
  const allowed = new Set(["name","description","owner","workspace","tags","status"]);
  if (Object.keys(patch).length === 0 || Object.keys(patch).some(key => !allowed.has(key))) throw new AtlasProjectError("UNKNOWN_FIELD", "Update must contain supported project fields only.");
  const normalized = {};
  for (const [key,value] of Object.entries(patch)) {
    if (key === "tags") normalized.tags = tags(value);
    else if (key === "status") {
      if (!STATUSES.has(value)) throw new AtlasProjectError("INVALID_STATUS", "Project status is unsupported.");
      normalized.status = value;
    } else normalized[key] = text(value,key, key === "description" ? 2000 : key === "workspace" ? 80 : 120);
  }
  return normalized;
}

/** Project registry with an optional injected single-writer store. */
export class InMemoryAtlasProjectRegistry {
  #items = new Map();
  #history = [];
  #clock;
  #store;
  constructor({ clock = () => new Date().toISOString(), maxProjects = MAX_PROJECTS, store = null } = {}) {
    if (typeof clock !== "function") throw new TypeError("clock must be a function.");
    if (!Number.isInteger(maxProjects) || maxProjects < 1 || maxProjects > MAX_PROJECTS) throw new RangeError("maxProjects is outside the supported range.");
    if (store !== null && (!store || typeof store.load !== "function" || typeof store.save !== "function")) throw new TypeError("store must provide load() and save().");
    this.#clock = clock;
    this.#store = store;
    this.maxProjects = maxProjects;
    if (store) {
      let snapshot;
      try { snapshot = store.load(); }
      catch { throw new AtlasProjectError("STORE_LOAD_FAILED", "ATLAS project storage could not be loaded; startup was stopped to avoid overwriting data."); }
      if (!snapshot || snapshot.format !== STORE_FORMAT || snapshot.version !== STORE_VERSION || !Array.isArray(snapshot.projects) || !Array.isArray(snapshot.history) || snapshot.projects.length > maxProjects || snapshot.history.length > MAX_HISTORY) {
        throw new AtlasProjectError("STORE_INVALID", "ATLAS project storage has an unsupported or invalid snapshot.");
      }
      for (const item of snapshot.projects) {
        const record = { ...normalize({id:item.id,name:item.name,description:item.description,owner:item.owner,workspace:item.workspace,tags:item.tags,status:item.status}), created_at:item.created_at, updated_at:item.updated_at, revision:item.revision };
        if (typeof record.created_at !== "string" || Number.isNaN(Date.parse(record.created_at)) || typeof record.updated_at !== "string" || Number.isNaN(Date.parse(record.updated_at)) || !Number.isSafeInteger(record.revision) || record.revision < 1 || this.#items.has(record.id)) {
          throw new AtlasProjectError("STORE_INVALID", "ATLAS project storage contains an invalid project record.");
        }
        this.#items.set(record.id, record);
      }
      this.#history = clone(snapshot.history);
    }
  }
  #persist(items, history) {
    if (!this.#store) return;
    try { this.#store.save({format:STORE_FORMAT,version:STORE_VERSION,projects:[...items.values()],history}); }
    catch { throw new AtlasProjectError("STORE_WRITE_FAILED", "ATLAS project change was not committed to storage."); }
  }
  get storage() { return this.#store ? "local-file" : "ephemeral-memory"; }
  add(project) {
    const record = normalize(project);
    if (this.#items.has(record.id)) throw new AtlasProjectError("PROJECT_EXISTS", "Project identifier already exists.");
    if (this.#items.size >= this.maxProjects) throw new AtlasProjectError("REGISTRY_FULL", "Project catalogue capacity has been reached.");
    if (this.#history.length >= MAX_HISTORY) throw new AtlasProjectError("HISTORY_FULL", "Project revision history capacity has been reached.");
    const now = this.#clock();
    const saved = {...record,created_at:now,updated_at:now,revision:1};
    const nextItems = new Map(this.#items); nextItems.set(saved.id,saved);
    const event = {event_id:saved.id + ":1",project_id:saved.id,revision:1,operation:"created",occurred_at:now,record:clone(saved)};
    const nextHistory = [...this.#history,event];
    this.#persist(nextItems,nextHistory);
    this.#items = nextItems; this.#history = nextHistory;
    return clone(saved);
  }
  update(id, patch, { expectedRevision } = {}) {
    validId(id);
    const current = this.#items.get(id);
    if (!current) throw new AtlasProjectError("PROJECT_NOT_FOUND", "No project with that identifier exists in this process.");
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw new AtlasProjectError("EXPECTED_REVISION_REQUIRED", "A positive expected revision is required.");
    if (expectedRevision !== current.revision) throw new AtlasProjectError("REVISION_CONFLICT", "Project revision changed; reload before retrying.");
    if (this.#history.length >= MAX_HISTORY) throw new AtlasProjectError("HISTORY_FULL", "Project revision history capacity has been reached.");
    const updated = {...current,...normalizePatch(patch),updated_at:this.#clock(),revision:current.revision+1};
    const nextItems = new Map(this.#items); nextItems.set(id,updated);
    const event = {event_id:id + ":" + updated.revision,project_id:id,revision:updated.revision,operation:"updated",occurred_at:updated.updated_at,record:clone(updated)};
    const nextHistory = [...this.#history,event];
    this.#persist(nextItems,nextHistory);
    this.#items = nextItems; this.#history = nextHistory;
    return clone(updated);
  }
  get(id) {
    validId(id);
    const item = this.#items.get(id);
    if (!item) throw new AtlasProjectError("PROJECT_NOT_FOUND", "No project with that identifier exists in this process.");
    return clone(item);
  }
  history(id, { limit = 50, beforeRevision } = {}) {
    validId(id);
    if (!this.#items.has(id)) throw new AtlasProjectError("PROJECT_NOT_FOUND", "No project with that identifier exists in this process.");
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new AtlasProjectError("INVALID_LIMIT", "History limit must be from 1 to 100.");
    if (beforeRevision !== undefined && (!Number.isSafeInteger(beforeRevision) || beforeRevision < 1)) throw new AtlasProjectError("INVALID_REVISION_CURSOR", "History cursor must be a positive revision.");
    const all = this.#history.filter(event=>event.project_id===id && (beforeRevision===undefined || event.revision<beforeRevision)).sort((a,b)=>b.revision-a.revision);
    const items=all.slice(0,limit).map(clone);
    return {items,count:items.length,total:all.length,truncated:all.length>limit,next_before_revision:all.length>limit?items.at(-1).revision:null,source:"atlas-project-revision-history",storage:this.#store?"local-file":"ephemeral-memory",durable:false};
  }
  list({ status, workspace, tag, limit = 100 } = {}) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new AtlasProjectError("INVALID_LIMIT", "Project limit must be from 1 to 500.");
    if (status !== undefined && !STATUSES.has(status)) throw new AtlasProjectError("INVALID_STATUS", "Project status filter is unsupported.");
    if (workspace !== undefined && (typeof workspace !== "string" || workspace.length > 80)) throw new AtlasProjectError("INVALID_FILTER", "Workspace filter is invalid.");
    if (tag !== undefined && (typeof tag !== "string" || tag.length > 40)) throw new AtlasProjectError("INVALID_FILTER", "Tag filter is invalid.");
    const items=[...this.#items.values()].filter(item=>(status===undefined||item.status===status)&&(workspace===undefined||item.workspace===workspace)&&(tag===undefined||item.tags.includes(tag.toLowerCase()))).sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id));
    return {items:items.slice(0,limit).map(clone),count:items.length,truncated:items.length>limit,storage:this.#store?"local-file":"ephemeral-memory",durable:false};
  }
}
