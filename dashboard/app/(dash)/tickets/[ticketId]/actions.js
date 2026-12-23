"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
const NEXT = { open: ["in_progress", "resolved", "escalated"], in_progress: ["resolved", "escalated", "open"], resolved: ["open"], escalated: ["in_progress", "resolved"] };
const LABEL = { open: "Reopen", in_progress: "Mark in progress", resolved: "Mark resolved", escalated: "Mark escalated" };
export default function Actions({ ticketId, status }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [note, setNote] = useState("");
  async function post(path, body) {
    setBusy(true); setMsg("");
    const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false); if (res.ok) { setNote(""); r.refresh(); } else setMsg("Could not save. Please try again.");
  }
  return (<div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {NEXT[status].map((s) => <button key={s} className={s === "resolved" ? "" : "ghost"} disabled={busy} onClick={() => post("status", { status: s, note })}>{LABEL[s]}</button>)}
    </div>
    <div style={{ marginTop: 12 }}><textarea placeholder="Internal note (saved with a status change, or on its own)" value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} />
      <button className="ghost" disabled={busy || !note.trim()} onClick={() => post("notes", { body: note })}>Add note</button></div>
    {msg && <div className="err">{msg}</div>}
  </div>);
}
