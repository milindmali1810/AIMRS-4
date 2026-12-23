# DECISION LOG

| # | Date | Decision | Rationale | Owner | Status |
|---|---|---|---|---|---|
| D1 | 2026-12-23 | ~~Bolna only~~ (superseded by D17 for raise_ticket persistence): 4 custom_task tools from the brief + built-in Transfer Call. No backend, Vercel or Telegram. | Brief (CS-p7, p26) defines exactly these; nothing needs to run between Bolna and the API. | Architect | Approved |
| D2 | 2026-12-23 | Official brief slide 30 rubric overrides the playbook rubric. | Source priority: the official brief wins. | Architect | Approved |
| D3 | 2026-12-23 | All PDFs gitignored; repo tool JSON uses `Bearer PASTE_KEY`. | The brief prints the class key; CS-p27 / EG-p2 forbid keys in GitHub. | Backend | Approved |
| D4 | 2026-12-23 | **Languages: English + Hindi.** Greet in English; reply in the language the caller uses; switch if the caller switches. Tool `message` text is in English: the agent says the same facts in Hindi, adding nothing. Ticket IDs and phone numbers are read character by character in either language. | User decision. CS-p25 leaves "[Hindi / English rule]" open. | User → Voice | Approved |

| D5 | 2026-12-23 | ~~**Handoff = Bolna built-in Transfer Call**~~ SUPERSEDED by D15 for the submitted agent., after a 2-line summary. No backend/API handoff call. | The user asked for a backend handoff if the docs specify one. They don't: CS-p4 says "Bolna Transfer Call (not an API tool)", and CS-p7 lists only 4 API tools. Inventing an endpoint is forbidden. | Architect; QA validates via H1–H4 | Approved by the brief; reported to the user |
| D6 | 2026-12-23 | Transfer destination is typed by the user directly into Bolna; not requested in chat, not stored in the repo. | Bolna requires a destination (number or SIP URI). The user said they will not supply it to us. | Architect | Approved |
| D7 | 2026-12-23 | Public repo `AIMRS-4`. Prep notes (`AI_MRS_*.md`, `agent/`) and all PDFs are kept out. Commits use the GitHub noreply email. | Exam requires a public repo; prep notes are not deliverables; noreply email keeps the personal email out of public history. | Backend | Approved |

## D4 implementation notes
- Bolna: Hindi must be enabled under Languages & Voice, with an STT/TTS setup that handles both. The exact settings are UNKNOWN until the agent is configured.
- Risk: translation could drift from the tool data. Guard: the prompt says to translate only the tool's facts (names, dates, GB, ETA, SLA, ticket ID) and never add any. Covered by test P7.

## Build-day decisions (12:30–13:00 IST)

| # | Date | Decision | Rationale | Owner | Status |
|---|---|---|---|---|---|
| D8 | 2026-12-23 | Configure Bolna through its REST API (`PUT /v2/agent/{id}`) from the local `.env` key, after a full backup GET; diff every change. | Verifiable saves; key never shown in chat. Rollback = PUT the backup. | Voice AI | Done |
| D9 | 2026-12-23 | The four tools had `Bearer PASTE_KEY` in Bolna (every call would 401). Replaced with the Mesa key, changing nothing else (diff: 4 token fields only). | Agent was non-functional. | Backend | Done, verified |
| D10 | 2026-12-23 | English welcome + Hindi welcome per the user's opening script; female "virtual support assistant", no persona name. | User's latest script (Part 3). | Voice AI | Done |
| D11 | 2026-12-23 | `hangup_after_LLMCall: true` so the agent ends the call after goodbye. Bolna has no documented end-call tool. | Ticket-and-end mode needs a clean end. Docs: task_config `hangup_after_LLMCall`. | Voice AI | Done |
| D15 | 2026-12-23 | **Submitted agent uses TICKET-AND-END mode**: on a human request it gives the 2-line summary, offers a support ticket (clear yes required), raises it, reads the ID, ends the call. No Transfer Call, no dialling. | User's explicit choice when asked (AskUserQuestion, 12:3x IST). | User | Approved |
| D16 | 2026-12-23 | **Grading impact of D15 (disclosed):** official scenario 7 (CS-p24) expects "2-line summary, then Bolna Transfer Call". The submitted agent does NOT do Transfer Call, so O7 will likely be marked a deviation. No Airtel escalation API was invented. Exam-compliance mode (Transfer Call) is documented in bolna/SETUP.md §5 but not active: it needs a destination number the user has not provided. | Honesty about rubric risk. | Architect + QA | Recorded |
| D17 | 2026-12-23 | **raise_ticket goes through a Vercel proxy** (`/api/tools/raise_ticket`): same tool name, params and Airtel request; body forwarded unchanged; Airtel response returned unchanged; ticket saved to Neon only when `created: true`. | Bolna docs: the agent webhook/execution payload has no tool-call results, so a webhook cannot prove a ticket. The proxy is the only reliable capture point. Mesa key moves to Vercel; Bolna holds only a proxy secret. | Architect + Backend | Done, tested 24/24 |
| D18 | 2026-12-23 | Idempotency: `tickets.ticket_id` UNIQUE + `ON CONFLICT DO NOTHING`. Persistence retried 3×; if Neon is still down, an HMAC-signed `UNPERSISTED_TICKET` record is logged and replayed via `/api/reconcile`. Airtel is never re-called to recover. | No duplicates, no lost tickets, no blind re-creation. | Backend | Done (retry path not fault-injected) |
| D19 | 2026-12-23 | Original Airtel request/response stored as immutable JSONB (DB trigger rejects edits); dashboard changes only status/notes, with history + audit log. | "Never modify the original API response." Verified: UPDATE raised `original Airtel API ticket data is immutable`. | Backend + QA | Done, verified |
| D20 | 2026-12-23 | Calls are recorded from Bolna's call-status webhook (shared secret in URL). A ticket is linked to a call only if its ID appears in that call's transcript; the link is display-only, never proof. | Webhook carries transcript + summary but no tool results. | Backend | Done (awaiting a real call) |
| D21 | 2026-12-23 | Dashboard auth: single `support_head` user, scrypt hash in env, HMAC-signed HttpOnly/Secure/SameSite=strict cookie, same-origin check on POSTs, middleware on all routes. | Simplest secure RBAC for one role, no extra service. | Backend | Done, tested |
| D22 | 2026-12-23 | Neon project `aimrs4-airtel-support` (aws-us-east-1, pooled URL at runtime; migration applied via Neon MCP). Vercel project `aimrs4-support-dashboard` (default iad1, same region). | Co-locate DB and functions. | Architect | Done |
| D23 | 2026-12-23 | O10 copy agent `680ba590-…` created via API with a wrong key on all tools; never submitted. | Brief CS-p6/p24 #10 requires a copy for the failure test. | QA | Done |
