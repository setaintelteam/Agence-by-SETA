# SETA Telecom — Arithmetic Phone Network (ATPN)
**Specification:** 0.1.0  
**Status:** Architecture / documentation seed; no live carrier integration  
**Parent project:** Agence-by-SETA

## Mission
Build an offline-first programmable communications system inspired by cloud telephony platforms. It combines a local phone switch, simulated phone devices, a natural-language command layer, deterministic arithmetic, and versioned computational books. Public telephone-network access is an optional online bridge, never implied by a simulated number.

## Product principles
1. **Free internal identity:** allocate local extension IDs at no charge within a self-hosted or peer-connected SETA network.
2. **Honest number semantics:** distinguish a local extension, a virtual DID reserved by a carrier, and a verified outbound caller ID. Never describe an internal extension as a free public telephone number.
3. **Offline-first:** local extensions, call simulation, IVR rehearsal, message playback, routing tests, and arithmetic ledgers work without internet.
4. **Online bridge:** connect to the public switched telephone network only through an authorized SIP trunk / carrier account, with the carrier's number inventory, identity checks, rates, and regional rules.
5. **Human-readable control:** users can say “Call my test phone,” “Route the help line to the local desk,” or “Schedule a consented reminder,” and see the parsed plan before execution.
6. **Safe automation:** no unsolicited bulk dialing, caller-ID spoofing, evasion of opt-outs, or calling emergency-service numbers as a test.
7. **Auditable execution:** every call plan has a dry-run, explicit approval policy, immutable event log, and cost/usage estimate when carrier pricing is available.

## System architecture
- **SETA Numbers Registry:** local extension namespace, device bindings, carrier DID records, number ownership/verification status, lifecycle and portability metadata.
- **SETA Switchboard:** call state machine, routing rules, queues, ring groups, voicemail, IVR, forwarding, retry policy and failover.
- **SETA Phone OS:** simulated softphone devices with microphone/speaker test signals, keypad, call screen, contacts, call history, and device profiles.
- **SETA Arithmetic Engine:** deterministic cost, duration, concurrency, quota, retry, schedule, and routing calculations.
- **SETA Book OS:** computational books containing schemas, rules, examples, test vectors, policy references, version history and executable acceptance tests.
- **SETA English:** natural-language parser that compiles user intent into a typed call plan. It must show the plan, destination, caller identity, consent evidence, timing, and estimated cost before external execution.
- **Bridge Adapter:** provider-neutral SIP/WebRTC boundary. Initial adapter is a mock bridge; later adapters can target Asterisk/FreeSWITCH and a selected carrier.
- **SF-001 Ledger:** append-only record of call events, consent evidence references, usage, estimates, actual carrier charges, and reconciliation status. Do not store unnecessary call audio or sensitive payloads by default.

## Call modes
| Mode | Internet | Carrier | Capability |
|---|---|---|---|
| Local simulated call | No | No | Device-to-device test calls and scripted IVR |
| Local network VoIP | LAN only | No | SIP/WebRTC extension calls on the same network |
| Federated SETA call | Network required | No | Peer-to-peer SETA users where connectivity and identity are available |
| Public phone bridge | Yes | Yes | Calls to/from real telephone numbers via authorized provider |
| Offline queued job | No | Later, if authorized | Store a scheduled plan; do not claim a call was placed |

Offline mode cannot reach a real public telephone number without a live carrier connection. A simulated call must be visibly labeled **SIMULATION — NOT CONNECTED TO PSTN**.

## Number model
Use explicit types:
- `LocalExtension`: internal identifier such as `seta:desk:1001`; free to allocate locally.
- `CarrierDID`: public inbound number leased/provisioned by a carrier; cost and availability are provider-dependent.
- `VerifiedCallerID`: outbound presentation identity verified/authorized by a provider; not equivalent to owning a DID.
- `VirtualTestNumber`: sandbox-only address that cannot receive public calls.

Never generate arbitrary E.164 numbers and imply they are usable. Store E.164 values only when returned by a provider or entered and verified through an authorized workflow.

## English command interface
Example commands:
- “Create a local phone called Workshop.”
- “Call extension 1002 from Workshop.” (simulation/local network)
- “Show the estimated price for a 3-minute call to this country.”
- “Route incoming DID X to the support queue during business hours.”
- “Run a dry-run of the reminder campaign for contacts with current consent.”
- “Stop all queued calls.”
- “Add this number to the do-not-call list.”

Compiler stages: intent extraction → entity resolution → typed command → policy/consent checks → arithmetic estimate → human-readable preview → approval → execution → ledger receipt. Ambiguous destinations or missing consent must block external execution rather than guess.

## Arithmetic calculator
Inputs: route, destination region, carrier tariff version, estimated duration, setup fee, per-minute rate, rounding increment, taxes/surcharges if known, concurrency, retry limit, and quota.
Core estimate (provider tariff dependent):
`estimated_cost = setup_fee + billable_units(duration, increment) * unit_rate + known_fees`
If any tariff field is unknown, show **UNKNOWN — NOT A QUOTE**, not zero.
Other functions: call capacity, queue wait estimates, retry backoff, time-zone scheduling, per-campaign ceilings, daily spend caps, and local-vs-carrier route selection.
All calculations must have units, precision, rounding rules, provenance, and test vectors. Never use arithmetic to bypass provider limits or legal controls.

