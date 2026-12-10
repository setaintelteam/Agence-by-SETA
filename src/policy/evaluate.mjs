const ALLOWED_DECISIONS = new Set(["TEST_ONLY", "APPROVED"]);

/**
 * Evaluate the envelope against the capabilities declared by the selected adapter.
 * This first runtime intentionally does not authorize live execution.
 */
export function evaluateTaskPolicy(envelope, adapter, { liveExecutionEnabled = false } = {}) {
  const reasons = [];
  const decision = envelope.authorization?.decision;
  const mode = envelope.mode;
  const scope = envelope.authorization?.scope ?? [];
  const required = adapter.requiredCapabilities ?? [];

  if (!ALLOWED_DECISIONS.has(decision)) {
    reasons.push("authorization_denied");
  }

  if (mode === "live") {
    reasons.push(liveExecutionEnabled ? "live_execution_requires_later_release_gate" : "live_execution_disabled");
  }

  if (decision === "TEST_ONLY" && mode === "live") {
    reasons.push("test_only_cannot_authorize_live");
  }

  for (const capability of required) {
    if (!scope.includes(capability)) reasons.push(`missing_capability:${capability}`);
  }

  const supportedModes = adapter.supportedModes ?? ["simulation"];
  if (!supportedModes.includes(mode)) reasons.push("adapter_mode_not_supported");

  return {
    allowed: reasons.length === 0,
    decision: reasons.length === 0 ? "ALLOW_SIMULATION" : "DENY",
    reasons,
    evaluatedMode: mode,
    liveExecutionEnabled: false
  };
}
