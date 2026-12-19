# Enterprise Four-Seat Role Matrix 001

**Status:** Proposed named allocation; no members invited  
**Target:** Four initial seats  
**Principle:** Least privilege; actual controls depend on the contracted Enterprise plan

## 1. Proposed seat roles

| Seat | Role class | Primary responsibility | Default access |
|---|---|---|---|
| 1 | Organization owner / primary admin | Contract, workspace governance, approvals | Workspace administration |
| 2 | Technical administrator / engineering lead | Engineering standards, approved integrations | Engineering Projects and approved repositories |
| 3 | Research and documentation operator | SETA research, evidence, documentation | Approved research and documentation Projects |
| 4 | Operations and business operator | SREEK Forces operations, business records | Approved operations Projects |

These are role classes, not named people. Assign actual users only after owner approval.

## 2. Access matrix

| Resource | Owner/admin | Technical | Research | Operations |
|---|---|---|---|---|
| Workspace settings | Admin | No by default | No | No |
| Billing and contracts | Admin | No | No | No |
| Agence engineering Project | Yes | Yes | Read only if approved | No by default |
| SETA research Project | Yes | Read as approved | Yes | No by default |
| SREEK operations Project | Yes | No by default | No by default | Yes |
| Shared organization standards | Yes | Yes | Yes | Yes |
| GitHub connector | Approve/manage | Scoped use if approved | No by default | No by default |
| Customer data | No default access; grant by role | No default | No default | No default |

Project membership and connector permissions must be verified in the actual product. This table is a target policy, not proof that the UI enforces these exact boundaries.

## 3. Provisioning checklist
- Confirm the Enterprise contract and minimum seats.
- Verify domain ownership and identity controls.
- Define the owner and backup administrator.
- Assign named users and confirm their role.
- Configure SSO/SCIM only after testing and reviewing recovery access.
- Review connector permissions individually.
- Test that users cannot access unapproved division resources.
- Document emergency access, offboarding, and account recovery.

## 4. Access review
Review membership and connector access at onboarding, role changes, offboarding, and at a periodic interval selected by the owner. Remove access promptly when authorization ends. Preserve required business records according to approved retention policy.

## 5. Open questions
- Which Enterprise administrative roles and granular permissions are included in the written offer?
- Can Projects and knowledge sources be restricted at the required granularity?
- Which audit and retention controls are included?
- What identity provider and domain configuration will be used?
- Are all four users in one legal organization and under one domain?

Do not invite members or connect identity systems as part of this planning document.


## 6. Named onboarding allocation

Shaina Baldwin and Shelia Baldwin are the two proposed participants occupying seats 3 and 4 in the four-seat planning model. Their responsibilities are provisional and must be agreed with each person. Their individual handbooks are:
- [Shaina Baldwin Orientation Handbook 001](../onboarding/SHAINA-BALDWIN-ORIENTATION-HANDBOOK-001.md)
- [Shelia Baldwin Orientation Handbook 001](../onboarding/SHELIA-BALDWIN-ORIENTATION-HANDBOOK-001.md)
- [New Team Member Onboarding, Equipment and Rewards 001](../onboarding/NEW-TEAM-MEMBER-ONBOARDING-AND-REWARDS-001.md)

This does not mean that either person has accepted a role, received a device, been invited to the workspace, or been granted an account. Confirm identity, consent, duties, and email address before invitations. Keep seats 1 and 2 assigned to the owner and approved technical lead, with the actual identities confirmed separately.