## Privacy, consent and compliance gates
- Keep a per-recipient consent record with source, scope, timestamp, caller identity, allowed purpose/channel, and revocation state.
- Honor opt-outs and maintain a suppression list. An opt-out immediately blocks future queued attempts for that sender/campaign.
- Require legal/policy review for automated, artificial, prerecorded, marketing, or high-volume calls. Rules vary by jurisdiction and call type.
- Identify the responsible caller accurately; never spoof or misrepresent caller ID.
- Do not call 911, emergency lines, hospital patient/guest rooms, or other protected destinations for tests.
- Recording is off by default; if enabled, require jurisdiction-aware notice/consent handling and retention controls.
- Apply rate limits, per-recipient frequency caps, quiet hours, spend caps, and abuse monitoring.
- This design is not legal advice. U.S. TCPA/FCC rules include consent restrictions for autodialed and artificial/prerecorded voice calls, and caller-ID transmission must not be misleading. Obtain current legal review before production use.

## Security and reliability
- Secrets stay server-side in a secret manager; never put SIP credentials or carrier tokens in client code or computational books.
- Use TLS/SRTP where supported; encrypt stored personal data; minimize retention.
- Authenticate devices and users; authorize every external route.
- Signed webhooks, replay protection, idempotency keys, audit events, and webhook verification.
- Explicitly separate simulation and production credentials, queues, endpoints, and UI labels.
- Fail closed when consent, caller identity, provider status, destination, or spend ceiling cannot be verified.

## Suggested implementation stack (provider-neutral)
- Local switch: Asterisk or FreeSWITCH behind a narrow adapter; begin with a deterministic in-memory mock.
- Browser/iPad client: responsive web softphone using WebRTC for online media; local simulation remains usable offline.
- Signaling/control API: typed REST/WebSocket interface; media transport kept separate from command/control.
- Storage: SQLite for single-node/offline prototype; later Postgres for multi-user service; append-only SF-001 event records.
- Carrier: add only after local tests, security review, budget approval, and provider selection.

## API sketch
- `POST /v1/devices` — create simulated device
- `POST /v1/extensions` — allocate local extension
- `POST /v1/calls/preview` — compile and estimate a call plan
- `POST /v1/calls` — execute an approved local or carrier call
- `POST /v1/calls/{id}/hangup` — end a call
- `GET /v1/calls/{id}` — inspect state
- `POST /v1/routes` — create routing rule
- `POST /v1/consents` / `POST /v1/opt-outs` — manage permissions and suppression
- `GET /v1/ledger/calls` — inspect event ledger

All external call execution must require an idempotency key and a policy-approved preview token.

## Delivery phases
### Phase 0 — documentation and threat model
Define number types, call state machine, data model, abuse cases, consent policy, and arithmetic test vectors.
### Phase 1 — offline simulator
Implement simulated devices, local extensions, call states, keypad, IVR scripts, event ledger, and English-to-plan preview. No external network calls.
### Phase 2 — local-network voice
Add authenticated SIP/WebRTC extension calls on a controlled LAN. Keep simulation mode.
### Phase 3 — online provider bridge
Select one provider only after comparing number availability, per-minute charges, verification, regulatory support, data handling, and cancellation. Implement inbound/outbound bridge behind adapter.
### Phase 4 — production hardening
Pen test, load test, consent and opt-out audit, emergency-number blocks, billing reconciliation, retention controls, incident response, and legal review.

## Acceptance criteria for the first prototype
- Runs with no internet and clearly labels all calls as simulated.
- Creates two local devices and free internal extensions.
- Places, answers, holds, transfers, and ends a simulated call.
- Executes a scripted IVR and records state transitions.
- Parses at least ten English commands into typed plans; ambiguous commands ask for clarification.
- Calculator returns reproducible estimates and marks unknown tariffs as unknown.
- External bridge is disabled by default and cannot be enabled without provider credentials and explicit configuration.
- Tests prove that opt-out, missing consent, emergency destinations, and spend-limit violations block execution.
- No claim of free public numbers or free PSTN calling.

## Initial work order
1. Create the computational book and typed domain glossary.
2. Define JSON schemas and state machine.
3. Build mock switchboard and simulator tests.
4. Build calculator with unit tests.
5. Build English command preview.
6. Add local network audio only after the simulator is stable.


## Zero-cost offline simulation guarantee (foundational requirement)
The offline simulated calling environment is free to operate: no carrier account, paid number, subscription, per-minute fee, internet connection, or PSTN access is required. The system may create local extensions and virtual test identities subject only to available device/storage/compute resources. Calls between simulated devices, scripted IVR, automated local call flows, virtual voicemail, scheduling, routing, and event-ledger entries incur **$0 telecommunications cost** because no public telephone network is used. Any optional local electricity, hardware, or storage costs are outside the call-cost model and must not be represented as call charges.

### Simulation-only cost invariant
- Every call with `mode=SIMULATION` has `carrier_id=null`, `external_call_id=null`, `pstn_connected=false`, and `telecom_cost=0`.
- The simulator must not invoke carrier APIs, SIP trunks, paid messaging services, or external dial-out endpoints.
- Automated calls in this mode are local simulated events and/or synthetic playback, not calls to real people or public telephone numbers.
- The UI must display `OFFLINE SIMULATION — $0 TELECOM COST — NO PSTN CONNECTION`.
- If a user requests a real public-number call while offline, explain that it cannot be completed; do not silently convert it into a claimed real call.
- Resource limits (CPU, memory, storage, battery, device capacity) are operational limits, not telecom fees.

This guarantee applies to the simulator. Any separately enabled public-network bridge is a distinct optional subsystem and is not required to build, test, or use the offline simulator.
