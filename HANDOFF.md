# HANDOFF — AIMRS 4 (paste into a new chat to continue)

Last updated: 2026-12-23, Phase 2 deliverables drafted, awaiting user review.

## Who I am / how to work
- Mesa student, MRS #4 AI Assessment Day exam, 23 Dec 2026. Ends 2:00 PM IST. Testing window 11:20–1:30; the eval set and pitch deck must be submitted BEFORE going out to test.
- The master prompt has 5 personas (Architect, Backend, Voice AI, QA, Product) and 6 phases. Ask for confirmation between phases. Never invent APIs, results or numbers. Never commit keys. Ask before spending Bolna credits.
- Project root: `D:\AIMRS 4`. Everything stays in it.
- When the context gets near 400k tokens, update this file and give it to me.

## Task
A Bolna voice agent for "Airtel internet not working" inbound calls. Official brief: `voice-ai-mesa-final-assignment-Airtel-internet-support.pdf` (32 slides). Read REQUIREMENTS.md, RUBRIC_MATRIX.md and API_SPEC.md first; they hold the full requirement map with slide citations.

Key rules: verify first (mobile + last 4), then data left → check_outage → run_line_test → self-fix → raise_ticket only after a clear yes. Read the ticket ID one character at a time. Only tool data. Transfer when the caller asks, after 2 failed verifications or after 2 tool failures, with a 2-line summary first.

## Status
| Phase | State |
|---|---|
| 1 Discovery | DONE. REQUIREMENTS.md, RUBRIC_MATRIX.md and API_SPEC.md written. API probed live (all reads match the brief; raise_ticket not probed yet) |
| 2 Planning | User approved. EVAL_SET.md (12 official + 6 proposed tests, test-log structure), DECK_OUTLINE.md (10 slides in brief slide 29 order, numbers left blank), RUBRIC_MATRIX.md updated, .gitignore (ignores *.pdf and .env) and .env.example added. No key string in any non-PDF file (grep checked). WAITING for user review before implementation |
| 3–6 | Not started |

## Handoff and GitHub (latest)
- Handoff = Bolna built-in Transfer Call after a 2-line summary (DECISION_LOG D5). The brief has NO backend handoff API. Do not ask the user for a transfer number; they type the destination into Bolna themselves (D6). Transfer on web calls is undocumented → test H1.
- GitHub: public repo `milindmali1810/AIMRS-4`, branch `main`, repo-local identity uses the GitHub noreply email. Gitignored: *.pdf, .env*, prep notes (AI_MRS_*.md, agent/), .claude/. Commit at each milestone; scan for keys before every push.

## Decisions so far
- Bolna only: 4 custom_task tools (JSON from brief slides 16–20) + built-in Transfer Call. No backend, no Vercel, no Telegram (the Airtel brief does not require them).
- Repo copies of the tool JSON use `Bearer PASTE_KEY`. All PDFs are gitignored (the brief prints the class key).
- Language: English + Hindi; reply in the caller's language and translate only tool facts (DECISION_LOG.md D4). Test P7 added.
- No external test calls before the eval set and deck are submitted. Bolna credits only with the user's OK.
- The official rubric is brief slide 30 (25/20/15/10/20/10). The playbook rubric is superseded.

## Open items
- Transfer Call phone number (ask the user when configuring)
- GitHub repo not connected yet
- Explainer video not viewed
- Business research DONE: RESEARCH.md (TRAI PR 140/2026 verified from the PDF; Bolna $0.06/$0.04 per min verified; human ₹60–130 = vendor benchmark; break-even containment 32.6%; per-100k-call model). Deck slides 2, 3, 8, 9 and 10 updated. Waiting for user review of sources and assumptions before the final deck.
- Submission format for the eval set and deck (link type the form expects)
- Docs still to write: PROJECT_PLAN, TEST_PLAN, ARCHITECTURE, DECISION_LOG, SUBMISSION_CHECKLIST, prompt, tools/*.json, TEST_LOG, README, one_pager, final deck file

## Next step
After the user reviews the eval set and deck outline: build the actual deck (with sourced or estimate numbers), then Phase 3: system prompt + tool JSON + Bolna steps, git init, first commit.
