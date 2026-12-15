const API_BASE = "https://agence-beta-api-001.setaintelteam.workers.dev";
const $ = id => document.getElementById(id);
async function api(path) {
  const response = await fetch(API_BASE + path, { headers: { accept: "application/json" } });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error || "API request failed (" + response.status + ")");
  return data;
}
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = String(text);
  return el;
}
async function refresh() {
  const health = $("health");
  health.textContent = "Checking…";
  health.className = "value";
  try {
    const [status, services, builds] = await Promise.all([api("/health"), api("/api/services"), api("/api/builds")]);
    health.textContent = String(status.status || "unknown").toUpperCase();
    health.className = "value ok";
    $("health-detail").textContent = (status.database || "database status unavailable") + " · " + (status.mode || "read-only");
    $("build-count").textContent = String(builds.length);
    const serviceList = $("services");
    serviceList.replaceChildren();
    if (!services.length) serviceList.append(node("p", "muted", "No service declarations returned."));
    services.forEach(item => {
      const row = node("article", "service");
      row.append(node("h3", "", item.title || item.service_id));
      row.append(node("p", "muted", item.purpose || item.notes || "No description recorded."));
      const meta = node("div", "meta");
      [item.service_id, item.platform, item.status].filter(Boolean).forEach(value => meta.append(node("span", "tag", value)));
      row.append(meta);
      if (item.endpoint) row.append(node("p", "muted", "Endpoint: " + item.endpoint));
      serviceList.append(row);
    });
    const buildList = $("builds");
    buildList.replaceChildren();
    if (!builds.length) buildList.append(node("p", "muted", "No registered build records returned."));
    builds.slice().reverse().forEach(item => {
      const row = node("article", "service");
      row.append(node("h3", "", item.title || item.build_id));
      row.append(node("p", "muted", item.area || "Unclassified area"));
      const meta = node("div", "meta");
      [item.build_id, item.contract_state, item.implementation_state, item.test_state].filter(Boolean).forEach(value => meta.append(node("span", "tag", value)));
      row.append(meta);
      if (item.notes) row.append(node("p", "muted", item.notes));
      buildList.append(row);
    });
    $("last-updated").textContent = "Updated " + new Date().toLocaleString();
  } catch (error) {
    health.textContent = "Unavailable";
    health.className = "value error";
    $("health-detail").textContent = error.message;
    $("last-updated").textContent = "Refresh after the API is reachable.";
  }
}
$("refresh").addEventListener("click", refresh);
refresh();
