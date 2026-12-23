# End-to-end test report

## Chain tested automatically
Caller intent → tools (real Mesa sandbox) → Vercel proxy → Neon → dashboard → webhook link.

| Stage | Result | Evidence |
|---|---|---|
| verify → outage → line test → consent → raise_ticket (Kiran, P2) | **PASS** | O01 in api-test-results.md. Same calls, data and order the agent uses. |
| Proxy returns Airtel's response unchanged | **PASS** | O01, O11, E12, plus a 422 passthrough |
| Ticket persisted only on `created: true` | **PASS** | E16a and E16b: 0 rows written on a 500 or when Airtel is unreachable |
| Idempotent on repeat | **PASS** | O12: 3 requests, 1 row, 2 duplicates audited |
| Neon outage: caller still gets the real ticket, and it is recovered later | **PASS** | E17: signed record, reconcile inserted the ticket once, forged record rejected, Airtel not called again |
| Webhook call record linked to ticket by spoken ID | **PASS** | Synthetic payload against the test DB; visible in /calls and on the detail page |
| Deployed production suite | **PASS** | 24/24, 13:01:13 IST |
| **Real voice call → ticket → dashboard (production)** | **PASS** | Call ebde0205 at 13:21 IST created AT-47404 (Bolna tool log shows created:true). Stored in Neon, linked to the call by webhook, shown on the live dashboard. See test-results.md. |

## What has NOT been proven
- That the LLM follows the prompt in speech: consent, reading the ID back, normalisation, language switching, interruptions, silence and tone. Only real calls can show this.
- That the production webhook receives a real Bolna payload. Its shape is taken from Bolna's docs, and only a synthetic payload was tested.

## The single live call the owner should make now
1. Open the Bolna dashboard and go to agent **bf790f18-bdb0-4187-8de2-1193c218daf1** ("Airtel Internet Support"). Start a **Web Call**.
2. Say: "My internet is not working since morning."
3. Give mobile **9100000204** and last 4 **3388**.
4. When the line test fails, say you already checked the cable. When the agent reads the summary, say **"Yes"**.
5. Expect: "...ticket A T x x x x x...within 24 hours", then the agent ends the call.
6. Within 1 minute, open https://aimrs4-support-dashboard.vercel.app/tickets. The new ticket should appear **without** a TEST badge. Its detail page should show the call reference under "Call record".
7. Bolna → Call History: the raise_ticket tool call should show `mobile: 9100000204`, `priority: P2`.

If steps 6 and 7 hold, the E2E voice row and O01 voice become PASS. The other voice rows can then be run with the same pattern (see official-test-cases.md). Each is about 1–2 minutes of credit.
