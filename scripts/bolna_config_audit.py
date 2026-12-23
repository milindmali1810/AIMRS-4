"""Audits the LIVE Bolna agent config against the repo and the brief. Secrets compared by equality only, never printed.
Usage: python scripts/bolna_config_audit.py > tests/bolna-configuration-audit.md"""
import json, re, time, urllib.request
env = dict(l.split("=", 1) for l in open(".env", encoding="utf-8").read().splitlines() if "=" in l and not l.startswith("#"))
AID = "bf790f18-bdb0-4187-8de2-1193c218daf1"
H = {"Authorization": "Bearer " + env["BOLNA_API_KEY"]}
d = json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.bolna.ai/v2/agent/{AID}", headers=H), timeout=30))
src = open("bolna/system_prompt.md", encoding="utf-8").read()
prompt = src.split("\n---\n", 1)[1].strip()
welcome = re.search(r"Welcome message.*?\n`([^`]+)`", src, re.S).group(1)
t = d["tasks"][0]; tc = t["tools_config"]; api = tc["api_tools"]; P = api["tools_params"]; tools = {x["name"]: x for x in api["tools"]}
ml = tc["multilingual_config"]["languages"]
MESA = "https://api-production-ace1b4c4.up.railway.app/v1/telecom"
rows = []
def chk(area, item, ok, actual, blocked=False):
    rows.append((area, item, "BLOCKED" if blocked else ("PASS" if ok else "FAIL"), actual))

chk("Identity", "Agent ID", d["id"] == AID, d["id"])
chk("Identity", "Agent name", d["agent_name"] == "Airtel Internet Support", d["agent_name"])
chk("Prompt", "English system prompt == bolna/system_prompt.md", d["agent_prompts"]["task_1"]["system_prompt"] == prompt, f"{len(d['agent_prompts']['task_1']['system_prompt'])} chars")
chk("Prompt", "Hindi-track system prompt == repo prompt", ml.get("hi", {}).get("system_prompt") == prompt, "")
chk("Prompt", "Welcome message (English) == user's opening script", d["agent_welcome_message"] == welcome, d["agent_welcome_message"][:60])
chk("Prompt", "Hindi welcome == user's Hindi opening", ml.get("hi", {}).get("welcome_message", "").startswith("नमस्ते! Airtel Internet Support"), "")
for rule, pat in [("consent rule (clear yes, maybe != yes)", r"clear yes.*\"Maybe\""), ("read ticket ID one character at a time", r"one character at a time"),
                  ("no line test on outage", r"outage true.*Do NOT run a line test"), ("no line test on data 0", r"data_left_gb is 0.*Do NOT check outages or run a line test"),
                  ("never claim ticket without created true", r"no created true.*could not be created"), ("repeat same ID, never new ticket", r"read the SAME ID again"),
                  ("human request -> ticket offer, no dialling", r"can't connect you to a person"), ("verify before details", r"no account details before verify_account"),
                  ("digit joining, double/triple, 91 kept + read-back", r"Join the digits.*Never tell the caller to drop 91.*read them back one by one"), ("failure line + one retry", r"Retry once"), ("language follow/switch", r"If they switch, you switch")]:
    chk("Prompt rules (presence only, not behaviour)", rule, re.search(pat, prompt, re.S) is not None, "")
exp = {"verify_account": ("GET", f"{MESA}/accounts", {"mobile", "account_last4"}, "Thank you. One moment while I check your account."),
       "check_outage": ("GET", f"{MESA}/outages", {"pincode"}, "Let me check for any network issue in your area."),
       "run_line_test": ("POST", f"{MESA}/line-test", {"mobile"}, "I am running a quick test on your line. This takes a moment."),
       "raise_ticket": ("POST", "https://aimrs4-support-dashboard.vercel.app/api/tools/raise_ticket", {"mobile", "issue", "priority", "summary"}, "I am raising a ticket for our technical team now.")}
