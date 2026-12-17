/**
 * Browser-facing API contracts for Agence.
 * @typedef {{service:string,status:string,environment:string,storage:string,production_ready:boolean,external_dispatch:boolean}} ConsoleHealth
 * @typedef {{items: unknown[],count:number,source?:string,live_health_probed?:boolean}} ServiceList
 * @typedef {{items: unknown[],count:number,storage?:string}} TaskList
 * @typedef {{code:string,message:string,details?:unknown[],correlation_id?:string}} ApiErrorBody
 */
export class ContractError extends Error {
  constructor(message) { super(message); this.name = "ContractError"; }
}
export function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
export function assertHealth(value) {
  if (!isRecord(value) || typeof value.service !== "string" ||
      typeof value.status !== "string" || typeof value.environment !== "string" ||
      typeof value.storage !== "string" || typeof value.production_ready !== "boolean" ||
      typeof value.external_dispatch !== "boolean") {
    throw new ContractError("Console health response does not match the expected contract.");
  }
  return value;
}
export function assertServiceList(value) {
  if (!isRecord(value) || !Array.isArray(value.items) ||
      !Number.isInteger(value.count) || value.count < 0 || value.count !== value.items.length) {
    throw new ContractError("Service catalogue response does not match the expected contract.");
  }
  return value;
}
export function assertTaskList(value) {
  if (!isRecord(value) || !Array.isArray(value.items) ||
      !Number.isInteger(value.count) || value.count < 0 || value.count !== value.items.length) {
    throw new ContractError("Task list response does not match the expected contract.");
  }
  return value;
}


/** @typedef {{event_id:string,task_id:string,sequence:number,from:string,to:string,at:string,actor:string,reason:string}} AuditEvent */
/** @typedef {{items:AuditEvent[],count:number,total:number,limit:number,next_cursor:string|null,truncated:boolean,source:string,storage:string,durable:boolean}} AuditEventList */
export function assertAuditEventList(value) {
  if (!isRecord(value) || !Array.isArray(value.items) ||
      !Number.isInteger(value.count) || value.count < 0 || value.count !== value.items.length ||
      !Number.isInteger(value.total) || value.total < value.count ||
      !Number.isInteger(value.limit) || value.limit < 1 || value.limit > 100 || value.count > value.limit ||
      !(value.next_cursor === null || (typeof value.next_cursor === "string" && /^(?:0|[1-9]\d{0,14})$/.test(value.next_cursor))) ||
      value.truncated !== (value.next_cursor !== null) || typeof value.truncated !== "boolean" || value.source !== "task-lifecycle-records" ||
      value.storage !== "ephemeral-memory" || value.durable !== false) {
    throw new ContractError("Audit event response does not match the expected local-only contract.");
  }
  for (const event of value.items) {
    if (!isRecord(event) || typeof event.event_id !== "string" ||
        typeof event.task_id !== "string" || !Number.isInteger(event.sequence) || event.sequence < 1 ||
        typeof event.from !== "string" || typeof event.to !== "string" ||
        typeof event.at !== "string" || typeof event.actor !== "string" ||
        typeof event.reason !== "string") {
      throw new ContractError("Audit event item does not match the expected contract.");
    }
  }
  return value;
}


/** @typedef {{project_id:string,name:string,description:string,maturity:string,status:string,repository:{name:string,path:string,ref:string},capabilities:{repository_api:boolean,clone:boolean,build:boolean,deploy:boolean,external_execution:boolean}}} AtlasProject */
export function assertAtlasProjectCatalogue(value) {
  if (!isRecord(value) || value.schema_version !== "1.0.0" ||
      value.source !== "checked-in-synthetic-catalogue" || value.live_repository_connection !== false ||
      !Array.isArray(value.items) || !Number.isInteger(value.count) || value.count !== value.items.length) {
    throw new ContractError("ATLAS project catalogue does not match the expected versioned read-only contract.");
  }
  const ids = new Set();
  for (const project of value.items) {
    if (!isRecord(project) || typeof project.project_id !== "string" || !project.project_id ||
        ids.has(project.project_id) || typeof project.name !== "string" ||
        typeof project.description !== "string" || typeof project.maturity !== "string" ||
        typeof project.status !== "string" || !isRecord(project.repository) ||
        typeof project.repository.name !== "string" || typeof project.repository.path !== "string" ||
        typeof project.repository.ref !== "string" || !isRecord(project.capabilities) ||
        ["repository_api","clone","build","deploy","external_execution"].some(key => project.capabilities[key] !== false)) {
      throw new ContractError("ATLAS project entry does not match the safe catalogue contract.");
    }
    ids.add(project.project_id);
  }
  return value;
}


