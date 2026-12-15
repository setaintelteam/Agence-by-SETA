# SETA Security Operations and Incident Response 001

**Status:** Operational design baseline; not an active on-call service or incident-response certification.

## 1. Operating principles

- Protect people and data before service availability.
- Contain suspected compromise before attempting convenience recovery.
- Preserve original evidence; corrections and follow-up actions are separate records.
- Use least privilege and two-person review for high-impact credential, identity, policy and release changes.
- Never paste secrets, private member data or unredacted personal records into issues, logs or public repositories.
- Do not claim an incident is resolved until containment, recovery verification and owner review are recorded.

## 2. Severity model

| Level | Trigger examples | Initial posture |
|---|---|---|
| SEV-1 Critical | Confirmed unauthorized live side effect, signing-key compromise, broad data exposure, integrity compromise of canonical audit/ledger | Stop affected operations; isolate credentials/resources; preserve evidence; notify accountable owners immediately |
| SEV-2 High | Suspected account takeover, tenant-boundary bypass, untrusted adapter execution, material integrity discrepancy | Disable affected capability/adapter; preserve logs; require security review before restoration |
| SEV-3 Moderate | Repeated policy bypass attempts, isolated service outage, recoverable data inconsistency without confirmed exposure | Restrict affected path; investigate scope and recurrence |
| SEV-4 Low | Documentation defect, non-sensitive configuration issue, isolated test failure | Track, prioritize and correct through normal review |

Severity is based on impact and scope, not merely alert volume. When uncertain, start at the higher plausible level and downgrade with evidence.

## 3. Response phases

1. **Detect and triage:** record time, reporter, affected service, environment, observed behavior and confidence. Distinguish confirmed facts from hypotheses.
2. **Contain:** disable the smallest affected capability or adapter; revoke/rotate exposed credentials through the authoritative provider; stop affected dispatch paths. Do not delete logs or evidence.
3. **Preserve:** retain relevant audit events, workflow/run IDs, commit SHAs, configuration versions and redacted request digests. Restrict access and record chain of custody.
4. **Assess scope:** identify affected tenants, resources, operations, time window and possible data exposure. Avoid copying sensitive payloads into the incident record.
5. **Eradicate:** remove malicious configuration/code, close the exploited permission path, rotate affected secrets, and validate trusted artifacts.
6. **Recover:** restore from a known-good version; verify integrity and authorization; re-enable only a bounded test path first. Production recovery requires accountable approval.
7. **Review:** record root cause, contributing conditions, impact, evidence gaps, corrective actions, owners and due dates. Do not rewrite history to make the incident appear clean.

## 4. Minimum incident record

- incident ID and severity;
- detection and report timestamps with timezone;
- reporter/response roles (avoid unnecessary personal details);
- affected systems, tenants and environments;
- factual timeline and confidence labels;
- containment decisions and approver evidence;
- credential/key rotation references (never secret values);
- relevant commit, workflow, adapter and policy versions;
- data exposure/integrity assessment;
- recovery verification and residual risk;
- follow-up actions, owners, due dates and review date.

## 5. Credential and key compromise

- Treat exposed credentials as compromised even if misuse is not yet observed.
- Revoke or rotate through the issuer/provider's authoritative control plane.
- Do not attempt to recover a secret from logs or chat history.
- Verify dependent integrations use the new credential and old credential is invalid.
- Review audit events for use during the exposure window.
- Revoke derived sessions/tokens where supported.
- Record key identifiers and rotation evidence, never key material.

## 6. Evidence and privacy handling

Use synthetic examples in public issues. Store sensitive evidence only in an approved restricted system with a defined retention period. Redact authorization headers, tokens, email addresses, personal identifiers, request bodies and health data. Hashes can still be sensitive if they enable correlation; scope and protect them accordingly. Maintain access logs for restricted evidence.

## 7. Recovery and release gate

No affected live capability returns until:
- the exploited path is contained and the cause understood sufficiently;
- credentials and grants are revalidated;
- integrity checks and backup/restore evidence pass where relevant;
- negative authorization tests cover the incident path;
- monitoring and alerting detect recurrence;
- a named accountable owner approves restoration against a specific commit/configuration;
- rollback and compensation paths are documented.

## 8. Readiness checklist

- [ ] Incident contacts and accountable owners are assigned.
- [ ] Severity and escalation paths are rehearsed.
- [ ] Credential revocation/rotation procedures are tested.
- [ ] Restricted evidence storage and retention are defined.
- [ ] Secret redaction is tested across logs and errors.
- [ ] Backup restore and integrity checks are exercised.
- [ ] Rollback and compensation procedures are tested.
- [ ] Post-incident review and action tracking are practiced.

## 9. Limitations

This is a planning baseline. It does not establish staffed 24/7 response, monitoring, alerting, a credential vault, an incident hotline, or production recovery capability.
