export function createFakeProvider({ responder } = {}) {
  return {
    provider: "fake",
    async run(task) {
      const outputText = responder
        ? await responder(task)
        : `SIMULATED RESULT for ${task.task_id}: ${task.objective}`;
      return {
        provider: "fake",
        provider_run_id: `fake-run:${task.task_id}`,
        task_id: task.task_id,
        status: "completed",
        output_text: outputText,
        usage: { model_calls: 0, tool_calls: 0, tokens: 0 },
        evidence_refs: [`fake-evidence:${task.task_id}`]
      };
    }
  };
}
