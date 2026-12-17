const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = { view: "overview", period: "7", tasks: [], paletteIndex: 0 };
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
function init() {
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
