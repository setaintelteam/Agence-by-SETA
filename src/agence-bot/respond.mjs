const MAX_MESSAGE_CHARS = 4000;

export function respondToAgenceMessage(message, { now = () => new Date() } = {}) {
  if (typeof message !== "string") {
    throw new TypeError("message must be a string");
  }

  const normalized = message.trim().replace(/\\s+/g, " ");
  if (!normalized) {
    throw new RangeError("message must not be empty");
  }
  if (normalized.length > MAX_MESSAGE_CHARS) {
    throw new RangeError("message exceeds the 4000 character limit");
  }

  const lower = normalized.toLowerCase();
  let intent = "unmatched";
  let reply;

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)[!. ]*$/i.test(normalized)) {
    intent = "greeting";
    reply = "Hello. I’m Agence Bot, the first local prototype for Agence by SETA. I can explain this prototype and report its current boundaries. Type “help” to see the available commands.";
  } else if (/\\b(help|commands|what can you do)\\b/i.test(lower)) {
    intent = "help";
    reply = "I can respond to four starter intents: greetings, “help”, “status”, and “what is Agence?”. I do not yet have a connected language model, project-file retrieval, personal memory, or external tools.";
  } else if (/\\b(status|is it working|what is working|progress)\\b/i.test(lower)) {
    intent = "status";
    reply = "Agence Bot is a local deterministic prototype. Its message endpoint and rule-based responses are implemented in the repository. Model inference, durable conversation storage, authentication, external tools, and deployment are not connected or verified.";
  } else if (/\\bwhat is agence\\b|\\bagence by seta\\b/i.test(lower)) {
    intent = "about";
    reply = "Agence by SETA is the source-controlled engineering project for task intake, planning, tools, services, and evidence-led execution. This bot is only its initial local conversation interface; it does not yet operate the wider Agence system.";
  } else {
    reply = "I received your message, but this prototype does not yet understand open-ended requests. Try “help”, “status”, or “what is Agence?”. A model provider and approved tools have not been connected.";
  }

  const timestamp = now();
  if (!(timestamp instanceof Date) || Number.isNaN(timestamp.getTime())) {
    throw new TypeError("now must return a valid Date");
  }

  return {
    bot_id: "AGENCE-BOT-001",
    bot_name: "Agence Bot",
    maturity: "L3",
    mode: "LOCAL_RULES_ONLY",
    intent,
    reply,
    generated_at: timestamp.toISOString(),
    external_model_used: false,
    external_tools_used: false,
    persistence: "none"
  };
}
