# SETA Science Motion — First Ten Prototype Specifications 001

**Project:** SSM-001  
**Version:** 0.1.0-draft  
**Maturity:** L1/L2 prototype briefs  
**Important:** These are planned prototypes, not completed videos or validated scientific models.

Each prototype receives a full Animation Record using `ANIMATION-RECORD-TEMPLATE-001.md`. Scientific source collection and domain review are required before any biology or physics prototype can be approved for rendering.

## ANIM-001 — The Three Digits of SETA Arithmetic

- **Division:** Arithmetic Intelligence.
- **Learning objective:** Explain the balanced-ternary digit set and positional weights.
- **Classification:** Established mathematical explanation.
- **Core demonstration:** `+0-` represents (1×9 + 0×3 - 1×1 = 8).
- **Scene plan:** introduce −, 0, +; reveal powers of three; calculate the value; compare with decimal 8.
- **Verification:** use existing `toBalancedTernary` and `fromBalancedTernary` reference functions and add round-trip test vectors.
- **Risk:** do not confuse the `-,0,+` alphabet with the implementation's alternate `T,0,1` lexical alphabet.

## ANIM-002 — Zero Is Not Unknown

- **Division:** Arithmetic and logic.
- **Learning objective:** Distinguish numeric zero from the unknown/indeterminate value in a three-valued logic model.
- **Classification:** Established mathematical/logical explanation, tied to the selected Kleene K3 contract.
- **Scene plan:** show number zero on a number line; separately show true, false and unknown logic states; explain why they are different domains.
- **Verification:** cite the TRINE/TRIKA logic definition and test each supported truth-table case.
- **Risk:** do not imply that visual neutrality or a blank screen is itself a formal truth value.

## ANIM-003 — Numbers Become Geometry

- **Division:** Mathematical Intelligence.
- **Learning objective:** Show how a declared mathematical mapping turns numeric parameters into coordinates or geometric dimensions.
- **Classification:** Mathematical demonstration.
- **Scene plan:** define a parameter; map it to a point; plot points; form a shape; show how changing the parameter changes the geometry.
- **Verification:** record the mapping function, domain, units and exact test values.
- **Risk:** clearly label chosen artistic mappings; do not imply that every geometric form is a natural law.

## ANIM-004 — Journey Inside a Living Cell

- **Division:** Vitalistics.
- **Learning objective:** Identify major cell structures and distinguish a schematic illustration from a scale-accurate model.
- **Classification:** Structural illustration.
- **Scene plan:** cell boundary; cytoplasm; nucleus; selected organelles; labeled overview.
- **Research requirement:** use authoritative cell biology sources and record the source for every structure/function label.
- **Risk:** cell types differ; do not imply every cell contains every organelle shown.

## ANIM-005 — Mitochondria and Cellular Energy Conversion

- **Division:** Vitalistics / Cellular Computation.
- **Learning objective:** Explain a carefully scoped overview of mitochondrial roles in cellular energy metabolism.
- **Classification:** Process animation.
- **Scene plan:** mitochondrial structure; inner membrane; simplified electron transport/chemiosmotic coupling; ATP synthase; qualified takeaway.
- **Research requirement:** peer-reviewed or authoritative cell biology references for each mechanism.
- **Risk:** avoid describing mitochondria as literal batteries or implying all ATP production occurs there.

## ANIM-006 — How Cells Communicate

- **Division:** Cellular Computation.
- **Learning objective:** Trace a selected signaling example from signal to receptor to intracellular response.
- **Classification:** Process animation.
- **Scene plan:** signal molecule; receptor; relay; response; signal termination.
- **Research requirement:** select one well-documented pathway before scripting and cite each step.
- **Risk:** do not combine different pathways into a fictitious universal sequence.

## ANIM-007 — Membranes, Gradients and Transport

- **Division:** Cellular Computation / Vitalistics.
- **Learning objective:** Distinguish selected passive and active membrane transport mechanisms.
- **Classification:** Process animation.
- **Scene plan:** membrane cross-section; concentration/electrochemical gradient; channel or carrier; ATP-coupled pump example.
- **Research requirement:** source each transport mechanism and define which gradient is represented.
- **Risk:** do not animate ions or molecules moving against a gradient without explaining the energy-coupling mechanism.

## ANIM-008 — How a Vortex Forms

- **Division:** Fluid Mathematics.
- **Learning objective:** Visualize rotational flow and distinguish a conceptual vortex illustration from a quantitative fluid simulation.
- **Classification:** Initially artistic visualization; later quantitative model only after solver selection.
- **Scene plan:** introduce flow field; show rotation; identify circulation/vorticity concept; show labeled vector or pathline view.
- **Research requirement:** authoritative fluid mechanics source and explicit mathematical definitions.
- **Risk:** particle trails, streamlines and pathlines are not interchangeable.

## ANIM-009 — Laminar and Turbulent Flow

- **Division:** Fluid Mathematics.
- **Learning objective:** Compare orderly and turbulent flow regimes under a stated example and model assumption.
- **Classification:** Comparative scientific visualization.
- **Scene plan:** geometry and fluid properties; introduce Reynolds number; compare illustrative flow patterns; state regime limitations.
- **Research requirement:** source the Reynolds number definition and transition context for the selected geometry.
- **Risk:** do not present one universal transition threshold independent of geometry and flow conditions.

## ANIM-010 — From Organism to Atom

- **Division:** Multiscale Vitalistics / Mathematical Science.
- **Learning objective:** Explain levels of biological organization and show how a zoom sequence changes scale and scientific description.
- **Classification:** Multiscale structural illustration.
- **Scene plan:** organism; organ; tissue; cell; organelle; molecule; atom; scale-transition labels.
- **Research requirement:** cite sources for structures and state when visuals are schematic.
- **Risk:** do not imply all atoms or molecules are visible inside a cell in the same continuous literal camera view.

## Production order

1. ANIM-001 and ANIM-002: use existing arithmetic and logic definitions to establish a testable scene pipeline.
2. ANIM-003: exercise geometry and coordinate primitives.
3. ANIM-004 through ANIM-007: begin sourced biological storyboards after the claim register is populated.
4. ANIM-008 and ANIM-009: define fluid model requirements before any quantitative solver work.
5. ANIM-010: combine the multiscale navigation and provenance conventions after the earlier scene patterns are reviewed.

## Prototype exit criteria

A prototype is complete only when its animation record, sources/claim register, model record if applicable, scene file, schema and semantic validation, script/captions, review checklist and status declaration are present. "Complete" does not mean published; release requires separate human approval.
