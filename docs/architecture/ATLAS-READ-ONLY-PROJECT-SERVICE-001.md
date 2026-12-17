# ATLAS Read-only Project Service 001

**Status:** local implementation and API contract  
**Maturity:** reference service; process-local only  
**Parent baseline:** Sprint 037 operator workbench and audit pagination

## Purpose

Connect the Agence ATLAS workspace to a real server-side project catalogue boundary. This milestone supports listing, filtering and inspecting project metadata. It does not create, edit, archive, delete, clone repositories, run builds or deploy workloads.

## API

- `GET /v1/atlas/projects`: returns a bounded list, with optional `status`, `workspace`, `tag` and `limit` filters.
- `GET /v1/atlas/projects/{project_id}`: returns one project record.
- Other methods and paths are not added to the Agence browser gateway.

List response includes `items`, total matching `count`, `truncated`, `storage`, `durable` and `source`. The detail response includes `project` and the same maturity/source disclosures.

## Data model

A project includes a constrained ID, name, description, owner reference, workspace key, tags, lifecycle status, timestamps and revision. IDs are lowercase and URL-safe. Unknown fields are rejected. List results are bounded and deterministically ordered.

## Browser integration

The browser API client validates project identifiers, list options and response shapes. Requests are same-origin GET only. The ATLAS workspace renders a searchable list and a metadata inspector using text nodes, not HTML interpolation. Demo mode uses a clearly synthetic fixture; API mode reads the process-local service.

## Storage and trust boundary

The reference registry is in-memory. Records disappear when the Console process stops. It is not SF-001, a durable database, a multi-tenant store, or an authorization boundary. The owner field is descriptive metadata, not a verified principal. The local development server binds to loopback and is not a hosted beta service.

## Deferred release gates

1. Select durable persistence and qualify migrations, backup, restore, crash recovery and concurrency.
2. Authenticate server-side principals and enforce workspace membership on every read/write.
3. Define write permissions and audit events before introducing create/update/delete endpoints.
4. Integrate repository providers with least-privilege, read-only scopes first.
5. Add project-to-task/agent relations without implicit execution.
6. Complete threat modelling, privacy review and manual iPad/Safari accessibility acceptance.

## Explicit exclusions

No production authentication, remote access, persistent database, SF-001 durability, repository operations, builds, deployment, billing, external dispatch or autonomous agent execution.
