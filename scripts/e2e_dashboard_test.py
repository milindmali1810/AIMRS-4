"""End-to-end checks for the deployed ticket backend + dashboard.
Reads secrets from ../.env (never printed). Creates ONE real ticket through the proxy
(Airtel mock API; deterministic, nothing saved upstream). Usage: python scripts/e2e_dashboard_test.py [base_url]"""
import json, sys, time, urllib.request, urllib.error, http.cookiejar
env = dict(l.split("=", 1) for l in open(".env", encoding="utf-8").read().splitlines() if "=" in l and not l.startswith("#"))
B = sys.argv[1] if len(sys.argv) > 1 else "https://aimrs4-support-dashboard.vercel.app"
SECRETS = [env.get(k) for k in ("MESA_KEY", "TOOL_PROXY_SECRET", "BOLNA_WEBHOOK_SECRET", "SESSION_SECRET", "DATABASE_URL", "BOLNA_API_KEY", "SUPPORT_HEAD_PASSWORD_LOCAL_ONLY")]
cj = http.cookiejar.CookieJar()
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj), NoRedirect())
leaks, results = 0, []

def call(path, method="GET", body=None, headers=None):
    global leaks
    h = {"Content-Type": "application/json"}; h.update(headers or {})
    req = urllib.request.Request(B + path, data=json.dumps(body).encode() if body is not None else None, headers=h, method=method)
    t = time.time()
    try:
        r = op.open(req, timeout=40); code, txt, hd = r.status, r.read().decode(), dict(r.headers)
    except urllib.error.HTTPError as e:
        code, txt, hd = e.code, e.read().decode(), dict(e.headers)
    if any(s and s in txt for s in SECRETS): leaks += 1
    return code, txt, hd, int((time.time() - t) * 1000)

def chk(name, cond, detail=""): results.append(("PASS" if cond else "FAIL", name, detail))

c, t, h, ms = call("/api/health"); chk("health: 200 and database reachable", c == 200 and '"db":"ok"' in t, f"{ms} ms")
c, t, h, ms = call("/"); chk("no session: dashboard redirects to /login", c in (302, 307) and "/login" in (h.get("Location") or h.get("location") or ""), str(c))
c, t, h, ms = call("/api/tickets/AT-1/status", "POST", {"status": "resolved"}); chk("no session: status API returns 401", c == 401, str(c))
c, t, h, ms = call("/api/tools/raise_ticket", "POST", {"mobile": "9100000204"}, {"Authorization": "Bearer wrong"}); chk("proxy: wrong shared secret returns 401", c == 401, str(c))
P = {"Authorization": "Bearer " + env["TOOL_PROXY_SECRET"], "X-Test-Run": "1"}
c, t, h, ms = call("/api/tools/raise_ticket", "POST", {"mobile": "9100000204", "issue": "wifi", "priority": "P2", "summary": "API test bad issue"}, P)
chk("proxy: Airtel 422 (issue=wifi) passed through unchanged, not stored", c == 422 and '"field":"issue"' in t, f"{c} {ms} ms")
body = {"mobile": "9100000204", "issue": "no_internet", "priority": "P2", "summary": "API test: no internet since morning. Line test ONT_LOS. Cable check did not help."}
c, t, h, ms = call("/api/tools/raise_ticket", "POST", body, P); j = json.loads(t) if t.startswith("{") else {}
tid = j.get("ticket_id"); chk("proxy: ticket created (Airtel created:true)", c == 200 and j.get("created") is True, f"{tid}, sla '{j.get('sla')}', proxy round trip {ms} ms")
c, t, h, ms = call("/api/tools/raise_ticket", "POST", body, P); j2 = json.loads(t) if t.startswith("{") else {}
chk("proxy: identical repeat gives same ticket id, no duplicate row", j2.get("ticket_id") == tid, f"{ms} ms")
c, t, h, ms = call("/api/auth/login", "POST", {"username": "supporthead", "password": "wrong-password"}); chk("login: wrong password rejected", c == 401, str(c))
c, t, h, ms = call("/api/auth/login", "POST", {"username": env["SUPPORT_HEAD_USERNAME"], "password": env["SUPPORT_HEAD_PASSWORD_LOCAL_ONLY"]}); chk("login: support_head signs in", c == 200, str(c))
ck = [x for x in cj if x.name == "aimrs_session"]; chk("session cookie is Secure + HttpOnly", bool(ck) and ck[0].secure and ck[0].has_nonstandard_attr("HttpOnly"))
t0 = time.time(); c, t, h, ms = call("/tickets"); chk("tickets list shows the new ticket", c == 200 and bool(tid) and tid in t, f"dashboard load {ms} ms")
chk("tickets list masks the mobile number", c == 200 and "9100000204" not in t)
chk("tickets list has exactly one row for the ticket id", c == 200 and t.count(f">{tid}<") == 1)
c, t, h, ms = call(f"/tickets/{tid}"); chk("detail page shows original API record", c == 200 and "created: true" in t, str(c))
c, t, h, ms = call(f"/api/tickets/{tid}/status", "POST", {"status": "in_progress", "note": "API test: status change"}); chk("status change saved", c == 200, str(c))
c, t, h, ms = call(f"/api/tickets/{tid}/status", "POST", {"status": "deleted"}); chk("invalid status rejected (422)", c == 422, str(c))
c, t, h, ms = call(f"/api/tickets/{tid}/notes", "POST", {"body": "API test note"}); chk("internal note saved", c == 200, str(c))
c, t, h, ms = call(f"/api/tickets/{tid}/status", "POST", {"status": "resolved"}, {"Origin": "https://evil.example"}); chk("cross-origin POST blocked (403)", c == 403, str(c))
c, t, h, ms = call(f"/tickets/{tid}"); chk("status history shows the audited change", c == 200 and "In Progress" in t and "API test: status change" in t)
c, t, h, ms = call("/api/webhooks/bolna?token=wrong", "POST", {"id": "x"}); chk("webhook: wrong secret returns 401", c == 401, str(c))
for p in ("/", "/calls", "/settings"):
    c, t, h, ms = call(p); chk(f"page {p} loads for support_head", c == 200, f"{ms} ms")
chk("no secret value appears in any response", leaks == 0, f"leaks={leaks}")
for r in results: print(f"{r[0]}  {r[1]}  {r[2]}")
print(f"\n{sum(r[0]=='PASS' for r in results)}/{len(results)} passed · ticket {tid} · {time.strftime('%Y-%m-%d %H:%M:%S')}")
