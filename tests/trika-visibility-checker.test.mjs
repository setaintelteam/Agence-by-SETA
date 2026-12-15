import test from "node:test";
import assert from "node:assert/strict";
import { checkVisibilityAccess } from "../src/trika/visibility-checker.mjs";

const symbols = [
  { symbol_id: "api.read", module_id: "core.api", package_id: "core", security_domain: "public", visibility: "@pub" },
  { symbol_id: "internal.helper", module_id: "core.impl", package_id: "core", security_domain: "internal", visibility: "@int" },
  { symbol_id: "secret.read", module_id: "secure.vault", package_id: "secure", security_domain: "vault", visibility: "@sec", required_capability: "secret.use" }
];

const ref = (symbol_id, overrides = {}) => ({
  from_module: "client.app",
  from_package: "client",
  from_security_domain: "public",
  symbol_id,
  supplied_capabilities: [],
  ...overrides
});

test("public symbols are visible across packages", () => {
  assert.equal(checkVisibilityAccess(symbols, [ref("api.read")]).valid, true);
});

test("internal symbols are visible within their package", () => {
  assert.equal(checkVisibilityAccess(symbols, [ref("internal.helper", { from_package: "core" })]).valid, true);
});

test("internal symbols are denied across package boundaries", () => {
  const result = checkVisibilityAccess(symbols, [ref("internal.helper")]);
  assert.ok(result.errors.some((error) => error.code === "internal_visibility_denied"));
});

test("secure symbols require both matching security domain and explicit capability", () => {
  const allowed = checkVisibilityAccess(symbols, [
    ref("secret.read", { from_security_domain: "vault", supplied_capabilities: ["secret.use"] })
  ]);
  assert.equal(allowed.valid, true);
  const missing = checkVisibilityAccess(symbols, [ref("secret.read", { from_security_domain: "vault" })]);
  assert.ok(missing.errors.some((error) => error.code === "security_capability_required"));
});

test("secure symbols reject a mismatched security domain", () => {
  const result = checkVisibilityAccess(symbols, [
    ref("secret.read", { supplied_capabilities: ["secret.use"] })
  ]);
  assert.ok(result.errors.some((error) => error.code === "security_domain_mismatch"));
});

test("unknown symbols and invalid visibility annotations are rejected", () => {
  const unknown = checkVisibilityAccess(symbols, [ref("missing.symbol")]);
  assert.ok(unknown.errors.some((error) => error.code === "unknown_symbol"));
  const invalid = checkVisibilityAccess([
    { ...symbols[0], visibility: "@private" }
  ], []);
  assert.ok(invalid.errors.some((error) => error.code === "invalid_symbol_declaration"));
});

test("secure declarations without a capability are rejected", () => {
  const invalid = checkVisibilityAccess([
    { symbol_id: "secret.bad", module_id: "secure", package_id: "secure", security_domain: "vault", visibility: "@sec" }
  ], []);
  assert.ok(invalid.errors.some((error) => error.code === "invalid_symbol_declaration"));
});
