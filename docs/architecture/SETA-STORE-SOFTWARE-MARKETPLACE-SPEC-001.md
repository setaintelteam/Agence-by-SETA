# SETA Store Software Marketplace Specification 001

**Product name:** Store
**Status:** Proposed service and device-client specification
**Primary platform:** SETA OS devices; iOS catalogue companion only within Apple rules

## 1. Mission

Store is the official SETA software catalogue and distribution ecosystem for SETA OS devices. It provides trusted discovery, publisher onboarding, app review, signed delivery, updates, and support.

## 2. Roles

- Customer / device owner.
- Developer / publisher.
- Reviewer / trust and safety operator.
- Store administrator.
- Security response operator.
- Billing and customer-support operator, if paid distribution is enabled.

Use least privilege and auditable actions. Publisher and administrator accounts require strong authentication.

## 3. Catalogue record

Each listing should include:
- stable app ID, publisher ID, name, description, category;
- version and release notes;
- supported OS/API levels and hardware targets;
- package hash and signing identity;
- permission manifest and privacy disclosures;
- pricing/availability, if applicable;
- screenshots/media with rights confirmation;
- support channel and vulnerability contact;
- review status, publication date, and revocation status.

## 4. Package and update pipeline

1. Publisher identity verification.
2. Package upload to quarantine.
3. Automated malware and policy checks.
4. Manifest, dependency, permission, and signature validation.
5. Human review based on risk and policy.
6. Signed release metadata and immutable version record.
7. Staged rollout with monitoring.
8. Update, rollback, or emergency revocation.

Do not permit unsigned packages by default. Any developer/test mode must be clearly marked and isolated from consumer release channels.

## 5. Payments and commercial policy

Paid apps, subscriptions, refunds, tax handling, developer payouts, chargebacks, consumer disclosures, and regional rules require legal/accounting review and a selected payment provider. Do not build payment collection or hold customer funds before this review. No revenue forecast is implied.

## 6. iOS boundary

The Store service may provide discovery, documentation, publisher information, and links where allowed. It must not promise installation of arbitrary apps on iOS or bypass Apple's distribution/payment requirements. Native SETA OS package installation is a separate capability.

## 7. Security and trust

- Verify publisher and package signatures.
- Scan packages and track dependencies.
- Maintain vulnerability reporting and takedown procedures.
- Support revocation and emergency security notices.
- Protect signing infrastructure using hardware-backed keys and dual-control processes.
- Keep release audit logs and reproducible provenance.
- Publish a clear review and appeals policy.

## 8. MVP sequence

MVP-1: static catalogue and app metadata schema.
MVP-2: publisher submission portal and quarantined uploads.
MVP-3: review console and signing service.
MVP-4: SETA OS package manager and verified installation.
MVP-5: staged updates, rollback, revocation, and security notices.
MVP-6: commercial features only after legal, tax, payments, support, and operational readiness.

## 9. Acceptance criteria

A pilot Store is accepted only when publisher identity, signed packages, permissions, compatibility, audit trail, update/rollback, revocation, and recovery paths have automated and manual tests. Payment acceptance is a separate gate.
