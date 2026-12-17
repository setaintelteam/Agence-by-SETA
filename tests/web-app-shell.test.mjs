import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("web app shell exposes the integrated Agence workspaces", async () => {
  const html = await read("../web/index.html");
  for (const label of ["AGENCE", "SETA Console", "ATLAS", "Intelligence", "SF-001"]) {
    assert.ok(html.includes(label), `missing workspace label: ${label}`);
  }
  assert.match(html, /name="viewport"/);
  assert.match(html, /aria-label="Main navigation"/);
});

test("prototype keeps live capabilities and credentials out of the client", async () => {
  const [html, js, css] = await Promise.all([
    read("../web/index.html"), read("../web/app.js"), read("../web/styles.css")
  ]);
  assert.doesNotMatch(html, /type=["']password["']/i);
  assert.doesNotMatch(html, /api[_-]?key|client[_-]?secret/i);
  assert.match(html, /DEMO DATA/);
  assert.match(js, /not connected|not configured|not yet verified/i);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /max-width:760px/);
});

test("workspace navigation includes all documented routes", async () => {
  const js = await read("../web/app.js");
  for (const route of ["home", "intelligence", "console", "atlas", "sf001", "developer", "research", "settings"]) {
    assert.match(js, new RegExp(`\\b${route}\\s*:`), `missing route: ${route}`);
  }
});
