"""Prints the newest Bolna call for the agent: transcript, tool requests/responses, latency. No secrets printed.
Usage: python scripts/last_call.py [agent_id]"""
import json, sys, urllib.request, statistics as st
env = dict(l.split("=", 1) for l in open(".env", encoding="utf-8").read().splitlines() if "=" in l and not l.startswith("#"))
A = sys.argv[1] if len(sys.argv) > 1 else "bf790f18-bdb0-4187-8de2-1193c218daf1"
H = {"Authorization": "Bearer " + env["BOLNA_API_KEY"]}
g = lambda u: json.load(urllib.request.urlopen(urllib.request.Request("https://api.bolna.ai" + u, headers=H), timeout=30))
ex = g(f"/v2/agent/{A}/executions?from=2026-12-23T00:00:00Z&to=2026-12-23T18:29:59Z&page_size=50")["data"]
e = sorted(ex, key=lambda x: x["created_at"])[-1]
print("CALL", e["id"], e["created_at"], e.get("status"), e.get("conversation_duration"), "s")
print(e.get("transcript"))
log = g(f"/executions/{e['id']}/log"); log = log.get("data", log)
for x in log:
    if x.get("component") == "function_call" or "custom_task" in str(x.get("tool_name", "")):
        print("TOOL", x.get("type"), x.get("tool_name"), str(x.get("data"))[:300].replace("\n", " "))
d = g(f"/executions/{e['id']}"); L = d.get("latency_data") or {}
llm = [t["time_to_first_token"] for t in (L.get("llm") or {}).get("turns", []) if t.get("time_to_first_token")]
if llm: print("LLM first token ms: median %.0f worst %.0f (n=%d)" % (st.median(llm), max(llm), len(llm)))
