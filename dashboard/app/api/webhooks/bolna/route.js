import { sql, audit } from "@/lib/db";
import { safeEqual } from "@/lib/session";
import { linkTicketsToCalls } from "@/lib/tickets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Bolna agent webhook: execution status updates. Stores call sessions (idempotent on execution id).
// Never creates tickets: Bolna's payload does not carry tool responses.
export async function POST(req) {
  const url = new URL(req.url);
  const token = req.headers.get("x-webhook-secret") || url.searchParams.get("token") || "";
  if (!process.env.BOLNA_WEBHOOK_SECRET || !safeEqual(token, process.env.BOLNA_WEBHOOK_SECRET))
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const e = await req.json().catch(() => null);
  if (!e || typeof e.id !== "string" || e.id.length > 100) return Response.json({ error: "BAD_REQUEST" }, { status: 400 });

  const transcript = typeof e.transcript === "string" ? e.transcript.slice(0, 50000) : null;
  const duration = Number(e.conversation_duration ?? e.telephony_data?.duration) || null;
  const reason = e.termination_reason ?? e.telephony_data?.hangup_reason ?? null;
  await sql`
    INSERT INTO call_sessions (bolna_execution_id, agent_id, status, termination_reason, duration_s, summary, transcript, started_at, raw)
    VALUES (${e.id}, ${e.agent_id ?? null}, ${e.status ?? null}, ${reason}, ${duration}, ${e.summary ?? null}, ${transcript},
            ${e.created_at ?? null}, ${JSON.stringify(e)}::jsonb)
    ON CONFLICT (bolna_execution_id) DO UPDATE SET
      status = EXCLUDED.status,
      termination_reason = COALESCE(EXCLUDED.termination_reason, call_sessions.termination_reason),
      duration_s = COALESCE(EXCLUDED.duration_s, call_sessions.duration_s),
      summary = COALESCE(EXCLUDED.summary, call_sessions.summary),
      transcript = COALESCE(EXCLUDED.transcript, call_sessions.transcript),
      raw = EXCLUDED.raw, updated_at = now()`;
  await audit("bolna_webhook", "bolna", null, { execution_id: e.id, status: e.status ?? null });
  await linkTicketsToCalls();
  return Response.json({ ok: true });
}
