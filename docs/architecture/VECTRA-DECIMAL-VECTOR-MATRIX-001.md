# VECTRA Decimal Vector and Matrix Operations 001

**Status:** Shape-safe decimal vector/matrix reference subset implemented on Sprint 021 branch; not merged or production-qualified.

## Scope

VECTRA is the proposed vector/tensor mathematics language. This first engine slice operates on non-empty vectors and rectangular matrices whose entries are DECIMA values. It deliberately uses exact decimal arithmetic rather than silently selecting floating point.

## Operations

- Vector and matrix construction with shape validation.
- Vector addition, scalar multiplication and dot product.
- Matrix transpose and addition.
- Matrix-vector and matrix-matrix multiplication.
- Shape queries and fail-closed dimension mismatch errors.

## Numeric behavior

All scalar operations delegate to DECIMA. Scale growth and arithmetic limits are inherited from DECIMA; no automatic precision reduction is applied. Tensor device placement, floating-point dtypes, GPU kernels, broadcasting, sparse layouts and higher-rank tensors are not implemented in this slice.

## Files

- `src/math/vectra.mjs`
- `tests/math/vectra.test.mjs`

Run `npm run validate:vectra`.

## Limitations

This is a decimal linear-algebra reference subset, not a general tensor framework, compiler, BLAS replacement or GPU implementation. It makes no performance claims.
