const views = {
  home: ["Overview","Agence"], intelligence: ["Intelligence","Agence"], console: ["SETA Console","Operations"], atlas: ["ATLAS","Engineering"], sf001: ["SF-001 Registry","Data foundation"], developer: ["Developer","Ecosystem"], research: ["Research & Vitalistics","Research"], settings: ["Settings","Agence"]
};
const content = document.querySelector("#content");
const crumb = document.querySelector("#crumbName");
const sidebar = document.querySelector("#sidebar");
const pageCopy = {
  intelligence: ["AGENCE INTELLIGENCE","Agents and workflows","A governed workspace for agent catalogues, skills, task planning and research orchestration.","Agent catalogue|Skill registry|Workflow planner|Task evidence","Agent execution is not connected. This preview contains no running agents."],
  console: ["SETA OPERATIONS","SETA Console","A unified operational workspace for service maturity, task oversight, governance and audit.","Service catalogue|Task oversight|Policy & access|Audit evidence","The local Console API is a development-only service. No remote control plane is connected."],
  atlas: ["ENGINEERING ENVIRONMENT","ATLAS","A workspace for projects, repositories, simulations and engineering workflows.","Projects|Repositories|Simulation lab|Compute allocation","Repository and compute integrations are not connected. No physical compute is provisioned by this preview."],
  sf001: ["DATA FOUNDATION","SF-001 Registry","The proposed arithmetic ledger and registry for structured records, provenance and replayable operations.","Record contracts|Arithmetic registry|Provenance|Persistence qualification","Durable SF-001 storage is not yet verified. This is a documentation and interface view only."],
  developer: ["DEVELOPER ECOSYSTEM","Build with SETA","Versioned API contracts, schemas, SDK plans and integration documentation.","API reference|Schemas|SDK roadmap|Integration adapters","API endpoints shown in documentation are planned unless separately verified."],
  research: ["RESEARCH WORKSPACE","Research & Vitalistics","Organize research programmes, arithmetic intelligence, cellular computation and Health & Longevity documentation.","Research library|Vitalistics|Arithmetic science|Evidence register","Research modules are organizational workspaces, not clinical services or validated scientific conclusions."],
  settings: ["WORKSPACE SETTINGS","Settings & identity","Identity and preferences will be managed through secure provider-backed services.","Profile|Identity provider|Sessions|Access policy","Authentication is not configured in this static prototype. Do not enter passwords or credentials."]
};
function render(view) {
  const [name, group] = views[view] || views.home;
  crumb.textContent = name;
  document.querySelectorAll("[data-view]").forEach(el => el.classList.toggle("active", el.dataset.view === view));
  if (view === "home") { location.hash = "home"; window.location.reload(); return; }
  const [eyebrow,title,description,features,notice] = pageCopy[view] || pageCopy.intelligence;
  const featureList = features.split("|").map((item,i)=>`<article class="feature-tile"><span class="feature-index">0${i+1}</span><b>${item}</b><small>Workspace module · planned integration</small></article>`).join("");
  content.innerHTML = `<section class="workspace-hero"><div class="eyebrow">${eyebrow} <span class="demo-pill">PREVIEW</span></div><h1>${title}</h1><p>${description}</p><div class="notice"><b>Prototype boundary</b><span>${notice}</span></div></section><section class="section-head"><div><div class="eyebrow">${group.toUpperCase()}</div><h2>Workspace modules</h2></div><span class="demo-note">Design preview · not live services</span></section><div class="feature-grid">${featureList}</div><section class="panel roadmap-panel"><div class="eyebrow">INTEGRATION ROADMAP</div><h3>Connect through governed APIs</h3><p>Each module will be connected only after its identity, permission, API contract, error handling and test evidence are established. The frontend will never bypass server-side authorization.</p><button class="secondary-button" id="architectureButton">View application architecture ↗</button></section>`;
  document.querySelector("#architectureButton")?.addEventListener("click",()=>window.open("https://github.com/setaintelteam/Agence-by-SETA/blob/main/docs/architecture/AGENCE-UNIFIED-WEB-APPLICATION-001.md","_blank","noopener"));
  location.hash = view;
  sidebar.classList.remove("open");
  content.focus({preventScroll:true});
}
document.addEventListener("click", event => {
  const target = event.target.closest("[data-view]");
  if (target) render(target.dataset.view);
});
document.querySelector("#menuButton")?.addEventListener("click",()=>sidebar.classList.toggle("open"));
const style = document.createElement("style");
style.textContent = `.workspace-hero{border:1px solid var(--line);border-radius:15px;padding:34px;background:linear-gradient(120deg,#142942,#101d30)}.workspace-hero h1{font-size:clamp(30px,4vw,44px);letter-spacing:-.05em;margin:18px 0 10px}.workspace-hero p,.roadmap-panel p{max-width:700px;color:var(--muted);line-height:1.8;font-size:12px}.notice{display:flex;gap:12px;align-items:flex-start;margin-top:24px;padding:13px;border:1px solid #695536;background:#30281955;border-radius:8px;max-width:750px}.notice b{white-space:nowrap;color:#e7bd7d;font-size:10px}.notice span{color:#c6b99f;font-size:10px;line-height:1.6}.feature-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.feature-tile{background:var(--panel);border:1px solid var(--line);border-radius:11px;padding:20px;min-height:120px}.feature-index{display:block;font:10px "DM Mono",monospace;color:#79b6f5;margin-bottom:16px}.feature-tile b,.feature-tile small{display:block}.feature-tile b{font-size:13px}.feature-tile small{font-size:9px;color:var(--muted);margin-top:7px}.roadmap-panel{margin-top:16px}.roadmap-panel h3{margin-top:9px}.roadmap-panel button{margin-top:8px}@media(max-width:600px){.feature-grid{grid-template-columns:1fr}.workspace-hero{padding:23px}.notice{display:block}.notice span{display:block;margin-top:6px}}`;
document.head.append(style);
if (location.hash && views[location.hash.slice(1)] && location.hash !== "#home") render(location.hash.slice(1));
