# API_SPEC — Mesa Sandbox, Airtel (telecom) pack

Source: CS-p5 to p22. Live probe run 2026-12-23 ~11:00 IST (server time 10:59:33+05:30). All latencies 0.15–0.38 s.

- Base URL: `https://api-production-ace1b4c4.up.railway.app/v1`
- Auth: `Authorization: Bearer <CLASS_KEY>` — the class key is printed in CS-p5. Kept out of this repo; it lives only in the Bolna tool JSON.
- GET = query params. POST = JSON body. Deterministic, nothing saved. Sandbox today = 2026-12-23.
- Errors: `{"error": "<CODE>", "message": "<sentence>"}` (+ `field` on 422). Header `X-Mesa-Soft-Errors: 1` → errors return 200 with `status` (VERIFIED for 401).
- `/health` (no key): VERIFIED 200, `packs_open` includes `telecom`.

## Endpoints (VERIFIED by live call unless marked)

| Tool | Method + path | Params | Probe results |
|---|---|---|---|
| verify_account | GET `/telecom/accounts` | `mobile`, `account_last4` | 201/4821 ✔ verified · 202/1137 ✔ data 0/50 · 204/3388 ✔ · 202/0000 → 200 `verified:false` · 999 → 404 ACCOUNT_NOT_FOUND |
| check_outage | GET `/telecom/outages` | `pincode` (6 digits) | 560034 → outage true, "by 6 PM today" · 400076 → outage false · 5600 → 422 field pincode |
| run_line_test | POST `/telecom/line-test` | `mobile` | 204 → fault ONT_LOS, self_fix, P2 · 201 → ok |
| raise_ticket | POST `/telecom/tickets` | `mobile`, `issue` (no_internet·slow_speed·no_signal·billing·other), `priority` (P1·P2·P3; API default P3), `summary` | VERIFIED 12:47 via proxy: 9100000204/no_internet/P2 → 200 created:true, AT-46258, 'within 24 hours'; issue=wifi → 422 field issue. Same body → same ticket_id (deterministic) |
| Transfer Call | Bolna built-in | — | Not an API tool (CS-p4, p7). See "Handoff" below |

## Fields seen (verify_account 200)
`verified, mobile, name, plan, pincode, data_left_gb, data_total_gb, plan_expires_on, message`

## Error codes (CS-p6)
| Status | Code | Agent says |
|---|---|---|
| 401 | UNAUTHORIZED (VERIFIED) | Failure line, offer human |
| 404 | ACCOUNT_NOT_FOUND (VERIFIED) | Ask number again |
| 404 | NOT_FOUND | Wrong tool URL — fix config |
| 422 | BAD_REQUEST + `field` (VERIFIED pincode) | Ask for that field again |
| 503 | PACK_NOT_RELEASED | Wait (pack is open now) |

No slow or 500 records in this pack (CS-p6). Failure test = copy of agent with wrong key.

SLA: P1 4 h · P2 24 h · P3 48 h.

## Handoff (human transfer)
- **Mesa API: no handoff endpoint.** CS-p7 lists exactly 4 API tools; the handoff is "Bolna Transfer Call (not an API tool)" (CS-p4). Nothing to call on the Mesa API.
- **Bolna Transfer Call** (https://www.bolna.ai/docs/tool-calling/transfer-calls, read 23 Dec 2026): config = description (when to trigger), transfer destination (international phone number or `sip:` URI), pre-tool message (per language), optional pre-call webhook (fire-and-forget; fields `%(reason)s`, `%(summary)s`, `%(call_transfer_number)s`, `%(call_sid)s`). Failure behaviour (SIP trunk): if the target is busy, doesn't answer or rejects, the call ends. Web-call support: not stated.
- No confirmation of "human answered" is returned to the agent → the agent must not claim connection.

## Our backend (DECISION_LOG D17)
| Route | Auth | Purpose |
|---|---|---|
| POST `/api/tools/raise_ticket` | `Authorization: Bearer TOOL_PROXY_SECRET` | Bolna raise_ticket target. Forwards `{mobile, issue, priority, summary}` unchanged to Mesa; returns Mesa status + body unchanged; stores only `created:true` |
| POST `/api/webhooks/bolna?token=…` | BOLNA_WEBHOOK_SECRET | Bolna call-status events → call_sessions |
| POST `/api/tickets/{id}/status`, `/notes` | support_head session + same origin | Dashboard actions (audited) |
| POST `/api/reconcile` | support_head session + HMAC-signed record | Replay a ticket that could not be stored |
| GET `/api/health` | none | DB reachability |
