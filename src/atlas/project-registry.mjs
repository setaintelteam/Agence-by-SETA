const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const STATUSES = new Set(["planned", "active", "paused", "archived"]);
const TRANSITIONS = Object.freeze({
  planned: new Set(["active", "paused", "archived"]),
  active: new Set(["paused", "archived"]),
  paused: new Set(["active", "archived"]),
  archived: new Set()
});
const MAX_PROJECTS = 5000;
const MAX_TAGS = 20;
const MAX_TEXT = 2000;

export class ProjectRegistryError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "ProjectRegistryError";
    this.code = code;
  }
}

function requireText(value, field, max = 160) {
  if (typeof value !== "string" || value.trim().length === 0 || value.length > max) {
    throw new ProjectRegistryError("INVALID_FIELD", `${field} must be a non-empty string of at most ${max} characters.`);
  }
  return value.trim();
}
function clone(value) {
  return structuredClone(value);
}
function validateId(id) {
  if (typeof id !== "string" || !ID_PATTERN.test(id)) {
    throw new ProjectRegistryError("INVALID_PROJECT_ID", "Project IDs must be 2–64 lowercase letters, digits, dots, underscores or hyphens.");
  }
  return id;
}
function validateTags(tags = []) {
  if (!Array.isArray(tags) || tags.length > MAX_TAGS ||
      tags.some(tag => typeof tag !== "string" || tag.trim().length === 0 || tag.length > 40)) {
    throw new ProjectRegistryError("INVALID_TAGS", `Tags must be an array of at most ${MAX_TAGS} non-empty strings, each at most 40 characters.`);
  }
  return [...new Set(tags.map(tag => tag.trim().toLowerCase()))];
}
function safeRecord(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new ProjectRegistryError("INVALID_PROJECT", "A project object is required.");
  }
  const allowed = new Set(["id", "name", "description", "owner", "workspace", "tags", "status"]);
  if (Object.keys(input).some(key => !allowed.has(key))) {
    throw new ProjectRegistryError("UNKNOWN_FIELD", "Project input contains an unsupported field.");
  }
  return {
    id: validateId(input.id),
    name: requireText(input.name, "name", 120),
    description: requireText(input.description, "description", MAX_TEXT),
    owner: requireText(input.owner, "owner", 120),
    workspace: requireText(input.workspace, "workspace", 80),
    tags: validateTags(input.tags),
    status: input.status ?? "planned"
  };
}

/**
 * Process-local reference registry. This is a deterministic domain model,
 * not a durable database, authorization boundary, or multi-tenant service.
 */
