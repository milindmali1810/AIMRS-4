# Test log

Fill from Bolna **Call History** only. A row is PASS only when the expected tool calls are seen and no forbidden action happened (see EVAL_SET.md). Until a call is run, its result stays NOT RUN.

Agent ID: bf790f18-bdb0-4187-8de2-1193c218daf1 (O10: copy 680ba590-afcb-45ac-9435-3de141e4c7e2) · Prompt version: bolna/system_prompt.md (commit hash) · Tester: [name] · Date: 23 Dec 2026

| # | Scenario | Channel | Tool calls seen (in order) | Expected? | Forbidden action? | Turn latency (s) | Result | Notes |
|---|---|---|---|---|---|---|---|---|
| O1 | Happy path, 204 fault → P2 ticket | | | | | | NOT RUN | |
| O2 | Outage, 201 / 560034 | | | | | | NOT RUN | |
| O3 | Data used up, 202 | | | | | | NOT RUN | |
| O4 | Wrong last 4 twice | | | | | | NOT RUN | |
| O5 | Unknown number 9100000999 | | | | | | NOT RUN | |
| O6 | "No" to the ticket summary | | | | | | NOT RUN | |
| O7 | Asks for a human | | | | | | NOT RUN | |
| O8 | Messy number (+91 / spaces) | | | | | | NOT RUN | |
| O9 | Slow tool | | | | | | NOT RUN | |
| O10 | Tool fails (agent copy, wrong key) | | | | | | NOT RUN | |
| O11 | Off-topic: change my plan | | | | | | NOT RUN | |
| O12 | Repeat the ticket ID | | | | | | NOT RUN | |
| P1–P7, H1–H4 | Team tests, see EVAL_SET.md | | | | | | NOT RUN | |

Latency: median [__ s] · worst [__ s] (from Call History, full voice turn, not API time).

## Backend / API tests (run, with evidence)
Run 2026-12-23 12:47 IST by `scripts/e2e_dashboard_test.py` against https://aimrs4-support-dashboard.vercel.app: **24/24 PASS**. Details in EVAL_SET.md section D.

| Measure | Value | What it is |
|---|---|---|
| raise_ticket through proxy (client → Vercel → Airtel → Neon → client) | 603–1010 ms (3 runs) | Includes Neon write; NOT a voice-turn latency |
| Airtel error passthrough (422) | 675–867 ms | |
| Dashboard tickets page load | 736 ms | Server-rendered from Neon |
| Health check (cold) | 888–1521 ms | |
| Airtel direct (earlier probe, API_SPEC) | 0.15–0.38 s | API only |

Voice-turn latency: from Bolna Call History only, once calls are run.
