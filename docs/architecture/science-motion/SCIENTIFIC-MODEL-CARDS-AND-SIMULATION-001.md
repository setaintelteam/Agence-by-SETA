# Scientific Model Cards and Simulation Governance 001

**ID:** SSM-MODEL-001 | **Version:** 1.0.0-draft | **Maturity:** L2 specification; no new solver is implied.

## 1. Purpose
Standardize how Science Motion describes mathematical and scientific models before using them in calculations, simulations or animation. A model card is required whenever a visual depends on a simplified representation of a real system.

## 2. Required model-card fields
1. model_id, title, version and domain;
2. intended use and prohibited interpretations;
3. system boundary and spatial/temporal scale;
4. state variables, parameters, units and valid ranges;
5. governing equations or algorithm description;
6. assumptions and idealizations;
7. initial and boundary conditions;
8. input data sources and preprocessing;
9. numerical method, solver and version where applicable;
10. calibration or parameter-selection method;
11. verification tests and validation evidence;
12. uncertainty and sensitivity information;
13. known failure modes and limitations;
14. provenance, author/reviewer and approval state.

## 3. Model categories
- **Conceptual:** qualitative relationships; no numeric predictive claims.
- **Analytical:** exact or closed-form mathematical relationships under stated assumptions.
- **Numerical:** approximate solution computed from discretized equations.
- **Empirical:** fitted relationships based on observations.
- **Hybrid:** combines physical rules, empirical components or learned models.

State the category in the animation metadata and on-screen when needed.

## 4. Verification versus validation
Verification asks whether the implementation solves the specified equations correctly. Validation asks whether the model adequately represents the real system for its intended use. Passing unit tests does not establish scientific validity. Agreement with one expected output does not establish broad validity.

## 5. Numerical simulation record
A simulation run must record model and solver versions; parameter values and units; initial and boundary conditions; domain, mesh/grid resolution and timestep; numerical tolerances and convergence criteria; random seed and stochastic method, if relevant; hardware/runtime information only when measured; output summaries, warnings and failure status; and benchmark comparisons and known numerical error.

If a required field is unknown, mark it unknown rather than filling a plausible value.

## 6. Determinism and reproducibility
Prefer fixed seeds and deterministic algorithms. If exact reproducibility is impossible, state the source of nondeterminism and define a tolerance-based reproduction criterion. Preserve the original input bundle or stable content hashes where lawful and safe.

## 7. Fluid models
For fluid demonstrations, define the fluid properties, geometry, flow regime, boundary conditions and relevant dimensionless groups. Reynolds number is context-dependent; do not present one threshold as universal across all geometries and conditions. Distinguish streamlines, pathlines and streaklines. State whether the animation is a conceptual illustration, an analytical solution or a numerical simulation.

## 8. Cellular models
For cellular demonstrations, distinguish biochemical reaction networks, transport models, gene-regulatory networks, signaling pathways, agent-based models and spatial reaction-diffusion models. State whether the model represents a particular organism, cell type or experimental context. Do not imply that a generic cell contains every organelle or pathway.

## 9. Biological evidence boundary
A cell model is not a complete organism model. An animal model is not direct evidence of a human outcome. A biomarker is not automatically a clinical endpoint. The model card must describe the evidence bridge, or state that no such bridge is established.

## 10. Animation coupling
Every animated variable must map to a model variable or be labeled as an illustrative control. Units and scale transformations must be documented. If the visual uses normalization, logarithmic scaling, clipping or artistic exaggeration, record it and disclose it where needed.

## 11. Approval states
DRAFT -> TECHNICAL_REVIEW -> DOMAIN_REVIEW -> APPROVED_FOR_ILLUSTRATION. Approval for illustration is not approval for clinical, engineering or operational decision-making.
