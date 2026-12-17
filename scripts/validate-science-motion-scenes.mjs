import { readFileSync } from "node:fs";
import { validateAnimationScene } from "../src/science-motion/scene-validator.mjs";

const fixturePath = new URL("../examples/science-motion/animation-scene-balanced-ternary-001.json", import.meta.url);
const fixture = JSON.parse(readFileSync(fixturePath, "utf8"));
const result = validateAnimationScene(fixture);

if (!result.valid) {
  console.error("FAIL: Science Motion scene validation", result.errors);
  process.exit(1);
}

console.log("PASS: balanced-ternary animation scene schema and semantic validation");
