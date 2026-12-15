export function assertCandidateRunWindow(candidate) {
  const started = Date.parse(candidate?.run?.started_at);
  const completed = Date.parse(candidate?.run?.completed_at);
  if (!Number.isFinite(started) || !Number.isFinite(completed) || completed < started) {
    throw new TypeError("candidate_run_time_order_invalid");
  }
  return true;
}
