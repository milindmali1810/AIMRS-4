import { requireApiSession } from "@/lib/auth";
import { sql, audit } from "@/lib/db";

export const runtime = "nodejs";
export async function POST(req, { params }) {
  const { session, error } = await requireApiSession(req);
  if (error) return error;
  const { ticketId } = await params;
  const { body } = await req.json().catch(() => ({}));
  const text = typeof body === "string" ? body.trim() : "";
  if (!text || text.length > 2000) return Response.json({ error: "BAD_NOTE" }, { status: 422 });
  const rows = await sql`SELECT id FROM tickets WHERE ticket_id = ${ticketId}`;
  if (!rows.length) return Response.json({ error: "NOT_FOUND" }, { status: 404 });
  await sql`INSERT INTO ticket_notes (ticket_pk, author, body) VALUES (${rows[0].id}, ${session.sub}, ${text})`;
  await audit("ticket_note_added", session.sub, ticketId, { length: text.length });
  return Response.json({ ok: true });
}
