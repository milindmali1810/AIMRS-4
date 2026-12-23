import Link from "next/link";
import { sql } from "@/lib/db";
import { fmtIST, maskMobile, slaDue, STATUS_LABEL, ISSUE_LABEL } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function Overview() {
  const [counts] = await sql`SELECT count(*)::int total,
      count(*) FILTER (WHERE status='open')::int open, count(*) FILTER (WHERE status='in_progress')::int in_progress,
      count(*) FILTER (WHERE status='resolved')::int resolved, count(*) FILTER (WHERE status='escalated')::int escalated,
      count(*) FILTER (WHERE priority='P1')::int p1, count(*) FILTER (WHERE priority='P2')::int p2, count(*) FILTER (WHERE priority='P3')::int p3
    FROM tickets WHERE source='mesa_api' AND NOT is_test`;
  const active = await sql`SELECT ticket_id, mobile, priority, sla, status, created_at, issue FROM tickets
    WHERE source='mesa_api' AND NOT is_test AND status IN ('open','in_progress') ORDER BY created_at ASC LIMIT 200`;
  const now = Date.now();
  const soon = active.map((t) => ({ ...t, due: slaDue(t.created_at, t.sla) }))
    .filter((t) => t.due && t.due.getTime() - now < 6 * 3600e3).sort((a, b) => a.due - b.due).slice(0, 8);
  return (<>
    <h1>Overview</h1><p className="sub">Live figures from tickets confirmed by the Airtel ticket API during calls. Test records are excluded. No sample data.</p>
    <div className="grid k4">
      {[["Total tickets", counts.total], ["Open", counts.open], ["In progress", counts.in_progress], ["Resolved", counts.resolved]].map(([l, n]) =>
        <div key={l} className="card kpi"><div className="l">{l}</div><div className="n">{n}</div></div>)}
    </div>
    <div className="grid k2" style={{ marginTop: 14 }}>
      <div className="card"><h2>Tickets by priority</h2>
        {["P1", "P2", "P3"].map((p) => { const n = counts[p.toLowerCase()]; const w = counts.total ? (n / counts.total) * 100 : 0;
          return (<div key={p} style={{ display: "flex", alignItems: "center", gap: 10, margin: "8px 0" }}>
            <span className={`pill p-${p}`} style={{ width: 34, textAlign: "center" }}>{p}</span>
            <div style={{ flex: 1, background: "#f0f1f4", borderRadius: 6, height: 10 }}><div style={{ width: `${w}%`, background: "var(--red)", height: 10, borderRadius: 6 }} /></div>
            <b style={{ width: 30, textAlign: "right" }}>{n}</b></div>); })}
        <p className="sub" style={{ margin: "10px 0 0", fontSize: 12 }}>SLA from the API: P1 within 4 hours · P2 within 24 hours · P3 within 48 hours. Escalated: {counts.escalated}</p>
      </div>
      <div className="card"><h2>Approaching SLA (next 6 h or overdue)</h2>
        {soon.length === 0 ? <div className="empty" style={{ padding: 18 }}>No open tickets near their SLA time.</div> :
          <table><tbody>{soon.map((t) => { const late = t.due.getTime() < now; return (
            <tr key={t.ticket_id}><td><Link className="mono" href={`/tickets/${encodeURIComponent(t.ticket_id)}`}>{t.ticket_id}</Link></td>
              <td><span className={`pill p-${t.priority}`}>{t.priority}</span></td><td>{ISSUE_LABEL[t.issue]}</td>
              <td className={late ? "err" : "warn"}>{late ? "Past SLA time" : "Due"} {fmtIST(t.due)}</td></tr>); })}</tbody></table>}
        <p className="sub" style={{ margin: "10px 0 0", fontSize: 12 }}>Due time = recorded creation time + hours in the API's sla text.</p>
      </div>
    </div>
  </>);
}
