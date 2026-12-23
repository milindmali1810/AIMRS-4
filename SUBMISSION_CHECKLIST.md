# Submission checklist (MRS #4, 23 Dec 2026, deadline 2:00 PM IST)

Order matters: **the eval set and pitch deck go in BEFORE testing (window 11:20–1:30)**. Never paste the Bolna API key anywhere except the submission form.

## Before testing
| Item | Where | State |
|---|---|---|
| Eval set | EVAL_SET.md (12 official + 7 proposed + 4 handoff tests) | READY, submit |
| Pitch deck (10 slides) | Claude deck: https://claude.ai/artifact/VpGmYgsYGrAxuhwaKAwp7i · source `deck/project/` | READY as a pre-test deck. Export PDF/PPTX via Share › Export (you do it). Placeholders: slide 1 [Section], 4 links, 6 models, 7 results |
| Public GitHub repo | https://github.com/milindmali1810/AIMRS-4 | READY, kept updated |

## Configure (after the pre-test submission)
| Item | Where | State |
|---|---|---|
| Agent prompt + welcome message | bolna/system_prompt.md | READY to paste |
| 4 tools | bolna/tools/*.json (replace PASTE_KEY in Bolna only) | READY, QA-checked vs brief |
| Transfer Call | bolna/SETUP.md step 5 | NEEDS: your destination number or SIP URI, typed into Bolna |
| Hindi enabled | Bolna Languages & Voice | TO DO |
| Agent ID | Bolna | TO DO |

## Testing and proof
| Item | Where | State |
|---|---|---|
| 12 official tests + team tests | bolna/TEST_LOG.md from Call History | NOT RUN |
| Latency median and worst | Call History → TEST_LOG + deck slide 7 | NOT RUN |
| Web-call link | Bolna | TO DO |
| 60 s recording | screen recording of one call | TO DO |
| Update deck placeholders | slides 4, 6, 7 | TO DO after tests |

## Form fields (exam guidelines)
| Field | Source | State |
|---|---|---|
| Use case | "Airtel internet not working, inbound support" | READY |
| Bolna agent ID | Bolna | TO DO |
| Bolna API key (30-day) | Bolna → Developers. **Form only** | TO DO |
| Call link | Bolna web call | TO DO |
| Pitch deck | deck link / exported file | READY (pre-test) |
| Eval set | EVAL_SET.md link in repo | READY |
| Public GitHub repo | link above | READY |
| One-pager folder (prompt, tool JSON, test log) | repo `bolna/` folder | READY except test log results |
| Claude history link | your Claude conversation share link | TO DO (you) |
| Explainer video link (if asked) | per guidelines (1) copy | TO DO |

## Update 12:50 IST
| Item | Value | State |
|---|---|---|
| Bolna agent ID | bf790f18-bdb0-4187-8de2-1193c218daf1 | READY (configured via API, verified) |
| Handoff | TICKET-AND-END (D15); O7 deviation disclosed (D16) | DONE |
| Dashboard | https://aimrs4-support-dashboard.vercel.app | LIVE, 24/24 backend tests PASS |
| Web-call link | Copy from Bolna agent page → test in a private window | TO DO (you) |
| Voice tests O1–O12 | bolna/TEST_LOG.md | TO DO (you, before 13:30) |
| Recording (60 s) | Screen-record one full O1 call | TO DO (you) |
