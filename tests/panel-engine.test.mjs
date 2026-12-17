import test from "node:test";
import assert from "node:assert/strict";
import { createPanelEngine } from "../apps/web/panel-engine.js";

const starter = () => createPanelEngine({
  width: 1200, height: 800,
  panels: [{ id: "activity-flow", title: "Activity flow", x: 20, y: 30, width: 400, height: 260 }]
});

test("registers stable panel IDs and returns defensive copies", () => {
  const engine = starter();
  const panel = engine.get("activity-flow");
  panel.title = "mutated outside";
  assert.equal(engine.get("activity-flow").title, "Activity flow");
  assert.throws(() => engine.register({ id: "activity-flow" }), /already registered/);
  assert.throws(() => engine.register({ id: "Not Stable" }), /stable lowercase slug/);
});

test("moves and resizes floating panels within workspace bounds", () => {
  const engine = starter();
  assert.equal(engine.move("activity-flow", 2000, -20).x, 800);
  assert.equal(engine.get("activity-flow").y, 0);
  const resized = engine.resize("activity-flow", 5000, 20);
  assert.equal(resized.width, 1200);
  assert.equal(resized.height, 140);
  assert.throws(() => engine.move("activity-flow", Infinity, 0), /finite number/);
});

test("docked panels must be undocked before geometry changes", () => {
  const engine = starter();
  assert.equal(engine.dock("activity-flow", "left").dock, "left");
  assert.throws(() => engine.move("activity-flow", 10, 10), /Undock/);
  assert.throws(() => engine.resize("activity-flow", 300, 200), /Undock/);
  engine.dock("activity-flow", "float");
  assert.equal(engine.move("activity-flow", 10, 10).x, 10);
});

test("visibility and z-order are explicit state transitions", () => {
  const engine = starter();
  engine.register({ id: "context-inspector", zIndex: 2 });
  assert.equal(engine.setVisibility("activity-flow", "hidden").visibility, "hidden");
  assert.equal(engine.bringToFront("activity-flow").zIndex, 3);
  assert.throws(() => engine.setVisibility("activity-flow", "collapsed"), /visibility/);
});

test("snapshots are stable, versioned and restorable without aliasing", () => {
  const engine = starter();
  engine.register({ id: "context-inspector", dock: "right" });
  const snapshot = engine.snapshot();
  assert.equal(snapshot.schemaVersion, "1.0.0");
  assert.deepEqual(snapshot.panels.map(panel => panel.id), ["activity-flow", "context-inspector"]);
  snapshot.panels[0].title = "external mutation";
  const restored = createPanelEngine({ width: 1200, height: 800 });
  restored.restore(engine.snapshot());
  assert.equal(restored.get("activity-flow").title, "Activity flow");
  assert.throws(() => restored.restore({ schemaVersion: "2.0.0", panels: [] }), /Unsupported/);
});

test("rejects invalid geometry, duplicate IDs and unsupported docks", () => {
  assert.throws(() => createPanelEngine({ panels: [{ id: "panel-one", width: NaN }] }), /finite number/);
  assert.throws(() => createPanelEngine({ panels: [{ id: "panel-one" }, { id: "panel-one" }] }), /Duplicate/);
  const engine = starter();
  assert.throws(() => engine.dock("activity-flow", "diagonal"), /dock/);
});
