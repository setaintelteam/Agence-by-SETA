import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path,import.meta.url),"utf8");

test("Agence shell includes core workspaces and accessible navigation",async()=>{
 const html=await read("../web/index.html");
 for(const label of ["AGENCE","Overview","Intelligence","SETA Console","ATLAS","SF-001 Registry","Research & Vitalistics"]) assert.ok(html.includes(label),`missing ${label}`);
 assert.match(html,/aria-label="Primary navigation"/);
 assert.match(html,/aria-live="polite"/);
 assert.match(html,/name="viewport"/);
});
test("browser shell uses a restrictive content security policy and external modules",async()=>{
 const html=await read("../web/index.html");
 assert.match(html,/Content-Security-Policy/);
 assert.match(html,/script-src 'self'/);
 assert.match(html,/type="module" src="\.\/app\.mjs"/);
 assert.doesNotMatch(html,/<script[^>]*>\s*[^<]/i);
 assert.doesNotMatch(html,/type=["']password["']/i);
});
test("client has no credential storage or write methods",async()=>{
 const client=await read("../web/api-client.mjs");
 assert.match(client,/method: "GET"/);
 assert.match(client,/credentials: "same-origin"/);
 assert.doesNotMatch(client,/localStorage|sessionStorage|Authorization|Bearer /i);
 assert.match(client,/ALLOWED_PATHS/);
});
test("responsive shell supports narrow screens and reduced motion",async()=>{
 const css=await read("../web/styles.css");
 assert.match(css,/@media\(max-width:700px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});
