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
/** @typedef {{items:AuditEvent[],count:number,truncated:boolean,source:string,storage:string,durable:boolean}} AuditEventList */
export function assertAuditEventList(value) {
  if (!isRecord(value) || !Array.isArray(value.items) ||
      !Number.isInteger(value.count) || value.count < 0 || value.count !== value.items.length ||
      typeof value.truncated !== "boolean" || value.source !== "task-lifecycle-records" ||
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
