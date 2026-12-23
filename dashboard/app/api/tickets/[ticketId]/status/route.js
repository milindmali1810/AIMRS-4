import { requireApiSession } from "@/lib/auth";
import { sql, audit } from "@/lib/db";
import { STATUSES } from "@/lib/format";

export const runtime = "nodejs";
// Dashboard status change. Only the operational status changes; original Airtel data is immutable (DB trigger).
export async function POST(req, { params }) {
  const { session, error } = await requireApiSession(req);
  if (error) return error;
  const { ticketId } = await params;
  const { status, note } = await req.json().catch(() => ({}));
  if (!STATUSES.includes(status)) return Response.json({ error: "BAD_STATUS" }, { status: 422 });
  const n = typeof note === "string" ? note.trim().slice(0, 500) : null;
  const rows = await sql`SELECT id, status FROM tickets WHERE ticket_id = ${ticketId}`;
  if (!rows.length) return Response.json({ error: "NOT_FOUND" }, { status: 404 });
  const t = rows[0];
  if (t.status === status) return Response.json({ ok: true, unchanged: true });
  await sql`UPDATE tickets SET status = ${status}, status_updated_at = now() WHERE id = ${t.id}`;
  await sql`INSERT INTO ticket_status_history (ticket_pk, from_status, to_status, changed_by, note)
            VALUES (${t.id}, ${t.status}, ${status}, ${session.sub}, ${n || null})`;
  await audit("ticket_status_changed", session.sub, ticketId, { from: t.status, to: status });
  return Response.json({ ok: true });
}
