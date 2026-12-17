# RALM Parameter Space 001 — Addressing, Generation and Capacity Accounting

**Status:** L1 specification proposal.  
**Version:** 0.1.0-draft.

## 1. Purpose

Define an honest accounting model for SETA RALM-XT's trillion-scale ambition. The architecture targets one trillion addressable parameter/state positions without asserting one trillion independently stored or trained weights.

## 2. Disjoint accounting categories

For a versioned address-space partition:

`N_addressable = N_stored + N_generated + N_dynamic`

- **Stored trainable parameters:** explicit learned coefficients stored in a model checkpoint and eligible for governed training updates.
- **Generated value positions:** addresses whose values are computed on demand by a deterministic generator using compact learned coefficients and address metadata.
- **Dynamic state positions:** task-, session-, simulation- or agent-scoped transient values.
- **Active working set:** the subset actually materialized or accessed during a workload; it is a subset of the addressable space, not an additional category.

The three categories must be disjoint for this accounting identity. If an implementation uses overlapping address classes, it must publish a different accounting rule and must not use this schema's sum invariant.

## 3. What addressability does not mean

An addressable position does not necessarily have a stored value, independent degree of freedom, training gradient, or persistent memory allocation. A procedural generator may map many addresses to values constrained by a much smaller learned parameter set. Therefore:
- never report address count as stored model size;
- never report generated values as independently trained weights;
- report generator parameter count separately;
- report the active working set and actual memory footprint;
- measure generalization and effective capacity experimentally.

## 4. Address derivation

A future implementation must define a deterministic, versioned address function over:
- namespace and model revision;
- subsystem and tensor/field identifier;
- index tuple or semantic key;
- generator version;
- optional seeded task context.

Canonicalization, hash choice, collision behavior, key rotation, migration and backward compatibility must be specified before addresses are persisted. Collision detection or a collision-resistant addressing strategy is mandatory. Do not allow model-generated arbitrary strings to allocate unbounded address space.

## 5. Value generation

A generated value function may be written abstractly as:

`v = G(theta, address, context, generator_version)`

where `theta` is the compact parameter set. The implementation must document whether `G` is deterministic, differentiable, trainable, quantized, cached or context-dependent. Context-dependent values must be scoped and must not be silently persisted as model weights.

## 6. Updates and lifecycle

- Stored-weight updates create a new immutable model revision.
- Generator changes create a new generator version and migration record.
- Dynamic state has a declared scope, expiry and deletion policy.
- Cache entries are disposable and reconstructible.
- Address reservations require quotas and tenant isolation.
- Rollback restores a prior model/generator version and compatible state snapshot.

## 7. Required metrics

Every benchmark or model card reports:
- stored trainable parameter count;
- non-trainable stored coefficient count;
- generator parameter count;
- total addressable positions;
- generated positions addressable and generated during the run;
- dynamic state positions allocated;
- active working-set positions;
- checkpoint size and peak memory;
- cache hit rate;
- compute operations and CPU time;
- workload, hardware and runtime identity.

## 8. Trillion concept fixture

The repository fixture uses a synthetic disjoint partition:
- stored trainable parameters: 1,000,000,000;
- generated positions: 900,000,000,000;
- dynamic state positions: 99,000,000,000;
- total addressable positions: 1,000,000,000,000.

These are illustrative accounting values, not an instantiated model. They do not assert training, memory allocation or benchmark capability.

## 9. Acceptance

- Schema validates count strings without JavaScript safe-integer truncation.
- Validator uses arbitrary-precision integer arithmetic for totals.
- Sum and active-working-set invariants pass.
- Invalid or misleading independent-weight-equivalence claims fail.
- Versioning and address derivation are deterministic.
- Resource quotas prevent unbounded materialization.
- User-facing metrics always distinguish addressable from trained/stored.
