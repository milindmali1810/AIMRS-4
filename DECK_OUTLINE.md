# DECK OUTLINE: 10 slides (official max 12)

Audience: Airtel head of customer support (CS-p28). Story: **it works → it is safe → it pays** (CS-p28).
Slide order follows the official 10-slide framework (CS-p29).
Rule (CS-p28): every number either carries a source or is labelled "estimate". Placeholders in `[[ ]]` are blank until sourced or measured. No number below is invented.

| # | Slide (CS-p29) | Content | Evidence / source | Rubric (CS-p30) |
|---|---|---|---|---|
| 1 | **Title** | "Airtel Internet Support Voice Agent: fix or route 'my internet is not working' calls." [[Your name, section]] | — | Pitch (20) |
| 2 | **The problem** | Who calls: home broadband or mobile data customers who are offline, often working or studying, and want a fix now (CS-p2). Why it costs: many calls have a simple cause (area outage, data used up, loose cable), yet a human still verifies, checks and logs each one (CS-p2). Scale: Airtel serves **11.55 M fixed wired broadband** and **388.86 M total broadband** subscribers (TRAI PR 140/2026, Sep 2026; RESEARCH R1, R2). Cost today: a human voice contact in India costs **₹60–₹130** (industry benchmark, vendor source, not Airtel data; R9). Support calls per month and the share of "no internet" calls are **not public**, so the slide says so instead of guessing. | RESEARCH.md R1, R2, R9 | Pitch (20) |
| 3 | **Why voice AI, why now** | The agent does what a human does on these calls: verifies identity, reads plan and data, checks area outage, runs a line test, gives the self-fix, raises a ticket with the right priority, and hands off warmly. Callers are already on the phone, so voice is the natural channel. Why now: a full voice stack (STT + LLM + TTS + telephony) now costs **$0.06/min** on Bolna Standard (R6), and it works in English and Hindi. | Tool list (CS-p7); RESEARCH R6 | Pitch (20) |
| 4 | **Live demo** | Web-call link + QR. 60-second recording of one full call (proposed: O1 happy path, Kiran). | [[link]] [[recording]] | Working agent (25) |
| 5 | **Call flow** | One diagram: Greet → verify_account → data left? → check_outage → run_line_test → self-fix → confirm summary (yes) → raise_ticket → read ID slowly. Three edge cases: data used up (no line test, offer human), outage (cause + ETA, no line test), verification fails twice (offer human). | CS-p4 | Tool calls (20), Conversation (15) |
| 6 | **Under the hood** | STT [[provider]] · LLM [[model]] · TTS [[voice]] (from Bolna agent config). 4 custom tools → Mesa sandbox API (verify_account, check_outage, run_line_test, raise_ticket). Bolna built-in Transfer Call for the human handoff. `pre_call_message` on every tool covers waits. | Bolna config; CS-p7, p16–20 | Tool calls (20), Latency (10) |
| 7 | **Proof** | Table: 12 official scenarios (+ proposed extras), pass/fail from real calls. Latency median [[ ]] s, worst [[ ]] s (Bolna Call History). API round-trip measured at 0.15–0.38 s in our probe (API only, not end-to-end). | TEST_LOG.md; API_SPEC.md | Proof (10), Latency (10) |
| 8 | **Business case** | AI cost per call = 3 min (ASSUMPTION, replace with measured) × ₹5.52 × 1.18 GST = **₹19.54**. Human cost = **₹60** (conservative low end of the benchmark). Saving per call = containment × ₹60 − ₹19.54. **Break-even containment = 32.6%.** Per 100,000 calls (ILLUSTRATIVE): 40% → ₹4.46 lakh · 50% → ₹10.46 lakh · 60% → ₹16.46 lakh. Payback = [[build cost]] ÷ monthly saving (Airtel call volume not public). | RESEARCH.md §5 (formula and assumptions shown on the slide) | Pitch (20) |
| 9 | **Risks and guardrails** | (1) Action without consent → ticket only after the summary is read back and the caller says a clear yes; "no" means no call (tests O6, P2). (2) Invented data → agent speaks only the tool's `message`; failure line on errors (O10, P5). (3) Wrong person gets account data → verify first; 2 fails → no details, offer human (O4). Design stance: hybrid AI + warm handoff, not headcount cuts; Gartner warns half of AI-driven staff cuts will be reversed by 2027 (R13). | Eval results; RESEARCH R13 | Proof, risks, pilot (10) |
| 10 | **Pilot and ask** | 4-week pilot on [[share, set with buyer]] of "no internet" calls. Metric: **containment rate** (calls finished with no human), plus CSAT and 7-day repeat-call rate. **Go/no-go: GO if containment ≥ 45%** (break-even 33% + margin) with CSAT and repeat calls no worse than baseline (PROPOSED thresholds). Ask: approval for the pilot + a traffic slice. | RESEARCH §5 | Proof, risks, pilot (10) |

Optional (stays ≤ 12): **Appendix: test log detail**, if slide 7 gets crowded.

## Numbers still needed
1. Airtel calls per month and share of "no internet" calls: not public; slide 2 says so, and slide 8 works per 100,000 calls.
2. Average call length (replaces the 3-min assumption) and the agent's actual Bolna tier (Value $0.04 or Standard $0.06): from the dashboard after the test calls.
2a. Airtel Homes 15.4 M (Q2 FY27) is from secondary coverage; confirm on the Airtel investor release before using it.
3. Latency median and worst: from Call History after testing.
4. STT / LLM / TTS names: from Bolna agent config once built.
