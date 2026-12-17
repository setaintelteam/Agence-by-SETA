# SAvGPU-ISA-001 — CPU Reference Arithmetic Instruction Set

**Version:** 0.1.0-draft. **Maturity:** L3 reference source committed; execution validation pending.

## Machine model

A deterministic software interpreter running on a host CPU. It uses a fixed register bank of BigInt values. Constants are canonical signed base-10 strings to avoid JSON/JavaScript number precision loss.

## Implemented instruction set

| Opcode | Operands | Semantics |
|---|---|---|
| CONST | dst, value | Load canonical integer string |
| ADD | dst, a, b | Exact integer addition |
| SUB | dst, a, b | Exact integer subtraction |
| MUL | dst, a, b | Exact integer multiplication |
| DIV_TRUNC | dst, a, b | Signed division truncating toward zero |
| NEG | dst, a | Exact negation |
| HALT | none | End program |

Uninitialized registers are zero. The output register is selected by the host. Programs must terminate with HALT and may not contain instructions after it. Every opcode has an exact operand-key set; missing or extra fields are rejected. Constants reject noncanonical forms such as leading zeros and negative zero.

## Resource bounds

Defaults: 10,000 instructions, 256 registers and 4,096 bits per integer. Limits may be lowered but not raised above implementation ceilings. Overflow is rejected, never silently wrapped.

## Errors

Invalid register, malformed constant, division by zero, bit-width overflow, unknown opcode, missing HALT, post-HALT instruction or invalid quota fail closed.

## Security

No eval, dynamic imports, native code generation, file/network access, arbitrary callbacks or instruction-defined host actions. Programs are data interpreted by an allowlisted switch.

## Telemetry

Output reports value, register snapshot, instruction count, backend identity and ISA version. No GPU utilization, FLOPS or physical parallelism is claimed.

## Future extensions (not implemented)

Balanced-ternary opcodes, fixed-point, vector/tensor operations, FFT, memory pages, queues, checkpoints and asynchronous scheduling each require separate bounds and tests.
