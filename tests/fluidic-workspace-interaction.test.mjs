import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("workspace view has a labeled canvas and a route to restore hidden panels", () => {
  const html = read("../apps/web/index.html");
  const app = read("../apps/web/app.js");
  assert.match(html, /id="fluidicWorkspace"[^>]*hidden/);
  assert.match(html, /id="fluidicStage"/);
  assert.match(html, /id="hiddenPanelControls"/);
  assert.match(app, /panelEngine\.snapshot\(\)/);
  assert.match(app, /filter\(panel => panel\.visibility === "hidden"\)/);
});

test("panel controls expose pointer, touch-compatible and keyboard alternatives", () => {
  const app = read("../apps/web/app.js");
  assert.match(app, /addEventListener\("pointerdown"/);
  assert.match(app, /addEventListener\("pointermove"/);
  assert.match(app, /addEventListener\("pointercancel"/);
  assert.match(app, /ArrowLeft.*ArrowRight.*ArrowUp.*ArrowDown/s);
  assert.match(app, /shiftKey \? 80 : 24/);
  assert.match(app, /data-action="resize"/);
  assert.match(app, /closest\("button"\) && !resizeHandle/);
});

test("workspace is responsive, scrollable and respects reduced motion", () => {
  const css = read("../apps/web/styles.css");
  assert.match(css, /\.fluidic-stage-scroll\{[^}]*overflow-x:auto/);
  assert.match(css, /\.fluidic-panel-header\{[^}]*touch-action:none/);
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /\.fluidic-panel\{transition:none\}/);
});

test("panel UI remains a local-only demo and does not dispatch tasks", () => {
  const html = read("../apps/web/index.html");
  assert.match(html, /not saved to an account, synced, or sent to an agent/);
  const app = read("../apps/web/app.js");
  assert.match(app, /createPanelEngine/);
  assert.doesNotMatch(app, /fetch\s*\(/);
});
