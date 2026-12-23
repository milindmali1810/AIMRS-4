import Link from "next/link";
import { query } from "@/lib/db";
import { fmtIST, maskMobile, STATUSES, STATUS_LABEL, PRIORITIES, ISSUES, ISSUE_LABEL } from "@/lib/format";
export const dynamic = "force-dynamic";

export default async function Tickets({ searchParams }) {
  const q = await searchParams;
  const where = []; const params = [];
  const add = (clause, v) => { params.push(v); where.push(clause.replace("?", `$${params.length}`)); };
  if (q.ticket) add("upper(t.ticket_id) LIKE ?", `%${String(q.ticket).toUpperCase().slice(0, 30)}%`);
  if (PRIORITIES.includes(q.priority)) add("t.priority = ?", q.priority);
  if (STATUSES.includes(q.status)) add("t.status = ?", q.status);
  if (ISSUES.includes(q.issue)) add("t.issue = ?", q.issue);
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.date || "")) add("(t.created_at AT TIME ZONE 'Asia/Kolkata')::date = ?::date", q.date);
  if (/^\d{2,10}$/.test(q.customer || "")) add("t.mobile LIKE ?", `%${q.customer}`);
  const rows = await query(
    `SELECT t.ticket_id, t.source, t.is_test, t.mobile, c.name, t.issue, t.priority, t.sla, t.created_at, t.status, t.summary,
            cs.bolna_execution_id AS call_ref
       FROM tickets t LEFT JOIN customers c ON c.id = t.customer_id LEFT JOIN call_sessions cs ON cs.id = t.call_session_id
      ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY t.created_at DESC LIMIT 300`, params);
  return (<>
    <h1>All tickets</h1><p className="sub">{rows.length} ticket{rows.length === 1 ? "" : "s"} shown. Mobile numbers are masked.</p>
    <form className="filters" method="get">
      <input name="ticket" placeholder="Ticket ID" defaultValue={q.ticket || ""} />
      <select name="priority" defaultValue={q.priority || ""}><option value="">All priorities</option>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
      <select name="status" defaultValue={q.status || ""}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
      <select name="issue" defaultValue={q.issue || ""}><option value="">All issues</option>{ISSUES.map((s) => <option key={s} value={s}>{ISSUE_LABEL[s]}</option>)}</select>
      <input type="date" name="date" defaultValue={q.date || ""} />
      <input name="customer" placeholder="Mobile (last digits)" defaultValue={q.customer || ""} inputMode="numeric" />
      <button>Filter</button><Link className="btn" style={{ background: "#fff", color: "var(--ink)", borderColor: "var(--line)" }} href="/tickets">Clear</Link>
    </form>
    {rows.length === 0 ? <div className="card empty">No tickets yet. Tickets appear here only after the Airtel ticket API confirms creation during a call.</div> :
    <div className="card" style={{ padding: 0, overflow: "auto" }}><table>
      <thead><tr><th>Ticket</th><th>Customer</th><th>Mobile</th><th>Issue</th><th>Priority</th><th>SLA</th><th>Created (IST)</th><th>Status</th><th>Call ref</th><th>Summary</th></tr></thead>
      <tbody>{rows.map((t) => (<tr key={t.ticket_id}>
        <td><Link className="mono" href={`/tickets/${encodeURIComponent(t.ticket_id)}`}>{t.ticket_id}</Link>{t.source === "demo" && <> <span className="pill demo">DEMO</span></>}{t.is_test && <> <span className="pill demo">TEST</span></>}</td>
        <td>{t.name || "—"}</td><td className="mono">{maskMobile(t.mobile)}</td><td>{ISSUE_LABEL[t.issue]}</td>
        <td><span className={`pill p-${t.priority}`}>{t.priority}</span></td><td>{t.sla || "—"}</td><td>{fmtIST(t.created_at)}</td>
        <td><span className={`pill s-${t.status}`}>{STATUS_LABEL[t.status]}</span></td>
        <td className="mono" style={{ fontSize: 12 }}>{t.call_ref ? t.call_ref.slice(0, 8) : "—"}</td>
        <td style={{ maxWidth: 280 }}>{t.summary || "—"}</td></tr>))}</tbody></table></div>}
  </>);
}
