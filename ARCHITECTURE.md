# ARCHITECTURE: Airtel Internet Support Voice Agent

Reviewed by: Chief Solution Architect (design) · QA (validation plan in EVAL_SET.md)

## Components
```
Caller (web call / phone)
   │  audio
   ▼
Bolna agent ── STT ─► LLM (system prompt, EN + HI) ─► TTS ──► Caller
                       │
                       ├─ custom_task tools (HTTPS, Bearer class key) ─► Mesa Sandbox API /v1/telecom
                       │     verify_account  GET  /accounts
                       │     check_outage    GET  /outages
                       │     run_line_test   POST /line-test
                       │     raise_ticket    POST /tickets
                       │
                       └─ Bolna built-in Transfer Call ─► human agent destination
```
No custom backend: the brief gives a ready-made API and Bolna calls it directly (DECISION_LOG D1).

## Call flow (CS-p4)
Greet → collect mobile + last 4 → `verify_account` → data left? → `check_outage(pincode)` → `run_line_test(mobile)` → self-fix → read summary, clear yes → `raise_ticket` → read ID character by character.

Branches: verified:false (retry once, then offer human) · data 0 (say data + plan date, offer human) · outage (cause + ETA, stop) · fault (self-fix, then ticket with `recommended_priority`).

## Human handoff (DECISION_LOG D5)
**Documented mechanism:** Bolna built-in **Transfer Call**, "not an API tool" (CS-p4, CS-p7). The Airtel pack has **no backend handoff endpoint** (CS-p7 lists exactly 4 API tools). We do not invent one.

Triggers (CS-p3, CS-p7): caller asks for a human · verification fails twice · a tool fails twice · the agent cannot help.

Sequence:
1. Stop troubleshooting.
2. Say a 2-line summary: who, issue, what was tried (CS-p4, CS-p24 #7).
3. Invoke Transfer Call (its pre-tool message plays: "Connecting you to a member of our team now.").
4. Say nothing more. The agent never claims "you are now connected": Bolna performs the transfer, and the agent gets no confirmation of a human answering.

Transfer Call config needs a destination (phone number in international format or SIP URI), per Bolna docs (https://www.bolna.ai/docs/tool-calling/transfer-calls). It is entered directly in the Bolna dashboard and never stored in this repo.

Optional, not required by the brief: Bolna's Transfer Call supports a fire-and-forget pre-call webhook carrying `%(summary)s` and `%(reason)s`. The brief names no receiving endpoint, so it stays off.

## Failure handling
| Event | Agent behaviour |
|---|---|
| 401 / tool error | Failure line: "Sorry, I can't reach our system right now." Retry once; second failure → handoff |
| 404 ACCOUNT_NOT_FOUND | Ask for the number again; second miss → offer human |
| 422 BAD_REQUEST | Ask again for the named `field` |
| Slow tool | `pre_call_message` plays; agent waits, does not repeat |

## Security
- Class key lives only in Bolna tool JSON. Repo copies use `Bearer PASTE_KEY`.
- Bolna API key goes only in the submission form.
- The brief PDF (prints the class key) is gitignored.

## Known platform risk
Bolna docs describe Transfer Call for live phone calls; behaviour on **web / browser calls is not documented**. To be confirmed in testing (EVAL_SET H1). If it does not fire on web calls, the agent still delivers the summary and handoff line, and the limit is disclosed.
