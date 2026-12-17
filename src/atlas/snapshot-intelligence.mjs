const SHA = /^[a-f0-9]{40}$/i;
const ISO_UTC = /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/;

function requireRecord(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError(`${label} must be an object`);
}
function requireCompleteInventory(snapshot, kind) {
  const inventory = snapshot[`${kind}_snapshot`];
  requireRecord(inventory, `${kind}_snapshot`);
  if (!Array.isArray(inventory.items)) throw new TypeError(`${kind}_snapshot.items must be an array`);
  const expected = kind === "branch" ? inventory.observed_count : inventory.total_entries;
  if (!Number.isSafeInteger(expected) || expected < 0 || expected !== inventory.items_included || expected !== inventory.items.length) {
    throw new Error(`${kind} inventory counts do not prove completeness`);
  }
  if (inventory.truncated !== false || (kind === "tree" && inventory.source_truncated !== false)) {
    throw new Error(`${kind} inventory is truncated or completeness is unknown`);
  }
  return inventory.items;
}
function identityMap(items, key, kind) {
  const map = new Map();
  for (const item of items) {
    if (!item || typeof item[key] !== "string" || !item[key]) throw new TypeError(`${kind} item has no valid ${key}`);
    if (map.has(item[key])) throw new Error(`duplicate ${kind} identity: ${item[key]}`);
    map.set(item[key], item);
  }
  return map;
}
function branchValue(item) {
  return JSON.stringify({ commit_sha: item.commit_sha, default: item.default === true });
}
function treeValue(item) {
  return JSON.stringify({ type: item.type, mode: item.mode, sha: item.sha, size: item.size ?? null });
}
function classify(before, after, key, valueOf) {
  const oldMap = identityMap(before, key, key === "name" ? "branch" : "tree path");
  const newMap = identityMap(after, key, key === "name" ? "branch" : "tree path");
  const added = [], removed = [], changed = [], unchanged = [];
  for (const [id, next] of newMap) {
    if (!oldMap.has(id)) added.push(id);
    else if (valueOf(oldMap.get(id)) !== valueOf(next)) changed.push(id);
    else unchanged.push(id);
  }
  for (const id of oldMap.keys()) if (!newMap.has(id)) removed.push(id);
  for (const list of [added, removed, changed, unchanged]) list.sort();
  return { added, removed, changed, unchanged };
}

/**
 * Compare two imported ATLAS snapshots. This is deterministic local analysis;
 * it does not fetch GitHub data, establish freshness, or verify Git object hashes.
 */
export function compareAtlasSnapshots(previous, next) {
  requireRecord(previous, "previous snapshot");
  requireRecord(next, "next snapshot");
  const oldRepo = previous.repository?.full_name;
  const newRepo = next.repository?.full_name;
  if (!oldRepo || oldRepo !== newRepo) throw new Error("snapshots must refer to the same repository");
  for (const [label, snapshot] of [["previous", previous], ["next", next]]) {
    if (!SHA.test(snapshot.snapshot?.commit_sha ?? "") || !SHA.test(snapshot.snapshot?.tree_sha ?? "")) {
      throw new Error(`${label} snapshot must include full commit and tree SHAs`);
    }
  }
  const oldBranches = requireCompleteInventory(previous, "branch");
  const newBranches = requireCompleteInventory(next, "branch");
  const oldTree = requireCompleteInventory(previous, "tree");
  const newTree = requireCompleteInventory(next, "tree");
  const branches = classify(oldBranches, newBranches, "name", branchValue);
  const tree = classify(oldTree, newTree, "path", treeValue);
  const defaultBranches = items => items.filter(item => item.default === true);
  if (defaultBranches(oldBranches).length !== 1 || defaultBranches(newBranches).length !== 1) {
    throw new Error("each snapshot must identify exactly one default branch");
  }
  return Object.freeze({
    schema_version: "1.0.0",
    repository: newRepo,
    previous: { commit_sha: previous.snapshot.commit_sha, tree_sha: previous.snapshot.tree_sha },
    next: { commit_sha: next.snapshot.commit_sha, tree_sha: next.snapshot.tree_sha },
    branches,
    tree
  });
}

/**
 * Create a small allowlisted audit summary. Timestamp must be supplied by the
 * caller; source capture time is never fabricated. No tokens or raw payloads
 * are accepted or copied into the record.
 */
export function createAtlasRefreshAudit(comparison, { recordedAt, outcome = "success" } = {}) {
  requireRecord(comparison, "comparison");
  if (!ISO_UTC.test(recordedAt ?? "") || Number.isNaN(Date.parse(recordedAt))) {
    throw new TypeError("recordedAt must be an explicit ISO-8601 UTC timestamp with milliseconds");
  }
  if (!["success", "rejected"].includes(outcome)) throw new TypeError("outcome must be success or rejected");
  const count = list => Array.isArray(list) ? list.length : 0;
  const audit = {
    schema_version: "1.0.0",
    event: "atlas.snapshot.compared",
    recorded_at: recordedAt,
    outcome,
    repository: comparison.repository,
    previous_commit_sha: comparison.previous?.commit_sha ?? null,
    next_commit_sha: comparison.next?.commit_sha ?? null,
    previous_tree_sha: comparison.previous?.tree_sha ?? null,
    next_tree_sha: comparison.next?.tree_sha ?? null,
    branch_changes: {
      added: count(comparison.branches?.added), removed: count(comparison.branches?.removed),
      changed: count(comparison.branches?.changed), unchanged: count(comparison.branches?.unchanged)
    },
    tree_changes: {
      added: count(comparison.tree?.added), removed: count(comparison.tree?.removed),
      changed: count(comparison.tree?.changed), unchanged: count(comparison.tree?.unchanged)
    }
  };
  if (JSON.stringify(audit).length > 4096) throw new Error("audit record exceeds 4096 characters");
  return Object.freeze(audit);
}
