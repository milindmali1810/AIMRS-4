import Link from "next/link";
import { sql } from "@/lib/db";
import { fmtIST, maskMobile, slaDue, ISSUE_LABEL, STATUS_LABEL } from "@/lib/format";
export const dynamic = "force-dynamic";
const ISSUE_COLOR = { no_internet: "#2f6bff", slow_speed: "#ffb020", no_signal: "#2ee59d", billing: "#ff5c8a", other: "#8b9bc4" };
export default async function Overview() {
  const [c] = await sql`SELECT count(*)::int total,
      count(*) FILTER (WHERE status='open')::int open, count(*) FILTER (WHERE status='in_progress')::int in_progress,
      count(*) FILTER (WHERE status='resolved')::int resolved, count(*) FILTER (WHERE status='escalated')::int escalated,
      round(avg(api_latency_ms))::int lat
    FROM tickets WHERE source='mesa_api' AND NOT is_test`;
  const [calls] = await sql`SELECT count(*)::int n FROM call_sessions WHERE NOT is_test`;
  const byIssue = await sql`SELECT issue, count(*)::int n FROM tickets WHERE source='mesa_api' AND NOT is_test GROUP BY issue ORDER BY n DESC`;
  const recent = await sql`SELECT ticket_id, mobile, priority, status, issue, created_at FROM tickets WHERE source='mesa_api' AND NOT is_test ORDER BY created_at DESC LIMIT 5`;
  const active = await sql`SELECT ticket_id, priority, sla, created_at, issue FROM tickets WHERE source='mesa_api' AND NOT is_test AND status IN ('open','in_progress') ORDER BY created_at LIMIT 200`;
  const now = Date.now();
  const soon = active.map((t) => ({ ...t, due: slaDue(t.created_at, t.sla) })).filter((t) => t.due && t.due - now < 6 * 3600e3).sort((a, b) => a.due - b.due).slice(0, 6);
  const st = [["Open", c.open], ["In progress", c.in_progress], ["Resolved", c.resolved], ["Escalated", c.escalated]];
  const max = Math.max(1, ...st.map((x) => x[1]));
  let acc = 0; const total = byIssue.reduce((s, r) => s + r.n, 0) || 1;
  const grad = byIssue.length ? byIssue.map((r) => { const a = acc; acc += (r.n / total) * 360; return `${ISSUE_COLOR[r.issue]} ${a}deg ${acc}deg`; }).join(",") : "#1f2d55 0 360deg";
  return (<>
    <h1>Customer Support Dashboard</h1>
    <p className="sub">Tickets raised by the voice agent and confirmed by the Airtel ticket API. Live data; test records excluded.</p>
    <div className="grid k6">
      {[["Total tickets", c.total, "c-blue"], ["Open", c.open, "c-red"], ["In progress", c.in_progress, "c-warn"], ["Resolved", c.resolved, "c-ok"], ["Calls handled", calls.n, "c-blue"], ["Avg API time", c.lat != null ? `${c.lat} ms` : "—", "c-ok"]].map(([l, n, k]) =>
        <div key={l} className="card kpi"><div className="l">{l}</div><div className={`n ${k}`}>{n}</div></div>)}
    </div>
    <div className="grid k32" style={{ marginTop: 16 }}>
      <div className="card"><h2>Tickets by status</h2>
        <div className="bars">{st.map(([l, n]) => <div key={l} className="bar"><b>{n}</b><i style={{ height: `${(n / max) * 85}%` }} /></div>)}</div>
        <div className="blab">{st.map(([l]) => <span key={l}>{l}</span>)}</div>
      </div>
      <div className="card"><h2>Ticket categories</h2>
        <div className="donut" style={{ background: `conic-gradient(${grad})` }} />
        <div className="legend">{byIssue.length ? byIssue.map((r) => <span key={r.issue}><i style={{ background: ISSUE_COLOR[r.issue] }} />{ISSUE_LABEL[r.issue]} · {r.n}</span>) : <span>No tickets yet</span>}</div>
      </div>
    </div>
    <div className="grid k2" style={{ marginTop: 16 }}>
      <div className="card"><h2>Recent activity</h2>
        {recent.length === 0 ? <div className="empty">No recent activity</div> : recent.map((t) =>
          <Link key={t.ticket_id} href={`/tickets/${encodeURIComponent(t.ticket_id)}`} className="act" style={{ textDecoration: "none" }}>
            <span><b className="mono">{t.ticket_id}</b> <span style={{ color: "var(--mute)" }}>· {ISSUE_LABEL[t.issue]} · {maskMobile(t.mobile)}</span><br /><small style={{ color: "var(--mute)" }}>{fmtIST(t.created_at)}</small></span>
            <span><span className={`pill p-${t.priority}`}>{t.priority}</span> <span className={`pill s-${t.status}`}>{STATUS_LABEL[t.status]}</span></span>
          </Link>)}
      </div>
      <div className="card"><h2>Approaching SLA (next 6 h or overdue)</h2>
        {soon.length === 0 ? <div className="empty">No open tickets near their SLA time.</div> : soon.map((t) => { const late = t.due < now; return (
          <Link key={t.ticket_id} href={`/tickets/${encodeURIComponent(t.ticket_id)}`} className="act" style={{ textDecoration: "none" }}>
            <span><b className="mono">{t.ticket_id}</b> <span className={`pill p-${t.priority}`}>{t.priority}</span></span>
            <span className={late ? "err" : "warn"} style={{ margin: 0 }}>{late ? "Past SLA" : "Due"} {fmtIST(t.due)}</span></Link>); })}
        <p className="sub" style={{ margin: "10px 0 0", fontSize: 12 }}>SLA from the API: P1 4 h · P2 24 h · P3 48 h.</p>
      </div>
    </div>
  </>);
}
