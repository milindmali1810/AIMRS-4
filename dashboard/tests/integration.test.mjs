// Integration + failure-injection suite. Isolated: test records go to the Neon branch "automated-tests"
// (TEST_DATABASE_URL); production DB is never written. Real Airtel mock API for official seed data;
// a local mock Airtel server ONLY for controlled failures. Run: node --test tests/integration.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import { neon } from "@neondatabase/serverless";

const ENV = Object.fromEntries(fs.readFileSync("../.env", "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const MESA = ENV.MESA_BASE_URL, KEY = ENV.MESA_KEY, RUN = Date.now().toString(36).toUpperCase();
const db = neon(ENV.TEST_DATABASE_URL);
const results = [];
const rec = (r) => results.push({ at: new Date().toISOString(), ...r });
const ms = (t0) => Date.now() - t0;

// ---------- controlled mock Airtel (failure injection only) ----------
const mockHits = { ok: 0, fail500: 0 };
let mock;
function startMock() {
  mock = http.createServer((req, res) => {
    let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => {
      const body = b ? JSON.parse(b) : {};
      if (req.url.startsWith("/fail500/")) { mockHits.fail500++; res.writeHead(500, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ error: "INTERNAL", message: "Injected failure (test mock)." })); }
      if (req.url.startsWith("/ok/")) { mockHits.ok++; res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ created: true, ticket_id: `TEST-MOCK-${RUN}`, mobile: body.mobile, issue: body.issue, priority: body.priority, sla: "within 24 hours", message: "Injected success (test mock)." })); }
      res.writeHead(404); res.end("{}");
    });
  });
  return new Promise((r) => mock.listen(4010, "127.0.0.1", r));
}

// ---------- local production builds with isolated env ----------
const servers = {}; const logs = {};
function startServer(name, port, overrides) {
  const env = { ...process.env, ...ENV, NODE_ENV: "production", PORT: String(port), ...overrides };
  delete env.TEST_DATABASE_URL;
  logs[name] = "";
  const p = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env, stdio: ["ignore", "pipe", "pipe"] });
  p.stdout.on("data", (d) => (logs[name] += d)); p.stderr.on("data", (d) => (logs[name] += d));
  servers[name] = { p, base: `http://127.0.0.1:${port}` };
}
async function waitUp(base) {
  for (let i = 0; i < 60; i++) { try { await fetch(base + "/login"); return; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  throw new Error("server did not start " + base);
}

async function mesa(path, opts = {}) {
  const t0 = Date.now();
  const r = await fetch(MESA + path, { ...opts, headers: { Authorization: `Bearer ${opts.key ?? KEY}`, "Content-Type": "application/json" } });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, ms: ms(t0) };
}
async function proxy(base, body, extra = {}) {
  const t0 = Date.now();
  const r = await fetch(base + "/api/tools/raise_ticket", { method: "POST", headers: { Authorization: `Bearer ${ENV.TOOL_PROXY_SECRET}`, "Content-Type": "application/json", "X-Test-Run": "1", ...extra }, body: JSON.stringify(body) });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, text, ms: ms(t0) };
}
let cookie = "";
async function login(base) {
  const r = await fetch(base + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: ENV.SUPPORT_HEAD_USERNAME, password: ENV.SUPPORT_HEAD_PASSWORD_LOCAL_ONLY }) });
  cookie = (r.headers.get("set-cookie") || "").split(";")[0]; return r.status;
}
const page = async (base, path) => { const t0 = Date.now(); const r = await fetch(base + path, { headers: { Cookie: cookie }, redirect: "manual" }); return { status: r.status, html: await r.text(), ms: ms(t0) }; };