/** @typedef {{schema_version:string,source:string,live_connection:false,repository:{full_name:string,html_url:string,default_branch:string,visibility:string},snapshot:{commit_sha:string,tree_sha:string,captured_at:string|null,provenance:string},branch_snapshot:{items:unknown[],observed_count:number,items_included:number,truncated:boolean},tree_snapshot:{items:unknown[],total_entries:number,items_included:number,truncated:boolean},capabilities:Record<string,boolean>}} AtlasRepositorySnapshot */
export function assertAtlasRepositorySnapshot(value) {
  const sha = v => typeof v === "string" && /^[a-f0-9]{40}$/.test(v);
  if (!isRecord(value) || value.schema_version !== "1.1.0" || value.source !== "github-read-snapshot" || value.live_connection !== false ||
      !isRecord(value.repository) || value.repository.full_name !== "setaintelteam/Agence-by-SETA" ||
      typeof value.repository.html_url !== "string" || value.repository.default_branch !== "main" ||
      !isRecord(value.snapshot) || !sha(value.snapshot.commit_sha) || !sha(value.snapshot.tree_sha) ||
      !(value.snapshot.captured_at === null || (typeof value.snapshot.captured_at === "string" && !Number.isNaN(Date.parse(value.snapshot.captured_at)))) ||
      typeof value.snapshot.provenance !== "string" || !value.snapshot.provenance ||
      !isRecord(value.branch_snapshot) || !Array.isArray(value.branch_snapshot.items) ||
      !Number.isInteger(value.branch_snapshot.observed_count) || value.branch_snapshot.observed_count !== value.branch_snapshot.items.length ||
      value.branch_snapshot.items_included !== value.branch_snapshot.items.length || value.branch_snapshot.truncated !== false ||
      !Number.isInteger(value.branch_snapshot.page_size) || value.branch_snapshot.page_size < 1 ||
      !Number.isInteger(value.branch_snapshot.source_pages) || value.branch_snapshot.source_pages < 1 ||
      !isRecord(value.tree_snapshot) || !Array.isArray(value.tree_snapshot.items) ||
      !Number.isInteger(value.tree_snapshot.total_entries) || value.tree_snapshot.total_entries !== value.tree_snapshot.items.length ||
      value.tree_snapshot.items_included !== value.tree_snapshot.items.length || value.tree_snapshot.truncated !== false || value.tree_snapshot.source_truncated !== false ||
      !isRecord(value.preview_catalogue) || !Array.isArray(value.preview_catalogue.items) || value.preview_catalogue.count !== value.preview_catalogue.items.length ||
      !isRecord(value.capabilities) || ["read_repository_api","read_file_contents","write_repository","clone","build","deploy","external_execution"].some(key => value.capabilities[key] !== false) ||
      value.capabilities.read_file_preview !== true) {
    throw new ContractError("ATLAS repository snapshot does not match the complete imported read-only contract.");
  }
  const branchNames = new Set();
  let defaultBranches = 0;
  for (const item of value.branch_snapshot.items) {
    if (!isRecord(item) || typeof item.name !== "string" || !item.name || branchNames.has(item.name) || !sha(item.commit_sha) || typeof item.default !== "boolean") {
      throw new ContractError("ATLAS branch metadata is invalid or duplicated.");
    }
    if (item.default) defaultBranches++;
    branchNames.add(item.name);
  }
  if (defaultBranches !== 1 || !branchNames.has(value.repository.default_branch)) throw new ContractError("ATLAS branch snapshot must identify exactly one default branch.");
  const paths = new Set();
  for (const item of value.tree_snapshot.items) {
    if (!isRecord(item) || typeof item.path !== "string" || !item.path || item.path.startsWith("/") ||
        item.path.includes(String.fromCharCode(92)) || item.path.split("/").some(part => !part || part === "." || part === "..") ||
        paths.has(item.path) || !["blob","tree"].includes(item.type) || !sha(item.sha) ||
        (item.size !== undefined && (!Number.isInteger(item.size) || item.size < 0))) {
      throw new ContractError("ATLAS repository tree contains an invalid or unsafe path entry.");
    }
    paths.add(item.path);
  }
  const previewPaths = new Set();
  for (const item of value.preview_catalogue.items) {
    if (!isRecord(item) || typeof item.path !== "string" || !paths.has(item.path) || previewPaths.has(item.path) ||
        !sha(item.blob_sha) || item.source_commit !== value.snapshot.commit_sha ||
        item.content_type !== "text/plain; charset=utf-8" || !Number.isInteger(item.preview_limit_bytes) ||
        item.preview_limit_bytes < 1 || item.preview_limit_bytes > 12000 ||
        !Number.isInteger(item.content_bytes) || item.content_bytes < 0 || item.content_bytes > item.preview_limit_bytes ||
        typeof item.truncated !== "boolean") {
      throw new ContractError("ATLAS preview catalogue contains an invalid or unbounded entry.");
    }
    const treeEntry = value.tree_snapshot.items.find(entry => entry.path === item.path);
    if (!treeEntry || treeEntry.type !== "blob" || treeEntry.sha !== item.blob_sha) throw new ContractError("ATLAS preview does not match the imported tree blob.");
    previewPaths.add(item.path);
  }
  return value;
}
export function assertAtlasFilePreview(value) {
  const sha = v => typeof v === "string" && /^[a-f0-9]{40}$/.test(v);
  if (!isRecord(value) || typeof value.path !== "string" || !value.path ||
      !sha(value.blob_sha) || !sha(value.source_commit) ||
      value.content_type !== "text/plain; charset=utf-8" ||
      !Number.isInteger(value.preview_limit_bytes) || value.preview_limit_bytes < 1 || value.preview_limit_bytes > 12000 ||
      typeof value.content !== "string" || typeof value.truncated !== "boolean" ||
      !Number.isInteger(value.content_bytes) || value.content_bytes < 0 || value.content_bytes > value.preview_limit_bytes ||
      new TextEncoder().encode(value.content).byteLength !== value.content_bytes) {
    throw new ContractError("ATLAS file preview does not match the bounded text-preview contract.");
  }
  return value;
}
