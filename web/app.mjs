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
  ] },
  atlasRepositorySnapshot: {
    schema_version:"1.0.0",source:"synthetic-demo",live_connection:false,
    repository:{full_name:"setaintelteam/Agence-by-SETA",html_url:"https://github.com/setaintelteam/Agence-by-SETA",default_branch:"main",visibility:"public"},
    snapshot:{commit_sha:"2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a",tree_sha:"21f67e154b46928b75a44487c1eac7b84b6b7023",captured_at:null,provenance:"Synthetic preview data based on an imported metadata snapshot."},
    branch_snapshot:{items:[{name:"main",commit_sha:"80dfe9b8ca4a42ce821687c9870b0a3c40a0aa00",default:true},{name:"sprint-039/atlas-project-catalogue-workspace",commit_sha:"2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a",default:false},{name:"sprint-040/atlas-repository-explorer",commit_sha:"2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a",default:false}],observed_count:3,items_included:3,truncated:false},
    tree_snapshot:{items:[{path:"src/atlas/catalog.mjs",type:"blob",mode:"100644",sha:"70e2d740151f54a260155409cd173b71ee7aca65",size:2472},{path:"src/atlas/repository-snapshot.mjs",type:"blob",mode:"100644",sha:"70e2d740151f54a260155409cd173b71ee7aca65",size:0},{path:"src/console/server.mjs",type:"blob",mode:"100644",sha:"c17f628237963b3e21e1386838502d0615066cd3",size:11059},{path:"src/web/dev-server.mjs",type:"blob",mode:"100644",sha:"9640a89da993315b613718d2b194ee645cbb5495",size:6499},{path:"web/app.mjs",type:"blob",mode:"100644",sha:"c1e23d8c3423102d974ba9abfcfac44429711f2f",size:21751},{path:"web/api-client.mjs",type:"blob",mode:"100644",sha:"d5db8c8c11298a99ffa6ce4c36eec26cc44ac8e7",size:4093},{path:"web/contracts.mjs",type:"blob",mode:"100644",sha:"8450f6cde685ea49ff203b46c39cfb78c4230ed3",size:5028},{path:"tests/console/server.test.mjs",type:"blob",mode:"100644",sha:"45a0669b3a2cd3de403b851bf2d38c6a4b211bd0",size:9403}],total_entries:516,items_included:8,truncated:true},
    capabilities:{read_repository_api:false,read_file_contents:false,write_repository:false,clone:false,build:false,deploy:false,external_execution:false}
  }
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
  const snapshot = data.atlasRepositorySnapshot;
  const branches = snapshot.branch_snapshot.items;
  const entries = snapshot.tree_snapshot.items;
  const previewItems = snapshot.preview_catalogue?.items ?? [];
  const complete = snapshot.source === "github-read-snapshot" && !snapshot.branch_snapshot.truncated && !snapshot.tree_snapshot.truncated;
  content.replaceChildren(sectionHeading("ATLAS ENGINEERING","Repository explorer","Complete imported branch and tree index with bounded, explicitly allowlisted text previews. The application does not maintain a live GitHub session."));
  const summary = node("div","metric-grid");
  summary.append(
    card("Catalogue projects",String(catalogue.count),"Project registry"),
    card("Tree entries",String(snapshot.tree_snapshot.items_included),complete ? "Complete imported index" : "Demo / partial sample"),
    card("Branches",String(snapshot.branch_snapshot.items_included),complete ? "All imported branches" : "Sample branches"),
    card("Text previews",String(previewItems.length),"Explicitly allowlisted")
  );
  const metadata=node("div","notice");
  metadata.textContent=`Repository: ${snapshot.repository.full_name} · Commit: ${snapshot.snapshot.commit_sha.slice(0,12)} · Source: ${snapshot.source} · Live connection: no · Capture time: ${snapshot.snapshot.captured_at ?? "not supplied"}`;
  const projectControls=node("div","workbench-controls");
  const projectSelect=node("select","workbench-select");
  projectSelect.setAttribute("aria-label","Filter by ATLAS project");
  const allProjects=node("option"); allProjects.value="all"; allProjects.textContent="All projects"; projectSelect.append(allProjects);
  for(const project of catalogue.items){const option=node("option");option.value=project.project_id;option.textContent=project.name;projectSelect.append(option);}
  const branchSelect=node("select","workbench-select");
  branchSelect.setAttribute("aria-label","Choose a branch from this imported snapshot");
  for(const branch of branches){const option=node("option");option.value=branch.name;option.textContent=branch.name+(branch.default?" · default":"");branchSelect.append(option);}
  const search=node("input","workbench-input");search.type="search";search.placeholder="Search repository paths";search.setAttribute("aria-label","Search repository paths");
  projectControls.append(projectSelect,branchSelect,search);
  const projectList=node("div","data-list");
  const branchList=node("div","data-list");
  const branchPager=node("div","workbench-controls");
  const pathList=node("div","data-list");
  const pathPager=node("div","workbench-controls");
  const previewPanel=node("section","data-panel");
  const projectHeading=sectionHeading("PROJECT LINKS","Catalogue relationships","Project references are descriptive; this snapshot does not prove branch-specific project ownership.");
  const projectRows=[];
  for(const project of catalogue.items){
    const row=node("article","data-row atlas-project");
    const left=node("div");
    left.append(node("h3","",project.name),node("p","muted",project.description),node("p","muted",`${project.project_id} · ${project.repository.path} @ ${project.repository.ref}`));
    row.append(left,node("span","status-chip",project.maturity));projectRows.push({project,row});projectList.append(row);
  }
  let branchPage=0,pathPage=0;
  const branchPageSize=10,pathPageSize=20;
  const makePager=(host,page,total,pageSize,setPage,label)=>{
    host.replaceChildren();
    const pages=Math.max(1,Math.ceil(total/pageSize));
    const previous=node("button","secondary-button","Previous");previous.type="button";previous.disabled=page===0;previous.setAttribute("aria-label",`Previous ${label} page`);previous.addEventListener("click",()=>setPage(page-1));
    const next=node("button","secondary-button","Next");next.type="button";next.disabled=page>=pages-1;next.setAttribute("aria-label",`Next ${label} page`);next.addEventListener("click",()=>setPage(page+1));
    const counter=node("span","muted",`Page ${page+1} of ${pages} · ${total} ${label}`);
    host.append(previous,counter,next);
  };
  const renderBranches=()=>{
    branchList.replaceChildren();
    const visible=branches.slice(branchPage*branchPageSize,(branchPage+1)*branchPageSize);
    for(const branch of visible){
      const row=node("article","data-row");
      const left=node("div");left.append(node("strong","",branch.name),node("p","muted",branch.commit_sha.slice(0,12)));
      row.append(left,node("span","status-chip",branch.default?"Default":"Branch"));branchList.append(row);
    }
    makePager(branchPager,branchPage,branches.length,branchPageSize,next=>{branchPage=next;renderBranches();},"branch");
  };
  const showPreview=async path=>{
    previewPanel.replaceChildren(node("p","muted",`Loading preview for ${path}…`));
    if(source!=="api"){previewPanel.replaceChildren(node("p","muted","Switch to API mode (?source=api) to load the checked-in, bounded preview catalogue."));return;}
    try{
      const preview=await api.getAtlasFilePreview(path);
      previewPanel.replaceChildren();
      const meta=node("p","muted",`${preview.path} · ${preview.content_bytes.toLocaleString()} UTF-8 bytes · blob ${preview.blob_sha.slice(0,12)} · source commit ${preview.source_commit.slice(0,12)}${preview.truncated?" · preview truncated at the configured limit":""}`);
      const pre=node("pre","code-preview");pre.textContent=preview.content;
      previewPanel.append(meta,pre);
    }catch(error){previewPanel.replaceChildren(node("p","muted",`Preview unavailable: ${error.code??"request failed"}`));}
  };
  const renderPaths=()=>{
    pathList.replaceChildren();
    const q=search.value.trim().toLowerCase();
    const matches=entries.filter(entry=>entry.path.toLowerCase().includes(q));
    const pages=Math.max(1,Math.ceil(matches.length/pathPageSize));
    pathPage=Math.min(pathPage,pages-1);
    const available=new Set(previewItems.map(item=>item.path));
    for(const entry of matches.slice(pathPage*pathPageSize,(pathPage+1)*pathPageSize)){
      const row=node("article","data-row");
      const left=node("div");
      left.append(node("strong","",entry.path),node("p","muted",`${entry.type} · ${entry.mode} · ${entry.sha.slice(0,12)}${entry.size===undefined?"":` · ${entry.size.toLocaleString()} bytes`}`));
      row.append(left);
      if(entry.type==="blob"&&available.has(entry.path)){
        const previewButton=node("button","secondary-button","Preview");previewButton.type="button";previewButton.setAttribute("aria-label",`Preview ${entry.path}`);previewButton.addEventListener("click",()=>showPreview(entry.path));row.append(previewButton);
      }
      pathList.append(row);
    }
    if(!matches.length)pathList.append(node("p","empty-state","No repository paths match this search."));
    makePager(pathPager,pathPage,matches.length,pathPageSize,next=>{pathPage=next;renderPaths();},"file-tree entry");
  };
  search.addEventListener("input",()=>{pathPage=0;renderPaths();});
  branchSelect.addEventListener("change",()=>{
    const selected=branches.find(b=>b.name===branchSelect.value);
    metadata.textContent=`Repository: ${snapshot.repository.full_name} · Selected branch: ${branchSelect.value} · Head: ${selected?.commit_sha.slice(0,12)??"unavailable"} · Tree view remains anchored to snapshot commit ${snapshot.snapshot.commit_sha.slice(0,12)}.`;
  });
  projectSelect.addEventListener("change",()=>{
    const selected=catalogue.items.find(p=>p.project_id===projectSelect.value);
    for(const entry of projectRows)entry.row.hidden=projectSelect.value!=="all"&&entry.project.project_id!==projectSelect.value;
    projectHeading.querySelector("p").textContent=selected?`Repository reference for ${selected.name}: ${selected.repository.path} @ ${selected.repository.ref}. Project-to-repository mapping remains descriptive metadata.`:"Project references are descriptive; this snapshot does not prove branch-specific project ownership.";
  });
  content.append(summary,metadata,projectHeading,projectControls,projectList,sectionHeading("BRANCH INDEX","Imported branches","Browse the complete imported branch listing. Selecting a branch changes displayed metadata only; it does not fetch another tree."),branchList,branchPager,sectionHeading("REPOSITORY TREE","File and directory index","Search and page through every imported tree entry. File content is only available for the five explicitly allowlisted previews."),pathList,pathPager,sectionHeading("TEXT PREVIEW","Bounded file inspection","Preview requests are limited to the checked-in catalogue, each capped at 12,000 UTF-8 bytes."),previewPanel,node("div","notice","Read-only imported snapshot. The connected GitHub integration was used to create this checked-in inventory; the Agence application itself has no live GitHub API connection, credentials, arbitrary file reader, repository write access, clone, build, deployment or external execution capability."));
  renderBranches();renderPaths();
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
    const [health,services,tasks,audit,atlasProjects,atlasRepositorySnapshot] = await Promise.all([api.getHealth(),api.getServices(),api.getTasks(),api.getAuditEvents(),api.getAtlasProjects(),api.getAtlasRepositorySnapshot()]);
    status.textContent = "API mode · connected";
    status.dataset.state = "connected";
    return {health,services,tasks,audit,atlasProjects,atlasRepositorySnapshot};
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
