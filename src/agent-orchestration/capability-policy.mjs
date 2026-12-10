import { validateAgentTask } from "./policy.mjs";

const OPERATIONS = Object.freeze({
  read: { capability:"read", modes:["simulation","test","read_only","propose"], sideEffect:false },
  propose: { capability:"propose", modes:["simulation","test","propose"], sideEffect:false },
  write_branch: { capability:"write_branch", modes:[], sideEffect:true },
  external_write: { capability:"external_write", modes:[], sideEffect:true },
  production_dispatch: { capability:"production_dispatch", modes:[], sideEffect:true },
  make_activate: { capability:"make_activate", modes:[], sideEffect:true },
  paid_usage: { capability:"paid_usage", modes:[], sideEffect:true },
  physical_gpu: { capability:"physical_gpu", modes:[], sideEffect:true }
});

export function evaluateCapability({ task, operation, grants = [], environment = {} }) {
  const validation = validateAgentTask(task);
  if (!validation.valid) return { allowed:false, code:"TASK_INVALID", reasons:validation.errors };
  const rule = OPERATIONS[operation];
  if (!rule) return { allowed:false, code:"OPERATION_UNKNOWN", reasons:["operation_not_registered"] };
  if (!rule.modes.includes(task.execution_mode)) return { allowed:false, code:"MODE_DENIED", reasons:["execution_mode_not_permitted"] };
  if (!task.requested_capabilities.includes(rule.capability) || !grants.includes(rule.capability)) {
    return { allowed:false, code:"CAPABILITY_NOT_GRANTED", reasons:["task_and_host_grant_required"] };
  }
  if (rule.sideEffect) {
    const enabled = environment[operation] === true;
    if (!enabled) return { allowed:false, code:"SIDE_EFFECT_DISABLED", reasons:["explicit_host_enablement_required"] };
    return { allowed:false, code:"RELEASE_GATE_REQUIRED", reasons:["operation_requires_separate_release_and_approval"] };
  }
  return { allowed:true, code:"ALLOW_SCOPED_NON_SIDE_EFFECT", reasons:[] };
}

export function listRegisteredOperations() {
  return Object.entries(OPERATIONS).map(([id, rule]) => ({ id, ...rule, modes:[...rule.modes] }));
}
