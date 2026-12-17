const ID_PATTERN = /^[a-z][a-z0-9-]{1,63}$/;
const DOCKS = new Set(["left", "right", "top", "bottom", "center", "float"]);
const VISIBILITIES = new Set(["visible", "hidden"]);

function finite(value, label) {
  if (!Number.isFinite(value)) throw new TypeError(`${label} must be a finite number`);
  return value;
}
function bounded(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function validateId(id) {
  if (typeof id !== "string" || !ID_PATTERN.test(id)) throw new TypeError("Panel id must be a stable lowercase slug (2–64 characters)");
  return id;
}
function normalizePanel(input, limits) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("Panel definition must be an object");
  const id = validateId(input.id);
  const minWidth = bounded(finite(input.minWidth ?? 220, "minWidth"), 120, limits.width);
  const minHeight = bounded(finite(input.minHeight ?? 140, "minHeight"), 100, limits.height);
  const width = bounded(finite(input.width ?? 420, "width"), minWidth, limits.width);
  const height = bounded(finite(input.height ?? 280, "height"), minHeight, limits.height);
  const dock = input.dock ?? "float";
  const visibility = input.visibility ?? "visible";
  if (!DOCKS.has(dock)) throw new TypeError("Unsupported panel dock");
  if (!VISIBILITIES.has(visibility)) throw new TypeError("Unsupported panel visibility");
  return {
    id, title: String(input.title ?? id).slice(0, 100),
    x: bounded(finite(input.x ?? 24, "x"), 0, Math.max(0, limits.width - width)),
    y: bounded(finite(input.y ?? 24, "y"), 0, Math.max(0, limits.height - height)),
    width, height, minWidth, minHeight, dock, visibility,
    zIndex: Math.max(1, Math.floor(finite(input.zIndex ?? 1, "zIndex")))
  };
}

/**
 * In-memory, deterministic panel registry. It has no DOM, storage, network,
 * or execution authority. Persist snapshots only through a future approved adapter.
 */
export function createPanelEngine({ width = 1440, height = 900, panels = [] } = {}) {
  const limits = { width: bounded(finite(width, "width"), 320, 10000), height: bounded(finite(height, "height"), 240, 10000) };
  const registry = new Map();
  let revision = 0;
  for (const definition of panels) {
    const panel = normalizePanel(definition, limits);
    if (registry.has(panel.id)) throw new TypeError(`Duplicate panel id: ${panel.id}`);
    registry.set(panel.id, panel);
  }
  const requirePanel = id => {
    const panel = registry.get(validateId(id));
    if (!panel) throw new RangeError(`Unknown panel: ${id}`);
    return panel;
  };
  const commit = (panel, patch) => {
    const next = normalizePanel({ ...panel, ...patch }, limits);
    registry.set(next.id, next);
    revision += 1;
    return structuredClone(next);
  };
  return Object.freeze({
    register(definition) {
      const panel = normalizePanel(definition, limits);
      if (registry.has(panel.id)) throw new TypeError(`Panel already registered: ${panel.id}`);
      registry.set(panel.id, panel); revision += 1;
      return structuredClone(panel);
    },
    move(id, x, y) {
      const panel = requirePanel(id);
      if (panel.dock !== "float") throw new Error("Undock a panel before moving it");
      return commit(panel, { x: finite(x, "x"), y: finite(y, "y") });
    },
    resize(id, width, height) {
      const panel = requirePanel(id);
      if (panel.dock !== "float") throw new Error("Undock a panel before resizing it");
      return commit(panel, { width: finite(width, "width"), height: finite(height, "height") });
    },
    dock(id, dock) {
      if (!DOCKS.has(dock)) throw new TypeError("Unsupported panel dock");
      return commit(requirePanel(id), { dock });
    },
    setVisibility(id, visibility) {
      if (!VISIBILITIES.has(visibility)) throw new TypeError("Unsupported panel visibility");
      return commit(requirePanel(id), { visibility });
    },
    bringToFront(id) {
      const panel = requirePanel(id);
      const highest = Math.max(0, ...[...registry.values()].map(item => item.zIndex));
      return commit(panel, { zIndex: highest + 1 });
    },
    get(id) { return structuredClone(requirePanel(id)); },
    snapshot() {
      return Object.freeze({
        schemaVersion: "1.0.0", revision, bounds: { ...limits },
        panels: [...registry.values()].sort((a, b) => a.id.localeCompare(b.id)).map(panel => structuredClone(panel))
      });
    },
    restore(snapshot) {
      if (!snapshot || snapshot.schemaVersion !== "1.0.0" || !Array.isArray(snapshot.panels)) throw new TypeError("Unsupported panel snapshot");
      const next = new Map();
      for (const definition of snapshot.panels) {
        const panel = normalizePanel(definition, limits);
        if (next.has(panel.id)) throw new TypeError(`Duplicate panel id: ${panel.id}`);
        next.set(panel.id, panel);
      }
      registry.clear();
      for (const [id, panel] of next) registry.set(id, panel);
      revision += 1;
      return this.snapshot();
    }
  });
}
