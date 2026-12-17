const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const STATUSES = new Set(["planned", "active", "paused", "archived"]);
const MAX_PROJECTS = 5000;

export class AtlasProjectError extends Error {
  constructor(code, message) { super(message); this.name = "AtlasProjectError"; this.code = code; }
}
function validId(id) {
  if (typeof id !== "string" || !ID_PATTERN.test(id)) throw new AtlasProjectError("INVALID_PROJECT_ID", "Project identifier is invalid.");
  return id;
}
function text(value, field, max) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new AtlasProjectError("INVALID_PROJECT", `${field} must be a non-empty string of at most ${max} characters.`);
  return value.trim();
}
function tags(value = []) {
  if (!Array.isArray(value) || value.length > 20 || value.some(item => typeof item !== "string" || !item.trim() || item.length > 40)) {
    throw new AtlasProjectError("INVALID_PROJECT", "Project tags must contain at most 20 bounded non-empty strings.");
  }
  return [...new Set(value.map(item => item.trim().toLowerCase()))];
}
function clone(value) { return structuredClone(value); }

/** Process-local project catalogue; intentionally not a durable database. */
export class InMemoryAtlasProjectRegistry {
  #items = new Map();
  #clock;
  constructor({ clock = () => new Date().toISOString(), maxProjects = MAX_PROJECTS } = {}) {
    if (typeof clock !== "function") throw new TypeError("clock must be a function.");
    if (!Number.isInteger(maxProjects) || maxProjects < 1 || maxProjects > MAX_PROJECTS) throw new RangeError("maxProjects is outside the supported range.");
    this.#clock = clock;
    this.maxProjects = maxProjects;
  }
  add(project) {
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
    if (this.#items.has(record.id)) throw new AtlasProjectError("PROJECT_EXISTS", "Project identifier already exists.");
    if (this.#items.size >= this.maxProjects) throw new AtlasProjectError("REGISTRY_FULL", "Project catalogue capacity has been reached.");
    const now = this.#clock();
    const saved = { ...record, created_at: now, updated_at: now, revision: 1 };
    this.#items.set(saved.id, saved);
    return clone(saved);
  }
  get(id) {
    validId(id);
    const item = this.#items.get(id);
    if (!item) throw new AtlasProjectError("PROJECT_NOT_FOUND", "No project with that identifier exists in this process.");
    return clone(item);
  }
  list({ status, workspace, tag, limit = 100 } = {}) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new AtlasProjectError("INVALID_LIMIT", "Project limit must be from 1 to 500.");
    if (status !== undefined && !STATUSES.has(status)) throw new AtlasProjectError("INVALID_STATUS", "Project status filter is unsupported.");
    if (workspace !== undefined && (typeof workspace !== "string" || workspace.length > 80)) throw new AtlasProjectError("INVALID_FILTER", "Workspace filter is invalid.");
    if (tag !== undefined && (typeof tag !== "string" || tag.length > 40)) throw new AtlasProjectError("INVALID_FILTER", "Tag filter is invalid.");
    const items = [...this.#items.values()].filter(item =>
      (status === undefined || item.status === status) &&
      (workspace === undefined || item.workspace === workspace) &&
      (tag === undefined || item.tags.includes(tag.toLowerCase()))
    ).sort((a,b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    return { items: items.slice(0,limit).map(clone), count: items.length, truncated: items.length > limit, storage: "ephemeral-memory", durable: false };
  }
}
