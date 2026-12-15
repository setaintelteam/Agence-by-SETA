const $ = id => document.getElementById(id);
async function api(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || "Request failed (" + response.status + ")");
  return data;
}
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
async function refresh() {
  try {
    const [health, catalogue, tasks] = await Promise.all([
      api("/health"), api("/v1/services"), api("/v1/tasks")
    ]);
    $("health").textContent = health.status.toUpperCase();
    $("health").className = "value ok";
    $("health-detail").textContent = health.storage + " · production ready: " + health.production_ready;
    $("task-count").textContent = String(tasks.count);
    const services = $("services");
    services.replaceChildren();
    catalogue.items.forEach(item => {
      const row = node("article", "service");
      row.append(node("h3", "", item.name));
      row.append(node("p", "muted", item.evidence));
      const meta = node("div", "meta");
      meta.append(node("span", "tag", item.service_id));
      meta.append(node("span", "tag", item.maturity));
      meta.append(node("span", "tag", item.availability));
      row.append(meta);
      row.append(node("p", "muted", "Limitations: " + item.limitations));
      services.append(row);
    });
    const list = $("tasks");
    list.replaceChildren();
    if (!tasks.items.length) list.append(node("p", "muted", "No tasks accepted in this process yet."));
    tasks.items.slice().reverse().slice(0, 8).forEach(task => {
      const row = node("article", "service");
      row.append(node("h3", "", task.task_id));
      row.append(node("p", "muted", task.task_type + " · " + task.status));
      row.append(node("span", "tag", task.execution_status));
      list.append(row);
    });
  } catch (error) {
    $("health").textContent = "Unavailable";
    $("health").className = "value error";
    $("health-detail").textContent = error.message;
  }
}
$("submit-task").addEventListener("click", async () => {
  const button = $("submit-task");
  button.disabled = true;
  $("submit-status").textContent = "Submitting TEST_ONLY envelope…";
  try {
    const id = "SETA-TASK-LOCAL-" + Date.now();
    const envelope = {
      envelope_version: "1.0.0",
      task_id: id,
      task_type: "seta.docs.validate",
      created_at: new Date().toISOString(),
      actor: { principal_id: "LOCAL-DEVELOPER-TEST", principal_type: "human" },
      mode: "test",
      authorization: { decision: "TEST_ONLY", scope: ["docs.validate"] },
      idempotency_key: id,
      payload: { target: "repository-documentation", operation: "validate-schema-and-links" },
      correlation_id: "AGENCE-LOCAL-CONSOLE"
    };
    const result = await api("/v1/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(envelope)
    });
    $("submit-status").textContent = "Envelope validated locally. No operation was dispatched.";
    $("submit-status").className = "status ok";
    $("task-result").textContent = JSON.stringify(result, null, 2);
    await refresh();
  } catch (error) {
    $("submit-status").textContent = error.message;
    $("submit-status").className = "status error";
  } finally {
    button.disabled = false;
  }
});
$("refresh").addEventListener("click", refresh);
refresh();
