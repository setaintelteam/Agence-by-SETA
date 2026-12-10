# TRINE Abstract Machine v1 — Executable Core

**Component:** `TRINE-TAM-EXEC-001`  
**Status:** Native object-instruction interpreter prototype  
**Word width:** 27 balanced-ternary trits  
**Register count:** Explicit constructor configuration

## Scope

This increment composes the bounded TAM register file and the 27-trit reference arithmetic engine into a deterministic instruction interpreter. It defines an object-level instruction contract for executable tests. It does **not** define a binary/packed instruction encoding or claim a complete TRINE compiler/runtime.

## Constructor

`createTAMMachine({ registerCount, program })`

- `registerCount` is required and must be a positive integer.
- `program` is a required array of instruction objects.
- Every instruction and register reference is validated before execution begins.
- All registers initialize to balanced-ternary zero.

## v1 object opcodes

| Opcode | Required fields | Semantics |
|---|---|---|
| `LOAD` | `dst, value` | Store a BigInt or canonical balanced-ternary value |
| `MOV` | `dst, src` | Copy one register |
| `ADD` | `dst, left, right` | Signed 27-trit addition |
| `SUB` | `dst, left, right` | Signed 27-trit subtraction |
| `MUL` | `dst, left, right` | Signed 27-trit multiplication |
| `DIV` | `dst, left, right` | Division truncating toward zero |
| `NEG` | `dst, src` | Signed 27-trit negation |
| `CMP` | `left, right` | Update relational flags, no destination write |
| `HALT` | none | Stop execution |

## Machine state

The state snapshot exposes the zero-based program counter, executed instruction count, halt state, condition flags, canonical register contents, and immutable execution trace.

Arithmetic flags are `zero`, `negative`, and `positive`. CMP additionally sets `less_than`, `equal_to`, and `greater_than`. Non-comparison instructions clear the relational flags.

## Execution and faults

- `step()` executes at most one instruction.
- `run({ maxSteps })` runs until HALT, end of program, or a deterministic step limit (default 10,000).
- Invalid opcodes and invalid register references are rejected at machine construction.
- Arithmetic faults such as division by zero or signed overflow throw before the destination write, PC increment, or step count update. The faulting instruction remains current for inspection/recovery by the caller.
- There are no branch, jump, memory, call, interrupt, or I/O instructions in this increment.

## Architecture boundary

The object-instruction set is a proposed v1 executable contract, not an already-agreed binary ISA. TAM architectural register count, register naming/reservations, packed instruction encoding, memory model, branching, and calling convention remain open for explicit specification. No physical hardware, FPGA, CPU, or GPU execution is claimed.
