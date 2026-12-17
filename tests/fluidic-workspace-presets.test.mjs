import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
test("workspace exposes accessible preset save, restore, export, import, delete and reset controls", () => {
 const html=read("../apps/web/index.html"), app=read("../apps/web/app.js");
 for(const id of ["workspacePresetName","workspacePresetSave","workspacePresetSelect","workspacePresetLoad","workspacePresetExport","workspacePresetImport","workspacePresetDelete","workspacePresetReset","workspacePresetFile"]) assert.match(html,new RegExp(`id="${id}"`));
 assert.match(app,/createPresetStore/); assert.match(app,/panelEngine\.restore\(preset\.snapshot\)/); assert.match(app,/parseWorkspacePreset/); assert.match(app,/128 \* 1024/);
});
test("preset UI stays local-only and has no fetch-based synchronization",()=>{
 const html=read("../apps/web/index.html"), app=read("../apps/web/app.js");
 assert.match(html,/stay in this browser only/); assert.doesNotMatch(app,/fetch\s*\(/);
});
test("ATLAS boundary remains data-only and does not claim live GPU integration",()=>{
 const contract=read("../docs/architecture/AGENCE-WORKSPACE-PRESET-AND-ATLAS-DATA-CONTRACT-001.md");
 assert.match(contract,/read-only, versioned data records/); assert.match(contract,/ATLAS preview is currently illustrative/);
});
