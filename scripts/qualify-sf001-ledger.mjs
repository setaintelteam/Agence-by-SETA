import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createFileBackedSharedLedger} from "../src/agent-orchestration/file-backed-ledger.mjs";
import {qualifySf001Recovery} from "../src/agent-orchestration/sf001-recovery-qualification.mjs";

const directory=await mkdtemp(join(tmpdir(),"seta-sf001-qualification-"));
try {
  const ledger=createFileBackedSharedLedger({directory});
  await ledger.append({type:"qualification.started",task_id:"qualification"});
  await ledger.append({type:"task.assigned",task_id:"qualification",swarm_id:"validation"});
  await ledger.append({type:"task.result",task_id:"qualification",status:"completed"});
  const result=await qualifySf001Recovery({ledger});
  if(result.status!=="clean" || result.integrity.valid!==true) throw new Error("sf001_qualification_failed");
  process.stdout.write(JSON.stringify({status:result.status,event_count:result.integrity.event_count,automatic_replay:result.automatic_replay})+"\n");
} finally {
  await rm(directory,{recursive:true,force:true});
}
