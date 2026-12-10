/**
 * Produce a read-only recovery assessment from a verified SF-001 ledger.
 * This module never resumes, retries, or mutates interrupted tasks.
 */
export async function qualifySf001Recovery({ledger}) {
  if (!ledger || typeof ledger.verify!=="function" || typeof ledger.recoveryReport!=="function") {
    throw new TypeError("sf001_recovery_ledger_contract_required");
  }
  const integrity=await ledger.verify();
  if (integrity.valid!==true) {
    return {status:"blocked",integrity,recovery:null,automatic_replay:false,operator_approval_required:true};
  }
  const recovery=await ledger.recoveryReport();
  const interrupted=Array.isArray(recovery.interrupted)?recovery.interrupted:[];
  return {
    status:interrupted.length===0?"clean":"operator_review_required",
    integrity,
    recovery,
    interrupted_count:interrupted.length,
    automatic_replay:false,
    operator_approval_required:interrupted.length>0
  };
}
