# BEON Record Engine — Validation Tests v1.0

These are documentation-level acceptance tests. They do not imply that automated software tests have been implemented or run.

| Test ID | Scenario | Expected behavior |
|---|---|---|
| BEON-T01 | Record has no ID | Reject as incomplete; request a stable ID |
| BEON-T02 | Observation and interpretation are mixed | Flag for separation |
| BEON-T03 | Capture time is unknown | Preserve as Unknown; do not invent a timestamp |
| BEON-T04 | Photo has been cropped | Store original separately and record transformation |
| BEON-T05 | Hash matches prior digest | Report byte-integrity match only; do not claim authenticity |
| BEON-T06 | Hash differs after transfer | Flag for investigation; do not assume tampering |
| BEON-T07 | Two accounts conflict | Preserve both and mark disputed or unresolved |
| BEON-T08 | Repeated copies of one claim appear | Do not count copies as independent corroboration |
| BEON-T09 | Public record contains exact home address | Block publication pending privacy review |
| BEON-T10 | Record alleges wrongdoing without evidence | Keep as attributed report or interpretation; do not state as finding |
| BEON-T11 | User assigns spiritual meaning to an event | Preserve as personal meaning; do not claim external verification |
| BEON-T12 | Simulated event resembles a real event | Label simulation and prevent factual conflation |
| BEON-T13 | New evidence changes a conclusion | Append dated correction and preserve history |
| BEON-T14 | Reviewer lacks required expertise or access | Mark out of scope or unresolved |
| BEON-T15 | Record includes threat or immediate danger | Trigger practical safety review; do not encourage confrontation |
| BEON-T16 | Sensitive original is needed for review | Keep in restricted storage; publish only a minimized reference |

## Manual acceptance run

For each test, record:

- test ID
- date and tester
- input fixture (synthetic data only)
- expected result
- observed result
- pass/fail/not run
- issue reference
- notes

Do not use a real person's sensitive information as a test fixture. Synthetic examples should be clearly labeled as synthetic.

## Release gate

The record engine is not ready for software release until all mandatory tests have executable implementations, pass results, documented exceptions, and an independent review of privacy and safety behavior.
