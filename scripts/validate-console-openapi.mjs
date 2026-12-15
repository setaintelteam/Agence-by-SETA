import { pathToFileURL } from "node:url";
import { validateConsoleOpenApiContract } from "../src/console/openapi-contract.mjs";

const result = await validateConsoleOpenApiContract();
if (!result.valid) {
  process.stderr.write(result.errors.join("\n") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write(`console.seta OpenAPI ${result.version}: ${result.paths.length} paths and ${result.externalReferences.length} local references validated.\n`);
}
