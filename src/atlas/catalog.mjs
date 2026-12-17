export const ATLAS_CATALOGUE_VERSION = "1.0.0";

export const ATLAS_PROJECTS = Object.freeze([
  Object.freeze({
    project_id: "agence-web-platform",
    name: "Agence Web Platform",
    description: "Unified application shell, Console workbench and workspace integration.",
    maturity: "L3 local development",
    status: "In progress",
    repository: { name: "Agence-by-SETA", path: "setaintelteam/Agence-by-SETA", ref: "sprint-038/console-safe-projections-refresh" },
    capabilities: { repository_api: false, clone: false, build: false, deploy: false, external_execution: false }
  }),
  Object.freeze({
    project_id: "atlas-workspace",
    name: "ATLAS Workspace",
    description: "Project catalogue, repository metadata and engineering workspace foundations.",
    maturity: "L2 contract baseline",
    status: "Catalogue integration",
    repository: { name: "Agence-by-SETA", path: "setaintelteam/Agence-by-SETA", ref: "sprint-039/atlas-project-catalogue-workspace" },
    capabilities: { repository_api: false, clone: false, build: false, deploy: false, external_execution: false }
  }),
  Object.freeze({
    project_id: "sf-001-registry",
    name: "SF-001 Arithmetic Registry",
    description: "Arithmetic record and persistence qualification contracts; durable storage is not connected.",
    maturity: "L2 specification",
    status: "Persistence unverified",
    repository: { name: "Agence-by-SETA", path: "setaintelteam/Agence-by-SETA", ref: "main" },
    capabilities: { repository_api: false, clone: false, build: false, deploy: false, external_execution: false }
  }),
  Object.freeze({
    project_id: "trine-trika-languages",
    name: "TRINE and TRIKA",
    description: "Balanced-ternary and threefold language specifications, examples and validation foundations.",
    maturity: "L2 specification",
    status: "Specification",
    repository: { name: "Agence-by-SETA", path: "setaintelteam/Agence-by-SETA", ref: "main" },
    capabilities: { repository_api: false, clone: false, build: false, deploy: false, external_execution: false }
  })
]);

export function getAtlasProjectCatalogue() {
  return {
    schema_version: ATLAS_CATALOGUE_VERSION,
    source: "checked-in-synthetic-catalogue",
    live_repository_connection: false,
    items: ATLAS_PROJECTS.map(project => ({
      ...project,
      repository: { ...project.repository },
      capabilities: { ...project.capabilities }
    })),
    count: ATLAS_PROJECTS.length
  };
}
