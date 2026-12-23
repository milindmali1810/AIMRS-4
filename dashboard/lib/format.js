export const STATUSES = ["open", "in_progress", "resolved", "escalated"];
export const STATUS_LABEL = { open: "Open", in_progress: "In Progress", resolved: "Resolved", escalated: "Escalated" };
export const PRIORITIES = ["P1", "P2", "P3"];
export const ISSUES = ["no_internet", "slow_speed", "no_signal", "billing", "other"];
export const ISSUE_LABEL = { no_internet: "No internet", slow_speed: "Slow speed", no_signal: "No signal", billing: "Billing", other: "Other" };

export function maskMobile(m) {
  const s = String(m || "");
  return s.length === 10 ? `${s.slice(0, 2)}••••••${s.slice(-2)}` : "—";
}
export function fmtIST(d) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
// SLA hours from the API's own sla text ("within 24 hours"). Null when the text has no hours.
export function slaHours(sla) {
  const m = /within\s+(\d+)\s+hours?/i.exec(String(sla || ""));
  return m ? Number(m[1]) : null;
}
export function slaDue(created_at, sla) {
  const h = slaHours(sla);
  return h == null || !created_at ? null : new Date(new Date(created_at).getTime() + h * 3600e3);
}
// Normalise a ticket id for matching against spoken transcripts: "A. T. 4 2" -> "AT42"
export const normId = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
