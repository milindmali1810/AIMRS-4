# ARCHITECTURE: Airtel Internet Support Voice Agent + Ticket Desk

Mode of the submitted agent: **TICKET-AND-END** (DECISION_LOG D15–D16). Exam-compliance Transfer Call mode is documented but not active.

## Components
```
Caller (Bolna web call / phone)
   │ audio
   ▼
Bolna agent bf790f18… ── STT ─► LLM (gpt-4.1-mini, EN+HI prompt) ─► TTS ─► Caller
   │
   ├─ verify_account  GET  ┐
   ├─ check_outage    GET  ├─► Mesa sandbox Airtel API /v1/telecom  (Bearer Mesa key, stored in Bolna)
   ├─ run_line_test   POST ┘
   │
   ├─ raise_ticket    POST ─► Vercel  /api/tools/raise_ticket  (Bearer TOOL_PROXY_SECRET)
   │                              │ forwards body unchanged (Bearer MESA_KEY, server-side env)
   │                              ▼
   │                         Mesa POST /v1/telecom/tickets ── response returned to Bolna unchanged
   │                              │ only if HTTP 200 and created:true
   │                              ▼
   │                         Neon Postgres: customers, tickets (immutable api_request/api_response),
   │                         ticket_status_history, audit_events   [UNIQUE ticket_id, retry ×3,
   │                         signed UNPERSISTED_TICKET log + /api/reconcile if Neon is down]
   │
   └─ call-status webhook ─► Vercel /api/webhooks/bolna?token=… ─► call_sessions (idempotent on execution id)
                                                                    └─ link ticket ↔ call if ID is in transcript

Support head (browser) ─► Vercel Next.js dashboard (login, overview, tickets, detail, calls, settings)
                          HMAC session cookie, role support_head, all data server-rendered from Neon
```

## Why the proxy (not a webhook)
Bolna's docs (agent webhook, Get Execution, custom functions, read 23 Dec 2026) show no tool-call results in the webhook/execution payload. A transcript or LLM summary is not proof that a ticket exists. The only trustworthy record is the Airtel response itself, so the backend captures it at the moment it is returned. The proxy keeps the tool name, parameters and Airtel request/response identical, so Call History shows the same data.

## Call flow (CS-p4)
Greet → mobile (normalise, read back) + last 4 → `verify_account` → data left? → `check_outage(pincode)` → `run_line_test(mobile)` → self-fix → summary + clear yes → `raise_ticket` → read ID character by character + SLA → end call.

Branches: verified:false (retry once, then close without ticket) · 404 (ask again once, then close) · data 0 (data + plan date, offer recharge billing ticket) · outage (cause + ETA, end) · fault (self-fix, then ticket with `recommended_priority`) · human request (2-line summary → offer ticket → clear yes → raise → read ID → end; never dials) · tool fails twice (failure line, no ticket claimed, end).

## Failure handling
| Event | Behaviour |
|---|---|
| Airtel 4xx/5xx on raise_ticket | Proxy returns it unchanged; nothing stored; agent says the ticket could not be created |
| Airtel unreachable | Proxy returns 502 with a sayable message; nothing stored |
| Neon down after created:true | 3 retries; then signed log record; `/api/reconcile` replays it later. Airtel never re-called |
| Duplicate tool call / repeated event | `ON CONFLICT (ticket_id) DO NOTHING`, audited as duplicate |
| Webhook replay | Upsert on `bolna_execution_id` |

## Security
Mesa key: Vercel env (proxy) + Bolna tool config (3 read tools). Bolna key, Neon URL, session/proxy/webhook secrets: local `.env` (git-ignored) and Vercel encrypted env only. Nothing secret in browser code or `NEXT_PUBLIC_*`. Parameterised SQL (Neon tagged templates / `$n` params). Mobile masked in lists. Security headers + `no-store`.

## Exam-compliance mode (not active)
Bolna Transfer Call per CS-p4/p7: add the Transfer Call tool (bolna/SETUP.md §5) with a destination number, and swap the prompt's HUMAN REQUEST block for the 2-line summary + transfer_call wording. Needs a destination the user has not supplied.
