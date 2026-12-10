import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawn} from "node:child_process";
import {createFileBackedSharedLedger} from "../../src/agent-orchestration/file-backed-ledger.mjs";
import {qualifySf001Recovery} from "../../src/agent-orchestration/sf001-recovery-qualification.mjs";

async function fixture(t){const directory=await mkdtemp(join(tmpdir(),"seta-sf001-"));t.after(()=>rm(directory,{recursive:true,force:true}));return {directory,ledger:createFileBackedSharedLedger({directory,lockTimeoutMs:3000})};}
function child(source){return new Promise((resolve,reject)=>{const p=spawn(process.execPath,["--input-type=module","-e",source],{stdio:["ignore","pipe","pipe"]});let out="",err="";p.stdout.on("data",x=>out+=x);p.stderr.on("data",x=>err+=x);p.on("error",reject);p.on("close",code=>code===0?resolve(out):reject(new Error("child_exit_"+code+":"+err)));});}

test("independent Node processes serialize atomic idempotency claims",async t=>{
 const {directory,ledger}=await fixture(t);
 const moduleUrl=new URL("../../src/agent-orchestration/file-backed-ledger.mjs",import.meta.url).href;
 const sources=["worker-a","worker-b"].map(id=>`import {createFileBackedSharedLedger} from ${JSON.stringify(moduleUrl)}; const l=createFileBackedSharedLedger({directory:${JSON.stringify(directory)},lockTimeoutMs:5000}); const r=await l.claim("shared-process-key",${JSON.stringify(id)}); process.stdout.write(JSON.stringify(r));`);
 const results=await Promise.all(sources.map(child));
 const claims=results.map(x=>JSON.parse(x));
 assert.equal(claims.filter(x=>x.accepted).length,1);
 assert.equal(claims.filter(x=>!x.accepted).length,1);
 assert.equal((await ledger.verify()).valid,true);
});

test("recovery qualification marks unfinished work for manual review only",async t=>{
 const {ledger}=await fixture(t);
 await ledger.append({type:"task.assigned",task_id:"interrupted-1",swarm_id:"engineering"});
 const result=await qualifySf001Recovery({ledger});
 assert.equal(result.status,"operator_review_required");
 assert.equal(result.interrupted_count,1);
 assert.equal(result.automatic_replay,false);
 assert.equal(result.operator_approval_required,true);
});

test("clean journal qualifies without suggesting recovery work",async t=>{
 const {ledger}=await fixture(t);
 await ledger.append({type:"task.assigned",task_id:"done-1"});
 await ledger.append({type:"task.result",task_id:"done-1",status:"completed"});
 const result=await qualifySf001Recovery({ledger});
 assert.equal(result.status,"clean");
 assert.equal(result.interrupted_count,0);
 assert.equal(result.operator_approval_required,false);
});

test("integrity corruption blocks recovery assessment",async t=>{
 const {ledger}=await fixture(t);
 await ledger.append({type:"event.record",value:"untouched"});
 const raw=await readFile(ledger.filePath,"utf8");
 await writeFile(ledger.filePath,raw.replace("untouched","altered"));
 await assert.rejects(()=>qualifySf001Recovery({ledger}),/journal_hash_chain_invalid/);
});

test("stale lock fails closed instead of being stolen",async t=>{
 const {directory,ledger}=await fixture(t);
 const {mkdir,writeFile}=await import("node:fs/promises");
 await mkdir(ledger.filePath+".lock");
 await writeFile(join(ledger.filePath+".lock","owner.json"),JSON.stringify({pid:999999,created_at:"stale"}));
 await assert.rejects(()=>ledger.append({type:"must.not.append"}),/ledger_lock_timeout_or_stale_lock/);
});

test("journal remains verifiable after concurrent appenders",async t=>{
 const {directory,ledger}=await fixture(t);
 await Promise.all(Array.from({length:12},(_,i)=>ledger.append({type:"concurrent.event",task_id:"t-"+i})));
 const snapshot=await ledger.snapshot();
 assert.equal(snapshot.length,12);
 assert.equal((await ledger.verify()).event_count,12);
});
