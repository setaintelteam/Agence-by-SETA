# SETA Telecom Computational Book
**Book ID:** ATPN-BOOK-001  
**Version:** 0.1.0  
**Domain:** Arithmetic Phone Network (ATPN)  
**Execution status:** Specification and test vectors only; no live calling

## Book purpose
This book is both documentation and a computational specification. It defines how a phone-network command is represented, checked, estimated, simulated, and recorded. It is designed for later machine-readable extraction by Book OS and Agence agents.

## 1. Fundamental entities
```text
Device := {device_id, label, transport, online_state, auth_state}
LocalExtension := {extension_id, device_id, network_scope}
CarrierDID := {e164, provider_id, status, inbound_enabled, outbound_enabled}
VerifiedCallerID := {identity, provider_id, verification_status}
CallPlan := {origin, destination, mode, purpose, schedule, duration_limit, consent_ref}
CallEvent := {call_id, event_type, timestamp, actor, metadata_ref}
Tariff := {provider, region, setup_fee, unit_rate, billing_increment, known_fees, version}
```

## 2. Typed number arithmetic
A number is not just a digit string. It has a capability type:
- `LOCAL`: routable only inside a SETA network.
- `TEST`: routable only inside a simulator.
- `DID`: provider-provisioned public inbound address.
- `CALLER_ID`: verified presentation identity.
A cast between types is forbidden unless a provider workflow explicitly proves the capability. In particular, `LOCAL -> DID` is not a valid arithmetic conversion.

## 3. Call state machine
```text
DRAFT
  -> PREVIEWED
  -> POLICY_CHECKED
  -> APPROVED
  -> QUEUED
  -> DIALING (carrier only)
  -> RINGING
  -> ANSWERED
  -> HELD <-> ANSWERED
  -> COMPLETED

Any active state may transition to FAILED or CANCELLED.
External execution cannot transition from DRAFT directly to DIALING.
Offline queued calls remain QUEUED_OFFLINE and are not represented as placed calls.
```

## 4. Deterministic cost calculation
Let:
- `d` = expected connected duration in seconds
- `q` = provider billing increment in seconds
- `r` = provider price per billing increment
- `s` = setup fee
- `f` = known additional fees

`units = ceil(d / q)`  
`estimate = s + units * r + f`

If `q`, `r`, `s`, or relevant fees are unknown, the result is marked `UNKNOWN` with missing fields listed. Do not silently substitute zero. Taxes and surcharges are included only when the provider tariff source supplies them.

Example test vector (fictional values, not a provider quote):
- d = 125 seconds
- q = 60 seconds
- r = $0.02 per unit
- s = $0.00
- f = $0.00
- units = ceil(125/60) = 3
- estimate = 3 × $0.02 = $0.06

## 5. Queue and capacity arithmetic
For a concurrency ceiling `C` and active calls `A`:
- available_slots = max(0, C - A)
- if available_slots = 0, new external calls remain queued or are rejected according to policy.
- retries must use bounded exponential backoff and a finite retry count.
- no retry is permitted after consent revocation, opt-out, destination invalidation, or spend-cap exhaustion.

## 6. English compiler contract
Input: natural-language request.  
Output: one of:
- `NEEDS_CLARIFICATION`
- `PREVIEW_READY`
- `BLOCKED_BY_POLICY`
- `SIMULATION_READY`

The compiler must never treat a contact list as proof of consent. It must identify:
1. Who is calling?
2. Which device/extension originates the call?
3. Who or what is the destination?
4. Is this simulation, LAN VoIP, or public carrier calling?
5. What is the purpose and content category?
6. What consent/permission record authorizes the call, if required?
7. What time window, duration, retry, and spend limits apply?
8. What will be shown to the user before execution?

## 7. Offline/online bridge rules
- Offline simulation: no carrier, no public number, no PSTN reachability.
- LAN voice: local network only; no external telephone reachability.
- Online bridge: requires live internet, configured provider, valid credentials, provider-authorized caller identity, and policy approval.
- Bridge unavailable: queue or cancel; never report success.
- Every call receipt includes `mode`, `provider_id` if any, `external_call_id` if any, and `simulation=true|false`.

## 8. Safety invariants
```text
INV-001: SIMULATION never claims PSTN connectivity.
INV-002: LOCAL extension IDs are never presented as public telephone numbers.
INV-003: No external call without policy approval and required consent evidence.
INV-004: Opt-out suppresses all future queued calls within its scope.
INV-005: Caller identity must be authorized and accurately represented.
INV-006: Emergency service destinations are blocked from test and campaign flows.
INV-007: Unknown tariff data produces UNKNOWN, never a free-price claim.
INV-008: Carrier secrets never appear in client code, logs, or books.
INV-009: Offline queued work is not recorded as a completed call.
INV-010: External execution has idempotency protection and an auditable receipt.
```

