import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validatePartnerDirectory } from "../scripts/validate-funding-partner-directory.mjs";

const fixture = JSON.parse(readFileSync(new URL("../examples/funding/partner-directory-synthetic-1.0.0.json", import.meta.url), "utf8"));

test("accepts the synthetic organization-level directory fixture", () => {
  assert.equal(validatePartnerDirectory(fixture).valid, true);
});

test("rejects duplicate partner IDs", () => {
  const copy = structuredClone(fixture);
  copy.partners.push(structuredClone(copy.partners[0]));
  assert.ok(validatePartnerDirectory(copy).errors.some((error) => error.includes("duplicate partner_id")));
});

test("requires written-permission evidence before authorized outreach", () => {
  const copy = structuredClone(fixture);
  copy.partners[0].contact_permission = "AUTHORIZED";
  assert.equal(validatePartnerDirectory(copy).valid, false);
});

test("accepts authorized outreach only with written-permission evidence", () => {
  const copy = structuredClone(fixture);
  copy.partners[0].contact_permission = "AUTHORIZED";
  copy.partners[0].relationship_status = "ACTIVE";
  copy.partners[0].evidence.push({
    evidence_type: "WRITTEN_PERMISSION",
    source_url: "https://example.org/permission-record",
    recorded_at: "2026-12-15T00:00:00Z",
    summary: "Synthetic written permission fixture; not real consent."
  });
  assert.equal(validatePartnerDirectory(copy).valid, true);
});

test("declined contact cannot be marked as active outreach", () => {
  const copy = structuredClone(fixture);
  copy.partners[0].contact_permission = "DECLINED";
  copy.partners[0].relationship_status = "ENGAGED";
  assert.equal(validatePartnerDirectory(copy).valid, false);
});

test("rejects personal contact fields not in the organization-level schema", () => {
  const copy = structuredClone(fixture);
  copy.partners[0].personal_email = "person@example.org";
  assert.equal(validatePartnerDirectory(copy).valid, false);
});

test("rejects a malformed public organization URL", () => {
  const copy = structuredClone(fixture);
  copy.partners[0].public_organization_url = "not-a-url";
  assert.equal(validatePartnerDirectory(copy).valid, false);
});