chk("Tools", "Exactly the 4 official tool names", set(tools) == set(exp), ", ".join(sorted(tools)))
for n, (m, url, params, pcm) in exp.items():
    p = P.get(n, {}); fn = tools.get(n, {})
    req = set(((fn.get("parameters") or {}).get("required")) or [])
    chk(f"Tool {n}", "method", p.get("method") == m, p.get("method"))
    chk(f"Tool {n}", "endpoint", p.get("url") == url, p.get("url"))
    chk(f"Tool {n}", "param template keys", set((p.get("param") or {}).keys()) == params, ",".join(sorted((p.get("param") or {}).keys())))
    chk(f"Tool {n}", "required params", req == params, ",".join(sorted(req)))
    chk(f"Tool {n}", "pre_call_message (brief)", fn.get("pre_call_message") == pcm, (fn.get("pre_call_message") or "")[:40])
    want = env["TOOL_PROXY_SECRET"] if n == "raise_ticket" else env["MESA_KEY"]
    chk(f"Tool {n}", "auth token correct (compared, not shown)", p.get("api_token") == f"Bearer {want}", "matches" if p.get("api_token") == f"Bearer {want}" else "MISMATCH")
chk("Languages", "English and Hindi enabled", {"en", "hi"} <= set(ml), ",".join(ml))
for lang in ("en", "hi"):
    tr = ml[lang]["transcriber"]; sy = ml[lang]["synthesizer"]
    chk("Speech", f"{lang}: STT configured", bool(tr.get("provider")), f"{tr.get('provider')} {tr.get('model')} {tr.get('language')}")
    v = (sy.get("provider_config") or {})
    chk("Speech", f"{lang}: TTS voice configured", bool(sy.get("provider")), f"{sy.get('provider')} {v.get('model')} {v.get('voice')}")
llm = tc["llm_agent"]["llm_config"]
chk("LLM", "model / temperature", bool(llm.get("model")), f"{llm.get('provider')} {llm.get('model')} temp {llm.get('temperature')} max_tokens {llm.get('max_tokens')}")
tk = t["task_config"]
chk("Call ending", "LLM-driven hangup enabled (hangup_after_LLMCall)", tk.get("hangup_after_LLMCall") is True, str(tk.get("hangup_after_LLMCall")))
chk("Call ending", "hangup on silence / max duration", bool(tk.get("hangup_after_silence")) and bool(tk.get("call_terminate")), f"silence {tk.get('hangup_after_silence')} s, max {tk.get('call_terminate')} s")
chk("Integration", "webhook -> dashboard with correct secret", d.get("webhook_url") == f"https://aimrs4-support-dashboard.vercel.app/api/webhooks/bolna?token={env['BOLNA_WEBHOOK_SECRET']}", "set" if d.get("webhook_url") else "none")
chk("Handoff", "Ticket-and-end mode: no transfer tool on submitted agent", not any("transfer" in (x.get("key") or "") or "transfer" in n for n, x in tools.items()), "no transfer_call")
chk("Handoff", "Exam-compliance mode (Bolna Transfer Call) available", False, "No destination number provided; not configured", blocked=True)
print(f"# Bolna configuration audit\n\nLive agent `{AID}` read via `GET /v2/agent/{{id}}` at {time.strftime('%Y-%m-%d %H:%M:%S')} IST by `scripts/bolna_config_audit.py`. Secrets compared by equality only.\n")
print("| Area | Check | Result | Actual |\n|---|---|---|---|")
for r in rows: print(f"| {r[0]} | {r[1]} | {r[2]} | {str(r[3]).replace('|','/')} |")
c = {k: sum(r[2] == k for r in rows) for k in ("PASS", "FAIL", "BLOCKED")}
print(f"\n**Totals:** {c['PASS']} PASS · {c['FAIL']} FAIL · {c['BLOCKED']} BLOCKED (of {len(rows)}).\n\nPrompt-rule rows prove the rule is in the saved prompt, not that the LLM follows it. Behaviour is verified only by calls (see official-test-cases.md).")
