export const SERVICE_CATALOG = Object.freeze([
  {
    service_id: "agence-bot",
    name: "Agence Bot",
    maturity: "L3",
    implementation_state: "local-deterministic-chat-endpoint",
    availability: "local-only",
    evidence: "Rule-based responder and POST /v1/chat endpoint are present in the repository.",
    limitations: "No generative model, durable conversation storage, authentication, external tools, or deployment is established."
  },
  {
    service_id: "agence-core",
    name: "Agence Core",
    maturity: "L3",
    implementation_state: "task-envelope-validator-and-lifecycle-helper",
    availability: "not-deployed",
    evidence: "Versioned Node.js validator and deterministic lifecycle helper are present in this repository.",
    limitations: "No planner, dispatcher, durable queue, or production execution runtime is established."
  },
  {
    service_id: "console-seta",
    name: "console.seta",
    maturity: "L4",
    production_maturity: "L1-L2",
    implementation_state: "local-development-api-tested",
    availability: "local-only",
    evidence: "Local HTTP API and 10 HTTP tests; all 32 repository Node.js tests passed in GitHub Actions.",
    limitations: "No hosted UI, identity provider, production authorization, durable storage, or external dispatch."
  },
  {
    service_id: "sf-001",
    name: "SF-001 Arithmetic Ledger",
    maturity: "L2",
    implementation_state: "contract-only",
    availability: "not-connected",
    evidence: "Ledger and persistence qualification contract is documented.",
    limitations: "No production backend is qualified; prior Make Data Store capacity was unavailable."
  },
  {
    service_id: "trine",
    name: "TRINE",
    maturity: "L3",
    implementation_state: "haskell-arithmetic-reference-package",
    availability: "not-deployed",
    evidence: "Balanced-ternary and TAM reference modules and Cabal tests are committed.",
    limitations: "Compiler and test execution evidence is not yet recorded for this environment."
  },
  {
    service_id: "trika",
    name: "TRIKA",
    maturity: "L2",
    implementation_state: "language-baseline-specification",
    availability: "not-deployed",
    evidence: "Language baseline is preserved in the repository.",
    limitations: "No compiler or runtime is established."
  },
  {
    service_id: "atlas",
    name: "ATLAS",
    maturity: "L2",
    implementation_state: "architecture-and-concept",
    availability: "not-connected",
    evidence: "ATLAS is identified as a SETA service domain in the repository architecture.",
    limitations: "No production simulation runtime or physical-world integration is established."
  },
  {
    service_id: "sreek-os",
    name: "SREEK OS",
    maturity: "L2",
    implementation_state: "gateway-reference-only",
    availability: "not-connected",
    evidence: "A test-only desktop session gateway is referenced in project records.",
    limitations: "No deployed desktop runtime or physical hardware execution is established."
  },
  {
    service_id: "fvgpu",
    name: "SETA FVGPU",
    maturity: "L2",
    implementation_state: "simulation-contract-only",
    availability: "not-connected",
    evidence: "Virtual resource allocation is represented as a simulation-only concept.",
    limitations: "No physical GPU allocation or execution is claimed."
  }
].map(Object.freeze));
