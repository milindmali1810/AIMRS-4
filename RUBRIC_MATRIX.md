# RUBRIC MATRIX — source: CS-p30 (official, 100 points)

| Area | Pts | What earns it | Our deliverable / evidence | Owner | Status |
|---|---|---|---|---|---|
| Working agent: link opens, call completes | 25 | Live web-call link, full call completes | Bolna agent + web-call link tested in private window; 60 s recording | Voice | PROPOSED |
| Tool calls: right tool, right params, action only after clear yes | 20 | Order verify → data → outage → line test → ticket; P2 from `recommended_priority`; no ticket before yes | Tool JSON (CS-p16–20), prompt CONFIRM rule; Call History evidence for tests 1, 6 | Backend + Voice | PROPOSED |
| Conversation quality and edge cases | 15 | Tests 3–8, 11, 12 pass | Prompt branches; test log | Voice + QA | PROPOSED |
| Latency and reliability (slow and error cases) | 10 | `pre_call_message` on every tool; failure line on 401; median/worst latency reported | Tool JSON; test 9, 10; latency from Call History | Voice + QA | PROPOSED |
| Pitch: problem, why voice, business case | 20 | Slides 2, 3, 8; numbers sourced or "estimate" | Pitch deck | Product | PROPOSED |
| Proof, risks and pilot plan | 10 | Slide 7 (10+ calls, pass/fail, latency), 9 (top 3 risks), 10 (4-week pilot, go/no-go) | Test log + deck | QA + Product | PROPOSED |

## Eval and deck coverage (Phase 2)

| Area | Pts | Eval tests (EVAL_SET.md) | Deck slides (DECK_OUTLINE.md) |
|---|---|---|---|
| Working agent | 25 | O1 end-to-end; every call completes | 4 (live link + recording) |
| Tool calls | 20 | O1, O2, O3, O4, O6, O8, O11, O12, P1–P3, P6 | 5, 6 |
| Conversation and edge cases | 15 | O3–O8, O11, O12, P4, P5 | 5 |
| Latency and reliability | 10 | O5, O9, O10 | 6, 7 |
| Pitch | 20 | — | 1, 2, 3, 8 |
| Proof, risks and pilot | 10 | All logged results | 7, 9, 10 |

## Common low-score causes (CS-p30) → guard

| Cause | Guard |
|---|---|
| Action runs before caller says yes | Prompt: read summary, wait for explicit yes; "maybe" ≠ yes. Test 6. |
| Reads IDs too fast, or invents data | Prompt: spell ID with spaces, as in tool `message`. Only tool data. Test 12. |
| No line for failed or slow tool | `pre_call_message` on all 4 tools; fixed failure line. Tests 9, 10. |
| Business numbers with no source | Every number cited or labelled "estimate". |
| Demo link does not open | Test link in private window before submit (CS-p31). |

## Handoff mode conflict and grading impact (DECISION_LOG D15–D16)

| Item | Official brief | Submitted agent | Impact |
|---|---|---|---|
| O7 "Human, please" (CS-p24) | 2-line summary, then **Bolna Transfer Call** | 2-line summary, offer a support ticket (clear yes), raise it, read ID, end call. No transfer. | **Likely marked as not matching expected behaviour.** Do not claim O7 passes the official expectation. |
| O3 / O4 / O5 / O10 "offer a human" | Offer a human | O3: offer recharge billing ticket. O4/O5: close without ticket (unverified). O10: failure line, no ticket, end. | Possible partial deductions on CQ (15). |
| Tool calls (20) | 4 API tools | Same 4 tools, same names/params; raise_ticket via a pass-through proxy that returns the Airtel response unchanged | None expected; Call History shows identical params and response. |
| Latency (10) | — | Proxy adds a hop: measured 603–635 ms round trip from client (Airtel direct ~0.15–0.38 s, API_SPEC). | Small. |
