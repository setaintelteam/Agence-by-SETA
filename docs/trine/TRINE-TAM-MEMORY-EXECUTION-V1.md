# TRINE TAM Memory + Execution v1

**Status:** Implemented reference prototype  
**Scope:** Fixed-capacity word memory, load/store instructions, and JSON-safe machine checkpoints.

## 1. Architectural boundary

TAM v1 continues to use signed 27-trit words. The implementation does not prescribe a register count or memory capacity: callers provide `registerCount` and `memorySize` when creating a machine. A machine created without memory (`memorySize: 0`, the default) cannot contain memory instructions.

This is an object-instruction interpreter contract. It is not a packed/binary instruction encoding, physical memory controller, virtual-memory manager, or claim of hardware execution.

## 2. Memory primitive

`createTAMMemory({ wordCount })` creates a fixed-capacity, zero-initialized memory bank. Each address stores exactly one canonical signed 27-trit word. Addresses are non-negative safe integers in the half-open range `[0, wordCount)`.

Supported operations:
- `read(address)` returns the canonical balanced-ternary word.
- `readInteger(address)` returns its BigInt value.
- `write(address, value)` stores a BigInt or canonical balanced-ternary string after word-range validation.
- `clear(address)` resets a word to zero.
- `snapshot()` returns an immutable array copy.

Out-of-range addresses fail with `TAM_MEMORY_ADDRESS`. Values outside the signed 27-trit range fail with the existing word-overflow error. A failed write leaves the target unchanged.

## 3. Added instructions

| Opcode | Operand contract | Effect |
|---|---|---|
| `LD` | `{ op: "LD", dst, address }` | Copy memory word at address into destination register. |
| `ST` | `{ op: "ST", src, address }` | Copy source register into memory at address. |

Both instructions validate register and memory references before execution. There is no indirect addressing, indexing mode, memory-mapped I/O, paging, or access-control model in this increment.

## 4. Checkpoints

A machine exposes:
- `serialize()`: returns a JSON string tagged `TAM_STATE_V1`.
- `restore(serialized)`: validates and restores a checkpoint into a machine created with the same register count, memory size, and program.

The checkpoint contains the program identity, PC, step count, halt state, flags, register words, memory words, and execution trace. Program mismatch is rejected with `TAM_STATE_MISMATCH`. Word and trace validation occurs before state mutation so malformed checkpoints do not partially restore a machine.

Checkpoint compatibility is versioned by the format tag; no cross-version migration is promised.

## 5. Explicit non-goals

This increment does not define branches, jumps, call/return, interrupts, privilege levels, stack conventions, memory protection, concurrency, cache behavior, device I/O, an assembler, a binary encoding, or a physical/virtual hardware implementation. Those require separately versioned decisions.

## 6. Validation

Automated tests cover fixed capacity and zero initialization, canonical word storage, invalid addresses and overflow, LD/ST round trips, explicit memory sizing, checkpoint round trips, program mismatch, and rejection of malformed checkpoint words without partial mutation.
