# SAIDR-001 — Solo Animal Intelligence & Defensive Research

**Program:** SREEK Forces  
**Version:** 0.1.0 (proposal)  
**Maturity:** L2 — architecture and requirements proposed; no implementation or deployment claim  
**Operating model:** hybrid one-handler/one-animal partnership with remote human-supervised research support  
**Research scope:** animal research and environmental research

## 1. Mission

Establish a humane, evidence-led research framework for studying an individual animal's observable sensory behavior, learning, voluntary communication, environmental interaction, and safe navigation. SAIDR-001 operates alongside SADS-001, the defensive support system.

The animal is a living participant and companion, not a sensor platform, weapon, unattended field asset, or autonomous investigator. The handler remains responsible for care and field decisions. Remote support is advisory.

## 2. Scope

### In scope
- Individual animal baseline and preference records.
- Reward-based scent enrichment and voluntary scent discrimination games.
- Observable sensory attention and environmental responses.
- Learning, memory, problem-solving, and choice-based enrichment.
- Descriptive communication research based on observable cues and validated learned signals.
- Handler observations, environmental measurements, and independent review.
- Safe, handler-accompanied field observations in familiar or assessed environments.
- Welfare monitoring, stop-work rules, and research data governance.

### Explicit non-goals
- Attack, apprehension, pursuit, intimidation, or threat training.
- Sending an animal alone into unknown or hazardous environments.
- Coercive training, punishment, deprivation, aversive stimulation, or forced participation.
- Invasive neural interfaces or animal-worn electrical stimulation.
- Treating behavior as proof of hidden messages, intent, extraordinary perception, or a particular cause without independent evidence.
- Facial recognition or tracking of unrelated people; covert surveillance; unauthorized collection of personal data.
- Autonomous dispatch, autonomous changes to training, or software override of handler judgment.

## 3. Operating model

1. **Partnership unit:** one handler and one individually identified animal.
2. **Field mode:** handler accompanies the animal; research remains within an approved safety plan.
3. **Remote desk:** human-supervised personnel may review consented records and provide advice.
4. **Technology:** supports recording, environmental awareness, communications, and recovery; it does not direct the animal.
5. **Authority:** handler may stop any activity immediately; animal disengagement is honored.

“Solo” describes the small handler-animal team. It does not authorize unattended deployment of the animal.

## 4. Research domains and methods

| Domain | Permitted research method | Evidence requirement |
|---|---|---|
| Olfaction | Short, voluntary scent games using safe, known materials | Record target, context, trial count, response, and uncertainty |
| Sensory behavior | Observe responses to ordinary, non-startling environmental conditions | Describe behavior without assigning cause |
| Learning | Reward-based shaping, recall foundations, and enrichment puzzles | Record cue, prompt, reward, and repeatability |
| Choice and agency | Offer safe choices and allow withdrawal | Record choice and disengagement without penalty |
| Communication | Study body language and explicitly trained signals | Maintain an individual cue dictionary with validation |
| Environment | Pair animal observations with calibrated external measurements | Keep animal behavior separate from sensor readings |
| Navigation | Handler-led familiar-route practice | Record route safety and location precision controls |

Research sessions must be brief, age- and condition-appropriate, and subordinate to ordinary care, rest, play, and social needs. No fixed session duration is a substitute for observing the individual animal.

## 5. Observation and evidence rules

Every record distinguishes:
- Directly observed behavior.
- Instrument measurement.
- Handler interpretation.
- Research hypothesis.
- Independently verified conclusion.

Use the evidence labels `OBSERVED`, `MEASURED`, `REPEATED`, `VERIFIED`, `MODELED`, `HYPOTHESIS`, and `UNRESOLVED`. Repetition alone does not establish causation. Record trial counts, context, missing data, alternative explanations, and possible observer effects.

No agent may infer a person's identity, intent, location, or threat status from an animal response.

## 6. Core subsystem register

| ID | Name | Responsibility |
|---|---|---|
| SAIDR-CORE | Research controller | Session plans, task boundaries, and research metadata |
| SAIDR-SENSE | Sensory observation | Structured observation of sensory-related behavior |
| SAIDR-SCENT | Olfactory research | Safe scent enrichment and discrimination protocols |
| SAIDR-LEARN | Learning intelligence | Learning and enrichment records |
| SAIDR-COMM | Communication research | Observable cues and validated learned signals |
| SAIDR-BEHAV | Behavioral context | Baseline, preferences, and contextual change |
| SAIDR-ENV | Environmental research | Correlation with independently measured conditions |
| SAIDR-MAP | Safe spatial support | Handler-led route and location records |
| SAIDR-WEL | Welfare monitor | Participation, comfort, stop conditions, and review |
| SAIDR-REC | Research recorder | Provenance, access control, and evidence classification |

## 7. Data model minimum

Each observation record should include:
- Unique event identifier and UTC timestamp.
- Pseudonymous animal and handler identifiers.
- Research protocol/version and session context.
- Direct observation, separately stored interpretation, and evidence class.
- Environmental measurements with instrument identity and calibration status.
- Participation state and welfare review.
- Location precision policy; precise location restricted by default.
- Provenance, access policy, retention rule, and correction history.

Do not store unnecessary personal information. Do not publish exact animal or handler location.

## 8. Safety and welfare gates

A session must stop immediately when the animal disengages, shows sustained or escalating distress, appears fatigued or uncomfortable, becomes ill, or encounters an unsafe condition. The handler may stop for any reason. A qualified veterinarian or appropriately qualified behavior professional takes precedence over the research plan.

No research objective justifies withholding food, water, sleep, social contact, veterinary care, or ordinary enrichment. Equipment must not restrict natural movement or create snag, heat, pressure, noise, or skin hazards.

## 9. Interfaces

- **SADS-001:** safety alerts, recovery workflow, and equipment status.
- **Agence:** human-reviewed research summaries and evidence checks.
- **ATLAS:** simulation only; simulated behavior is never represented as animal evidence.
- **SF-001:** provenance and permission-controlled records.
- **SETA Console:** handler-facing session, welfare, and record interface.

All integrations begin read-only or test-only. Physical side effects require a separate reviewed specification and explicit human authorization.

## 10. Acceptance criteria

SAIDR-001 reaches L2 acceptance when:
1. Each research domain has a documented protocol and non-goals.
2. Animal welfare and stop-work rules are mandatory in every session workflow.
3. Observation and interpretation are stored separately.
4. Data access and location precision are restricted by policy.
5. No autonomous animal dispatch or aversive control path exists.
6. Test fixtures demonstrate valid and invalid observation records.
7. Independent welfare and technical review are documented before field testing.

## 11. Maturity and limitations

This document specifies a proposed research program. It does not establish validated animal communication, deployed equipment, a trained service animal, or an operational intelligence capability. Any service-animal designation is governed by applicable law and task-specific requirements, not by this program name.
