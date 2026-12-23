import { sql, audit } from "./db";
import { hmacHex } from "./session";
import { ISSUES, PRIORITIES, normId } from "./format";

// Persist a ticket ONLY from a confirmed Airtel API response. Idempotent on ticket_id.
export async function persistConfirmedTicket({ request, response, latencyMs, actor = "bolna_tool_proxy", isTest = false }) {
  if (!(response && response.created === true && typeof response.ticket_id === "string" && response.ticket_id))
    return { persisted: false, reason: "not_confirmed" };
  const mobile = String(response.mobile ?? request.mobile ?? "");
  const issue = String(response.issue ?? request.issue ?? "");
  const priority = String(response.priority ?? request.priority ?? "");
  if (!/^\d{10}$/.test(mobile) || !ISSUES.includes(issue) || !PRIORITIES.includes(priority))
    return { persisted: false, reason: "unexpected_shape" };

  const rows = await sql`
    WITH c AS (
      INSERT INTO customers (mobile) VALUES (${mobile})
      ON CONFLICT (mobile) DO UPDATE SET last_seen_at = now()
      RETURNING id
    )
    INSERT INTO tickets (ticket_id, source, customer_id, mobile, issue, priority, sla, summary, api_message,
                         api_request, api_response, api_latency_ms, is_test)
    SELECT ${response.ticket_id}, 'mesa_api', c.id, ${mobile}, ${issue}, ${priority}, ${response.sla ?? null},
           ${request.summary ?? null}, ${response.message ?? null},
           ${JSON.stringify(request)}::jsonb, ${JSON.stringify(response)}::jsonb, ${latencyMs ?? null}, ${isTest === true}
    FROM c
    ON CONFLICT (ticket_id) DO NOTHING
    RETURNING id`;
  const inserted = rows.length === 1;
  await audit(inserted ? "ticket_persisted" : "ticket_duplicate_ignored", actor, response.ticket_id,
    { issue, priority, latency_ms: latencyMs });
  if (inserted) {
    await sql`INSERT INTO ticket_status_history (ticket_pk, from_status, to_status, changed_by, note)
              VALUES (${rows[0].id}, NULL, 'open', ${actor}, 'Created from confirmed Airtel API response')`;
    await linkTicketsToCalls();
  }
  return { persisted: true, inserted };
}

export async function persistWithRetry(args, attempts = 3) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try { return await persistConfirmedTicket(args); }
    catch (e) { lastErr = e; await new Promise((r) => setTimeout(r, 250 * 3 ** i)); }
  }
  // Database unavailable after Airtel confirmed creation: keep a signed copy for reconciliation.
  // Never re-call the Airtel create endpoint for this.
  const record = JSON.stringify({ request: args.request, response: args.response, latencyMs: args.latencyMs, isTest: args.isTest === true, at: new Date().toISOString() });
  const sig = await hmacHex(process.env.TOOL_PROXY_SECRET, record);
  console.error("UNPERSISTED_TICKET", JSON.stringify({ record, sig }), String(lastErr?.message || lastErr));
  return { persisted: false, reason: "db_unavailable" };
}

// Link tickets to call sessions when the confirmed ticket ID was spoken in that call's transcript.
// This is a display link only; the ticket's existence is proven by api_response, never by a transcript.
export async function linkTicketsToCalls() {
  const open = await sql`SELECT id, ticket_id FROM tickets WHERE call_session_id IS NULL ORDER BY id DESC LIMIT 200`;
  if (!open.length) return;
  const calls = await sql`SELECT id, transcript FROM call_sessions WHERE transcript IS NOT NULL
                          AND updated_at > now() - interval '7 days'`;
  for (const t of open) {
    const id = normId(t.ticket_id);
    const hit = calls.find((c) => normId(c.transcript).includes(id));
    if (hit) await sql`UPDATE tickets SET call_session_id = ${hit.id} WHERE id = ${t.id} AND call_session_id IS NULL`;
  }
}
