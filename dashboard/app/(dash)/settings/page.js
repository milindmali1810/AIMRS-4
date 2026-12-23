import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { fmtIST } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function Settings() {
  const s = await getSession();
  const events = await sql`SELECT event_type, actor, ticket_id, created_at FROM audit_events ORDER BY created_at DESC LIMIT 50`;
  return (<>
    <h1>Settings &amp; access</h1><p className="sub">Role-based access for the ticket desk.</p>
    <div className="grid k2">
      <div className="card"><h2>Your access</h2><dl><dt>User</dt><dd>{s.sub}</dd><dt>Role</dt><dd>support_head</dd>
        <dt>Can</dt><dd>View all tickets and calls, change ticket status, add internal notes.</dd>
        <dt>Cannot</dt><dd>Edit the original Airtel API ticket record (blocked in the database).</dd>
        <dt>Session</dt><dd>8 hours, HTTP-only signed cookie.</dd></dl></div>
      <div className="card"><h2>Integrations</h2><dl><dt>Ticket source</dt><dd>Airtel mock API via the server-side raise_ticket proxy</dd>
        <dt>Call data</dt><dd>Bolna call-status webhook (shared-secret protected)</dd><dt>Database</dt><dd>Neon Postgres</dd>
        <dt>Secrets</dt><dd>Server-side environment variables only</dd></dl></div>
    </div>
    <div className="card" style={{ marginTop: 14, padding: 0 }}><h2 style={{ padding: "14px 18px 0" }}>Audit log (latest 50)</h2>
      <table><thead><tr><th>When (IST)</th><th>Event</th><th>Actor</th><th>Ticket</th></tr></thead>
        <tbody>{events.map((e, i) => <tr key={i}><td>{fmtIST(e.created_at)}</td><td>{e.event_type}</td><td>{e.actor}</td><td className="mono">{e.ticket_id || "—"}</td></tr>)}</tbody></table></div>
  </>);
}
