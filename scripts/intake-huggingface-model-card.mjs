import { fetchModelCardArtifact } from "../src/providers/huggingface/model-card-intake.mjs";

const [modelId, revision] = process.argv.slice(2);
if (!modelId || !revision || process.argv.includes("--help")) {
  console.error("Usage: node scripts/intake-huggingface-model-card.mjs <namespace/model> <immutable-commit-sha>");
  process.exitCode = 1;
} else {
  try {
    const artifact = await fetchModelCardArtifact({ modelId, revision });
    console.log(JSON.stringify(artifact, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
