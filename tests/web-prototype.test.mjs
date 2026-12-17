import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("web prototype exposes semantic navigation and accessible dialogs", () => {
  const html = read("../apps/web/index.html");
  assert.match(html, /<main[^>]+id="main"/);
  assert.match(html, /aria-label="Main navigation"/);
  assert.match(html, /role="dialog" aria-modal="true"/);
  assert.match(html, /id="commandInput"/);
  assert.match(html, /id="taskForm"/);
});

test("web prototype clearly labels synthetic data and local-only actions", () => {
  const html = read("../apps/web/index.html");
  const app = read("../apps/web/app.js");
  assert.match(html, /All displayed activity and metrics are synthetic/);
  assert.match(app, /No API request was made/);
  assert.match(app, /local demo only/);
  assert.match(app, /const activeDialog/);
});

test("web styles include responsive and reduced-motion behavior", () => {
  const css = read("../apps/web/styles.css");
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /:focus-visible/);
  assert.equal(css.includes('@import url('), false);
});

test("static server binds to loopback and rejects non-GET methods", () => {
  const server = read("../scripts/serve-web.mjs");
  assert.match(server, /127\.0\.0\.1/);
  assert.match(server, /request\.method !== "GET" && request\.method !== "HEAD"/);
  assert.match(server, /Content-Security-Policy/);
  assert.match(server, /startsWith\(root \+ sep\)/);
});
