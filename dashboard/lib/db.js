import { neon } from "@neondatabase/serverless";

let _sql;
// Tagged-template queries are parameterised by the driver (no string concatenation of user input).
export function sql(strings, ...values) {
  if (!_sql) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql(strings, ...values);
}
// For queries built from a fixed set of clauses with $n placeholders.
export function query(text, params) {
  if (!_sql) sql`select 1`; // initialise
  return _sql.query(text, params);
}

export async function audit(event_type, actor, ticket_id, detail) {
  try {
    await sql`INSERT INTO audit_events (event_type, actor, ticket_id, detail)
              VALUES (${event_type}, ${actor}, ${ticket_id}, ${JSON.stringify(detail ?? {})}::jsonb)`;
  } catch (e) {
    console.error("AUDIT_WRITE_FAILED", event_type, String(e?.message || e));
  }
}
