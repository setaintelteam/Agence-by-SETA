import { createPanelEngine } from "./panel-engine.js";
import { createPresetStore, createWorkspacePreset, parseWorkspacePreset, serializeWorkspacePreset } from "./workspace-presets.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = { view: "overview", period: "7", tasks: [], paletteIndex: 0 };
const panelEngine = createPanelEngine({ width: 1200, height: 760, panels: [
  { id: "activity-flow", title: "Activity flow", x: 28, y: 28, width: 520, height: 300, zIndex: 3 },
  { id: "context-inspector", title: "Context inspector", x: 590, y: 28, width: 330, height: 260, zIndex: 2 },
  { id: "atlas-preview", title: "ATLAS preview", x: 590, y: 330, width: 520, height: 300, zIndex: 1 }
] });
const starterLayout = panelEngine.snapshot();
const viewCopy = {
  overview: ["Command Center", "Good to see you.", "A clear view of your projects, systems and next steps."],
  intelligence: ["Intelligence", "Your intelligence workspace.", "Review proposals, explore context and keep decisions visible."],
  workspace: ["Fluidic Workspace", "Shape your workspace.", "Arrange information around the work you want to do."],
  atlas: ["ATLAS", "Explore the computational landscape.", "Scientific and spatial visualization preview using illustrative data."],
  development: ["Development", "Build with confidence.", "A focused view of source, validation and delivery work."],
  knowledge: ["Knowledge", "Keep knowledge connected.", "Explore documentation, records and provenance."],
  arithmetic: ["SETA Arithmetic", "Make computation explorable.", "A future-facing workspace for verified arithmetic and TRINE."],
};
const chartSets = {
  7: { labels: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], a: [160,130,145,85,100,50,72,28], b: [178,168,174,145,156,130,140,112] },
  30: { labels: ["1","5","10","15","20","25","30"], a: [170,150,120,138,82,94,43,35], b: [185,174,165,170,145,155,122,116] },
  90: { labels: ["W1","W2","W3","W4","W5","W6","W7"], a: [180,158,166,112,130,78,55,24], b: [188,175,178,160,145,138,120,104] }
};
function toast(message, detail = "") {
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  if (detail) { const small = document.createElement("small"); small.textContent = detail; node.append(small); }
  $("#toastRegion").append(node);
  window.setTimeout(() => node.remove(), 3600);
}
function navigate(view) {
  if (!viewCopy[view]) return;
  state.view = view;
  const [section, title, subtitle] = viewCopy[view];
  $("#currentSection").textContent = section;
  $("#pageTitle").textContent = title;
  $("#pageSubtitle").textContent = subtitle;
  $$("[data-view]").forEach(link => {
    const active = link.dataset.view === view;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
  });
  $(".sidebar").classList.remove("open");
  if (view !== "overview") toast(section, "This workspace is a prototype view; live integrations are not connected.");
  location.hash = view === "overview" ? "overview" : view;
}
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("agence-theme", theme);
  $("#themeToggle").setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
}
function openPalette() {
  $("#paletteBackdrop").hidden = false;
  $("#commandInput").value = "";
  filterCommands("");
  $("#commandInput").focus();
}
function closePalette() {
  $("#paletteBackdrop").hidden = true;
  $("#openCommand").focus();
}
function filterCommands(query) {
  const normalized = query.trim().toLowerCase();
  let visible = 0;
  $$(".command-item").forEach(item => {
    const match = !normalized || item.textContent.toLowerCase().includes(normalized);
    item.hidden = !match;
    if (match) visible++;
  });
  state.paletteIndex = 0;
  if (!visible) {
    let empty = $("#noCommands");
    if (!empty) { empty = document.createElement("p"); empty.id = "noCommands"; empty.className = "palette-caption"; empty.textContent = "No matching commands"; $("#commandList").append(empty); }
  } else $("#noCommands")?.remove();
}
function runCommand(command) {
  closePalette();
  if (command === "theme") { setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); toast("Appearance updated", "Saved on this device."); return; }
  if (command === "new-task") { openTaskModal(); return; }
  navigate(command);
}
function openTaskModal() {
  $("#taskModal").hidden = false;
  $("#taskTitle").focus();
}
function closeTaskModal() {
  $("#taskModal").hidden = true;
  $("#newTaskButton").focus();
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}
function addTask(formData) {
  const task = {
    id: `demo-${Date.now()}`,
    title: String(formData.get("title") || "").trim().slice(0, 90),
    workspace: String(formData.get("workspace") || "Agence Web"),
    priority: String(formData.get("priority") || "Medium"),
    status: "In progress",
    updated: "Just now"
  };
  if (!task.title) return;
  state.tasks.unshift(task);
  renderTasks();
  closeTaskModal();
  $("#taskForm").reset();
  toast("Demo task added", "Saved in this browser session only. No API request was made.");
}
function renderTasks() {
  const rows = [
    ...state.tasks.map(task => `<tr><td><span class="task-symbol task-purple">＋</span><span class="task-name">${escapeHtml(task.title)}</span></td><td>${escapeHtml(task.workspace)}</td><td><span class="status-tag in-progress">In progress</span></td><td><span class="priority ${task.priority.toLowerCase()}">${escapeHtml(task.priority)}</span></td><td>${task.updated}</td></tr>`),
    ...[
      ["Fluidic GUI foundation","Agence Web","In progress","High","Just now","task-purple","◈"],
      ["ATLAS visualization research","ATLAS","In review","Medium","2 hours ago","task-blue","◎"],
      ["Arithmetic registry checks","SETA Arithmetic","Completed","Low","Yesterday","task-teal","∑"],
      ["Knowledge architecture index","Knowledge","In progress","Medium","Yesterday","task-amber","▤"]
    ].map(([title, workspace, status, priority, updated, symbolClass, symbol]) => `<tr><td><span class="task-symbol ${symbolClass}">${symbol}</span><span class="task-name">${title}</span></td><td>${workspace}</td><td><span class="status-tag ${status === "Completed" ? "completed" : status === "In review" ? "review" : "in-progress"}">${status}</span></td><td><span class="priority ${priority.toLowerCase()}">${priority}</span></td><td>${updated}</td></tr>`)
  ];
  $("#taskRows").innerHTML = rows.join("");
  $("#taskSummary").textContent = `Showing ${rows.length} sample tasks · local demo only`;
  $("#activeTaskCount").textContent = String(12 + state.tasks.length);
}
function updateChart(period) {
  const data = chartSets[period] || chartSets[7];
  const point = values => values.map((y, index) => `${index * (680 / (values.length - 1))},${y}`).join(" ");
  const pointsA = point(data.a);
  const pointsB = point(data.b);
  $("#chartLine").setAttribute("d", `M${pointsA.replaceAll(" ", " L")}`);
  $("#chartArea").setAttribute("d", `M${pointsA.replaceAll(" ", " L")} L680 190 L0 190Z`);
  $("#chartSecondary").setAttribute("d", `M${pointsB.replaceAll(" ", " L")}`);
  $("#chartLabels").innerHTML = data.labels.map(label => `<span>${label}</span>`).join("");
  $$(".segment").forEach(button => button.classList.toggle("active", button.dataset.period === period));
  state.period = period;
}
function panelPercent(value, total) { return `${(value / total) * 100}%`; }
function applyPanelGeometry(node, panel) {
  node.style.left = panelPercent(panel.x, 1200);
  node.style.top = panelPercent(panel.y, 760);
  node.style.width = panelPercent(panel.width, 1200);
  node.style.height = panelPercent(panel.height, 760);
  node.dataset.dock = panel.dock;
  node.hidden = panel.visibility === "hidden";
}
function renderFluidicWorkspace() {
  const stage = $("#fluidicStage");
  if (!stage) return;
  const snapshot = panelEngine.snapshot();
  $("#workspaceRevision").textContent = `Layout revision ${snapshot.revision} · ${snapshot.panels.length} panels · local demo state`;
  $("#hiddenPanelControls").innerHTML = snapshot.panels.filter(panel => panel.visibility === "hidden").map(panel => `<button type="button" data-action="visibility" data-panel="${panel.id}">Show ${escapeHtml(panel.title)}</button>`).join("");
  stage.innerHTML = snapshot.panels.map(panel => `
    <article class="fluidic-panel" data-panel-id="${panel.id}" data-dock="${panel.dock}" style="left:${panelPercent(panel.x,1200)};top:${panelPercent(panel.y,760)};width:${panelPercent(panel.width,1200)};height:${panelPercent(panel.height,760)};z-index:${panel.zIndex}" ${panel.visibility === "hidden" ? "hidden" : ""}>
      <header class="fluidic-panel-header" tabindex="0" aria-label="Move ${escapeHtml(panel.title)} panel. Use arrow keys to move.">
        <span class="panel-grip" aria-hidden="true">⠿</span><strong>${escapeHtml(panel.title)}</strong>
        <button type="button" class="panel-mini-button" data-action="visibility" data-panel="${panel.id}" aria-label="${panel.visibility === "visible" ? "Hide" : "Show"} ${escapeHtml(panel.title)}">${panel.visibility === "visible" ? "−" : "+"}</button>
      </header>
      <div class="fluidic-panel-body">
        <p>${panel.id === "activity-flow" ? "A movable activity surface for arranging the work in view." : panel.id === "context-inspector" ? "Context, sources and workspace notes can live here." : "ATLAS visualization surface · illustrative preview only."}</p>
        <div class="panel-state-line"><span>Position</span><strong>${Math.round(panel.x)}, ${Math.round(panel.y)}</strong></div>
        <div class="panel-state-line"><span>Size</span><strong>${Math.round(panel.width)} × ${Math.round(panel.height)}</strong></div>
        <div class="panel-controls" aria-label="Panel controls">
          <button type="button" data-action="move" data-direction="left" data-panel="${panel.id}" ${panel.dock !== "float" ? "disabled" : ""} aria-label="Move left">←</button>
          <button type="button" data-action="move" data-direction="up" data-panel="${panel.id}" ${panel.dock !== "float" ? "disabled" : ""} aria-label="Move up">↑</button>
          <button type="button" data-action="move" data-direction="down" data-panel="${panel.id}" ${panel.dock !== "float" ? "disabled" : ""} aria-label="Move down">↓</button>
          <button type="button" data-action="move" data-direction="right" data-panel="${panel.id}" ${panel.dock !== "float" ? "disabled" : ""} aria-label="Move right">→</button>
          <button type="button" data-action="resize" data-delta="-1" data-panel="${panel.id}" ${panel.dock !== "float" ? "disabled" : ""} aria-label="Shrink panel">−</button>
          <button type="button" data-action="resize" data-delta="1" data-panel="${panel.id}" ${panel.dock !== "float" ? "disabled" : ""} aria-label="Enlarge panel">＋</button>
        </div>
        <label class="dock-label">Dock position
          <select data-action="dock" data-panel="${panel.id}" aria-label="Dock position for ${escapeHtml(panel.title)}">
            ${["float","left","right","top","bottom","center"].map(dock => `<option value="${dock}" ${panel.dock === dock ? "selected" : ""}>${dock === "float" ? "Floating" : dock[0].toUpperCase()+dock.slice(1)}</option>`).join("")}
          </select>
        </label>
        ${panel.dock !== "float" ? `<button type="button" class="undock-button" data-action="undock" data-panel="${panel.id}">Return to floating</button>` : ""}
      </div>
      ${panel.dock === "float" ? `<button type="button" class="panel-resize-handle" aria-label="Resize ${escapeHtml(panel.title)}" data-resize-panel="${panel.id}"></button>` : ""}
    </article>`).join("");
}
function handlePanelAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = button.dataset.panel;
  if (button.dataset.action === "dock" && event.type !== "change") return;
  try {
    if (button.dataset.action === "move") {
      const panel = panelEngine.get(id), step = 32;
      const offsets = { left: [-step,0], right: [step,0], up: [0,-step], down: [0,step] };
      const [dx,dy] = offsets[button.dataset.direction];
      panelEngine.move(id, panel.x + dx, panel.y + dy);
    } else if (button.dataset.action === "resize") {
      const panel = panelEngine.get(id), delta = Number(button.dataset.delta) * 36;
      panelEngine.resize(id, panel.width + delta, panel.height + delta);
    } else if (button.dataset.action === "visibility") {
      const panel = panelEngine.get(id);
      panelEngine.setVisibility(id, panel.visibility === "visible" ? "hidden" : "visible");
    } else if (button.dataset.action === "dock") {
      panelEngine.dock(id, button.value);
    } else if (button.dataset.action === "undock") {
      panelEngine.dock(id, "float");
    }
    renderFluidicWorkspace();
  } catch (error) { toast("Panel action unavailable", error.message); }
}
function initWorkspacePresets() {
  const select = $("#workspacePresetSelect"), name = $("#workspacePresetName"), fileInput = $("#workspacePresetFile");
  let store;
  try { store = createPresetStore(window.localStorage); }
  catch { toast("Preset storage unavailable", "This browser session cannot access local storage."); return; }
  const refresh = selectedId => {
    const presets = store.list();
    select.innerHTML = '<option value="">Choose a saved layout</option>' + presets.map(preset => `<option value="${escapeHtml(preset.id)}">${escapeHtml(preset.name)}</option>`).join("");
    if (selectedId && presets.some(preset => preset.id === selectedId)) select.value = selectedId;
  };
  const apply = preset => {
    panelEngine.restore(preset.snapshot);
    renderFluidicWorkspace();
    refresh(preset.id);
    toast("Workspace restored", `${preset.name} · local browser preset`);
  };
  refresh();
  $("#workspacePresetSave").addEventListener("click", () => {
    try {
      const preset = store.save(createWorkspacePreset(name.value, panelEngine.snapshot()));
      name.value = "";
      refresh(preset.id);
      toast("Layout saved", "Stored only in this browser.");
    } catch (error) { toast("Could not save layout", error.message); }
  });
  $("#workspacePresetLoad").addEventListener("click", () => {
    const preset = store.get(select.value);
    if (preset) apply(preset); else toast("Choose a saved layout", "No preset was selected.");
  });
  $("#workspacePresetDelete").addEventListener("click", () => {
    if (!select.value) return;
    store.remove(select.value); refresh(); toast("Preset deleted", "Only the local saved copy was removed.");
  });
  $("#workspacePresetExport").addEventListener("click", () => {
    const preset = store.get(select.value);
    if (!preset) { toast("Choose a preset to export"); return; }
    const blob = new Blob([serializeWorkspacePreset(preset)], { type: "application/json" });
    const url = URL.createObjectURL(blob), anchor = document.createElement("a");
    anchor.href = url; anchor.download = `${preset.id}.json`; anchor.click(); URL.revokeObjectURL(url);
    toast("Preset exported", "The JSON file can be imported on another device.");
  });
  $("#workspacePresetImport").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      if (file.size > 128 * 1024) throw new TypeError("Preset file exceeds the 128 KB limit");
      const preset = parseWorkspacePreset(await file.text());
      const saved = store.save(preset);
      apply(saved);
    } catch (error) { toast("Preset import rejected", error.message); }
    finally { fileInput.value = ""; }
  });
  $("#workspacePresetReset").addEventListener("click", () => {
    panelEngine.restore(starterLayout);
    renderFluidicWorkspace();
    toast("Starter layout restored", "Saved presets were not changed.");
  });
}
function initFluidicWorkspace() {
  const stage = $("#fluidicStage");
  if (!stage) return;
  renderFluidicWorkspace();
  stage.addEventListener("click", handlePanelAction);
  $("#hiddenPanelControls").addEventListener("click", handlePanelAction);
  stage.addEventListener("change", event => {
    if (event.target.matches('select[data-action="dock"]')) handlePanelAction(event);
  });
  stage.addEventListener("pointerdown", event => {
    const header = event.target.closest(".fluidic-panel-header");
    const resizeHandle = event.target.closest("[data-resize-panel]");
    if (!header && !resizeHandle) return;
    const panelNode = event.target.closest(".fluidic-panel");
    const id = resizeHandle?.dataset.resizePanel || panelNode?.dataset.panelId;
    if (!id) return;
    const panel = panelEngine.get(id);
    if (panel.dock !== "float") return;
    if (event.target.closest("button") && !resizeHandle) return;
    const rect = stage.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY, panelX: panel.x, panelY: panel.y, width: panel.width, height: panel.height };
    const mode = resizeHandle ? "resize" : "move";
    event.preventDefault();
    event.target.setPointerCapture?.(event.pointerId);
    const move = pointerEvent => {
      const dx = (pointerEvent.clientX - start.x) * 1200 / rect.width;
      const dy = (pointerEvent.clientY - start.y) * 760 / rect.height;
      try {
        const next = mode === "move"
          ? panelEngine.move(id, start.panelX + dx, start.panelY + dy)
          : panelEngine.resize(id, start.width + dx, start.height + dy);
        applyPanelGeometry(panelNode, next);
        panelNode.querySelector(".panel-state-line strong").textContent = `${Math.round(next.x)}, ${Math.round(next.y)}`;
        panelNode.querySelectorAll(".panel-state-line strong")[1].textContent = `${Math.round(next.width)} × ${Math.round(next.height)}`;
      } catch { /* Geometry is clamped by the engine; invalid pointer updates are ignored. */ }
    };
    const finish = () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", finish);
      document.removeEventListener("pointercancel", finish);
      renderFluidicWorkspace();
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", finish, { once: true });
    document.addEventListener("pointercancel", finish, { once: true });
  });
  stage.addEventListener("keydown", event => {
    const header = event.target.closest(".fluidic-panel-header");
    if (!header || !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) return;
    const id = header.closest(".fluidic-panel").dataset.panelId;
    const panel = panelEngine.get(id);
    if (panel.dock !== "float") return;
    event.preventDefault();
    const step = event.shiftKey ? 80 : 24;
    const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
    const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
    panelEngine.move(id, panel.x + dx, panel.y + dy);
    renderFluidicWorkspace();
    stage.querySelector(`[data-panel-id="${id}"] .fluidic-panel-header`)?.focus();
  });
}
function init() {
  initFluidicWorkspace();
  initWorkspacePresets();
  const savedTheme = localStorage.getItem("agence-theme");
  if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  const now = new Date();
  $("#todayLabel").textContent = now.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }).toUpperCase();
  $$("[data-view]").forEach(link => link.addEventListener("click", event => { event.preventDefault(); navigate(link.dataset.view); }));
  $("#themeToggle").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  $("#openCommand").addEventListener("click", openPalette);
  $("#commandInput").addEventListener("input", event => filterCommands(event.target.value));
  $("#paletteBackdrop").addEventListener("click", event => { if (event.target === $("#paletteBackdrop")) closePalette(); });
  $$(".command-item").forEach(item => item.addEventListener("click", () => runCommand(item.dataset.command)));
  $("#newTaskButton").addEventListener("click", openTaskModal);
  $("#closeTaskModal").addEventListener("click", closeTaskModal);
  $("#cancelTask").addEventListener("click", closeTaskModal);
  $("#taskModal").addEventListener("click", event => { if (event.target === $("#taskModal")) closeTaskModal(); });
  $("#taskForm").addEventListener("submit", event => { event.preventDefault(); addTask(new FormData(event.currentTarget)); });
  $("#dismissNotice").addEventListener("click", () => $(".notice-bar").remove());
  $("#mobileMenu").addEventListener("click", () => $(".sidebar").classList.toggle("open"));
  $("#viewAllTasks").addEventListener("click", () => { navigate("development"); toast("Task list preview", "The task table currently uses synthetic fixture data."); });
  $("#settingsButton").addEventListener("click", () => toast("Preferences", "Use the appearance control in the top bar. Additional settings are planned."));
  $("#helpButton").addEventListener("click", () => toast("Prototype help", "Use ⌘K or Ctrl+K to open the command palette. All task creation is local demo data."));
  $$(".segment").forEach(button => button.addEventListener("click", () => updateChart(button.dataset.period)));
  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openPalette(); }
    if (event.key === "Escape") {
      if (!$("#paletteBackdrop").hidden) closePalette();
      if (!$("#taskModal").hidden) closeTaskModal();
      $(".sidebar").classList.remove("open");
    }
    if (!$("#paletteBackdrop").hidden && ["ArrowDown","ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const items = $$(".command-item:not([hidden])");
      if (!items.length) return;
      state.paletteIndex = (state.paletteIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[state.paletteIndex].focus();
    }
    if (!$("#paletteBackdrop").hidden && event.key === "Enter" && document.activeElement.classList.contains("command-item")) document.activeElement.click();
    if (event.key === "Tab") {
      const activeDialog = !$("#taskModal").hidden
        ? $(".modal-card")
        : !$("#paletteBackdrop").hidden ? $(".command-palette") : null;
      if (activeDialog) {
        const focusable = $('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]', activeDialog)
          .filter(element => !element.hidden);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
  });
  const initialView = location.hash.slice(1);
  if (viewCopy[initialView]) navigate(initialView);
  updateChart("7");
  renderTasks();
}
init();
