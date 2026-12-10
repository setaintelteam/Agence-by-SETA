import test from "node:test";
import assert from "node:assert/strict";
import { validateDomainMetadata, normalizeDomainMetadata } from "../../src/agent-orchestration/domain-metadata.mjs";

test("accepts canonical TRINE balanced-ternary metadata",()=>{
  assert.equal(validateDomainMetadata({trine:{version:"1.0.0",encoding:"balanced-ternary",digits:"-0+"}}).valid,true);
});
test("rejects invalid TRINE digits and noncanonical leading zero",()=>{
  assert.equal(validateDomainMetadata({trine:{version:"1.0.0",encoding:"balanced-ternary",digits:"01+"}}).valid,false);
  assert.equal(validateDomainMetadata({trine:{version:"1.0.0",encoding:"balanced-ternary",digits:"10x"}}).valid,false);
});
test("accepts TRIKA law and visibility metadata",()=>{
  assert.equal(validateDomainMetadata({trika:{version:"1.0.0",law:"isolation",visibility:"sec"}}).valid,true);
});
test("rejects unknown TRIKA law or visibility",()=>{
  assert.equal(validateDomainMetadata({trika:{version:"1.0.0",law:"override",visibility:"public"}}).valid,false);
});
test("normalization retains only typed contract fields",()=>{
  const value=normalizeDomainMetadata({trine:{version:"1.0.0",encoding:"balanced-ternary",digits:"+0-"},trika:{version:"1.0.0",law:"purity",visibility:"int"}});
  assert.deepEqual(value,{trine:{version:"1.0.0",encoding:"balanced-ternary",digits:"+0-"},trika:{version:"1.0.0",law:"purity",visibility:"int"}});
});