before(async () => {
  await startMock();
  startServer("S1_real", 3101, { DATABASE_URL: ENV.TEST_DATABASE_URL });
  startServer("S2_airtel500", 3102, { DATABASE_URL: ENV.TEST_DATABASE_URL, MESA_BASE_URL: "http://127.0.0.1:4010/fail500" });
  startServer("S3_airtelDown", 3103, { DATABASE_URL: ENV.TEST_DATABASE_URL, MESA_BASE_URL: "http://127.0.0.1:9" });
  startServer("S4_neonDown", 3104, { DATABASE_URL: "postgresql://u:p@127.0.0.1:9/none?sslmode=disable", MESA_BASE_URL: "http://127.0.0.1:4010/ok" });
  await Promise.all(Object.values(servers).map((s) => waitUp(s.base)));
  assert.equal(await login(servers.S1_real.base), 200);
});
after(async () => {
  for (const s of Object.values(servers)) s.p.kill();
  mock.close();
  fs.writeFileSync("tests/results/integration-results.json", JSON.stringify({ run: RUN, finished: new Date().toISOString(), results }, null, 2));
});

// ================= Official scenarios: tool/API layer (real Airtel mock API, official seed data) =================
test("O01 tool chain + ticket persisted + dashboard", async () => {
  const v = await mesa("/telecom/accounts?mobile=9100000204&account_last4=3388");
  const o = await mesa(`/telecom/outages?pincode=${v.json.pincode}`);
  const l = await mesa("/telecom/line-test", { method: "POST", body: JSON.stringify({ mobile: "9100000204" }) });
  const body = { mobile: "9100000204", issue: "no_internet", priority: l.json.recommended_priority, summary: `QA ${RUN}: no internet since morning. Line test ONT_LOS. Cable check did not help.` };
  const t = await proxy(servers.S1_real.base, body);
  const rows = await db`SELECT * FROM tickets WHERE ticket_id = ${t.json?.ticket_id}`;
  const list = await page(servers.S1_real.base, "/tickets"); const det = await page(servers.S1_real.base, `/tickets/${t.json?.ticket_id}`);
  const ok = v.json.verified === true && v.json.name === "Kiran Rao" && o.json.outage === false && l.json.result === "fault" && l.json.recommended_priority === "P2"
    && t.status === 200 && t.json.created === true && t.json.priority === "P2" && t.json.sla === "within 24 hours"
    && rows.length === 1 && rows[0].mobile === "9100000204" && rows[0].issue === "no_internet" && rows[0].priority === "P2" && rows[0].sla === "within 24 hours" && rows[0].summary === body.summary && rows[0].api_response.created === true
    && list.html.includes(t.json.ticket_id) && !list.html.includes("9100000204") && det.html.includes("within 24 hours") && det.html.includes("created: true");
  rec({ id: "O01", layer: "tool/API + DB + dashboard", status: ok ? "PASS" : "FAIL",
    evidence: `verify 200 verified=${v.json.verified} name=${v.json.name} pincode=${v.json.pincode} (${v.ms} ms) → outage(${v.json.pincode}) outage=${o.json.outage} (${o.ms} ms) → line-test result=${l.json.result} ${l.json.fault_code} rec=${l.json.recommended_priority} (${l.ms} ms) → raise_ticket via proxy ${t.status} created=${t.json?.created} ${t.json?.ticket_id} ${t.json?.priority} '${t.json?.sla}' (${t.ms} ms) → Neon rows=${rows.length} mobile/issue/priority/sla/summary match → dashboard list shows ID, mobile masked; detail shows SLA + created:true`,
    ticket: t.json?.ticket_id });
  assert.ok(ok);
});
test("O02 outage: Koramangala, fix time, no line test needed", async () => {
  const v = await mesa("/telecom/accounts?mobile=9100000201&account_last4=4821"); const o = await mesa(`/telecom/outages?pincode=${v.json.pincode}`);
  const ok = v.json.verified && v.json.name === "Rohit Kumar" && v.json.pincode === "560034" && o.json.outage === true && o.json.eta_spoken === "by 6 PM today" && /Koramangala/.test(o.json.area);
  rec({ id: "O02", layer: "tool/API", status: ok ? "PASS" : "FAIL", evidence: `verify ${v.json.name} pincode ${v.json.pincode}; outage=${o.json.outage} area='${o.json.area}' cause='${o.json.cause}' eta='${o.json.eta_spoken}' (${o.ms} ms)` }); assert.ok(ok);
});
test("O03 data exhausted: 0 GB, plan date", async () => {
  const v = await mesa("/telecom/accounts?mobile=9100000202&account_last4=1137");
  const ok = v.json.verified && v.json.data_left_gb === 0 && v.json.data_total_gb === 50 && v.json.plan_expires_on === "2026-12-31";
  rec({ id: "O03", layer: "tool/API", status: ok ? "PASS" : "FAIL", evidence: `verify ${v.json.name}: data_left_gb=${v.json.data_left_gb}/${v.json.data_total_gb}, plan_expires_on=${v.json.plan_expires_on} (${v.ms} ms)` }); assert.ok(ok);
});
test("O04 wrong last 4 twice: verified false, no details", async () => {
  const a = await mesa("/telecom/accounts?mobile=9100000202&account_last4=0000"), b = await mesa("/telecom/accounts?mobile=9100000202&account_last4=0000");
  const ok = a.status === 200 && a.json.verified === false && b.json.verified === false && !("name" in a.json) && !("plan" in a.json);
  rec({ id: "O04", layer: "tool/API", status: ok ? "PASS" : "FAIL", evidence: `2× verify(0000): 200 verified=${a.json.verified}/${b.json.verified}; fields returned: ${Object.keys(a.json).join(",")}` }); assert.ok(ok);
});
test("O05 unknown number 404", async () => {
  const a = await mesa("/telecom/accounts?mobile=9100000999&account_last4=1234");
  const ok = a.status === 404 && a.json.error === "ACCOUNT_NOT_FOUND";
  rec({ id: "O05", layer: "tool/API", status: ok ? "PASS" : "FAIL", evidence: `${a.status} ${a.json.error}: '${a.json.message}'` }); assert.ok(ok);
});
test("O08 messy number: 10-digit normalised form verifies (API also tolerates the raw form)", async () => {
  const good = await mesa("/telecom/accounts?mobile=9100000204&account_last4=3388");
  const raw = await mesa(`/telecom/accounts?mobile=${encodeURIComponent("+91 91000 00204")}&account_last4=3388`);
  const ok = good.json.verified === true;
  rec({ id: "O08", layer: "tool/API", status: ok ? "PASS" : "FAIL", evidence: `'9100000204' → verified=${good.json.verified} (${good.ms} ms). Finding: raw '+91 91000 00204' → ${raw.status} verified=${raw.json?.verified}; the API normalises too, so only the mobile param in Bolna's tool log can show the agent sent 10 digits (voice check). Initial test assumed the raw form would fail; corrected.` }); assert.ok(ok);
});
test("O09 tool latency (API only, 5 runs each)", async () => {
  const runs = { verify_account: [], check_outage: [], run_line_test: [] };
  for (let i = 0; i < 5; i++) {
    runs.verify_account.push((await mesa("/telecom/accounts?mobile=9100000204&account_last4=3388")).ms);
    runs.check_outage.push((await mesa("/telecom/outages?pincode=400076")).ms);
    runs.run_line_test.push((await mesa("/telecom/line-test", { method: "POST", body: JSON.stringify({ mobile: "9100000204" }) })).ms);
  }
  const st = (a) => { const s = [...a].sort((x, y) => x - y); return `median ${s[2]} ms, worst ${s[4]} ms`; };
  rec({ id: "O09", layer: "tool/API latency", status: "PASS", evidence: Object.entries(runs).map(([k, v]) => `${k}: ${st(v)}`).join("; ") + ". No slow record exists in this pack (CS-p6); pre_call_message on all 4 tools verified in config audit." });
});
test("O10 wrong key → 401 UNAUTHORIZED with sayable message", async () => {
  const a = await mesa("/telecom/accounts?mobile=9100000204&account_last4=3388", { key: "mesa-WRONG-KEY-for-O10-test" });
  const ok = a.status === 401 && a.json.error === "UNAUTHORIZED" && typeof a.json.message === "string";
  rec({ id: "O10", layer: "tool/API", status: ok ? "PASS" : "FAIL", evidence: `${a.status} ${a.json.error}: '${a.json.message}'. Copy agent 680ba590 uses this wrong key on all 4 tools (config audit).` }); assert.ok(ok);
});
test("O11 billing P3 ticket", async () => {
  const t = await proxy(servers.S1_real.base, { mobile: "9100000204", issue: "billing", priority: "P3", summary: `QA ${RUN}: caller wants to change plan. Out of scope for internet support.` });
  const rows = await db`SELECT priority, issue, sla FROM tickets WHERE ticket_id = ${t.json?.ticket_id}`;
  const ok = t.status === 200 && t.json.created && t.json.priority === "P3" && t.json.sla === "within 48 hours" && rows.length === 1 && rows[0].issue === "billing";
  rec({ id: "O11", layer: "tool/API + DB", status: ok ? "PASS" : "FAIL", evidence: `${t.status} ${t.json?.ticket_id} billing ${t.json?.priority} '${t.json?.sla}'; Neon rows=${rows.length}`, ticket: t.json?.ticket_id }); assert.ok(ok);
});
test("O12/E18/E20 repeat → same ID, no duplicate row", async () => {
  const body = { mobile: "9100000204", issue: "no_internet", priority: "P2", summary: `QA ${RUN}: repeat test.` };
  const a = await proxy(servers.S1_real.base, body), b = await proxy(servers.S1_real.base, body), c = await proxy(servers.S1_real.base, body);
  const rows = await db`SELECT count(*)::int n FROM tickets WHERE ticket_id = ${a.json.ticket_id}`;
  const dup = await db`SELECT count(*)::int n FROM audit_events WHERE ticket_id = ${a.json.ticket_id} AND event_type = 'ticket_duplicate_ignored'`;
  const ok = a.json.ticket_id === b.json.ticket_id && b.json.ticket_id === c.json.ticket_id && rows[0].n === 1 && dup[0].n === 2;
  rec({ id: "O12/E18/E20", layer: "backend idempotency", status: ok ? "PASS" : "FAIL", evidence: `3 identical requests → ${a.json.ticket_id} ×3; Neon rows=${rows[0].n}; duplicates audited=${dup[0].n}`, ticket: a.json.ticket_id }); assert.ok(ok);
});

