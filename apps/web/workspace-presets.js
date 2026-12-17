const FORMAT = "agence.workspace-preset";
const SCHEMA_VERSION = 1;
const STORAGE_KEY = "agence.workspace-presets.v1";
const MAX_FILE_CHARS = 128 * 1024;
const MAX_PRESETS = 20;
const PANEL_IDS = new Set(["activity-flow", "context-inspector", "atlas-preview"]);
const DOCKS = new Set(["left", "right", "top", "bottom", "center", "float"]);
const VISIBILITIES = new Set(["visible", "hidden"]);
function assertObject(value, label) { if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError(`${label} must be an object`); }
function boundedText(value, label, max) { if (typeof value !== "string" || !value.trim() || value.length > max) throw new TypeError(`${label} must be 1–${max} characters`); return value.trim(); }
function finite(value, label, min, max) { if (!Number.isFinite(value) || value < min || value > max) throw new TypeError(`${label} must be between ${min} and ${max}`); return value; }
function normalizeSnapshot(input) {
  assertObject(input, "Snapshot");
  if (input.schemaVersion !== "1.0.0") throw new TypeError("Unsupported panel snapshot version");
  assertObject(input.bounds, "Snapshot bounds");
  const width = finite(input.bounds.width, "Canvas width", 320, 10000), height = finite(input.bounds.height, "Canvas height", 240, 10000);
  if (width !== 1200 || height !== 760) throw new TypeError("Preset canvas bounds do not match this workspace version");
  if (!Array.isArray(input.panels) || input.panels.length !== PANEL_IDS.size) throw new TypeError("Preset must contain the complete known panel set");
  const seen = new Set();
  const panels = input.panels.map((panel, index) => {
    assertObject(panel, `Panel ${index + 1}`);
    if (!PANEL_IDS.has(panel.id) || seen.has(panel.id)) throw new TypeError("Preset contains an unknown or duplicate panel");
    seen.add(panel.id);
    const dock = panel.dock ?? "float", visibility = panel.visibility ?? "visible";
    if (!DOCKS.has(dock) || !VISIBILITIES.has(visibility)) throw new TypeError("Preset contains an unsupported panel state");
    const minWidth = finite(panel.minWidth, "Panel minimum width", 120, width), minHeight = finite(panel.minHeight, "Panel minimum height", 100, height);
    const panelWidth = finite(panel.width, "Panel width", minWidth, width), panelHeight = finite(panel.height, "Panel height", minHeight, height);
    return { id: panel.id, title: boundedText(panel.title, "Panel title", 100), x: finite(panel.x, "Panel x", 0, width - panelWidth), y: finite(panel.y, "Panel y", 0, height - panelHeight), width: panelWidth, height: panelHeight, minWidth, minHeight, dock, visibility, zIndex: finite(panel.zIndex, "Panel z-index", 1, 100000) };
  });
  if (seen.size !== PANEL_IDS.size) throw new TypeError("Preset is missing a required workspace panel");
  return { schemaVersion: "1.0.0", revision: 0, bounds: { width, height }, panels };
}
export function createWorkspacePreset(name, snapshot, createdAt = new Date().toISOString()) {
  const cleanName = boundedText(name, "Preset name", 48);
  if (typeof createdAt !== "string" || !Number.isFinite(Date.parse(createdAt))) throw new TypeError("Preset timestamp must be a valid ISO date");
  return { format: FORMAT, schemaVersion: SCHEMA_VERSION, id: `preset-${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "layout"}-${Date.parse(createdAt)}`, name: cleanName, createdAt, snapshot: normalizeSnapshot(snapshot) };
}
export function serializeWorkspacePreset(preset) {
  const normalized = createWorkspacePreset(preset.name, preset.snapshot, preset.createdAt);
  return JSON.stringify({ ...normalized, id: preset.id || normalized.id }, null, 2);
}
export function parseWorkspacePreset(source) {
  if (typeof source !== "string" || source.length > MAX_FILE_CHARS) throw new TypeError("Preset file is empty or exceeds the 128 KB limit");
  const parsed = JSON.parse(source); assertObject(parsed, "Preset file");
  if (parsed.format !== FORMAT || parsed.schemaVersion !== SCHEMA_VERSION) throw new TypeError("This is not a supported Agence workspace preset");
  const preset = createWorkspacePreset(parsed.name, parsed.snapshot, parsed.createdAt);
  if (typeof parsed.id !== "string" || !/^preset-[a-z0-9-]{1,64}$/.test(parsed.id)) throw new TypeError("Preset identifier is invalid");
  return { ...preset, id: parsed.id };
}
export function createPresetStore(storage) {
  if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function") throw new TypeError("A browser-compatible storage adapter is required");
  function read() { try { const raw = storage.getItem(STORAGE_KEY); if (!raw) return []; const parsed = JSON.parse(raw); if (!Array.isArray(parsed)) return []; return parsed.slice(0, MAX_PRESETS).map(item => parseWorkspacePreset(JSON.stringify(item))); } catch { return []; } }
  function write(items) { if (items.length > MAX_PRESETS) throw new RangeError(`A maximum of ${MAX_PRESETS} presets can be stored`); storage.setItem(STORAGE_KEY, JSON.stringify(items)); }
  return Object.freeze({
    list: read,
    save(preset) { const normalized = parseWorkspacePreset(serializeWorkspacePreset(preset)); const items = read().filter(item => item.id !== normalized.id && item.name.toLowerCase() !== normalized.name.toLowerCase()); items.unshift(normalized); write(items.slice(0, MAX_PRESETS)); return normalized; },
    remove(id) { write(read().filter(item => item.id !== id)); },
    get(id) { return read().find(item => item.id === id) || null; }
  });
}
