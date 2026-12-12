const COMMANDS = new Set([
  "OPEN", "FIND", "PULL", "CALC", "COMPARE", "LINK",
  "VERIFY", "PUSH", "REPORT", "EXPORT"
]);

function tokenize(input) {
  const tokens = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = pattern.exec(input)) !== null) {
    tokens.push(match[1] ?? match[2] ?? match[3]);
  }
  return tokens;
}

function parseAssignments(tokens) {
  const values = {};
  for (const token of tokens) {
    const split = token.indexOf("=");
    if (split < 1) {
      throw new Error(`Expected key=value, received: ${token}`);
    }
    const key = token.slice(0, split);
    const value = token.slice(split + 1);
    if (!/^[a-z][a-z0-9_]*$/i.test(key) || value.length === 0) {
      throw new Error(`Invalid assignment: ${token}`);
    }
    if (Object.hasOwn(values, key)) {
      throw new Error(`Duplicate field: ${key}`);
    }
    values[key] = value;
  }
  return values;
}

function parseNumber(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`Field ${name} must be a finite number`);
  }
  return number;
}

function requireFields(args, fields) {
  for (const field of fields) {
    if (!Object.hasOwn(args, field)) {
      throw new Error(`Missing required field: ${field}`);
    }
  }
}

function compatibleUnits(args, fields) {
  const units = fields.map((field) => args[`${field}_unit`] ?? "");
  if (units.some((unit) => unit !== units[0])) {
    throw new Error("Incompatible or missing unit declarations");
  }
  return units[0];
}

/**
 * Parse the compact ARK command language into a typed, non-executing command.
 * This function performs no I/O, network access, persistence or authorization.
 */
export function parseBookCommand(input) {
  if (typeof input !== "string" || input.trim().length === 0) {
    throw new Error("Command must be a non-empty string");
  }

  const tokens = tokenize(input.trim());
  const command = tokens.shift()?.toUpperCase();
  if (!COMMANDS.has(command)) {
    throw new Error(`Unsupported command: ${command ?? "(empty)"}`);
  }

  if (command === "FIND") {
    if (tokens.length === 0) throw new Error("FIND requires a search phrase");
    return { command, query: tokens.join(" ") };
  }

  if (command === "COMPARE") {
    if (tokens.length !== 2) throw new Error("COMPARE requires exactly two record IDs");
    return { command, left_id: tokens[0], right_id: tokens[1] };
  }

  if (["OPEN", "PULL", "LINK", "VERIFY"].includes(command)) {
    if (tokens.length !== 1) throw new Error(`${command} requires exactly one identifier`);
    return { command, target_id: tokens[0] };
  }

  if (command === "CALC") {
    const operation = tokens.shift()?.toUpperCase();
    const allowed = new Set(["ADD", "SUBTRACT", "MULTIPLY", "DIVIDE", "DELTA", "RATE", "BALANCE"]);
    if (!allowed.has(operation)) throw new Error("Unsupported or missing arithmetic operation");
    return { command, operation, args: parseAssignments(tokens) };
  }

  if (command === "PUSH") {
    const record_type = tokens.shift()?.toLowerCase();
    if (!record_type) throw new Error("PUSH requires a record type");
    return {
      command,
      action: "create_draft_only",
      record_type,
      fields: parseAssignments(tokens)
    };
  }

  if (command === "REPORT" || command === "EXPORT") {
    const target_id = tokens.shift();
    if (!target_id) throw new Error(`${command} requires a book or record ID`);
    return { command, target_id, options: parseAssignments(tokens) };
  }

  throw new Error("Command parser reached an unsupported state");
}

/**
 * Run only the allow-listed arithmetic operations. No eval or dynamic code.
 * Units are optional for purely illustrative arithmetic; if supplied for
 * additive operations, all participating units must be explicitly identical.
 */
export function runArithmetic(operation, rawArgs) {
  const op = String(operation).toUpperCase();
  const args = rawArgs ?? {};
  const binary = ["ADD", "SUBTRACT", "DELTA"];
  let result;
  let unit = "";

  if (binary.includes(op)) {
    requireFields(args, op === "DELTA" ? ["current", "baseline"] : ["a", "b"]);
    const fields = op === "DELTA" ? ["current", "baseline"] : ["a", "b"];
    const values = fields.map((field) => parseNumber(args[field], field));
    const declared = fields.map((field) => args[`${field}_unit`]);
    if (declared.some((value) => value !== undefined)) {
      unit = compatibleUnits(args, fields);
    }
    result = op === "ADD" ? values[0] + values[1] : values[0] - values[1];
  } else if (op === "MULTIPLY" || op === "DIVIDE") {
    requireFields(args, ["a", "b"]);
    const a = parseNumber(args.a, "a");
    const b = parseNumber(args.b, "b");
    if (op === "DIVIDE" && b === 0) throw new Error("Division by zero is not permitted");
    result = op === "MULTIPLY" ? a * b : a / b;
    const ua = args.a_unit ?? "";
    const ub = args.b_unit ?? "";
    unit = op === "MULTIPLY" ? [ua, ub].filter(Boolean).join("*") : [ua, ub].filter(Boolean).join("/");
  } else if (op === "RATE") {
    requireFields(args, ["change", "duration"]);
    const change = parseNumber(args.change, "change");
    const duration = parseNumber(args.duration, "duration");
    if (duration <= 0) throw new Error("Duration must be greater than zero");
    result = change / duration;
    unit = [args.change_unit ?? "", args.duration_unit ?? ""].filter(Boolean).join("/");
  } else if (op === "BALANCE") {
    requireFields(args, ["start", "in", "out"]);
    unit = compatibleUnits(args, ["start", "in", "out"]);
    result = parseNumber(args.start, "start")
      + parseNumber(args.in, "in")
      - parseNumber(args.out, "out");
  } else {
    throw new Error(`Unsupported arithmetic operation: ${op}`);
  }

  if (!Number.isFinite(result)) throw new Error("Calculation did not produce a finite result");
  return { operation: op, result, unit, status: "calculated_not_biologically_validated" };
}
