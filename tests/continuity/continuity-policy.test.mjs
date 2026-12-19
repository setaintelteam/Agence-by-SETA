import test from "node:test";
import assert from "node:assert/strict";
import {
  CONTINUITY_MODES,
  resolveModelRoute,
  resolveConnectivityState,
  selectAuthorizedUplink
} from "../../src/continuity/continuity-policy.mjs";

test("declares the supported continuity modes", () => {
  assert.deepEqual(CONTINUITY_MODES, [
    "OFFLINE",
    "LOCAL_NETWORK",
    "HYBRID",
    "DEGRADED",
    "RECOVERY"
  ]);
});

test("offline mode selects local inference even when remote is available", () => {
  assert.deepEqual(resolveModelRoute({
    mode: "OFFLINE",
    localAdapterAvailable: true,
    remoteAdapterAvailable: true,
    externalNetworkAvailable: true
  }), {
    allowed: true,
    route: "LOCAL",
    reason: "LOCAL_ONLY_MODE"
  });
});

test("offline mode never falls back to a remote model", () => {
  assert.deepEqual(resolveModelRoute({
    mode: "OFFLINE",
    localAdapterAvailable: false,
    remoteAdapterAvailable: true,
    externalNetworkAvailable: true
  }), {
    allowed: false,
    route: "NONE",
    reason: "LOCAL_ADAPTER_UNAVAILABLE"
  });
});

test("local-network and degraded modes require a local model", () => {
  for (const mode of ["LOCAL_NETWORK", "DEGRADED"]) {
    assert.equal(resolveModelRoute({
      mode,
      localAdapterAvailable: false,
      remoteAdapterAvailable: true,
      externalNetworkAvailable: true
    }).allowed, false);
  }
});

test("hybrid mode prefers local inference", () => {
  assert.deepEqual(resolveModelRoute({
    mode: "HYBRID",
    localAdapterAvailable: true,
    remoteAdapterAvailable: true,
    externalNetworkAvailable: true
  }), {
    allowed: true,
    route: "LOCAL",
    reason: "LOCAL_PREFERRED"
  });
});

test("hybrid mode uses remote only when adapter and authorized internet are available", () => {
  assert.deepEqual(resolveModelRoute({
    mode: "HYBRID",
    localAdapterAvailable: false,
    remoteAdapterAvailable: true,
    remoteAdapterAuthorized: true,
    externalNetworkAvailable: true
  }), {
    allowed: true,
    route: "REMOTE",
    reason: "AUTHORIZED_HYBRID_FALLBACK"
  });
});

test("hybrid mode fails closed when its external route is unavailable", () => {
  assert.deepEqual(resolveModelRoute({
    mode: "HYBRID",
    localAdapterAvailable: false,
    remoteAdapterAvailable: true,
    remoteAdapterAuthorized: true,
    externalNetworkAvailable: false
  }), {
    allowed: false,
    route: "NONE",
    reason: "EXTERNAL_NETWORK_UNAVAILABLE"
  });
});

test("hybrid mode rejects an unapproved remote adapter", () => {
  assert.deepEqual(resolveModelRoute({
    mode: "HYBRID",
    localAdapterAvailable: false,
    remoteAdapterAvailable: true,
    externalNetworkAvailable: true
  }), {
    allowed: false,
    route: "NONE",
    reason: "REMOTE_ADAPTER_NOT_AUTHORIZED"
  });
});

test("recovery mode does not dispatch model work", () => {
  assert.equal(resolveModelRoute({
    mode: "RECOVERY",
    localAdapterAvailable: true,
    remoteAdapterAvailable: true,
    externalNetworkAvailable: true
  }).allowed, false);
});

test("rejects an unknown continuity mode", () => {
  assert.throws(() => resolveModelRoute({ mode: "AUTO" }), TypeError);
});

test("selects the highest-priority authorized healthy uplink", () => {
  const result = selectAuthorizedUplink([
    { id: "primary", authorized: true, healthy: false, priority: 100 },
    { id: "guest-open", authorized: false, healthy: true, priority: 1000 },
    { id: "backup-cell", authorized: true, healthy: true, priority: 20 },
    { id: "sponsor-wifi", authorized: true, healthy: true, priority: 10 }
  ]);
  assert.deepEqual(result, {
    connected: true,
    selectedUplinkId: "backup-cell",
    reason: "AUTHORIZED_HEALTHY_UPLINK_SELECTED"
  });
});

test("uses a stable lexical tie-break for equal-priority uplinks", () => {
  const result = selectAuthorizedUplink([
    { id: "uplink-z", authorized: true, healthy: true, priority: 5 },
    { id: "uplink-a", authorized: true, healthy: true, priority: 5 }
  ]);
  assert.equal(result.selectedUplinkId, "uplink-a");
});

test("does not select unknown, unauthorized, unhealthy, or malformed uplinks", () => {
  const result = selectAuthorizedUplink([
    { id: "unknown", authorized: false, healthy: true, priority: 100 },
    { id: "down", authorized: true, healthy: false, priority: 90 },
    { id: "bad-priority", authorized: true, healthy: true, priority: "high" },
    { authorized: true, healthy: true, priority: 10 },
    null
  ]);
  assert.deepEqual(result, {
    connected: false,
    selectedUplinkId: null,
    reason: "NO_AUTHORIZED_HEALTHY_UPLINK"
  });
});

test("keeps Intramesh available when every internet uplink is unavailable", () => {
  assert.deepEqual(resolveConnectivityState({
    intrameshAvailable: true,
    uplinks: [{ id: "wan", authorized: true, healthy: false, priority: 1 }]
  }), {
    state: "LOCAL_ONLY",
    intrameshAvailable: true,
    publicInternetAvailable: false,
    selectedUplinkId: null,
    reason: "INTRAMESH_AVAILABLE_WITHOUT_PUBLIC_UPLINK"
  });
});

test("reports hybrid connectivity only when an authorized healthy uplink exists", () => {
  assert.deepEqual(resolveConnectivityState({
    intrameshAvailable: true,
    uplinks: [{ id: "sponsored", authorized: true, healthy: true, priority: 1 }]
  }), {
    state: "HYBRID",
    intrameshAvailable: true,
    publicInternetAvailable: true,
    selectedUplinkId: "sponsored",
    reason: "LOCAL_NETWORK_AND_AUTHORIZED_UPLINK_AVAILABLE"
  });
});

test("reports service unavailable when Intramesh itself is unavailable", () => {
  assert.deepEqual(resolveConnectivityState({
    intrameshAvailable: false,
    uplinks: [{ id: "wan", authorized: true, healthy: true, priority: 1 }]
  }), {
    state: "UNAVAILABLE",
    intrameshAvailable: false,
    publicInternetAvailable: true,
    selectedUplinkId: "wan",
    reason: "INTRAMESH_UNAVAILABLE"
  });
});

test("rejects a non-array uplink registry", () => {
  assert.throws(() => selectAuthorizedUplink(null), TypeError);
});
