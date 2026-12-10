import { evaluateCapability } from "./capability-policy.mjs";
import { validateTaskEnvelope } from "./task-contract-validator.mjs";

export function createRuntimeAdmissionController({ governor, ledger, auditSink, environment = {} }) {
  if (!governor || typeof governor.reserve!=="function" || typeof governor.consume!=="function" || typeof governor.release!=="function") {
    throw new TypeError("resource_governor_contract_required");
  }
  if (!ledger || typeof ledger.claim!=="function") throw new TypeError("idempotency_ledger_contract_required");
  if (!auditSink || typeof auditSink.append!=="function") throw new TypeError("validated_audit_sink_required");
  const admitted = new Map();

  async function deny(taskId, code, reasons = []) {
    await auditSink.append({type:"authorization.denied",task_id:taskId || "unknown",code,reasons});
    return {admitted:false,code,reasons};
  }

  async function admit({ task, operation, grants = [] }) {
    const validation = validateTaskEnvelope(task);
    if (!validation.valid) return deny(task?.task_id, "TASK_INVALID", validation.errors);
    if (admitted.has(task.task_id)) return deny(task.task_id,"TASK_ALREADY_ADMITTED");
    const decision = evaluateCapability({task,operation,grants,environment});
    if (!decision.allowed) return deny(task.task_id,decision.code,decision.reasons);
    const reservation = governor.reserve(task);
    if (!reservation.accepted) return deny(task.task_id,reservation.code,reservation.reasons || []);
    const claim = await ledger.claim(task.idempotency_key,task.task_id);
    if (!claim.accepted) {
      governor.release(task.task_id);
      return deny(task.task_id,claim.reason || "IDEMPOTENCY_CLAIM_REJECTED");
    }
    try {
      await auditSink.append({type:"authorization.allowed",task_id:task.task_id,operation});
      await auditSink.append({type:"resource.reserved",task_id:task.task_id,budget:{...task.budget}});
    } catch (error) {
      governor.release(task.task_id);
      throw error;
    }
    admitted.set(task.task_id,{operation,admittedAt:new Date().toISOString()});
    return {admitted:true,task_id:task.task_id,reservation:reservation.reservation,dispatch_authorized:false};
  }

  async function charge(taskId,resource,amount=1) {
    if (!admitted.has(taskId)) return {accepted:false,code:"TASK_NOT_ADMITTED"};
    const result=governor.consume(taskId,resource,amount);
    if (!result.accepted) return result;
    await auditSink.append({type:"resource.consumed",task_id:taskId,resource,amount,remaining:result.remaining});
    return result;
  }

  async function release(taskId) {
    if (!admitted.has(taskId)) return {released:false,code:"TASK_NOT_ADMITTED"};
    const result=governor.release(taskId);
    if (!result.released) return result;
    admitted.delete(taskId);
    await auditSink.append({type:"resource.released",task_id:taskId,usage:result.usage});
    return result;
  }

  return Object.freeze({admit,charge,release,snapshot:()=>({admitted:[...admitted.keys()]})});
}
