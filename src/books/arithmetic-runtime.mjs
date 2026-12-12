const OPERATIONS = new Set(["add", "subtract", "multiply", "divide", "percent_of", "min", "max"]);
const MAX_DEPTH = 32;
const MAX_NODES = 256;

function fail(message, code = "INVALID_WORKSHEET") {
  const error = new Error(message);
  error.code = code;
  throw error;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertKeys(value, allowed, required, label) {
  if (!isRecord(value)) fail(`${label} must be an object`);
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) fail(`${label} contains unsupported field: ${key}`);
  }
  for (const key of required) {
    if (!(key in value)) fail(`${label} is missing required field: ${key}`);
  }
}

function inspectExpression(expression, inputNames, depth, counter) {
  if (depth > MAX_DEPTH) fail("Expression exceeds maximum depth", "RESOURCE_LIMIT");
  counter.count += 1;
  if (counter.count > MAX_NODES) fail("Expression exceeds maximum node count", "RESOURCE_LIMIT");

  if (isRecord(expression) && Object.keys(expression).length === 1 && typeof expression.input === "string") {
    if (!inputNames.has(expression.input)) fail(`Unknown input reference: ${expression.input}`);
    return;
  }
  if (isRecord(expression) && Object.keys(expression).length === 1 && typeof expression.value === "number") {
    if (!Number.isFinite(expression.value)) fail("Constant must be finite");
    return;
  }
  assertKeys(expression, ["op", "args"], ["op", "args"], "Expression");
  if (!OPERATIONS.has(expression.op)) fail(`Unsupported operation: ${expression.op}`);
  if (!Array.isArray(expression.args) || expression.args.length < 2 || expression.args.length > 32) {
    fail("Operation args must contain 2 to 32 expressions");
  }
  if (["subtract", "divide", "percent_of"].includes(expression.op) && expression.args.length !== 2) {
    fail(`${expression.op} requires exactly two arguments`);
  }
  for (const child of expression.args) inspectExpression(child, inputNames, depth + 1, counter);
}

export function validateWorksheet(worksheet) {
  assertKeys(
    worksheet,
    ["schema_version", "worksheet_id", "version", "title", "mode", "description", "inputs", "expression", "output"],
    ["schema_version", "worksheet_id", "version", "title", "mode", "inputs", "expression", "output"],
    "Worksheet"
  );
  if (worksheet.schema_version !== "1.0.0" || worksheet.mode !== "offline_deterministic") {
    fail("Unsupported worksheet schema version or execution mode");
  }
  if (typeof worksheet.worksheet_id !== "string" || !/^[a-z0-9][a-z0-9._-]{2,99}$/.test(worksheet.worksheet_id)) {
    fail("worksheet_id is invalid");
  }
  if (typeof worksheet.version !== "string" || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(worksheet.version)) {
    fail("Worksheet version must be semantic version x.y.z");
  }
  if (typeof worksheet.title !== "string" || worksheet.title.length < 1 || worksheet.title.length > 160) {
    fail("Worksheet title is invalid");
  }
  if (!Array.isArray(worksheet.inputs) || worksheet.inputs.length < 1 || worksheet.inputs.length > 64) {
    fail("Worksheet must declare 1 to 64 inputs");
  }
  const inputNames = new Set();
  for (const input of worksheet.inputs) {
    assertKeys(input, ["name", "type", "minimum", "maximum", "unit", "description"], ["name", "type"], "Input");
    if (typeof input.name !== "string" || !/^[a-z][a-z0-9_]{0,63}$/.test(input.name) || inputNames.has(input.name)) {
      fail("Input names must be unique valid identifiers");
    }
    if (input.type !== "number") fail(`Unsupported input type for ${input.name}`);
    if (input.minimum !== undefined && !Number.isFinite(input.minimum)) fail(`Invalid minimum for ${input.name}`);
    if (input.maximum !== undefined && !Number.isFinite(input.maximum)) fail(`Invalid maximum for ${input.name}`);
    if (input.minimum !== undefined && input.maximum !== undefined && input.minimum > input.maximum) {
      fail(`Minimum exceeds maximum for ${input.name}`);
    }
    inputNames.add(input.name);
  }
  assertKeys(worksheet.output, ["name", "unit", "precision"], ["name", "precision"], "Output");
  if (typeof worksheet.output.name !== "string" || worksheet.output.name.length < 1 ||
      !Number.isInteger(worksheet.output.precision) || worksheet.output.precision < 0 || worksheet.output.precision > 12) {
    fail("Output name or precision is invalid");
  }
  inspectExpression(worksheet.expression, inputNames, 0, { count: 0 });
  return { valid: true, worksheet_id: worksheet.worksheet_id, version: worksheet.version };
}

function evaluate(expression, inputs) {
  if ("input" in expression) return inputs[expression.input];
  if ("value" in expression) return expression.value;
  const values = expression.args.map((arg) => evaluate(arg, inputs));
  let result;
  switch (expression.op) {
    case "add": result = values.reduce((a, b) => a + b, 0); break;
    case "subtract": result = values[0] - values[1]; break;
    case "multiply": result = values.reduce((a, b) => a * b, 1); break;
    case "divide":
      if (values[1] === 0) fail("Division by zero", "DIVISION_BY_ZERO");
      result = values[0] / values[1];
      break;
    case "percent_of":
      if (values[1] === 0) fail("Percentage denominator cannot be zero", "DIVISION_BY_ZERO");
      result = (values[0] / values[1]) * 100;
      break;
    case "min": result = Math.min(...values); break;
    case "max": result = Math.max(...values); break;
    default: fail("Unsupported operation");
  }
  if (!Number.isFinite(result)) fail("Arithmetic result is not finite", "NON_FINITE_RESULT");
  return result;
}

export function runWorksheet(worksheet, suppliedInputs) {
  validateWorksheet(worksheet);
  if (!isRecord(suppliedInputs)) fail("Inputs must be supplied as an object");
  const declared = new Map(worksheet.inputs.map((item) => [item.name, item]));
  for (const name of Object.keys(suppliedInputs)) {
    if (!declared.has(name)) fail(`Undeclared input supplied: ${name}`, "UNKNOWN_INPUT");
  }
  const normalized = {};
  for (const [name, definition] of declared) {
    const value = suppliedInputs[name];
    if (typeof value !== "number" || !Number.isFinite(value)) fail(`Input ${name} must be a finite number`, "INVALID_INPUT");
    if (definition.minimum !== undefined && value < definition.minimum) fail(`Input ${name} is below its minimum`, "INPUT_OUT_OF_RANGE");
    if (definition.maximum !== undefined && value > definition.maximum) fail(`Input ${name} exceeds its maximum`, "INPUT_OUT_OF_RANGE");
    normalized[name] = value;
  }
  const raw = evaluate(worksheet.expression, normalized);
  const factor = 10 ** worksheet.output.precision;
  const rounded = Math.round((raw + Math.sign(raw) * Number.EPSILON) * factor) / factor;
  const value = Object.is(rounded, -0) ? 0 : rounded;
  if (!Number.isFinite(value)) fail("Rounded result is not finite", "NON_FINITE_RESULT");
  return {
    status: "computed_offline",
    deterministic: true,
    worksheet_id: worksheet.worksheet_id,
    worksheet_version: worksheet.version,
    output_name: worksheet.output.name,
    value,
    unit: worksheet.output.unit ?? null,
    precision: worksheet.output.precision,
    inputs: normalized
  };
}
