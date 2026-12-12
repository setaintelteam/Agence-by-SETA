import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateWorksheet, runWorksheet } from "../src/books/arithmetic-runtime.mjs";

const worksheet = JSON.parse(readFileSync(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));
assert.equal(validateWorksheet(worksheet).valid, true);
const result = runWorksheet(worksheet, { impressions: 1000, reactions: 80, comments: 10, shares: 10 });
assert.equal(result.value, 10);
assert.equal(result.status, "computed_offline");
console.log("PASS: arithmetic worksheet validates and computes the reference example offline.");
