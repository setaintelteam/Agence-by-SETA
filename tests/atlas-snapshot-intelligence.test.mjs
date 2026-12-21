import test from "node:test";
import assert from "node:assert/strict";
import { compareAtlasSnapshots, createAtlasRefreshAudit } from "../src/atlas/snapshot-intelligence.mjs";

const sha = n => String(n).padStart(40, "0");
function snapshot({ commit = 1, tree = 2, branches, paths } = {}) {
  const branchItems = branches ?? [{ name: "main", commit_sha: sha(3), default: true }];
  const treeItems = paths ?? [{ path: "README.md", type: "blob", mode: "100644", sha: sha(4), size: 10 }];
  return {
    repository: { full_name: "setaintelteam/Agence-by-SETA" },
    snapshot: { commit_sha: sha(commit), tree_sha: sha(tree), captured_at: null },
    branch_snapshot: { items: branchItems, observed_count: branchItems.length, items_included: branchItems.length, truncated: false },
    tree_snapshot: { items: treeItems, total_entries: treeItems.length, items_included: treeItems.length, truncated: false, source_truncated: false }
  };
}

test("identical complete snapshots compare as unchanged", () => {
  const s = snapshot();
  const diff = compareAtlasSnapshots(s, s);
  assert.deepEqual(diff.branches.unchanged, ["main"]);
  assert.deepEqual(diff.tree.unchanged, ["README.md"]);
});
test("classifies branch and tree additions, removals and changes deterministically", () => {
  const before = snapshot({ branches: [{ name: "main", commit_sha: sha(3), default: true }, { name: "old", commit_sha: sha(5), default: false }], paths: [{ path: "a", type: "blob", mode: "100644", sha: sha(6), size: 1 }, { path: "gone", type: "blob", mode: "100644", sha: sha(7) }] });
  const after = snapshot({ commit: 8, tree: 9, branches: [{ name: "main", commit_sha: sha(8), default: true }, { name: "new", commit_sha: sha(10), default: false }], paths: [{ path: "a", type: "blob", mode: "100644", sha: sha(11), size: 1 }, { path: "added", type: "blob", mode: "100644", sha: sha(12) }] });
  const diff = compareAtlasSnapshots(before, after);
  assert.deepEqual(diff.branches, { added: ["new"], removed: ["old"], changed: ["main"], unchanged: [] });
  assert.deepEqual(diff.tree, { added: ["added"], removed: ["gone"], changed: ["a"], unchanged: [] });
});
test("rejects incomplete, truncated and duplicate inventories", () => {
  const incomplete = snapshot(); incomplete.tree_snapshot.items_included = 0;
  assert.throws(() => compareAtlasSnapshots(snapshot(), incomplete), /counts do not prove completeness/);
  const truncated = snapshot(); truncated.tree_snapshot.source_truncated = true;
  assert.throws(() => compareAtlasSnapshots(snapshot(), truncated), /truncated/);
  const duplicate = snapshot(); duplicate.branch_snapshot.items.push({ ...duplicate.branch_snapshot.items[0] }); duplicate.branch_snapshot.observed_count++;
  duplicate.branch_snapshot.items_included++;
  assert.throws(() => compareAtlasSnapshots(snapshot(), duplicate), /duplicate branch identity/);
});
test("rejects cross-repository and invalid provenance identifiers", () => {
  const other = snapshot(); other.repository.full_name = "someone/else";
  assert.throws(() => compareAtlasSnapshots(snapshot(), other), /same repository/);
  const bad = snapshot(); bad.snapshot.commit_sha = "not-a-sha";
  assert.throws(() => compareAtlasSnapshots(snapshot(), bad), /full commit and tree SHAs/);
});
test("requires exactly one default branch in each inventory", () => {
  const bad = snapshot({ branches: [{ name: "main", commit_sha: sha(1), default: false }] });
  assert.throws(() => compareAtlasSnapshots(bad, bad), /exactly one default branch/);
});
test("audit uses explicit time, allowlisted fields and bounded output", () => {
  const diff = compareAtlasSnapshots(snapshot(), snapshot());
  assert.throws(() => createAtlasRefreshAudit(diff), /recordedAt/);
  const audit = createAtlasRefreshAudit(diff, { recordedAt: "2026-12-17T03:00:00.000Z" });
  assert.equal(audit.event, "atlas.snapshot.compared");
  assert.equal(audit.recorded_at, "2026-12-17T03:00:00.000Z");
  assert.equal(JSON.stringify(audit).includes("token"), false);
  assert.throws(() => createAtlasRefreshAudit(diff, { recordedAt: "tomorrow" }), /recordedAt/);
  assert.throws(() => createAtlasRefreshAudit(diff, { recordedAt: "2026-12-17T03:00:00.000Z", outcome: "executed" }), /outcome/);
});
