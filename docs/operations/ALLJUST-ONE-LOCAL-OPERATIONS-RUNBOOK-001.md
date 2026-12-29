# ALLjust ONE — Local Operations Runbook 001

**Status:** Proposed runbook · **Execution:** Not performed  
**Version:** 1.0.0 · **Profile:** Local-only synthetic demonstrator

## 1. Purpose

Provide a safe operating checklist for a future local Matrix + Element + bridge + ISH MCP demonstrator. This is not a command guide for a currently deployed service.

## 2. Before installation

- [ ] Confirm explicit approval for a runtime implementation sprint.
- [ ] Confirm available hardware and supported operating system.
- [ ] Confirm no spending, external hosting, or public domain is required.
- [ ] Select a maintained Matrix homeserver after reviewing official documentation and security advisories.
- [ ] Select supported Element client and MCP SDK versions.
- [ ] Review current Matrix and MCP protocol specifications.
- [ ] Create synthetic-only test identities.
- [ ] Define data directory, backup location, and deletion procedure.
- [ ] Confirm services will bind only to loopback/private interfaces.

## 3. Local startup sequence (future implementation)

1. Start the homeserver with registration closed and federation disabled.
2. Verify health endpoint locally.
3. Create synthetic test accounts through the controlled admin process.
4. Sign in using Element and verify the test device.
5. Start the bridge with one allowlisted test room.
6. Start ISH MCP with only `ish.help` and `ish.status` enabled.
7. Confirm bridge-to-MCP authentication using a dedicated test identity.
8. Run the negative-test suite before enabling any additional tool.
9. Enable synthetic resonance status only after its adapter tests pass.
10. Stop all services and verify no unexpected external listener remains.

Do not copy-paste generic commands from this document. Concrete commands must be authored for the selected versions and reviewed before execution.

## 4. Daily operator checks

- Confirm expected service versions and health.
- Check for unexpected account, device, room, or federation changes.
- Review denied-command counts and rate-limit events.
- Confirm audit records contain no secrets or message payloads.
- Check disk capacity and backup completion.
- Verify disabled tools remain disabled.
- Confirm emergency-disable control is reachable by the authorized operator.

## 5. Emergency stop

If account compromise, unexpected command execution, data exposure, or suspicious service behavior is suspected:

1. Disable bridge-to-MCP calls.
2. Stop the bridge service.
3. Revoke the affected Matrix session/device and MCP credential.
4. Preserve minimal logs in protected storage.
5. Do not delete evidence or attempt an improvised recovery.
6. Assess affected data and notify impacted users where appropriate.
7. Rotate credentials and rebuild from a known-good configuration.
8. Re-enable only after root cause and regression tests are reviewed.

## 6. Backup and recovery

- Back up configuration and required state only.
- Encrypt backups and restrict access.
- Keep secrets out of repository backups.
- Document retention and deletion.
- Test restore into an isolated local environment.
- Confirm restored services do not unexpectedly bind to public interfaces.
- Rotate credentials after restore when required by the threat model.

## 7. Data lifecycle

Use synthetic fixtures by default. Before any real user pilot, define:
- data categories and purpose;
- retention period for each category;
- export and deletion behavior;
- access and audit policy;
- backup expiry;
- incident and breach response;
- user notice and consent.

## 8. Known limitations

This runbook contains no tested install commands because the runtime stack and versions have not been selected. No service is currently claimed to be running. The runbook itself is not evidence of operational readiness.
