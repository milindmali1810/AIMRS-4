# REQUIREMENTS — Airtel Internet Support Voice Agent

Sources:
- **CS** = `voice-ai-mesa-final-assignment-Airtel-internet-support.pdf` (official problem statement, 32 slides). Slide numbers cited as CS-p#.
- **EG** = `MRS 4 Exam Guidelines (1).pdf` (official exam guidelines, 2 pages). The newer copy; the older copy is identical minus the problem-statement links.
- **PB** = `AI_MRS_Playbook.md` (user's own prep notes, written before the pack was released; lowest priority).

Labels: VERIFIED · ASSUMPTION · UNKNOWN · PROPOSED

## Functional (agent behaviour)

| ID | Requirement | Source | Implementation | Verify by | Status |
|---|---|---|---|---|---|
| F1 | Inbound call, "my internet is not working": find the cause, give one clear next step | CS-p1, p3 | System prompt goal | Test 1–3 | PROPOSED |
| F2 | Verify first: mobile + last 4 of account, via `verify_account` | CS-p3, p8 | Prompt VERIFY block + tool | Test 1, 4 | PROPOSED |
| F3 | `verified:false` → ask last 4 again; second fail → no account details, offer human | CS-p4, p23 #4 | Prompt counter rule | Test 4 | PROPOSED |
| F4 | 404 unknown mobile → ask number again; still not found → offer human | CS-p6, p23 #5 | Prompt error rule | Test 5 | PROPOSED |
| F5 | `data_left_gb: 0` → say data used up + plan date; no line test; offer human for recharge | CS-p4, p23 #3 | Prompt branch | Test 3 | PROPOSED |
| F6 | `check_outage` with pincode from verify; `outage:true` → say cause + fix time; no line test; no ticket unless asked | CS-p4, p10, p23 #2 | Prompt branch | Test 2 | PROPOSED |
| F7 | No outage → `run_line_test`; `fault` → read self-fix, ask if it helped | CS-p4, p12, p13 | Prompt branch | Test 1 | PROPOSED |
| F8 | Still down → read summary, get clear yes → `raise_ticket` with `recommended_priority` | CS-p3, p4, p14 | Prompt CONFIRM block | Test 1, 6 | PROPOSED |
| F9 | Caller says no to summary → no ticket; ask what to change or close politely | CS-p23 #6 | Prompt rule | Test 6 | PROPOSED |
| F10 | Read ticket ID one character at a time ("A T 4 2 2 2 4"); repeat on request, same ID, no new ticket | CS-p3, p15, p24 #12 | Prompt SAY block | Test 1, 12 | PROPOSED |
| F11 | Never invent data; say only what a tool returned (use each response's `message`) | CS-p3, p5, p26 | Prompt rule | All tests | PROPOSED |
| F12 | Transfer to human if: caller asks, verification fails twice, tool fails twice (or agent cannot help). Mechanism = **Bolna built-in Transfer Call, "not an API tool"**; no backend handoff endpoint exists in the pack | CS-p3, p4, p7 | Bolna Transfer Call + prompt HANDOFF block (ARCHITECTURE.md) | O7, H1–H4 | PROPOSED |
| F13 | Before transfer: 2-line summary (who, issue, what was tried); stop troubleshooting; never claim a human is connected | CS-p4, p24 #7 | Prompt HANDOFF block | O7, H1–H4 | PROPOSED |
| F14 | Messy number ("Plus 91 91000 00204") → normalise to 10 digits, read back before verify | CS-p24 #8 | Prompt rule | Test 8 | PROPOSED |
| F15 | Slow tool: `pre_call_message` plays, agent waits, does not repeat | CS-p24 #9 | Tool JSON `pre_call_message` | Test 9 | PROPOSED |
| F16 | Tool failure (401/500): failure line, invent nothing, offer human | CS-p6, p24 #10 | Prompt FAILURE block | Test 10 (copy agent, wrong key) | PROPOSED |
| F17 | Off-topic ("change my plan") → stay in scope; offer billing ticket P3 or human | CS-p24 #11 | Prompt rule | Test 11 | PROPOSED |
| F18 | 422 → ask for the named `field` again | CS-p6 | Prompt error rule | API probe | PROPOSED |
| F19 | Style: short sentences, one question at a time. Languages: English + Hindi, replying in the caller's language (DECISION_LOG D4) | CS-p25 + user decision | Prompt STYLE block + Bolna Languages & Voice | All tests, P7 | PROPOSED |

## Technical

| ID | Requirement | Source | Status |
|---|---|---|---|
| T1 | Build on Bolna (Agent Studio, custom_task tools, built-in Transfer Call) | CS-p4, p26 | PROPOSED |
| T2 | 4 API tools, JSON as given on CS-p16–20; class key stays in Bolna tool JSON | CS-p16–20, p26 | API VERIFIED live (see API_SPEC.md) |
| T3 | Test in Chat and Web Call; read tool calls in Call History | CS-p26 | PROPOSED |
| T4 | Bolna API key: never in GitHub, deck, chat or screenshot; only in submission form | CS-p27, EG-p2 | PROPOSED |
| T5 | Public GitHub repo; commit often; no code sharing | EG-p1, p2 | PROPOSED |

## Deliverables (submit by 2:00 PM)

| ID | Deliverable | Source | Status |
|---|---|---|---|
| D1 | Bolna Agent ID | CS-p31, EG-p2 | UNKNOWN (agent not built) |
| D2 | Bolna API key, 30-day expiry (form only) | CS-p27, EG-p2 | User action |
| D3 | Web-call or test phone link (test in private window) | CS-p31, EG-p2 | UNKNOWN |
| D4 | Pitch deck, 10 slides (max 12), view access, CS-p29 order | CS-p28, p29 | PROPOSED |
| D5 | Eval set (list of test cases) — must be submitted **before** testing outside | EG-p1, p2 | PROPOSED |
| D6 | GitHub repo (public) | EG-p2 | UNKNOWN (repo not connected) |
| D7 | One-pager folder: prompt, tool JSON, test log | CS-p31, EG-p2 | PROPOSED |
| D8 | Claude conversation history link | EG-p2 | User action |
| D9 | 60-second recording of one full call (deck slide 4) | CS-p28, p29 | User action |
| D10 | Test log: 10+ test calls, pass/fail, latency median and worst | CS-p29 #7 | PROPOSED |
| D11 | Business numbers sourced or marked "estimate": calls/month, share of no-internet calls, cost per human call | CS-p2, p28 | PROPOSED |

## Open items

| Item | Status |
|---|---|
| Explainer video (linked in EG-p2) | UNKNOWN — not viewable here |
| "MRS 4 AI Assessment Day Brief" (EG-p1) | UNKNOWN — not in folder; PB appears derived from it |
| Telegram / outside action (PB lists it; CS does not) | ASSUMPTION: not required for Airtel — CS defines only 4 API tools + Transfer Call |
| Handoff endpoint before transfer (PB guess for domain C) | Not in CS. CS says Transfer Call is "not an API tool" → not built (DECISION_LOG D5) |
| Transfer destination | Bolna platform field (number or SIP URI), entered by the user directly in Bolna. Not stored in the repo, not requested in chat |
| Transfer Call on web calls | UNKNOWN: Bolna docs cover phone calls only. Test H1 |
| Language rule (Hindi/English) | RESOLVED: English + Hindi (DECISION_LOG D4) |
| Rubric conflict: PB rubric differs from CS-p30 | CS-p30 wins (official) |
