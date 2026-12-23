import { sql } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try { await sql`SELECT 1`; return Response.json({ ok: true, db: "ok" }); }
  catch { return Response.json({ ok: false, db: "unavailable" }, { status: 503 }); }
}
