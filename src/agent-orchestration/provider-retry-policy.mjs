const SEMANTICS = new Set(["none","idempotency_key","read_only"]);
export function evaluateProviderRetry({ providerContract, task, attempt, failureClass }) {
  if (!providerContract || !SEMANTICS.has(providerContract.idempotency_semantics)) {
    return {retry:false,code:"PROVIDER_IDEMPOTENCY_UNDECLARED"};
  }
  if (!Number.isInteger(attempt) || attempt < 1) return {retry:false,code:"ATTEMPT_INVALID"};
  if (attempt >= 2) return {retry:false,code:"RETRY_LIMIT_REACHED"};
  if (failureClass !== "transient_before_acceptance") return {retry:false,code:"FAILURE_NOT_PROVEN_PRE_ACCEPTANCE"};
  if (providerContract.idempotency_semantics === "none") return {retry:false,code:"PROVIDER_NOT_IDEMPOTENT"};
  if (providerContract.idempotency_semantics === "idempotency_key" &&
      (typeof task?.idempotency_key !== "string" || !task.idempotency_key)) {
    return {retry:false,code:"TASK_IDEMPOTENCY_KEY_REQUIRED"};
  }
  if (providerContract.idempotency_semantics === "read_only" && task?.requested_capabilities?.some((cap)=>cap!=="read")) {
    return {retry:false,code:"READ_ONLY_TASK_REQUIRED"};
  }
  return {retry:true,code:"RETRY_WITH_SAME_IDEMPOTENCY_KEY",idempotency_key:task.idempotency_key};
}
