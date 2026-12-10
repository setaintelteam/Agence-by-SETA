# SETA Capability Decision Contract 001

Version: 1.0.0

A capability decision is a function of four independent inputs: a valid task envelope, a registered operation, the task's requested capability, and an explicit host grant. All must agree.

## Decision rules

- Unknown operations are denied.
- Invalid tasks are denied.
- Missing host grants are denied.
- An operation unavailable in the task execution mode is denied.
- Side-effecting operations remain release-gated even if a host environment flag is set.
- Read and proposal operations are the only operations currently eligible for allow decisions.
- A task cannot grant itself authority by adding a capability string.

## Registered side-effect operations

`write_branch`, `external_write`, `production_dispatch`, `make_activate`, `paid_usage`, and `physical_gpu` are registered for explicit denial and future policy review. They are not enabled by this contract.

## Host integration requirements

The host must authenticate the caller, construct trusted grants, record the decision, and enforce the decision at the actual tool boundary. This module is not an identity provider or a substitute for server-side enforcement.
