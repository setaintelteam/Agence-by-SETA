import test from "node:test";
import assert from "node:assert/strict";
import { createAgenceWebServer } from "../src/web/dev-server.mjs";
import { createConsoleServer } from "../src/console/server.mjs";

async function start(server) {
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
  return server.address().port;
}
async function stop(server) {
  if (!server.listening) return;
  await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
}

test("loopback gateway serves the Agence shell with defensive headers",async()=>{
  const {server}=createAgenceWebServer();
  try {
    const port=await start(server);
    const response=await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(response.status,200);
    assert.match(response.headers.get("content-type"),/text\/html/);
    assert.equal(response.headers.get("x-content-type-options"),"nosniff");
    assert.match(response.headers.get("content-security-policy"),/frame-ancestors 'none'/);
    assert.match(await response.text(),/Agence by SETA/);
  } finally { await stop(server); }
});

test("gateway proxies only the read-only Console endpoints",async()=>{
  const consoleServer=createConsoleServer().server;
  const consolePort=await start(consoleServer);
  const gateway=createAgenceWebServer({consolePort});
  try {
    const webPort=await start(gateway.server);
    const health=await fetch(`http://127.0.0.1:${webPort}/health`);
    assert.equal(health.status,200);
    assert.equal((await health.json()).service,"console.seta");
    const services=await fetch(`http://127.0.0.1:${webPort}/v1/services`);
    assert.equal(services.status,200);
    assert.ok(Array.isArray((await services.json()).items));
    const tasks=await fetch(`http://127.0.0.1:${webPort}/v1/tasks`);
    assert.equal(tasks.status,200);
    assert.equal((await tasks.json()).storage,"ephemeral-memory");
    const atlas=await fetch(`http://127.0.0.1:${webPort}/v1/atlas/projects`);
    assert.equal(atlas.status,200);
    const atlasBody=await atlas.json();
    assert.equal(atlasBody.schema_version,"1.0.0");
    assert.equal(atlasBody.live_repository_connection,false);
    assert.ok(atlasBody.items.some(project=>project.project_id==="atlas-workspace"));
    const snapshot=await fetch(`http://127.0.0.1:${webPort}/v1/atlas/repository-snapshot`);
    assert.equal(snapshot.status,200);
    const snapshotBody=await snapshot.json();
    assert.equal(snapshotBody.source,"github-read-snapshot");
    assert.equal(snapshotBody.live_connection,false);
    assert.equal(snapshotBody.tree_snapshot.truncated,false);
    assert.equal(snapshotBody.branch_snapshot.items.length,127);
    assert.equal(snapshotBody.tree_snapshot.items.length,516);
    const preview=await fetch(`http://127.0.0.1:${webPort}/v1/atlas/file-preview?path=README.md`);
    assert.equal(preview.status,200);
    assert.equal((await preview.json()).path,"README.md");
    const previewUnknown=await fetch(`http://127.0.0.1:${webPort}/v1/atlas/file-preview?path=src/console/server.mjs`);
    assert.equal(previewUnknown.status,404);
    const previewBadQuery=await fetch(`http://127.0.0.1:${webPort}/v1/atlas/file-preview?path=README.md&ref=main`);
    assert.equal(previewBadQuery.status,400);
    const snapshotQuery=await fetch(`http://127.0.0.1:${webPort}/v1/atlas/repository-snapshot?ref=main`);
    assert.equal(snapshotQuery.status,400);
    const atlasQuery=await fetch(`http://127.0.0.1:${webPort}/v1/atlas/projects?state=active`);
    assert.equal(atlasQuery.status,400);
    const audit=await fetch(`http://127.0.0.1:${webPort}/v1/audit/events?limit=1&cursor=0`);
    assert.equal(audit.status,200);
    const auditBody=await audit.json();
    assert.equal(auditBody.source,"task-lifecycle-records");
    assert.equal(auditBody.durable,false);
    assert.equal(auditBody.limit,1);
    assert.equal(auditBody.next_cursor,null);
    const unknown=await fetch(`http://127.0.0.1:${webPort}/v1/tasks/private-id`);
    assert.equal(unknown.status,404);
    const post=await fetch(`http://127.0.0.1:${webPort}/v1/tasks`,{method:"POST"});
    assert.equal(post.status,405);
  } finally { await stop(gateway.server); await stop(consoleServer); }
});

test("gateway does not expose arbitrary repository files",async()=>{
  const {server}=createAgenceWebServer();
  try {
    const port=await start(server);
    for(const path of ["/package.json","/src/console/server.mjs","/../../README.md","/v1/admin"]) {
      const response=await fetch(`http://127.0.0.1:${port}${path}`);
      assert.equal(response.status,404,path);
    }
  } finally { await stop(server); }
});

test("gateway validates ports and timeout settings",()=>{
  assert.throws(()=>createAgenceWebServer({consolePort:0}),RangeError);
  assert.throws(()=>createAgenceWebServer({timeoutMs:10}),RangeError);
});
