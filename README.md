# Airtel Internet Support Voice Agent (Bolna)

Mesa School · MRS #4 Voice AI final build · 23 Dec 2026. Case study on a mock API; not affiliated with or endorsed by Airtel.

An inbound voice agent for "my internet is not working" calls. It verifies the caller, finds the cause with 4 API tools (account and data, area outage, line test, ticket), gives one clear next step, and hands off to a human through Bolna Transfer Call when needed. English and Hindi.

## Flow
```
Caller ─► Bolna (STT ─► LLM + prompt ─► TTS) ─► Caller
                  ├─► verify_account → check_outage → run_line_test → raise_ticket (Mesa sandbox API)
                  └─► Transfer Call (human handoff)
```
Details: [ARCHITECTURE.md](ARCHITECTURE.md)

## Repo map
| File | What |
|---|---|
| REQUIREMENTS.md | Every requirement, traced to the brief |
| RUBRIC_MATRIX.md | Grading rubric → deliverables |
| API_SPEC.md | API routes, errors, handoff mechanism |
| ARCHITECTURE.md | Components, flow, handoff, failures |
| EVAL_SET.md | Eval set: 12 official + team-designed tests |
| DECK_OUTLINE.md / RESEARCH.md | Pitch deck plan and sourced business case |
| DECISION_LOG.md | Key decisions and why |

## Status
Planning and eval set done. Agent prompt, tool JSON and test log are coming next. No test results are claimed until they have been run.

## Security
No keys in this repo. Tool JSON uses `Bearer PASTE_KEY`; the real key is entered only in Bolna.
