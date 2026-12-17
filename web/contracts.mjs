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
