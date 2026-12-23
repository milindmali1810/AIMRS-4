import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { fmtIST, maskMobile, slaDue, STATUS_LABEL, ISSUE_LABEL } from "@/lib/format";
import Actions from "./actions";
export const dynamic = "force-dynamic";

export default async function TicketDetail({ params }) {
  const { ticketId } = await params;
  const id = decodeURIComponent(ticketId);
  const rows = await sql`SELECT t.*, c.name, cs.bolna_execution_id, cs.summary AS call_summary, cs.transcript, cs.duration_s,
                                cs.started_at AS call_started, cs.status AS call_status
                           FROM tickets t LEFT JOIN customers c ON c.id = t.customer_id
                           LEFT JOIN call_sessions cs ON cs.id = t.call_session_id WHERE t.ticket_id = ${id}`;
  if (!rows.length) notFound();
  const t = rows[0];
  const history = await sql`SELECT * FROM ticket_status_history WHERE ticket_pk = ${t.id} ORDER BY changed_at`;
  const notes = await sql`SELECT * FROM ticket_notes WHERE ticket_pk = ${t.id} ORDER BY created_at DESC`;
  const due = slaDue(t.created_at, t.sla);
  return (<>
    <h1 className="mono">{t.ticket_id} {t.source === "demo" && <span className="pill demo">DEMO</span>}{t.is_test && <span className="pill demo">TEST</span>}</h1>
    <p className="sub"><span className={`pill s-${t.status}`}>{STATUS_LABEL[t.status]}</span> &nbsp;
      <span className={`pill p-${t.priority}`}>{t.priority}</span> &nbsp; {ISSUE_LABEL[t.issue]} · created {fmtIST(t.created_at)}</p>
    <div className="grid k2">
      <div className="card"><div className="tag">Original Airtel API record · read-only</div><h2>Ticket as confirmed by the API</h2>
        <dl><dt>Ticket ID</dt><dd className="mono">{t.api_response.ticket_id}</dd>
          <dt>Created</dt><dd>{t.api_response.created === true ? "Yes (created: true)" : "No"}</dd>
          <dt>Customer</dt><dd>{t.name || "Not recorded"}</dd><dt>Mobile</dt><dd className="mono">{maskMobile(t.mobile)}</dd>
          <dt>Issue</dt><dd>{t.api_response.issue}</dd><dt>Priority</dt><dd>{t.api_response.priority}</dd>
          <dt>SLA</dt><dd>{t.api_response.sla}{due && <> · due {fmtIST(due)}</>}</dd>
          <dt>What the customer reported</dt><dd>{t.api_request.summary || "—"}</dd>
          <dt>Agent read to caller</dt><dd>{t.api_response.message}</dd>
          <dt>API latency</dt><dd>{t.api_latency_ms != null ? `${t.api_latency_ms} ms` : "—"}</dd></dl>
        <details style={{ marginTop: 12 }}><summary>Raw request and response</summary>
          <pre>{JSON.stringify({ request: t.api_request, response: t.api_response }, null, 2)}</pre></details>
      </div>
      <div className="card"><div className="tag">Dashboard operations</div><h2>Manage ticket</h2>
        <Actions ticketId={t.ticket_id} status={t.status} />
        <h2 style={{ marginTop: 18 }}>Status history</h2>
        {history.map((h) => <div key={h.id} className="note"><b>{h.from_status ? `${STATUS_LABEL[h.from_status]} → ` : ""}{STATUS_LABEL[h.to_status]}</b>
          <div className="sub" style={{ margin: 0 }}>{fmtIST(h.changed_at)} · {h.changed_by}{h.note ? ` · ${h.note}` : ""}</div></div>)}
        <h2 style={{ marginTop: 18 }}>Internal notes</h2>
        {notes.length === 0 ? <div className="sub">No notes.</div> : notes.map((n) => <div key={n.id} className="note">{n.body}
          <div className="sub" style={{ margin: 0 }}>{fmtIST(n.created_at)} · {n.author}</div></div>)}
      </div>
    </div>
    <div className="card" style={{ marginTop: 14 }}><div className="tag">Call record · from Bolna webhook · not proof of the ticket</div>
      <h2>Call summary and what the agent checked</h2>
      {t.bolna_execution_id ? (<dl><dt>Call reference</dt><dd className="mono">{t.bolna_execution_id}</dd>
        <dt>Started</dt><dd>{fmtIST(t.call_started)}</dd><dt>Duration</dt><dd>{t.duration_s ? `${t.duration_s} s` : "—"}</dd>
        <dt>Call summary</dt><dd>{t.call_summary || "—"}</dd>
        <dt>Transcript</dt><dd><details><summary>Show transcript (checks, outage and line-test results as spoken)</summary><pre>{t.transcript}</pre></details></dd></dl>)
        : <div className="sub">No call linked yet. A call is linked when Bolna's call webhook arrives and its transcript contains this ticket ID.</div>}
    </div>
  </>);
}
