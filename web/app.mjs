import { ConsoleApiClient } from "./api-client.mjs";

const $ = (selector, root = document) => root.querySelector(selector);
const content = $("#content");
const title = $("#page-title");
const status = $("#source-status");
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
  audit: { items: [], count: 0, truncated: false, source: "task-lifecycle-records", storage: "ephemeral-memory", durable: false }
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
function renderConsole(data) {
  content.replaceChildren(
    sectionHeading("SETA OPERATIONS","SETA Console","The existing local development API is read-only from this browser interface."),
    node("div","notice", "Local development only. The existing API uses ephemeral in-memory task records, is not production-ready and does not dispatch external work.")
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
  content.append(list,sectionHeading("TASK VISIBILITY","Local task records", "Read-only view. The interface does not submit, dispatch, cancel or execute tasks."));
  if (!data.tasks.items.length) content.append(node("p","empty-state","No task records were returned by this data source."));
  else {
    const tasks = node("div","data-list");
    for (const task of data.tasks.items) {
      const row = node("article","data-row");
      row.append(node("strong","",escapeText(task.task_id)),node("span","status-chip",escapeText(task.status)));
      tasks.append(row);
    }
    content.append(tasks);
  }
  content.append(sectionHeading("AUDIT TRAIL","Task lifecycle history",
    "Read-only events derived from local task records. This feed is ephemeral, process-local and is not a durable audit ledger."));
  if (!data.audit.items.length) {
    content.append(node("p","empty-state","No lifecycle events have been recorded in this process."));
  } else {
    const audit = node("div","data-list");
    for (const event of [...data.audit.items].reverse()) {
      const row = node("article","data-row audit-row");
      const detail = node("div","audit-detail");
      detail.append(node("strong","",escapeText(event.task_id)),
        node("p","muted",`${escapeText(event.from)} → ${escapeText(event.to)} · ${escapeText(event.at)}`),
        node("p","muted",`${escapeText(event.actor)} — ${escapeText(event.reason)}`));
      row.append(detail,node("span","status-chip",`#${event.sequence}`));
      audit.append(row);
    }
    content.append(audit);
  }
  if (data.audit.truncated) content.append(node("p","muted","Audit feed is limited to the latest 1,000 lifecycle events."));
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
function setView(key) {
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
  else renderWorkspace(key);
  history.replaceState(null,"",key === "overview" ? location.pathname + (source === "api" ? "?source=api" : "") : `#${key}${source === "api" ? "?source=api" : ""}`);
  $("#sidebar").classList.remove("open");
}
async function loadData() {
  if (source === "demo") return demo;
  status.textContent = "API mode · connecting";
  try {
    const [health,services,tasks,audit] = await Promise.all([api.getHealth(),api.getServices(),api.getTasks(),api.getAuditEvents()]);
    status.textContent = "API mode · connected";
    status.dataset.state = "connected";
    return {health,services,tasks,audit};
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
(async () => {
  if (source === "demo") {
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
