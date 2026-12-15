import { discoverHubModels } from "../src/providers/huggingface/hub-discovery.mjs";

function parseArgs(argv) {
  const options = {};
  const values = new Map([
    ["--search", "search"],
    ["--pipeline-tag", "pipelineTag"],
    ["--inference-provider", "inferenceProvider"],
    ["--limit", "limit"],
    ["--max-pages", "maxPages"],
    ["--sort", "sort"]
  ]);
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--help") return { help: true };
    if (flag === "--gated") { options.gated = true; continue; }
    if (flag === "--no-gated") { options.gated = false; continue; }
    const key = values.get(flag);
    if (!key || index + 1 >= argv.length || argv[index + 1].startsWith("--")) {
      throw new TypeError("invalid_discovery_cli_argument_" + flag);
    }
    const value = argv[++index];
    options[key] = ["limit", "maxPages"].includes(key) ? Number(value) : value;
  }
  return options;
}

const help = `Agence Hugging Face metadata discovery (read-only; no weights or inference)
Usage: node scripts/discover-huggingface-models.mjs [options]
  --search TEXT             Search model IDs
  --pipeline-tag TEXT       Filter by Hub task tag, e.g. text-generation
  --inference-provider ID   Filter by provider availability
  --gated | --no-gated      Include only gated or non-gated models
  --limit N                 Maximum normalized records (1-100; default 30)
  --max-pages N             Maximum pages to fetch (1-5; default 2)
  --sort downloads|likes|lastModified|createdAt|trendingScore
  --help                    Show this help
This command makes bounded public GET requests to Hugging Face Hub metadata APIs.
It does not download model weights, call inference, or incur provider inference charges.`;

try {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(help);
  } else {
    const result = await discoverHubModels(options);
    console.log(JSON.stringify(result, null, 2));
    if (result.truncated) process.exitCode = 2;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
