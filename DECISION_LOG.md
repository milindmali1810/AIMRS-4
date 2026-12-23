# DECISION LOG

| # | Date | Decision | Rationale | Owner | Status |
|---|---|---|---|---|---|
| D1 | 2026-12-23 | Bolna only: 4 custom_task tools from the brief + built-in Transfer Call. No backend, Vercel or Telegram. | Brief (CS-p7, p26) defines exactly these; nothing needs to run between Bolna and the API. | Architect | Approved |
| D2 | 2026-12-23 | Official brief slide 30 rubric overrides the playbook rubric. | Source priority: the official brief wins. | Architect | Approved |
| D3 | 2026-12-23 | All PDFs gitignored; repo tool JSON uses `Bearer PASTE_KEY`. | The brief prints the class key; CS-p27 / EG-p2 forbid keys in GitHub. | Backend | Approved |
| D4 | 2026-12-23 | **Languages: English + Hindi.** Greet in English; reply in the language the caller uses; switch if the caller switches. Tool `message` text is in English: the agent says the same facts in Hindi, adding nothing. Ticket IDs and phone numbers are read character by character in either language. | User decision. CS-p25 leaves "[Hindi / English rule]" open. | User → Voice | Approved |

| D5 | 2026-12-23 | **Handoff = Bolna built-in Transfer Call**, after a 2-line summary. No backend/API handoff call. | The user asked for a backend handoff if the docs specify one. They don't: CS-p4 says "Bolna Transfer Call (not an API tool)", and CS-p7 lists only 4 API tools. Inventing an endpoint is forbidden. | Architect; QA validates via H1–H4 | Approved by the brief; reported to the user |
| D6 | 2026-12-23 | Transfer destination is typed by the user directly into Bolna; not requested in chat, not stored in the repo. | Bolna requires a destination (number or SIP URI). The user said they will not supply it to us. | Architect | Approved |
| D7 | 2026-12-23 | Public repo `AIMRS-4`. Prep notes (`AI_MRS_*.md`, `agent/`) and all PDFs are kept out. Commits use the GitHub noreply email. | Exam requires a public repo; prep notes are not deliverables; noreply email keeps the personal email out of public history. | Backend | Approved |

## D4 implementation notes
- Bolna: Hindi must be enabled under Languages & Voice, with an STT/TTS setup that handles both. The exact settings are UNKNOWN until the agent is configured.
- Risk: translation could drift from the tool data. Guard: the prompt says to translate only the tool's facts (names, dates, GB, ETA, SLA, ticket ID) and never add any. Covered by test P7.
