# HANDOFF — AIMRS 4 (paste into a new chat to continue)

Last updated: 2026-12-23 12:50 IST. Exam: testing window ends 13:30, submission 14:00.

## State (verified)
- **Bolna agent (submit):** `bf790f18-bdb0-4187-8de2-1193c218daf1`, mode TICKET-AND-END (D15). Tools: verify_account / check_outage / run_line_test → Mesa direct (key set, verified); raise_ticket → `https://aimrs4-support-dashboard.vercel.app/api/tools/raise_ticket` (proxy secret). Webhook → dashboard. Prompt EN+HI = `bolna/system_prompt.md`. `hangup_after_LLMCall: true`. Config edited via API with `scratchpad/bolna_put.py` (backup + diff); rollback backup is in the session scratchpad only.
- **O10 copy:** `680ba590-afcb-45ac-9435-3de141e4c7e2` (wrong key on all tools, no webhook). Never submit.
- **Dashboard:** https://aimrs4-support-dashboard.vercel.app (Vercel project aimrs4-support-dashboard). Login `supporthead`; password only in local `.env` (`SUPPORT_HEAD_PASSWORD_LOCAL_ONLY`).
- **Neon:** project `aimrs4-airtel-support` (lucky-dream-61263067), migration 001 applied.
- **Tests:** backend 24/24 PASS (12:47). Voice tests O1–O12: run by the user in Bolna web call; record in `bolna/TEST_LOG.md` from Call History.
- One real test ticket exists: AT-46258 (API test, status In Progress, note "API test note").

## Open items
1. User runs voice tests O1–O12 (O10 on the copy). Fill TEST_LOG from Call History (tool calls, latency).
2. Check O1 ticket appears on the dashboard and gets linked to the call (B12).
3. Deck slide 7 + slide 6 (stack: Vercel proxy + Neon + dashboard) with real results only.
4. Submission form: agent ID, Bolna API key (form only), web-call link, deck, eval set, repo, one-pager (`bolna/`), Claude history.
5. After the exam: rotate the Mesa key (pasted in chat), the Neon role password (shown in a tool output), and delete the Bolna API key after grading.

## Known deviations
- O7 does not use Transfer Call (D16). Exam-compliance mode documented only.
- Retry/reconcile path (B11) implemented but not fault-injected.
