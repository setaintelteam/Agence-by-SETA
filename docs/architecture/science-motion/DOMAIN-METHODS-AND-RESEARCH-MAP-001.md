# Science Motion Domain Methods and Research Map 001

**ID:** SSM-DOMAIN-001 | **Version:** 1.0.0-draft | **Maturity:** L2 domain framework

## 1. Purpose
Define a shared research method across the six Science Motion capability domains while preserving the technical differences between arithmetic, mathematics, biology, cellular systems, fluid mechanics and animation.

## 2. Arithmetic intelligence
Scope: integers, rational values, number bases, balanced ternary, exact arithmetic, symbolic expressions and three-valued logic.

Method:
- define representation and canonical encoding;
- identify range, overflow and precision rules;
- provide known-answer test vectors;
- distinguish exact integer arithmetic from floating-point approximation;
- record conversions between balanced ternary and decimal without changing value;
- state the semantics of unknown/indeterminate values in Kleene K3 logic.

SETA references include TRINE and TRIKA specifications and the existing balanced-ternary reference engine. The example +0− is a representation example whose positional value must be calculated and tested; it is not a new claim about physical reality.

## 3. Mathematical and scientific intelligence
Scope: algebra, geometry, calculus, statistics, mechanics, chemistry, astronomy and related fields.
- define symbols, dimensions, units and domains;
- show intermediate steps for educational calculations;
- validate with independent methods or reference vectors;
- state approximation and rounding rules;
- distinguish theorem, empirical law, model and conjecture.

## 4. Vitalistics intelligence
Scope: living systems from organism to organ, tissue, cell, organelle, molecule and environment.
- declare species, tissue, developmental and environmental context;
- distinguish structure, function, mechanism and observed outcome;
- track evidence maturity and uncertainty;
- avoid anthropomorphic or teleological explanations unless explicitly framed as metaphor;
- separate healthspan, lifespan, survival, function and quality-of-life endpoints.

The existing Vitalistics evidence ladder remains authoritative unless a versioned decision changes it.

## 5. Cellular computation intelligence
Scope: cellular signaling, gene regulation, transport, feedback, energy conversion and biochemical networks.
- define cell type and biological context;
- map entities, interactions, compartments and timescales;
- label activation, inhibition, transport, binding and conversion distinctly;
- include feedback loops and delays when material;
- identify stochasticity and cell-to-cell variation;
- distinguish a schematic pathway from a validated quantitative model.

Avoid presenting a cell as a miniature computer in a literal sense. “Computation” is a useful systems analogy for information processing and regulation, not evidence that cells execute software instructions.

## 6. Fluid mathematics intelligence
Scope: fluids, pressure, velocity, viscosity, conservation, vortices, waves and turbulence.
- identify fluid, geometry and flow conditions;
- define coordinate frame and units;
- explain conservation of mass and momentum where relevant;
- distinguish idealized flow from measured or simulated flow;
- document Reynolds, Froude or other dimensionless groups only when applicable;
- label particle traces and field visualizations accurately.

## 7. Animation intelligence
Scope: visual explanation, timing, typography, narration, motion, composition, accessibility and media packaging.
- one learning objective per short video;
- a single central question and clear answer;
- one visual idea per scene;
- pacing appropriate to complexity, not a fixed claim of attention span;
- captions and on-screen labels carry essential meaning;
- animation choices must preserve the scientific semantics.

## 8. Cross-domain projects
A project may combine domains, for example fluid transport across a cellular membrane. The research brief must identify the primary domain and secondary domains, and each claim must be reviewed by an appropriate domain reviewer. Do not let a metaphor from one domain become an asserted mechanism in another.

## 9. Research question template
- What phenomenon or mathematical object is being explained?
- What is the system boundary?
- What is known, unknown and contested?
- Which variables and units matter?
- What is the simplest valid model?
- What evidence supports the explanation?
- What common misconception should the animation correct?
- What must the viewer not infer?
- What test or calculation can independently check the result?

## 10. Initial prototype order
Start with exact arithmetic (ANIM-001) to prove the scene pipeline, then a carefully bounded geometry example, then cellular and fluid examples after model-card and domain-review processes are operating.
