import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const interchangeSchema = readJson("../schemas/book-interchange/1.0.0.schema.json");
const workloadSchema = readJson("../schemas/research-workload/1.0.0.schema.json");
const catalogue = readJson("../examples/arithmetic-books/catalogue-1.0.0.json");
const validateInterchange = ajv.compile(interchangeSchema);
const validateWorkload = ajv.compile(workloadSchema);
let failures = 0;

function expect(name, validator, value, shouldPass) {
  const valid = validator(value);
  if (valid !== shouldPass) {
    failures += 1;
    console.error("FAIL:", name, shouldPass ? validator.errors : "unexpectedly validated");
  } else {
    console.log("PASS:", name);
  }
}

function hasAcyclicDependencies(tasks) {
  const byId = new Map(tasks.map((task) => [task.task_id, task]));
  if (byId.size !== tasks.length) return false;
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) return false;
    if (visited.has(id)) return true;
    const task = byId.get(id);
    if (!task) return false;
    visiting.add(id);
    for (const dependency of task.depends_on) {
      if (!visit(dependency)) return false;
    }
    visiting.delete(id);
    visited.add(id);
    return true;
  }
  return [...byId.keys()].every(visit);
}

const pull = {
  protocol_version: "1.0.0",
  request_id: "req-00000001",
  operation: "PULL",
  caller_ref: "principal:test-reader",
  target_book_id: "AAR-001",
  target_book_version: "0.1.0",
  requested_capability: "book.read",
  created_at: "2026-12-12T16:00:00Z",
  payload: { record_id: "record-001" }
};
expect("valid PULL envelope", validateInterchange, pull, true);
expect("reject PUSH without idempotency key", validateInterchange, { ...pull, operation: "PUSH" }, false);
expect("reject EXECUTE without pinned version and idempotency", validateInterchange, { ...pull, operation: "EXECUTE" }, false);
expect("reject unknown interchange operation", validateInterchange, { ...pull, operation: "RUN_EVERYTHING" }, false);

const workload = {
  schema_version: "1.0.0",
  workload_id: "AAR-WORKLOAD-0001",
  domain: "general_arithmetic",
  research_question: "Validate a small deterministic arithmetic workload.",
  evidence_class: "HYPOTHESIS",
  backend_class: "classical_exact",
  limits: {
    max_tasks: 10, max_fanout: 3, max_depth: 4, max_retries: 2,
    max_wall_seconds: 60, max_memory_mb: 128, max_storage_mb: 32,
    cost_ceiling_usd: 0
  },
  reproducibility: {
    algorithm_version: "reference-1.0.0",
    dataset_refs: [],
    model_revision: null,
    parameters: { fixture: "synthetic" },
    seed_policy: "not_applicable",
    seed: null
  },
  tasks: [
    { task_id: "task-a", operation: "arithmetic.add", depends_on: [], parameters: { left: 2, right: 3 } },
    { task_id: "task-b", operation: "arithmetic.multiply", depends_on: ["task-a"], parameters: { factor: 4 } }
  ]
};
expect("valid bounded workload", validateWorkload, workload, true);
expect("reject workload above task ceiling", validateWorkload, { ...workload, limits: { ...workload.limits, max_tasks: 1000001 } }, false);
expect("reject unknown workload backend", validateWorkload, { ...workload, backend_class: "magic_quantum" }, false);
expect("reject task dependency cycle", () => hasAcyclicDependencies(workload.tasks.map((task) => ({ ...task }))), workload.tasks.map((task, index) => ({ ...task, depends_on: index === 0 ? ["task-b"] : ["task-a"] })), false);

const ids = new Set(catalogue.books.map((book) => book.book_id));
const catalogueValid = catalogue.catalogue_version === "1.0.0"
  && catalogue.books.length === 12
  && ids.size === 12
  && catalogue.books.every((book) => book.dependencies.every((dependency) => ids.has(dependency)));
if (!catalogueValid) {
  failures += 1;
  console.error("FAIL: twelve-book catalogue identity/dependency integrity");
} else {
  console.log("PASS: twelve-book catalogue identity/dependency integrity");
}

if (failures > 0) process.exit(1);
console.log("All arithmetic book contract checks passed.");
