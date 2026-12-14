# Continuity Record 001

**Status:** Draft data contract (L2).  
**Schema:** `schemas/continuity/continuity-record/1.0.0.schema.json`  
**Data posture:** synthetic, public aggregate, or published reference systems only.

## Purpose

Represent service continuity with explicit system boundaries, essential functions, eligible observation time, acceptable-function time, criticality, evidence, and recovery targets versus observed recovery. This prevents an aggregate availability score from hiding a failed critical function.

## Required invariants

1. Every system declares its boundary and observation window.
2. Every essential function declares criticality, units, threshold, measured value, status and evidence.
3. Acceptable-function time cannot exceed eligible observation time.
4. A critical function marked failed, degraded or unknown cannot be hidden behind an overall `acceptable` status.
5. RTO and RPO targets are kept separate from observed recovery values.
6. Missing observation intervals must not silently count as available.
7. Synthetic exercise data is not a production uptime guarantee or backup/restore qualification.

## Validation

Run `npm run validate:continuity-records`; included in `npm run validate:all`. The validator checks a positive synthetic example and negative semantic cases for hidden critical failure and an invalid time denominator.

## Privacy and limitations

The schema excludes private personal or member-level records. Examples are synthetic. It does not implement monitoring, backup, restore, durable storage, disaster recovery, or service-level enforcement. Measured RTO/RPO claims require independent test evidence.
