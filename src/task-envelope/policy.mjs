function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function deny(code, mode) {
  return { allowed: false, code, mode: typeof mode === "string" ? mode : null };
}

function validTime(value) {
  const match = typeof value === "string"
    ? /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/.exec(value)
    : null;
  if (!match) return null;

  const [, yearText, monthText, dayText, hourText, minuteText, secondText, , , offsetHourText, offsetMinuteText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const second = Number(secondText);
  const offsetHour = offsetHourText === undefined ? 0 : Number(offsetHourText);
  const offsetMinute = offsetMinuteText === undefined ? 0 : Number(offsetMinuteText);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  if (month < 1 || month > 12 || day < 1 || day > monthDays[month - 1] ||
      hour > 23 || minute > 59 || second > 59 || offsetHour > 23 || offsetMinute > 59) {
    return null;
  }
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

export function evaluateTaskPolicy(envelope, context = {}, now = new Date()) {
  if (!isRecord(envelope) || !isRecord(envelope.actor) || !isRecord(envelope.authorization) ||
      typeof envelope.task_id !== "string" || envelope.task_id.trim().length === 0 ||
      typeof envelope.task_type !== "string" || envelope.task_type.trim().length === 0 ||
      typeof envelope.actor.principal_id !== "string" || envelope.actor.principal_id.trim().length === 0 ||
      (envelope.requested_capabilities !== undefined &&
       (!Array.isArray(envelope.requested_capabilities) ||
        !envelope.requested_capabilities.every(item => typeof item === "string" && item.length > 0)))) {
    return deny("INVALID_ENVELOPE", envelope?.mode);
  }

  const mode = envelope.mode;
  const decision = envelope.authorization.decision;
  if (!["simulation", "test", "live"].includes(mode)) return deny("INVALID_MODE", mode);
  if (!["DENY", "TEST_ONLY", "APPROVED"].includes(decision)) return deny("INVALID_DECISION", mode);
  if (!isRecord(context)) return deny("POLICY_CONTEXT_INVALID", mode);

  if (!isRecord(context.authenticatedActor) ||
      typeof context.authenticatedActor.principal_id !== "string" ||
      context.authenticatedActor.principal_id.trim().length === 0 ||
      context.authenticatedActor.principal_id !== envelope.actor.principal_id) {
    return deny("ACTOR_NOT_AUTHENTICATED_OR_MISMATCHED", mode);
  }

  if (!Array.isArray(context.grantedCapabilities) ||
      !context.grantedCapabilities.every(item => typeof item === "string")) {
    return deny("CAPABILITY_CONTEXT_MISSING_OR_INVALID", mode);
  }

  const grants = new Set(context.grantedCapabilities);
  const requiredCapabilities = [envelope.task_type, ...(envelope.requested_capabilities ?? [])];
  if (requiredCapabilities.some(capability => !(grants.has("*") || grants.has(capability)))) {
    return deny("CAPABILITY_NOT_GRANTED", mode);
  }

  if (decision === "DENY") return deny("EXPLICITLY_DENIED", mode);
  if (decision === "TEST_ONLY") {
    if (mode === "live") return deny("TEST_ONLY_CANNOT_RUN_LIVE", mode);
    return { allowed: true, code: "TEST_SCOPE_ALLOWED", mode };
  }

  if (mode !== "live") {
    return { allowed: true, code: "NON_LIVE_APPROVED_SCOPE_ALLOWED", mode };
  }

  const approval = context.approvalRecord;
  if (!isRecord(approval) || approval.decision !== "APPROVED") {
    return deny("TRUSTED_LIVE_APPROVAL_REQUIRED", mode);
  }
  if (approval.task_id !== envelope.task_id || approval.task_type !== envelope.task_type) {
    return deny("APPROVAL_TASK_MISMATCH", mode);
  }
  if (typeof approval.approver_id !== "string" || approval.approver_id.trim().length === 0) {
    return deny("APPROVER_ID_REQUIRED", mode);
  }

  const requestedScope = envelope.authorization.scope;
  if (!Array.isArray(requestedScope) || !requestedScope.every(item => typeof item === "string") ||
      !Array.isArray(approval.scope) || !approval.scope.every(item => typeof item === "string") ||
      requestedScope.some(scope => !approval.scope.includes(scope))) {
    return deny("APPROVAL_SCOPE_MISMATCH", mode);
  }

  const approvedAt = validTime(approval.approved_at);
  const expiresAt = validTime(approval.expires_at);
  const nowTime = now instanceof Date ? now.getTime() : Date.parse(now);
  if (approvedAt === null || expiresAt === null || !Number.isFinite(nowTime) || approvedAt >= expiresAt) {
    return deny("APPROVAL_TIME_INVALID", mode);
  }
  if (approvedAt > nowTime) return deny("APPROVAL_NOT_YET_VALID", mode);
  if (expiresAt <= nowTime) return deny("APPROVAL_EXPIRED", mode);

  return { allowed: true, code: "LIVE_APPROVAL_VERIFIED", mode };
}
