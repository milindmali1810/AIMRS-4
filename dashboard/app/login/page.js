"use client";
import { useState } from "react";
export default function Login() {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: f.get("username"), password: f.get("password") }) });
    if (r.ok) location.href = "/"; else { setErr("Invalid username or password."); setBusy(false); }
  }
  return (
    <div className="login"><form className="card" onSubmit={submit}>
      <div className="brand"><span className="dot">a</span>Airtel Support Ticket Desk</div>
      <p className="sub">Sign in as Head of Customer Support.</p>
      <label htmlFor="u">Username</label><input id="u" name="username" autoComplete="username" required />
      <label htmlFor="p">Password</label><input id="p" name="password" type="password" autoComplete="current-password" required />
      <div style={{ marginTop: 16 }}><button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></div>
      {err && <div className="err">{err}</div>}
    </form></div>);
}
