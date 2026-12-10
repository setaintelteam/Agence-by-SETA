export function createNamespacedLedger({ledger,namespace}) {
  if (!ledger || typeof ledger.claim!=="function" || typeof ledger.append!=="function") throw new TypeError("shared_ledger_contract_required");
  if (typeof namespace!=="string" || !/^[a-z0-9._-]{1,48}$/i.test(namespace)) throw new TypeError("ledger_namespace_invalid");
  return Object.freeze({
    claim:(key,taskId)=>ledger.claim(namespace+":"+key,namespace+":"+taskId),
    append:event=>ledger.append({...event,ledger_namespace:namespace})
  });
}