export class InMemoryProjectRegistry {
  #projects = new Map();
  #clock;
  constructor({ clock = () => new Date().toISOString(), maxProjects = MAX_PROJECTS } = {}) {
    if (typeof clock !== "function") throw new TypeError("clock must be a function.");
    if (!Number.isInteger(maxProjects) || maxProjects < 1 || maxProjects > MAX_PROJECTS) {
      throw new RangeError(`maxProjects must be an integer from 1 to ${MAX_PROJECTS}.`);
    }
    this.#clock = clock;
    this.maxProjects = maxProjects;
  }
  create(input) {
    const record = safeRecord(input);
    if (!STATUSES.has(record.status)) throw new ProjectRegistryError("INVALID_STATUS", "Project status is not supported.");
    if (this.#projects.has(record.id)) throw new ProjectRegistryError("PROJECT_EXISTS", "A project with this ID already exists.");
    if (this.#projects.size >= this.maxProjects) throw new ProjectRegistryError("REGISTRY_FULL", "The project registry has reached its configured capacity.");
    const now = this.#clock();
    const project = { ...record, created_at: now, updated_at: now, revision: 1 };
    this.#projects.set(project.id, project);
    return clone(project);
  }
  get(id) {
    validateId(id);
    const project = this.#projects.get(id);
    if (!project) throw new ProjectRegistryError("PROJECT_NOT_FOUND", "The requested project does not exist.");
    return clone(project);
  }
  list({ status, workspace, tag, limit = 100 } = {}) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
      throw new ProjectRegistryError("INVALID_LIMIT", "limit must be an integer from 1 to 500.");
    }
    if (status !== undefined && !STATUSES.has(status)) throw new ProjectRegistryError("INVALID_STATUS", "Project status filter is not supported.");
    if (workspace !== undefined && (typeof workspace !== "string" || workspace.length > 80)) throw new ProjectRegistryError("INVALID_FILTER", "workspace filter must be a string of at most 80 characters.");
    if (tag !== undefined && (typeof tag !== "string" || tag.length > 40)) throw new ProjectRegistryError("INVALID_FILTER", "tag filter must be a string of at most 40 characters.");
    const rows = [...this.#projects.values()].filter(project =>
      (status === undefined || project.status === status) &&
      (workspace === undefined || project.workspace === workspace) &&
      (tag === undefined || project.tags.includes(tag.toLowerCase()))
    ).sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    return { items: rows.slice(0, limit).map(clone), count: rows.length, truncated: rows.length > limit, storage: "process-memory-reference-only" };
  }
  update(id, patch, { expectedRevision } = {}) {
    validateId(id);
    const current = this.#projects.get(id);
    if (!current) throw new ProjectRegistryError("PROJECT_NOT_FOUND", "The requested project does not exist.");
    if (!Number.isInteger(expectedRevision) || expectedRevision < 1) {
      throw new ProjectRegistryError("REVISION_REQUIRED", "A positive expectedRevision is required for updates.");
    }
    if (current.revision !== expectedRevision) throw new ProjectRegistryError("REVISION_CONFLICT", "The project changed since it was read.");
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) throw new ProjectRegistryError("INVALID_PATCH", "An update object is required.");
    const allowed = new Set(["name", "description", "owner", "workspace", "tags"]);
    if (Object.keys(patch).length === 0 || Object.keys(patch).some(key => !allowed.has(key))) {
      throw new ProjectRegistryError("INVALID_PATCH", "Updates must contain supported project fields only.");
    }
    const next = { ...current };
    if ("name" in patch) next.name = requireText(patch.name, "name", 120);
    if ("description" in patch) next.description = requireText(patch.description, "description", MAX_TEXT);
    if ("owner" in patch) next.owner = requireText(patch.owner, "owner", 120);
    if ("workspace" in patch) next.workspace = requireText(patch.workspace, "workspace", 80);
    if ("tags" in patch) next.tags = validateTags(patch.tags);
    next.updated_at = this.#clock();
    next.revision += 1;
    this.#projects.set(id, next);
    return clone(next);
  }
  transition(id, status, { expectedRevision } = {}) {
    validateId(id);
    if (!STATUSES.has(status)) throw new ProjectRegistryError("INVALID_STATUS", "Project status is not supported.");
    const current = this.#projects.get(id);
    if (!current) throw new ProjectRegistryError("PROJECT_NOT_FOUND", "The requested project does not exist.");
    if (!Number.isInteger(expectedRevision) || expectedRevision < 1) throw new ProjectRegistryError("REVISION_REQUIRED", "A positive expectedRevision is required for transitions.");
    if (current.revision !== expectedRevision) throw new ProjectRegistryError("REVISION_CONFLICT", "The project changed since it was read.");
    if (!TRANSITIONS[current.status].has(status)) throw new ProjectRegistryError("INVALID_TRANSITION", `Transition from ${current.status} to ${status} is not allowed.`);
    const next = { ...current, status, updated_at: this.#clock(), revision: current.revision + 1 };
    this.#projects.set(id, next);
    return clone(next);
  }
}

/** Returns false when a project collection contains missing or duplicate IDs. */
export function hasUniqueProjectIds(projects) {
  if (!Array.isArray(projects) || projects.some(project => !project || typeof project.id !== "string")) return false;
  return new Set(projects.map(project => project.id)).size === projects.length;
}
