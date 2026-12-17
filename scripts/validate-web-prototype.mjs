import { readFileSync } from "node:fs";

const files = [
  ["apps/web/index.html", ["<!doctype html>", 'id="main"', 'id="paletteBackdrop"', 'id="taskModal"', 'id="activityChart"', 'rel="stylesheet"']],
  ["apps/web/styles.css", [":root", "[data-theme=\"light\"]", "@media(max-width:760px)", "prefers-reduced-motion", ":focus-visible"]],
  ["apps/web/app.js", ["function navigate", "function openPalette", "function addTask", "function updateChart", "localStorage", "Ctrl+K"]],
  ["scripts/serve-web.mjs", ['const host = "127.0.0.1"', "Content-Security-Policy", "Method not allowed", "Invalid path"]]
];
let failed = false;
for (const [path, required] of files) {
  const content = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  let fileFailed = false;
  for (const token of required) {
    if (!content.includes(token)) {
      console.error(`FAIL: ${path} missing required marker: ${token}`);
      failed = true;
      fileFailed = true;
    }
  }
  if (!fileFailed) console.log(`PASS: ${path}`);
}
if (failed) process.exitCode = 1;
