export const ISH_PRODUCT = Object.freeze({
  id: "ish",
  name: "Intelligent Systems Hub",
  version: "0.1.0",
  maturity: "L3",
  environment: "local-test",
  production_ready: false
});

export const ISH_MODULES = Object.freeze([
  { module_id: "overview", label: "Overview", capability: "read", enabled: true, route: "/v1/ish/modules" },
  { module_id: "profiles", label: "Profiles", capability: "artifact-draft", enabled: false, route: null },
  { module_id: "moderation", label: "Moderation Desk", capability: "case-management", enabled: false, route: null },
  { module_id: "tournaments", label: "Tournament Desk", capability: "ruleset-management", enabled: false, route: null },
  { module_id: "accessibility", label: "Accessibility", capability: "preference-review", enabled: false, route: null },
  { module_id: "integrity", label: "Integrity Center", capability: "policy-review", enabled: true, route: "/v1/ish/policy" },
  { module_id: "artifacts", label: "Artifact Vault", capability: "artifact-validation", enabled: true, route: "/v1/ish/artifacts/validate" },
  { module_id: "audit", label: "Audit Timeline", capability: "audit-read", enabled: false, route: null }
]);

export const ISH_PROHIBITED_CAPABILITIES = Object.freeze([
  "aimbot", "wallhack", "esp", "recoil-automation", "anti-cheat-bypass",
  "stealth-injection", "memory-tampering", "credential-theft",
  "account-session-hijacking", "unauthorized-gameplay-automation"
]);

export function getIshRegistry() {
  return {
    product: ISH_PRODUCT,
    modules: ISH_MODULES,
    prohibited_capabilities: ISH_PROHIBITED_CAPABILITIES,
    enabled_count: ISH_MODULES.filter(item => item.enabled).length,
    write_actions_enabled: false,
    external_game_integrations: false
  };
}
