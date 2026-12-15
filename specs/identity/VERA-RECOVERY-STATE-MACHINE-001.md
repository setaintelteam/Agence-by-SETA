# VERA Recovery State Machine — 001

**Status:** Policy and state-transition draft; test-only.

## States

- `requested`: account recovery request created.
- `identity_review`: evidence and account binding are being reviewed.
- `quorum_pending`: independent approvals are outstanding.
- `cooling_off`: required delay is active and notifications have been sent.
- `approved`: policy requirements satisfied; recovery action may proceed.
- `completed`: replacement credential enrolled and old credentials handled.
- `rejected`: request failed policy or evidence checks.
- `cancelled`: member cancelled the request.
- `expired`: request exceeded its permitted lifetime.

## Transition controls

- A request cannot approve itself.
- The requester cannot count as an approver.
- One reviewer cannot satisfy multiple independent quorum slots.
- Approvers must use separate authenticated accounts and declared roles.
- High-risk accounts require a documented multi-person quorum and cooling-off period.
- Existing registered channels receive security notifications where safe and available.
- Approval is not equivalent to proof of civil identity; recovery evidence must be appropriate to account assurance and applicable requirements.
- Completion revokes lost/compromised credentials and invalidates affected sessions.
- Every transition records actor, timestamp, policy version, reason code, and correlation ID without recording secrets or excessive personal data.
- An appeal path exists for rejected or delayed requests.

## Transition outline

`requested -> identity_review -> quorum_pending -> cooling_off -> approved -> completed`

Alternative terminal outcomes: `rejected`, `cancelled`, `expired`.

Any exceptional transition must be explicitly specified, authorized, and audited. No hidden administrator bypass or universal master key is permitted.

## Test scenarios

Insufficient quorum, duplicate reviewer, self-approval, expired request, cancelled request, notification failure, cooling-off bypass, revoked credential reuse, and session invalidation must all be tested before implementation.
