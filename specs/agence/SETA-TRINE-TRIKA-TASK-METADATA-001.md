# SETA TRINE / TRIKA Task Metadata Contract 001

Version: 1.0.0  
Purpose: Carry versioned domain metadata in Agence task envelopes without claiming a compiler or arithmetic runtime exists.

## TRINE metadata

- version: 1.0.0
- encoding: balanced-ternary
- digits: a non-empty string containing only -, 0, and +. Multi-digit canonical values may not begin with zero.

The validator preserves digits as a string. It does not convert, evaluate, or claim to execute TRINE arithmetic.

## TRIKA metadata

- version: 1.0.0
- law: totality, purity, or isolation
- visibility: pub, int, or sec, corresponding to public, internal, and secret scopes.

This is metadata validation only. It is not a security boundary, access-control system, ownership checker, or TRIKA compiler.

## Example

```json
{
  "trine": { "version": "1.0.0", "encoding": "balanced-ternary", "digits": "-0+" },
  "trika": { "version": "1.0.0", "law": "isolation", "visibility": "sec" }
}
```

## Qualification

Five metadata tests and six recovery authorization tests are authored. They require execution in Node.js >=20. No test pass is claimed until a runner reports results.
