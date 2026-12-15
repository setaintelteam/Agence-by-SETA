// Experimental parser/evaluator for the bounded TRINE integer-expression subset.
// Grammar is documented in TRINE-003. This is not a full TRINE compiler.
import { decodeBalancedTernary, divideInteger } from "./proposed-reference.mjs";

const PRECEDENCE = { "+": 10, "-": 10, "*": 20, "/": 20 };

function tokenize(source) {
  if (typeof source !== "string") throw new TypeError("TRINE source must be a string");
  const tokens = [];
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) { index += 1; continue; }
    if (source.startsWith('bt"', index)) {
      const start = index;
      const end = source.indexOf('"', index + 3);
      if (end < 0) throw new SyntaxError("unterminated balanced-ternary literal");
      const literal = source.slice(index + 3, end);
      tokens.push({ type: "literal", literal, start });
      index = end + 1;
      continue;
    }
    if ("+-*/()".includes(char)) {
      tokens.push({ type: char, start: index });
      index += 1;
      continue;
    }
    throw new SyntaxError(`unexpected character at offset ${index}`);
  }
  tokens.push({ type: "eof", start: source.length });
  return tokens;
}

export function parseTrineExpression(source) {
  const tokens = tokenize(source);
  let cursor = 0;
  const peek = () => tokens[cursor];
  const consume = (type) => {
    if (peek().type !== type) throw new SyntaxError(`expected ${type} at offset ${peek().start}`);
    return tokens[cursor++];
  };

  function parsePrefix() {
    if (peek().type === "+" || peek().type === "-") {
      const operator = tokens[cursor++].type;
      return { kind: "unary", operator, operand: parseExpression(30) };
    }
    if (peek().type === "literal") {
      const token = tokens[cursor++];
      const value = decodeBalancedTernary(token.literal);
      return { kind: "integer_literal", literal: token.literal, value };
    }
    if (peek().type === "(") {
      consume("(");
      const expression = parseExpression(0);
      consume(")");
      return expression;
    }
    throw new SyntaxError(`expected expression at offset ${peek().start}`);
  }

  function parseExpression(minPrecedence) {
    let left = parsePrefix();
    while (Object.hasOwn(PRECEDENCE, peek().type) && PRECEDENCE[peek().type] >= minPrecedence) {
      const operator = tokens[cursor++].type;
      const precedence = PRECEDENCE[operator];
      const right = parseExpression(precedence + 1);
      left = { kind: "binary", operator, left, right };
    }
    return left;
  }

  const ast = parseExpression(0);
  consume("eof");
  return ast;
}

export function evaluateTrineExpression(ast) {
  if (!ast || typeof ast !== "object") throw new TypeError("TRINE AST node required");
  if (ast.kind === "integer_literal") return ast.value;
  if (ast.kind === "unary") {
    const value = evaluateTrineExpression(ast.operand);
    return ast.operator === "-" ? -value : value;
  }
  if (ast.kind === "binary") {
    const left = evaluateTrineExpression(ast.left);
    const right = evaluateTrineExpression(ast.right);
    if (ast.operator === "+") return left + right;
    if (ast.operator === "-") return left - right;
    if (ast.operator === "*") return left * right;
    if (ast.operator === "/") return divideInteger(left, right).quotient;
  }
  throw new TypeError("unsupported TRINE AST node");
}

export function evaluateTrineSource(source) {
  return evaluateTrineExpression(parseTrineExpression(source));
}
