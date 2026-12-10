const EXECUTION_CLASSES = new Set(["unknown", "simulation", "virtual", "physical"]);

function issue(errors, code, path, message) {
  errors.push({ code, path, message });
}

export function validateSwarmPlan(plan, policy = {}) {
  const errors = [];
  const limits = {
    maxDepth: policy.maxDepth ?? 4,
    maxChildrenPerNode: policy.maxChildrenPerNode ?? 8,
    maxNodes: policy.maxNodes ?? 32,
    maxRetries: policy.maxRetries ?? 2,
    maxBudgetUnits: policy.maxBudgetUnits ?? 100,
  };

  if (!plan || typeof plan !== "object" || Array.isArray(plan)) {
    return { valid: false, errors: [{ code: "invalid_plan", path: "$", message: "Plan must be an object." }] };
  }
  if (plan.schema_version !== "1.0.0") issue(errors, "unsupported_version", "$.schema_version", "Expected swarm plan version 1.0.0.");
  if (typeof plan.swarm_id !== "string" || !plan.swarm_id.trim()) issue(errors, "invalid_swarm_id", "$.swarm_id", "A non-empty swarm_id is required.");
  if (typeof plan.root_trace_id !== "string" || !plan.root_trace_id.trim()) issue(errors, "invalid_root_trace", "$.root_trace_id", "A non-empty root_trace_id is required.");
  if (plan.dispatch_authorized !== false) issue(errors, "dispatch_forbidden", "$.dispatch_authorized", "A plan is not dispatch authority; dispatch_authorized must be false.");

  const classification = plan.execution_classification;
  if (!classification || classification.version !== "1.0.0" || !EXECUTION_CLASSES.has(classification.class)) {
    issue(errors, "invalid_execution_classification", "$.execution_classification", "A supported version 1.0.0 execution classification is required.");
  } else if (classification.class !== "simulation") {
    issue(errors, "non_simulation_plan_denied", "$.execution_classification.class", "This planner accepts simulation plans only.");
  }

  const configured = plan.limits;
  if (!configured || typeof configured !== "object") {
    issue(errors, "invalid_limits", "$.limits", "Explicit finite limits are required.");
  } else {
    for (const [key, minimum, maximum] of [["max_depth", 1, limits.maxDepth], ["max_children_per_node", 1, limits.maxChildrenPerNode], ["max_nodes", 1, limits.maxNodes], ["max_retries", 0, limits.maxRetries]]) {
      if (!Number.isInteger(configured[key]) || configured[key] < minimum || configured[key] > maximum) {
        issue(errors, "limit_out_of_policy", `$.limits.${key}`, `Limit must be an integer within policy maximum ${maximum}.`);
      }
    }
    if (!Number.isInteger(configured.budget_units) || configured.budget_units < 1 || configured.budget_units > limits.maxBudgetUnits) {
      issue(errors, "budget_out_of_policy", "$.limits.budget_units", `budget_units must be between 1 and ${limits.maxBudgetUnits}.`);
    }
  }

  if (!Array.isArray(plan.nodes) || plan.nodes.length === 0) {
    issue(errors, "empty_nodes", "$.nodes", "At least one task node is required.");
    return { valid: errors.length === 0, errors };
  }
  if (plan.nodes.length > limits.maxNodes) issue(errors, "node_limit_exceeded", "$.nodes", `Node count exceeds policy maximum ${limits.maxNodes}.`);

  const byId = new Map();
  const children = new Map();
  for (let index = 0; index < plan.nodes.length; index += 1) {
    const node = plan.nodes[index];
    const path = `$.nodes[${index}]`;
    if (!node || typeof node !== "object" || Array.isArray(node)) {
      issue(errors, "invalid_node", path, "Task node must be an object.");
      continue;
    }
    if (typeof node.task_id !== "string" || !node.task_id.trim()) {
      issue(errors, "invalid_task_id", `${path}.task_id`, "A non-empty task_id is required.");
      continue;
    }
    if (byId.has(node.task_id)) issue(errors, "duplicate_task_id", `${path}.task_id`, "Task IDs must be unique.");
    else byId.set(node.task_id, node);
    if (typeof node.agent_type_id !== "string" || !node.agent_type_id.trim()) issue(errors, "invalid_agent_type", `${path}.agent_type_id`, "An agent type is required.");
    if (typeof node.role_version !== "string" || !/^\d+\.\d+\.\d+$/.test(node.role_version)) issue(errors, "invalid_role_version", `${path}.role_version`, "A semantic role version is required.");
    if (!Array.isArray(node.depends_on) || new Set(node.depends_on).size !== node.depends_on.length) issue(errors, "invalid_dependencies", `${path}.depends_on`, "Dependencies must be a unique array.");
    if (!Array.isArray(node.capability_refs) || new Set(node.capability_refs).size !== node.capability_refs.length) issue(errors, "invalid_capabilities", `${path}.capability_refs`, "Capability references must be a unique array.");
    if (!Array.isArray(node.acceptance_criteria) || node.acceptance_criteria.length === 0) issue(errors, "missing_acceptance_criteria", `${path}.acceptance_criteria`, "At least one acceptance criterion is required.");
    if (!Number.isInteger(node.budget_units) || node.budget_units < 1) issue(errors, "invalid_node_budget", `${path}.budget_units`, "Each node requires a positive integer budget.");
    if (node.parent_task_id !== null && typeof node.parent_task_id !== "string") issue(errors, "invalid_parent", `${path}.parent_task_id`, "parent_task_id must be a task ID or null.");
    if (node.parent_task_id) children.set(node.parent_task_id, (children.get(node.parent_task_id) ?? 0) + 1);
  }

  for (const [parentId, count] of children) {
    if (!byId.has(parentId)) issue(errors, "orphan_parent", "$.nodes", `Parent task ${parentId} does not exist.`);
    if (count > limits.maxChildrenPerNode) issue(errors, "fanout_limit_exceeded", "$.nodes", `Parent ${parentId} exceeds the child fan-out limit.`);
  }

  const roots = plan.nodes.filter((node) => node && node.parent_task_id === null);
  if (roots.length !== 1) issue(errors, "invalid_root_count", "$.nodes", "Exactly one root task is required.");

  for (const [index, node] of plan.nodes.entries()) {
    if (!node || !Array.isArray(node.depends_on)) continue;
    for (const dependency of node.depends_on) {
      if (!byId.has(dependency)) issue(errors, "unknown_dependency", `$.nodes[${index}].depends_on`, `Dependency ${dependency} does not exist.`);
      if (dependency === node.task_id) issue(errors, "self_dependency", `$.nodes[${index}].depends_on`, "A task cannot depend on itself.");
    }
    if (node.parent_task_id && !byId.has(node.parent_task_id)) issue(errors, "orphan_parent", `$.nodes[${index}].parent_task_id`, "Parent task does not exist.");
  }

  const visitState = new Map();
  function visit(id) {
    const state = visitState.get(id);
    if (state === "visiting") return false;
    if (state === "visited") return true;
    visitState.set(id, "visiting");
    const node = byId.get(id);
    for (const dependency of node?.depends_on ?? []) {
      if (byId.has(dependency) && !visit(dependency)) return false;
    }
    visitState.set(id, "visited");
    return true;
  }
  for (const id of byId.keys()) {
    if (!visit(id)) {
      issue(errors, "dependency_cycle", "$.nodes", "Dependency graph must be acyclic.");
      break;
    }
  }

  function depthOf(id, seen = new Set()) {
    if (seen.has(id)) return Infinity;
    const node = byId.get(id);
    if (!node || node.parent_task_id === null) return 1;
    return 1 + depthOf(node.parent_task_id, new Set([...seen, id]));
  }
  for (const id of byId.keys()) {
    const depth = depthOf(id);
    if (depth > limits.maxDepth) {
      issue(errors, "depth_limit_exceeded", "$.nodes", `Task hierarchy exceeds maximum depth ${limits.maxDepth}.`);
      break;
    }
  }

  const aggregateBudget = plan.nodes.reduce((sum, node) => sum + (Number.isInteger(node?.budget_units) ? node.budget_units : 0), 0);
  if (aggregateBudget > (configured?.budget_units ?? 0)) issue(errors, "aggregate_budget_exceeded", "$.nodes", "Sum of node budgets exceeds the declared swarm budget.");
  return { valid: errors.length === 0, errors, summary: { nodeCount: plan.nodes.length, rootCount: roots.length, aggregateBudget } };
}
