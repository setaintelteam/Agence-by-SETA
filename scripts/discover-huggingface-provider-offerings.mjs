import { fetchProviderOfferings } from "../src/providers/huggingface/provider-offerings.mjs";

try {
  const snapshot = await fetchProviderOfferings();
  console.log(JSON.stringify(snapshot, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
