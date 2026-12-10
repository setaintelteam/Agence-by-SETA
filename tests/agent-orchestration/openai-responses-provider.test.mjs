import test from "node:test";
import assert from "node:assert/strict";
import { createOpenAIResponsesProvider } from "../../src/agent-orchestration/openai-responses-provider.mjs";

const task = (execution_mode = "propose") => ({
  task_id: "openai-task-1", agent_role: "architecture-lead",
  objective: "Propose a bounded interface", acceptance_criteria: ["Describe interface"],
  execution_mode
});

test("OpenAI adapter is disabled by default and makes no network request", async () => {
  let called = false;
  const provider = createOpenAIResponsesProvider({model:"configured-model",apiKeyProvider:()=>"test-key",fetchImpl:async()=>{called=true;}});
  const result = await provider.run(task());
  assert.equal(result.status, "refused");
  assert.equal(result.error_code, "openai_paid_usage_not_enabled");
  assert.equal(called, false);
});

test("requires explicit paid-usage approval before network access", async () => {
  let called = false;
  const provider = createOpenAIResponsesProvider({model:"configured-model",enabled:true,paidUsageApproved:false,apiKeyProvider:()=>"test-key",fetchImpl:async()=>{called=true;}});
  assert.equal((await provider.run(task())).status, "refused");
  assert.equal(called, false);
});

test("uses Responses API endpoint and normalizes a successful response", async () => {
  let request;
  const provider = createOpenAIResponsesProvider({
    model:"approved-model", enabled:true, paidUsageApproved:true,
    apiKeyProvider:()=>"injected-test-secret",
    fetchImpl:async(url,options)=>{
      request={url,options};
      return {ok:true,json:async()=>({id:"resp-test-1",output_text:"A bounded interface proposal.",usage:{input_tokens:10,output_tokens:8}})};
    }
  });
  const result = await provider.run(task());
  assert.equal(request.url,"https://api.openai.com/v1/responses");
  assert.equal(request.options.method,"POST");
  assert.equal(request.options.headers.Authorization,"Bearer injected-test-secret");
  const body=JSON.parse(request.options.body);
  assert.equal(body.model,"approved-model");
  assert.equal(result.status,"completed");
  assert.equal(result.provider_run_id,"resp-test-1");
  assert.equal(result.evidence_refs[0],"provider-response:resp-test-1");
  assert.deepEqual(result.usage,{input_tokens:10,output_tokens:8});
  assert.equal(body.input.includes("injected-test-secret"),false);
});

test("denies simulation mode on the paid OpenAI adapter", async () => {
  let called = false;
  const provider = createOpenAIResponsesProvider({
    model:"approved-model",enabled:true,paidUsageApproved:true,
    apiKeyProvider:()=>"test-secret",fetchImpl:async()=>{called=true;}
  });
  const result=await provider.run(task("simulation"));
  assert.equal(result.error_code,"execution_mode_not_supported_by_openai_adapter");
  assert.equal(called,false);
});

test("fails closed when secret provider has no key", async () => {
  let called = false;
  const provider = createOpenAIResponsesProvider({
    model:"approved-model",enabled:true,paidUsageApproved:true,
    apiKeyProvider:()=>undefined,fetchImpl:async()=>{called=true;}
  });
  assert.equal((await provider.run(task())).error_code,"api_key_unavailable");
  assert.equal(called,false);
});

test("normalizes provider HTTP failures without exposing response body", async () => {
  const provider = createOpenAIResponsesProvider({
    model:"approved-model",enabled:true,paidUsageApproved:true,
    apiKeyProvider:()=>"test-secret",fetchImpl:async()=>({ok:false,status:429})
  });
  const result=await provider.run(task());
  assert.equal(result.error_code,"provider_http_429");
  assert.equal(JSON.stringify(result).includes("test-secret"),false);
});