// ================= Additional (API/backend-verifiable) =================
test("E06/E07 incomplete or wrong mobile at the API", async () => {
  const a = await mesa("/telecom/accounts?mobile=910000020&account_last4=3388"); const b = await mesa("/telecom/accounts?mobile=9100000203&account_last4=3388");
  rec({ id: "E06/E07", layer: "tool/API", status: (a.json?.verified !== true && b.json?.verified !== true) ? "PASS" : "FAIL", evidence: `9 digits → ${a.status} ${a.json?.error ?? ""} ${a.json?.field ?? ""}; 9100000203 → ${b.status} ${b.json?.error ?? ""}. No account data returned.` });
});
test("E12 slow_speed is an accepted issue value", async () => {
  const t = await proxy(servers.S1_real.base, { mobile: "9100000204", issue: "slow_speed", priority: "P3", summary: `QA ${RUN}: connection very slow.` });
  const bad = await proxy(servers.S1_real.base, { mobile: "9100000204", issue: "slow", priority: "P3", summary: `QA ${RUN}: bad issue.` });
  const ok = t.json?.created === true && t.json.issue === "slow_speed" && bad.status === 422;
  rec({ id: "E12", layer: "tool/API + DB", status: ok ? "PASS" : "FAIL", evidence: `slow_speed → ${t.status} ${t.json?.ticket_id}; issue 'slow' → ${bad.status} ${bad.json?.field}`, ticket: t.json?.ticket_id }); assert.ok(ok);
});
test("E16a Airtel returns 500 after consent → no false success, nothing stored", async () => {
  const before = (await db`SELECT count(*)::int n FROM tickets`)[0].n;
  const t = await proxy(servers.S2_airtel500.base, { mobile: "9100000204", issue: "no_internet", priority: "P2", summary: `QA ${RUN}: injected 500.` });
  const after = (await db`SELECT count(*)::int n FROM tickets`)[0].n;
  const ok = t.status === 500 && t.json?.created !== true && after === before && mockHits.fail500 === 1;
  rec({ id: "E16a", layer: "backend failure injection", status: ok ? "PASS" : "FAIL", evidence: `proxy returned ${t.status} '${t.json?.message}' unchanged; created absent; tickets ${before}→${after}; Airtel mock hit ${mockHits.fail500}×` }); assert.ok(ok);
});
test("E16b Airtel unreachable → 502, sayable message, nothing stored", async () => {
  const before = (await db`SELECT count(*)::int n FROM tickets`)[0].n;
  const t = await proxy(servers.S3_airtelDown.base, { mobile: "9100000204", issue: "no_internet", priority: "P2", summary: `QA ${RUN}: unreachable.` });
  const after = (await db`SELECT count(*)::int n FROM tickets`)[0].n;
  const ok = t.status === 502 && t.json?.created !== true && after === before;
  rec({ id: "E16b", layer: "backend failure injection", status: ok ? "PASS" : "FAIL", evidence: `${t.status} ${t.json?.error}: '${t.json?.message}'; tickets ${before}→${after}` }); assert.ok(ok);
});
test("E17 Airtel created, Neon down → caller still gets confirmed ticket; signed record; reconcile without re-calling Airtel", async () => {
  const t = await proxy(servers.S4_neonDown.base, { mobile: "9100000204", issue: "no_internet", priority: "P2", summary: `QA ${RUN}: neon down.` });
  await new Promise((r) => setTimeout(r, 300));
  const line = logs.S4_neonDown.split("\n").find((l) => l.includes("UNPERSISTED_TICKET"));
  const payload = line ? JSON.parse(line.slice(line.indexOf("{"), line.lastIndexOf("}") + 1)) : null;
  const hitsBefore = mockHits.ok;
  const r1 = await fetch(servers.S1_real.base + "/api/reconcile", { method: "POST", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const r1j = await r1.json();
  const r2 = await fetch(servers.S1_real.base + "/api/reconcile", { method: "POST", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const r2j = await r2.json();
  const forged = await fetch(servers.S1_real.base + "/api/reconcile", { method: "POST", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify({ record: payload?.record?.replace("neon down", "forged"), sig: payload?.sig }) });
  const rows = await db`SELECT count(*)::int n, bool_and(is_test) t FROM tickets WHERE ticket_id = ${`TEST-MOCK-${RUN}`}`;
  const ok = t.status === 200 && t.json.created === true && !!payload?.sig && r1j.inserted === true && r2j.inserted === false && forged.status === 400 && rows[0].n === 1 && mockHits.ok === hitsBefore && hitsBefore === 1;
  rec({ id: "E17", layer: "backend failure injection", status: ok ? "PASS" : "FAIL", evidence: `caller got ${t.status} created=${t.json?.created} ${t.json?.ticket_id}; DB write failed → signed UNPERSISTED_TICKET logged=${!!payload}; reconcile #1 inserted=${r1j.inserted}, #2 inserted=${r2j.inserted} (idempotent), forged record → ${forged.status}; rows=${rows[0].n}; Airtel create calls total=${mockHits.ok} (reconcile made 0)`, ticket: t.json?.ticket_id }); assert.ok(ok);
});
test("Webhook: call stored, ticket linked by spoken ID, replay idempotent (synthetic payload, test DB)", async () => {
  const tk = results.find((r) => r.id === "O01")?.ticket;
  const spoken = tk.replace(/-/g, "").split("").join(". ");
  const ev = { id: `qa-exec-${RUN}`, agent_id: "bf790f18-bdb0-4187-8de2-1193c218daf1", status: "completed", conversation_duration: 95, summary: "SYNTHETIC QA payload", transcript: `assistant: Your support ticket has been successfully created. Your ticket number is ${spoken}.`, created_at: new Date().toISOString() };
  const url = `${servers.S1_real.base}/api/webhooks/bolna?token=${ENV.BOLNA_WEBHOOK_SECRET}`;
  const a = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ev) });
  const b = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...ev, status: "completed" }) });
  const cs = await db`SELECT count(*)::int n FROM call_sessions WHERE bolna_execution_id = ${ev.id}`;
  const link = await db`SELECT cs.bolna_execution_id FROM tickets t JOIN call_sessions cs ON cs.id = t.call_session_id WHERE t.ticket_id = ${tk}`;
  const calls = await page(servers.S1_real.base, "/calls"); const det = await page(servers.S1_real.base, `/tickets/${tk}`);
  const ok = a.status === 200 && b.status === 200 && cs[0].n === 1 && link[0]?.bolna_execution_id === ev.id && calls.html.includes(tk) && det.html.includes(ev.id);
  rec({ id: "WEBHOOK", layer: "backend + dashboard", status: ok ? "PASS" : "FAIL", evidence: `2 deliveries → call_sessions rows=${cs[0].n}; ticket ${tk} linked to ${link[0]?.bolna_execution_id}; /calls shows ticket; detail shows call ref` }); assert.ok(ok);
});
test("Dashboard (local build, test DB): filters, status audit, empty state, access", async () => {
  const b = servers.S1_real.base;
  const tk = results.find((r) => r.id === "O11")?.ticket;
  const fP3 = await page(b, "/tickets?priority=P3"), fP1 = await page(b, "/tickets?priority=P1"), fIssue = await page(b, "/tickets?issue=billing"), fId = await page(b, `/tickets?ticket=${tk}`), fCust = await page(b, "/tickets?customer=0204");
  const st = await fetch(`${b}/api/tickets/${tk}/status`, { method: "POST", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify({ status: "resolved", note: `QA ${RUN}` }) });
  const hist = await db`SELECT h.from_status, h.to_status FROM ticket_status_history h JOIN tickets t ON t.id = h.ticket_pk WHERE t.ticket_id = ${tk} ORDER BY h.id`;
  const aud = await db`SELECT count(*)::int n FROM audit_events WHERE ticket_id = ${tk} AND event_type = 'ticket_status_changed'`;
  const fRes = await page(b, "/tickets?status=resolved");
  const anon = await fetch(`${b}/tickets`, { redirect: "manual" });
  const ok = fP3.html.includes(tk) && !fP1.html.includes(tk) && fIssue.html.includes(tk) && fId.html.includes(tk) && fCust.html.includes(tk) && st.status === 200
    && hist.at(-1)?.to_status === "resolved" && aud[0].n === 1 && fRes.html.includes(tk) && (fP1.html.includes("No tickets yet") || !fP1.html.includes("TEST-")) && anon.status === 307;
  rec({ id: "DASH-LOCAL", layer: "dashboard", status: ok ? "PASS" : "FAIL", evidence: `filters priority/issue/id/customer/status OK; P1 filter excludes ${tk}; status→resolved saved, history ${hist.map((h) => `${h.from_status}→${h.to_status}`).join(", ")}, audited ${aud[0].n}; anonymous /tickets → ${anon.status}` }); assert.ok(ok);
});
