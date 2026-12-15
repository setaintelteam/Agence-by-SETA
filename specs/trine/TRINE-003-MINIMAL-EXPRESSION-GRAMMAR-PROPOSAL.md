# TRINE-003 — Minimal Integer Expression Grammar Proposal

**Status:** Experimental subset; review required  
**Scope:** Balanced-ternary integer literals, unary signs, parentheses and integer arithmetic  
**Not included:** declarations, variables, functions, types, fixed-point literals, K3 expressions, modules, TAM opcodes, imports or macros

## 1. Lexical decisions

The literal payload is canonical balanced ternary: -, 0, +; most-significant trit first; zero is exactly 0; no leading zero trit.

The source spelling wraps the payload to distinguish it from arithmetic operators:

- bt"+-" represents the integer 2.
- bt"-+" represents the integer −2.
- bt"0" represents zero.

Whitespace is permitted between tokens, not inside a literal. Source is UTF-8. The subset rejects all unrecognized characters and trailing tokens.

## 2. EBNF

~~~ebnf
source          = whitespace, expression, whitespace, EOF ;
expression      = additive ;
additive        = multiplicative, { ( "+" | "-" ), multiplicative } ;
multiplicative  = unary, { ( "*" | "/" ), unary } ;
unary           = [ "+" | "-" ], primary ;
primary         = balanced_literal | "(", whitespace, expression, whitespace, ")" ;
balanced_literal = "bt", '"', trit_sequence, '"' ;
trit_sequence    = "0" | nonzero_trit, { trit } ;
nonzero_trit     = "+" | "-" ;
trit             = "+" | "-" | "0" ;
whitespace       = { " " | "\t" | "\r" | "\n" } ;
~~~

The grammar is intentionally narrow. The implementation uses a precedence parser equivalent to this grammar.

## 3. Operator semantics

| Operator | Meaning | Precedence | Associativity |
|---|---|---:|---|
| Unary + | Identity | 30 | Prefix |
| Unary - | Negation | 30 | Prefix |
| * | Exact integer multiplication | 20 | Left |
| / | Integer division, truncating toward zero | 20 | Left |
| + | Exact integer addition | 10 | Left |
| - | Exact integer subtraction | 10 | Left |

Parentheses override precedence. The expression subset uses unbounded mathematical integer arithmetic in the reference evaluator; conversion to a 27-trit TAM word is a separate checked operation. Division by zero is a typed arithmetic fault.

## 4. Reference implementation

- Parser: src/trine/expression-parser.mjs.
- Arithmetic primitives: src/trine/proposed-reference.mjs.
- Tests: tests/trine-trika-conformance.test.mjs.

The parser returns an AST and exposes a separate evaluator. It does not compile to TAM instructions, perform type checking, enforce TRIKA effects, or execute arbitrary host operations.

## 5. Acceptance tests

- Literal parsing and canonical rejection.
- Unary plus/minus.
- Multiplication/division precedence over addition/subtraction.
- Left associativity and parenthesis handling.
- Trailing token and unterminated literal rejection.
- Division-by-zero rejection.
- Exact arithmetic and explicit separation from TAM word overflow.

## 6. Next grammar work

1. Ratify source literal spelling and operator semantics.
2. Define typed declarations, function signatures and explicit conversion syntax.
3. Define K3 expressions and whether logical operators short-circuit.
4. Define fix<18,9> literal and operation syntax.
5. Define source modules, imports, visibility and version directives.
6. Define parser diagnostics and source-span conventions.
7. Define IR lowering and TAM instruction mapping.

**Maturity boundary:** this is an experimental parser for one expression subset. It is not a complete TRINE language implementation.