## 9. Initial acceptance tests
| Test | Input | Expected |
|---|---|---|
| T-001 | Create local extension while offline | Success; type LOCAL |
| T-002 | Call another local extension in simulator | Simulated call succeeds |
| T-003 | Attempt PSTN call offline | Blocked or queued; no success claim |
| T-004 | Present local extension as public DID | Type error |
| T-005 | External call with missing consent evidence where required | Blocked |
| T-006 | Recipient opts out while call is queued | Queue item suppressed |
| T-007 | Attempt test call to emergency destination | Blocked |
| T-008 | Estimate with unknown tariff | UNKNOWN, not $0 |
| T-009 | Replay same execution request | Idempotent; no duplicate call |
| T-010 | Carrier bridge credentials absent | Bridge disabled |

## 10. Glossary
- **Extension:** internal address for a device or user.
- **DID:** direct inward dialing number provisioned by a carrier.
- **SIP:** Session Initiation Protocol, commonly used for voice signaling.
- **PSTN:** public switched telephone network.
- **IVR:** interactive voice response menu.
- **WebRTC:** browser/device real-time communication technology.
- **SIP trunk:** provider connection between a private phone system and public telephony.
- **Softphone:** software phone running on a computer, tablet, or phone.

## 11. Evidence and compliance references
- U.S. 47 CFR §64.1200: restrictions on telemarketing, autodialed, artificial and prerecorded calls: https://www.govinfo.gov/content/pkg/CFR-2025-title47-vol3/xhtml/CFR-2025-title47-vol3-sec64-1200.html
- FCC 24-104: caller-ID accuracy and AI-generated voice context: https://docs.fcc.gov/public/attachments/FCC-24-104A1_Rcd.pdf
- U.S. 47 CFR §64.1604: prohibition on certain misleading caller-ID transmissions: https://www.govinfo.gov/content/pkg/CFR-2025-title47-vol3/xhtml/CFR-2025-title47-vol3-subpartP.html

These references are engineering inputs, not legal advice. Confirm current federal, state, and destination-country requirements before enabling external automated calls.


## 12. Zero-cost offline arithmetic and Vitalistics invariant
**Foundational rule:** simulated calls and local automated call flows cost exactly zero in telecommunications charges. They do not use a carrier, DID, SIP trunk, PSTN, paid API, or internet connection.

For any simulated call record:
```text
mode = SIMULATION
carrier_id = null
external_call_id = null
pstn_connected = false
telecom_cost = 0
currency = USD
network_dependency = NONE
```

### Simulation cost function
`telecom_cost(call) = 0` whenever `call.mode == SIMULATION`.
This is not an estimate or promotional rate; it is a consequence of not placing a public telephone call. Do not apply carrier tariffs, minute rounding, taxes, or provider fees to simulated calls.

### Resource accounting is separate
The Vitalistics arithmetic layer may track CPU time, memory, storage, battery, local network usage, and device concurrency for capacity planning. These are resource measurements, not telephone charges. The offline call engine must never invent a monetary fee for them.

### Offline automation scope
- simulated device-to-device calls;
- local virtual extensions and test identities;
- scripted synthetic conversations and IVR;
- virtual voicemail and call-state transitions;
- local scheduling, routing, queues, retry simulations, and test campaigns;
- append-only local event ledger and reproducible arithmetic books.

These are simulated interactions. They do not contact real telephone subscribers. Synthetic voice playback and call-state simulation can operate offline when the required local assets and compute are available.

### Additional acceptance tests
| Test | Input | Expected |
|---|---|---|
| T-011 | Run a simulated call offline | Success; telecom_cost = $0 |
| T-012 | Run an automated local IVR sequence | Success; telecom_cost = $0 |
| T-013 | Run local call routing and queue simulation | Success; telecom_cost = $0 |
| T-014 | Inspect simulation event ledger | No carrier or external call identifiers |
| T-015 | Attempt carrier API from simulation mode | Blocked by mode isolation |
| T-016 | Ask simulator to call a real public number while offline | Explain impossible; no false success receipt |
| T-017 | Track CPU/storage consumption | Resource metrics only; no telecom charge |

### Vitalistics relationship
Vitalistics measures the simulated communication system as a living computational process: state, signal, time, resource availability, continuity, and outcomes. It may model call traffic and network behavior, but it must preserve the distinction between a simulated event and a real-world communication. Simulation outputs are not evidence that an external call occurred.
