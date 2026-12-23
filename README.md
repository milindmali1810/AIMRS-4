# Airtel Internet Support Voice Agent + Support Ticket Desk

Mesa School · MRS #4 Voice AI final build · 23 Dec 2026. Case study on a mock API; not affiliated with or endorsed by Airtel.

An inbound Bolna voice agent for "my internet is not working" calls (English, Hindi, Hinglish). It verifies the caller, finds the cause with the 4 official API tools, gives one clear next step, and raises a support ticket only after a clear yes. Confirmed tickets are saved to Neon and managed by the Head of Customer Support on a secure dashboard.

- **Bolna agent (submitted):** `bf790f18-bdb0-4187-8de2-1193c218daf1` · mode TICKET-AND-END (see DECISION_LOG D15–D16)
- **Dashboard:** https://aimrs4-support-dashboard.vercel.app (login required, role `support_head`)
- **Architecture:** [ARCHITECTURE.md](ARCHITECTURE.md)

## Repo map
| Path | What |
|---|---|
| `bolna/system_prompt.md` | Welcome messages + full prompt (as saved in Bolna) |
| `bolna/tools/*.json` | The 4 tool definitions (secrets replaced by placeholders) |
| `bolna/TEST_LOG.md` | Test results with evidence |
| `dashboard/` | Next.js app: raise_ticket proxy, Bolna webhook, dashboard |
| `db/migrations/001_init.sql` | Neon schema |
| `scripts/e2e_dashboard_test.py` | Automated end-to-end checks against the deployment |
| `EVAL_SET.md` | 12 official scenarios + team tests |
| `REQUIREMENTS.md`, `API_SPEC.md`, `RUBRIC_MATRIX.md`, `DECISION_LOG.md` | Traceability and decisions |

## Run locally
```
cd dashboard && npm install && npm run build
```
Environment variable names: see `.env.example`. Values live only in a local `.env` and Vercel encrypted env.

## Security
No keys in this repo. Tool JSON uses placeholders; real values are set in Bolna and Vercel only. The brief PDF (prints the class key) is git-ignored.
