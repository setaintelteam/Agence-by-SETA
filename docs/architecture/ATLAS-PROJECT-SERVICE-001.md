# ATLAS Project Service 001

**Status:** reference implementation and contract; local process only  
**Target:** Agence / ATLAS engineering workspace  
**Maturity:** L2 contract, L3 reference source, L4 only after CI passes on the exact sprint head

## Purpose

Provide a stable project-domain boundary for the ATLAS workspace. A project is a named, owned, workspace-scoped unit of engineering or research coordination. This contract deliberately does not equate a project record with a Git repository, cloud resource, deployment, simulation, or completed work.

## Project record

| Field | Type | Rule |
|---|---|---|
| id | string | 2–64 lowercase letters, digits, dot, underscore or hyphen |
| name | string | Required, max 120 characters |
| description | string | Required, max 2,000 characters |
| owner | string | Required display/owner reference, max 120 characters |
| workspace | string | Required workspace key, max 80 characters |
| tags | string[] | Up to 20; each max 40 characters |
| status | enum | planned, active, paused, archived |
| created_at / updated_at | ISO string | Supplied by injected clock in reference model |
| revision | integer | Starts at 1; increments on mutation |

The current owner field is metadata only. It is not a verified identity, account, membership or authorization principal.

## Operations in the reference model

- Create with strict field allowlist and bounded values.
- Read one project by validated ID.
- List with status/workspace/tag filters and bounded result count.
- Update descriptive metadata with required optimistic revision.
- Transition lifecycle with explicit allowed transition graph.
- Return defensive snapshots to prevent callers mutating stored records.

## Lifecycle

`planned → active → paused → active`  
`planned → paused`  
`planned|active|paused → archived`

Archived is terminal in version 1. No deletion or implicit unarchive operation is defined.

## Storage and trust boundaries

The current `InMemoryProjectRegistry` is a process-local reference implementation. Restart loses all records. It is single-process and does not provide transactions, durability, backup, replication, tenancy isolation, authentication, authorization, audit retention, or concurrent multi-writer guarantees. It is not SF-001 and must not be described as durable storage.

No browser route or public endpoint is added in this milestone. Do not expose this class directly to untrusted clients. A future service must validate identity and workspace authorization on every operation and use a separately qualified persistence adapter.

## Future integration sequence

1. Bind owner and workspace to authenticated server-side principals.
2. Add tenant/workspace membership and capability checks.
3. Define an API envelope, request correlation, error taxonomy and audit events.
4. Select a durable transactional store; qualify migration, backup, restore, concurrency and recovery.
5. Add repository-provider adapters with read/write scopes separated.
6. Add UI project list/detail only after server routes and authorization tests exist.
7. Add project-to-task/agent relations as references, not automatic execution.
8. Complete threat model and privacy review before hosted exposure.

## Explicit exclusions

No GitHub writes, repository cloning, shell execution, deployment, agent execution, external dispatch, credential storage, billing, production identity, SF-001 durability, or public hosting.
