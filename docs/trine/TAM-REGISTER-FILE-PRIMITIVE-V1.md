# TAM Register File Primitive v1

**Component:** `TRINE-TAM-RF-001`  
**Status:** Native reference primitive  
**Word width:** 27 balanced-ternary trits  
**Register count:** Explicit configuration; no architectural count is selected here.

## Contract

The register-file primitive stores canonical balanced-ternary words and exposes indexed read, integer read, write, clear, and immutable snapshot operations.

- Every register initializes to `0`.
- Register values are signed 27-trit TAM words.
- Writes accept either a BigInt or a canonical balanced-ternary string.
- Writes normalize values to canonical balanced-ternary notation.
- Values outside the signed 27-trit range are rejected.
- Invalid register indices are rejected with `TAM_REGISTER_INDEX`.
- No register is implicitly reserved as a zero register, stack pointer, program counter, or status register.

## API

`createTAMRegisterFile({ registerCount })`

The caller must provide a positive integer register count. This avoids silently inventing the TAM architectural register count while allowing tests and future machine profiles to instantiate a bank.

Returned methods:
- `read(index)` — canonical balanced-ternary string.
- `readInteger(index)` — BigInt value.
- `write(index, value)` — validate, canonicalize, store, and return the canonical value.
- `clear(index)` — set one register to zero.
- `snapshot()` — frozen copy of the current register contents.

## Scope boundary

This is a storage primitive only. It does not define instruction encoding, register naming, reserved registers, memory addressing, program-counter behavior, execution cycles, interrupts, or a complete TAM runtime. Those architectural decisions remain open under `TRINE-001`.

## Verification

Tests cover initialization, independent storage, canonicalization, signed word boundaries, invalid values, index bounds, clearing, and snapshot isolation. CI must execute the test suite before the primitive is described as CI-verified.
