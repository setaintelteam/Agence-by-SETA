# ARK-MECH-001 — Mechanical Engineering Specification

**Revision:** 0.1  
**Status:** Preliminary; not fabrication-ready  
**System:** SETA ARK-001

## 1. Purpose and scope

Define a practical mechanical enclosure for a portable archival tablet with serviceable digital and optical modules and a physically separate interface for biological collection records. This specification does not authorize fabrication or imply any component has been purchased or tested.

## 2. Envelope and layout

| Attribute | Preliminary target |
|---|---|
| Overall envelope | 300 × 220 × 45 mm |
| Form | Landscape tablet / archival folio |
| Frame | Machined or formed aluminum alloy for first prototype; titanium is an optional later premium study |
| Front protection | Replaceable borosilicate glass |
| Rear shell | Serviceable metal or engineered polymer panel |
| Internal carrier | Removable, mechanically retained module tray |
| Service | Fasteners and replaceable seals; no permanent potting of serviceable electronics |

Dimensions are design targets only and must be revised after component selection, thermal analysis, drop testing, and ergonomic review.

## 3. Functional layers

1. **Outer enclosure:** impact protection, handling surfaces, tamper-evident fasteners.
2. **Display and input:** replaceable display, physical navigation controls, accessible ports.
3. **Compute module:** low-power controller or single-board computer selected after threat and lifecycle review.
4. **Digital storage:** replaceable solid-state storage plus independent offline copy.
5. **Optical archive bay:** protected insert for a qualified archival medium. A future glass insert is an experimental option, not a currently assumed consumer component.
6. **Power subsystem:** replaceable battery only if transport and safety requirements are met; otherwise externally powered prototype.
7. **Biological records interface:** data/label interface only. Do not place seed samples or cryogenic materials beside warm electronics.

## 4. Materials and finish

- Frame: prototype with a documented aluminum alloy and finish; specify exact grade after supplier and corrosion review.
- Window: borosilicate glass with edge protection and replaceable gasket.
- Fasteners: corrosion-compatible, standardized sizes, captive where practical.
- Internal supports: flame-rated, low-outgassing materials where relevant to optical media.
- Avoid unverified claims of radiation shielding, hermeticity, waterproofing, or indefinite service life.

## 5. Mechanical requirements

- MR-001: modules can be removed without destroying the enclosure.
- MR-002: no biological storage cartridge shares an uncontrolled thermal volume with electronics.
- MR-003: all ports and service access are labeled.
- MR-004: design includes strain relief and cable routing.
- MR-005: media can be removed and read using documented, replaceable interfaces.
- MR-006: enclosure materials and coatings are traceable.
- MR-007: design supports tamper-evident inspection without making legitimate maintenance destructive.

## 6. Verification plan

| Test | Method | Acceptance evidence |
|---|---|---|
| Dimensional inspection | CAD and measured prototype | Signed dimensional report |
| Module serviceability | Timed remove/replace exercise | Recorded procedure and result |
| Thermal behavior | Instrumented operating test | Temperature log within component limits |
| Drop / vibration | Risk-based test plan by qualified lab | Test report and observed damage record |
| Ingress protection | Only if a target rating is selected | Accredited test report |
| Electrical safety | Applicable standards assessment | Qualified lab report |
| Optical media handling | Repeated insertion / read verification | Error and handling log |

## 7. Required drawings before fabrication

- General arrangement and exploded assembly.
- Frame and enclosure drawings with tolerances.
- Module carrier and fastener schedule.
- Port, connector, and cable-routing drawing.
- Thermal layout and heat-flow analysis.
- Bill of materials with exact manufacturer part numbers.
- Assembly, inspection, and service procedures.

## 8. Open engineering decisions

Display type, compute board, battery chemistry, exact alloy/temper, seal rating, connector family, optical medium, and manufacturing method are unresolved. Obtain at least two supplier quotations for critical parts before freezing the design.

## 9. Release gate

Do not label the design fabrication-ready until CAD, tolerance stack-up, thermal analysis, electrical review, exact BOM, supplier availability, and prototype acceptance criteria have been approved.
