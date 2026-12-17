import { ConsoleApiClient } from "./api-client.mjs";
import { filterTasks, filterAuditEvents, summarizeTasks, inspectTask } from "./operator-workbench.mjs";

const $ = (selector, root = document) => root.querySelector(selector);
const content = $("#content");
const title = $("#page-title");
const status = $("#source-status");
const refreshButton = $("#refresh-button");
const nav = $("#primary-nav");
const params = new URLSearchParams(location.search);
const source = params.get("source") === "api" ? "api" : "demo";
const api = new ConsoleApiClient();
const demo = {
  health: { service: "console.seta", status: "demo", environment: "synthetic-preview", storage: "sample-only", production_ready: false, external_dispatch: false },
  services: { items: [
    { id: "agence-core", name: "Agence Core", maturity: "L2", status: "Specified", description: "Task intake, planning and coordination contracts." },
    { id: "console-seta", name: "SETA Console", maturity: "L4 local slice", status: "Local development", description: "Read-only service catalogue and test-only task intake." },
    { id: "atlas", name: "ATLAS", maturity: "L1–L2", status: "Architecture", description: "Projects, repositories and simulation workspace." },
    { id: "sf-001", name: "SF-001", maturity: "L2", status: "Persistence unverified", description: "Arithmetic registry and storage contract." }
  ], count: 4, source: "synthetic-demo", live_health_probed: false },
  tasks: { items: [], count: 0, storage: "sample-only" },
  audit: { items: [], count: 0, truncated: false, source: "task-lifecycle-records", storage: "ephemeral-memory", durable: false },
  atlasProjects: { schema_version: "1.0.0", source: "checked-in-synthetic-catalogue", live_repository_connection: false, count: 4, items: [
    { project_id:"agence-web-platform",name:"Agence Web Platform",description:"Unified application shell and Console workbench.",maturity:"L3 local development",status:"In progress",repository:{path:"setaintelteam/Agence-by-SETA",ref:"sprint-038/console-safe-projections-refresh"},capabilities:{repository_api:false,clone:false,build:false,deploy:false,external_execution:false} },
    { project_id:"atlas-workspace",name:"ATLAS Workspace",description:"Project catalogue and engineering workspace foundations.",maturity:"L2 contract baseline",status:"Catalogue integration",repository:{path:"setaintelteam/Agence-by-SETA",ref:"sprint-039/atlas-project-catalogue-workspace"},capabilities:{repository_api:false,clone:false,build:false,deploy:false,external_execution:false} },
    { project_id:"sf-001-registry",name:"SF-001 Arithmetic Registry",description:"Arithmetic records and persistence qualification contracts.",maturity:"L2 specification",status:"Persistence unverified",repository:{path:"setaintelteam/Agence-by-SETA",ref:"main"},capabilities:{repository_api:false,clone:false,build:false,deploy:false,external_execution:false} },
    { project_id:"trine-trika-languages",name:"TRINE and TRIKA",description:"Balanced-ternary and threefold language specifications.",maturity:"L2 specification",status:"Specification",repository:{path:"setaintelteam/Agence-by-SETA",ref:"main"},capabilities:{repository_api:false,clone:false,build:false,deploy:false,external_execution:false} }
  ] }
};
const views = {
  overview: ["Overview","Agence","A unified SETA workspace for intelligence, operations and engineering."],
  intelligence: ["Intelligence","Agence Core","Agent catalogue, skills and workflow design. Execution is not enabled in this interface."],
  console: ["SETA Console","Operations","Read-only service health, service catalogue and local development task visibility."],
  atlas: ["ATLAS","Engineering","Projects, repositories, builds and simulation workspace. Backend integration is not yet available."],
  registry: ["SF-001","Data foundation","Arithmetic registry contracts, provenance and persistence qualification."],
  developer: ["Developer","Ecosystem","API contracts, integration guides and developer resources."],
  research: ["Research & Vitalistics","Research","Research programmes, arithmetic intelligence and evidence organization."],
  settings: ["Settings","Workspace","Identity and access integration requirements. Authentication is not configured."]
};
function escapeText(value) { return String(value ?? "—"); }
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function card(label, value, detail) {
  const el = node("article", "metric-card");
  el.append(node("span", "metric-label", label), node("strong", "metric-value", value), node("small", "metric-detail", detail));
  return el;
}
function sectionHeading(kicker, heading, detail) {
  const el = node("div", "section-heading");
  el.append(node("div", "eyebrow", kicker), node("h2", "", heading), node("p", "muted", detail));
  return el;
}
function renderOverview(data) {
  const grid = node("div", "metric-grid");
  grid.append(card("Registered services", String(data.services.count), "Catalogue entries; not all are live"),
    card("Console API", data.health.status === "ok" ? "Reachable" : "Demo", data.health.environment),
    card("Visible tasks", String(data.tasks.count), data.tasks.storage ?? "Storage status not supplied"),
    card("Execution", "Disabled", "No dispatch or live execution from this UI"));
  const cards = node("div", "workspace-grid");
  for (const [key, name, desc, maturity] of [
    ["intelligence","Agence Intelligence","Agent catalogues, skills and coordinated workflows.","Execution disabled"],
    ["console","SETA Console","Service oversight and safe operational visibility.","Read-only integration"],
    ["atlas","ATLAS","Engineering projects, repositories and simulation plans.","Backend pending"],
    ["registry","SF-001 Registry","Arithmetic records and persistence qualification.","Durability unverified"]
  ]) {
    const el = node("button", "workspace-card");
    el.type = "button"; el.dataset.navigate = key;
    el.append(node("span","card-tag",maturity),node("h3","",name),node("p","",desc),node("span","card-link","Open workspace →"));
    cards.append(el);
  }
  content.replaceChildren(
    node("div","hero-kicker","SETA INTELLIGENCE ENVIRONMENT"),
    node("h1","hero-title","One workspace. Every system connected by design."),
    node("p","hero-copy","Agence is the application shell. SETA Console is its operations environment. ATLAS is its engineering environment."),
    sectionHeading("SYSTEM SNAPSHOT","Environment overview","Data source and service maturity are disclosed; no sample value is represented as live telemetry."),
    grid,
    sectionHeading("WORKSPACES","Explore Agence","Choose a workspace inside the unified application."),
    cards
  );
}
function buildTaskWorkbench(data) {
  const panel = node("section","workbench-panel");
  const summary = summarizeTasks(data.tasks.items);
  const summaryGrid = node("div","metric-grid");
  summaryGrid.append(card("Tasks in process",String(summary.total),"Current in-memory task records"),
    card("Validated",String(summary.byStatus.VALIDATED ?? 0),"Schema and TEST_ONLY checks passed"),
    card("Not dispatched",String(summary.notDispatched),"No external work has been sent"));
  panel.append(sectionHeading("TASK WORKBENCH","Task inspection","Search and inspect local task metadata. This panel is read-only; task envelopes and secrets are never rendered."),summaryGrid);
  const controls = node("div","workbench-controls");
  const search = node("input","workbench-input");
  search.type = "search"; search.placeholder = "Search task ID, type or status"; search.setAttribute("aria-label","Search tasks");
  const statusFilter = node("select","workbench-select");
  statusFilter.setAttribute("aria-label","Filter tasks by status");
  const all = node("option"); all.value = "all"; all.textContent = "All statuses"; statusFilter.append(all);
  for (const value of [...new Set(data.tasks.items.map(task => task.status).filter(Boolean))].sort()) {
    const option = node("option"); option.value = value; option.textContent = value; statusFilter.append(option);
  }
  controls.append(search,statusFilter);
  const list = node("div","data-list");
  const detail = node("section","task-detail");
  const refresh = () => {
    list.replaceChildren();
    const matches = filterTasks(data.tasks.items,{query:search.value,status:statusFilter.value});
    if (!matches.length) list.append(node("p","empty-state","No tasks match the current filters."));
    for (const task of matches) {
      const button = node("button","data-row task-select");
      button.type = "button"; button.dataset.taskId = task.task_id;
      const left = node("div");
      left.append(node("strong","",escapeText(task.task_id)),node("p","muted",escapeText(task.task_type)));
      button.append(left,node("span","status-chip",escapeText(task.status)));
      if (selectedTaskId === task.task_id) button.classList.add("selected");
      list.append(button);
    }
    detail.replaceChildren();
    const selected = data.tasks.items.find(task => task.task_id === selectedTaskId);
    const safe = inspectTask(selected);
    if (!safe) {
      detail.append(node("p","empty-state","Select a task to inspect its recorded metadata."));
      return;
    }
    detail.append(node("h3","",safe.task_id),node("p","muted",safe.task_type),
      node("p","",`Status: ${safe.status}`),
      node("p","",`Received: ${safe.received_at || "Not recorded"}`),
      node("p","",`Execution: ${safe.execution_status}`),
      node("p","muted",`Storage: ${safe.storage}`),
      node("p","notice","Inspection is read-only. VALIDATED does not mean executed; NOT_DISPATCHED means no external work was sent."));
    detail.append(sectionHeading("LIFECYCLE","Recorded transitions","Transitions recorded for this task in the current process."));
    if (!safe.events.length) detail.append(node("p","empty-state","No lifecycle transitions are recorded."));
    for (const event of safe.events) {
      const row = node("article","data-row");
      row.append(node("strong","",`#${event.sequence} · ${event.from} → ${event.to}`),
        node("span","status-chip",event.at || "time unavailable"));
      const reason = node("p","muted",`${event.actor} — ${event.reason}`);
      row.append(reason); detail.append(row);
    }
  };
  search.addEventListener("input",refresh);
  statusFilter.addEventListener("change",refresh);
  list.addEventListener("click",event => {
    const button = event.target.closest("[data-task-id]");
    if (!button) return;
    selectedTaskId = button.dataset.taskId;
    refresh();
  });
  panel.append(controls,list,detail);
  refresh();
  return panel;
}
let selectedTaskId = null;
function buildAuditWorkbench(data) {
  const panel = node("section","workbench-panel");
  panel.append(sectionHeading("AUDIT TRAIL","Task lifecycle history",
    "Read-only events from local task records. The feed is ephemeral, process-local and is not a durable audit ledger."));
  const controls = node("div","workbench-controls");
  const search = node("input","workbench-input");
  search.type = "search"; search.placeholder = "Search this page by task, actor, transition or reason"; search.setAttribute("aria-label","Search audit events on this page");
  const list = node("div","data-list");
  const pagination = node("div","pagination-controls");
  const previous = node("button","secondary-button","Previous page"); previous.type = "button";
  const next = node("button","secondary-button","Next page"); next.type = "button";
  const pageLabel = node("span","muted","Page 1");
  const notice = node("p","muted","");
  controls.append(search);
  pagination.append(previous,pageLabel,next);
  let cursors = [null];
  let pageIndex = 0;
  let current = data.audit;
  const render = () => {
    list.replaceChildren();
    const matches = filterAuditEvents(current.items,search.value);
    if (!matches.length) list.append(node("p","empty-state",current.items.length ? "No events match this page filter." : "No lifecycle events are available on this page."));
    for (const event of [...matches].reverse()) {
      const row = node("article","data-row audit-row");
      const detail = node("div","audit-detail");
      detail.append(node("strong","",escapeText(event.task_id)),
        node("p","muted",`${escapeText(event.from)} → ${escapeText(event.to)} · ${escapeText(event.at)}`),
        node("p","muted",`${escapeText(event.actor)} — ${escapeText(event.reason)}`));
      row.append(detail,node("span","status-chip",`#${event.sequence}`));
      list.append(row);
    }
    pageLabel.textContent = `Page ${pageIndex + 1} · ${current.count} of ${current.total ?? current.count} events`;
    previous.disabled = pageIndex === 0;
    next.disabled = !current.next_cursor || source !== "api";
    notice.textContent = current.truncated ? "More events are available. Use Next page to continue." : "End of currently available event feed.";
  };
  search.addEventListener("input",render);
  previous.addEventListener("click",async()=>{
    if (pageIndex === 0) return;
    pageIndex -= 1;
    try { current = await api.getAuditEvents({limit:current.limit ?? 50,cursor:cursors[pageIndex]}); render(); }
    catch(error) { notice.textContent = `Could not load previous page: ${error.code ?? "API_ERROR"}`; }
  });
  next.addEventListener("click",async()=>{
    if (!current.next_cursor || source !== "api") return;
    const cursor = current.next_cursor;
    try {
      const page = await api.getAuditEvents({limit:current.limit ?? 50,cursor});
      cursors = cursors.slice(0,pageIndex+1); cursors.push(cursor); pageIndex += 1;
      current = page; render();
    } catch(error) { notice.textContent = `Could not load next page: ${error.code ?? "API_ERROR"}`; }
  });
  panel.append(controls,list,pagination,notice);
  render();
  return panel;
}
function renderConsole(data) {
  content.replaceChildren(
    sectionHeading("SETA OPERATIONS","SETA Console","A local operator workspace for inspecting task records and lifecycle evidence."),
    node("div","notice", "Local development only. Task and audit records use ephemeral in-memory storage. The browser interface is read-only; it does not submit, dispatch, cancel or execute tasks.")
  );
  const grid = node("div","metric-grid");
  grid.append(card("API status",data.health.status,data.health.environment),
    card("Storage",data.health.storage,"Task records disappear when process stops"),
    card("Production ready",data.health.production_ready ? "Yes" : "No","Declared by Console API"),
    card("External dispatch",data.health.external_dispatch ? "Enabled" : "Disabled","No external dispatch"));
  content.append(grid,sectionHeading("SERVICE CATALOGUE","Declared services", "Catalogue declarations are not live health probes."));
  const list = node("div","data-list");
  for (const service of data.services.items) {
    const row = node("article","data-row");
    const left = node("div");
    left.append(node("h3","",escapeText(service.name ?? service.id)),node("p","muted",escapeText(service.description)));
    row.append(left,node("span","status-chip",escapeText(service.maturity ?? service.status)));
    list.append(row);
  }
  content.append(list,buildTaskWorkbench(data),buildAuditWorkbench(data));
}
function renderAtlas(data) {
  const catalogue = data.atlasProjects;
  content.replaceChildren(sectionHeading("ATLAS ENGINEERING","Project catalogue","Versioned project metadata from the checked-in catalogue. Repository references are descriptive only; no live GitHub operations are connected."));
  const summary = node("div","metric-grid");
  summary.append(card("Catalogue version",catalogue.schema_version,"Versioned read-only contract"),card("Projects",String(catalogue.count),"Catalogue entries"),card("Live repository API","Disabled","No GitHub API connection"),card("Build / deploy","Disabled","No external operations"));
  const controls = node("div","workbench-controls");
  const search = node("input","workbench-input"); search.type="search"; search.placeholder="Search project, repository or status"; search.setAttribute("aria-label","Search ATLAS projects");
  const list = node("div","data-list");
  const render = () => {
    list.replaceChildren();
    const q=search.value.trim().toLowerCase();
    const matches=catalogue.items.filter(p=>[p.name,p.project_id,p.description,p.status,p.maturity,p.repository.path].some(v=>String(v).toLowerCase().includes(q)));
    if(!matches.length) list.append(node("p","empty-state","No catalogue projects match this search."));
    for(const p of matches){
      const row=node("article","data-row atlas-project");
      const left=node("div");
      left.append(node("h3","",p.name),node("p","muted",p.description),node("p","muted",`ID: ${p.project_id} · ${p.status}`),node("p","muted",`Repository reference: ${p.repository.path} @ ${p.repository.ref}`));
      row.append(left,node("span","status-chip",p.maturity)); list.append(row);
    }
  };
  search.addEventListener("input",render);
  controls.append(search);
  content.append(summary,controls,list,node("div","notice","Repository references are metadata only. Repository API access, cloning, builds, deployment and external execution are disabled. Catalogue entries are planning records, not proof of implementation or live project state."));
  render();
}
function renderWorkspace(key) {
  const [name,group,description] = views[key] ?? views.overview;
  content.replaceChildren(sectionHeading(group.toUpperCase(),name,description));
  const grid = node("div","feature-grid");
  const features = key === "atlas"
    ? ["Project catalogue","Repository explorer","Build pipeline","Simulation lab"]
    : key === "intelligence"
      ? ["Agent catalogue","Skill registry","Workflow designer","Task evidence"]
      : key === "registry"
        ? ["Record contracts","Arithmetic registry","Provenance index","Persistence qualification"]
        : key === "developer"
          ? ["Versioned API contracts","Schema catalogue","SDK roadmap","Integration adapters"]
          : key === "research"
            ? ["Research library","Vitalistics","Arithmetic science","Evidence register"]
            : ["Identity provider","Session policy","Workspace access","Audit preferences"];
  for (const feature of features) {
    const tile = node("article","feature-tile");
    tile.append(node("span","card-tag","PLANNED MODULE"),node("h3","",feature),node("p","muted","Integration requires a versioned backend contract and verification."));
    grid.append(tile);
  }
  content.append(grid,node("div","notice","Not connected: no live repository operations, agent execution, durable SF-001 storage, identity administration or infrastructure controls are exposed."));
}
let currentView = "overview";
function setView(key) {
  currentView = key;
  const [name] = views[key] ?? views.overview;
  title.textContent = name;
  for (const button of nav.querySelectorAll("[data-view]")) {
    const active = button.dataset.view === key;
    button.classList.toggle("active",active);
    if (active) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  }
  if (key === "overview") renderOverview(window.__agenceData);
  else if (key === "console") renderConsole(window.__agenceData);
  else if (key === "atlas") renderAtlas(window.__agenceData);
  else renderWorkspace(key);
  history.replaceState(null,"",key === "overview" ? location.pathname + (source === "api" ? "?source=api" : "") : `#${key}${source === "api" ? "?source=api" : ""}`);
  $("#sidebar").classList.remove("open");
}
async function loadData() {
  if (source === "demo") return demo;
  status.textContent = "API mode · connecting";
  try {
    const [health,services,tasks,audit,atlasProjects] = await Promise.all([api.getHealth(),api.getServices(),api.getTasks(),api.getAuditEvents(),api.getAtlasProjects()]);
    status.textContent = "API mode · connected";
    status.dataset.state = "connected";
    return {health,services,tasks,audit,atlasProjects};
  } catch (error) {
    status.textContent = `API mode · ${error.code ?? "error"}`;
    status.dataset.state = "error";
    throw error;
  }
}
nav.addEventListener("click",event => {
  const button = event.target.closest("[data-view]");
  if (button) setView(button.dataset.view);
});
content.addEventListener("click",event => {
  const button = event.target.closest("[data-navigate]");
  if (button) setView(button.dataset.navigate);
});
$("#menu-button").addEventListener("click",() => $("#sidebar").classList.toggle("open"));
refreshButton.addEventListener("click", async () => {
  if (source !== "api" || refreshButton.disabled) return;
  refreshButton.disabled = true;
  refreshButton.textContent = "Refreshing…";
  try {
    window.__agenceData = await loadData();
    setView(currentView);
  } catch (error) {
    status.textContent = `API mode · ${error.code ?? "error"}`;
    status.dataset.state = "error";
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh data";
  }
});
(async () => {
  if (source === "demo") {
    refreshButton.hidden = true;
    status.textContent = "Demo mode · synthetic data";
    status.dataset.state = "demo";
  }
  try {
    window.__agenceData = await loadData();
    setView(location.hash.slice(1) in views ? location.hash.slice(1) : "overview");
  } catch (error) {
    content.replaceChildren(sectionHeading("CONNECTION ERROR","Console API unavailable","API mode was explicitly requested and did not connect. Demo data has not been substituted."));
    content.append(node("div","notice",escapeText(error.message)));
  }
})();
