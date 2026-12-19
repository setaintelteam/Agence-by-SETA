/**
 * Deterministic continuity routing policies.
 *
 * This module makes policy decisions only. It does not probe networks,
 * connect to providers, start model runtimes, or provide internet access.
 */

export const CONTINUITY_MODES = Object.freeze([
  "OFFLINE",
  "LOCAL_NETWORK",
  "HYBRID",
  "DEGRADED",
  "RECOVERY"
]);

const LOCAL_ONLY_MODES = new Set(["OFFLINE", "LOCAL_NETWORK", "DEGRADED"]);

function requireMode(mode) {
  if (!CONTINUITY_MODES.includes(mode)) {
    throw new TypeError(`Unsupported continuity mode: ${String(mode)}`);
  }
}

export function resolveModelRoute({
  mode,
  localAdapterAvailable = false,
  remoteAdapterAvailable = false,
  remoteAdapterAuthorized = false,
  externalNetworkAvailable = false
} = {}) {
  requireMode(mode);

  if (mode === "RECOVERY") {
    return Object.freeze({
      allowed: false,
      route: "NONE",
      reason: "RECOVERY_MODE_REQUIRES_MAINTENANCE_WORKFLOW"
    });
  }

  if (LOCAL_ONLY_MODES.has(mode)) {
    if (localAdapterAvailable) {
      return Object.freeze({
        allowed: true,
        route: "LOCAL",
        reason: "LOCAL_ONLY_MODE"
      });
    }
    return Object.freeze({
      allowed: false,
      route: "NONE",
      reason: "LOCAL_ADAPTER_UNAVAILABLE"
    });
  }

  // HYBRID prefers local inference. Remote use is a deliberate fallback,
  // and is possible only when both the adapter and authorized uplink exist.
  if (localAdapterAvailable) {
    return Object.freeze({
      allowed: true,
      route: "LOCAL",
      reason: "LOCAL_PREFERRED"
    });
  }

  if (remoteAdapterAvailable && remoteAdapterAuthorized && externalNetworkAvailable) {
    return Object.freeze({
      allowed: true,
      route: "REMOTE",
      reason: "AUTHORIZED_HYBRID_FALLBACK"
    });
  }

  return Object.freeze({
    allowed: false,
    route: "NONE",
    reason: !remoteAdapterAvailable
      ? "NO_MODEL_ADAPTER_AVAILABLE"
      : !remoteAdapterAuthorized
        ? "REMOTE_ADAPTER_NOT_AUTHORIZED"
        : "EXTERNAL_NETWORK_UNAVAILABLE"
  });
}

/**
 * Select the highest-priority healthy, explicitly authorized uplink.
 * Unknown or unauthorized networks are never selected.
 */
export function selectAuthorizedUplink(uplinks = []) {
  if (!Array.isArray(uplinks)) {
    throw new TypeError("uplinks must be an array");
  }

  const eligible = uplinks.filter((uplink) => {
    if (!uplink || typeof uplink !== "object") return false;
    return uplink.authorized === true &&
      uplink.healthy === true &&
      typeof uplink.id === "string" &&
      uplink.id.trim().length > 0 &&
      Number.isFinite(uplink.priority);
  });

  eligible.sort((a, b) =>
    b.priority - a.priority || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );

  if (eligible.length === 0) {
    return Object.freeze({
      connected: false,
      selectedUplinkId: null,
      reason: "NO_AUTHORIZED_HEALTHY_UPLINK"
    });
  }

  return Object.freeze({
    connected: true,
    selectedUplinkId: eligible[0].id,
    reason: "AUTHORIZED_HEALTHY_UPLINK_SELECTED"
  });
}

/**
 * Local mesh availability is independent from public internet availability.
 */
export function resolveConnectivityState({
  intrameshAvailable = false,
  uplinks = []
} = {}) {
  const uplink = selectAuthorizedUplink(uplinks);

  if (!intrameshAvailable) {
    return Object.freeze({
      state: "UNAVAILABLE",
      intrameshAvailable: false,
      publicInternetAvailable: uplink.connected,
      selectedUplinkId: uplink.selectedUplinkId,
      reason: "INTRAMESH_UNAVAILABLE"
    });
  }

  if (uplink.connected) {
    return Object.freeze({
      state: "HYBRID",
      intrameshAvailable: true,
      publicInternetAvailable: true,
      selectedUplinkId: uplink.selectedUplinkId,
      reason: "LOCAL_NETWORK_AND_AUTHORIZED_UPLINK_AVAILABLE"
    });
  }

  return Object.freeze({
    state: "LOCAL_ONLY",
    intrameshAvailable: true,
    publicInternetAvailable: false,
    selectedUplinkId: null,
    reason: "INTRAMESH_AVAILABLE_WITHOUT_PUBLIC_UPLINK"
  });
}
