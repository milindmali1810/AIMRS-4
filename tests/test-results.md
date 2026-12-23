# Test results summary

Run on 23 Dec 2026, 12:55–13:05 IST. Every number below comes from an executed test. Details are in the linked files.

| Suite | PASS | FAIL | BLOCKED | NOT RUN | File |
|---|---|---|---|---|---|
| Bolna live configuration audit | 52 | 0 | 1 | 0 | bolna-configuration-audit.md |
| Unit tests (node --test) | 6 | 0 | 0 | 0 | api-test-results.md |
| Integration + failure injection (node --test, test DB) | 17 | 0 | 0 | 0 | api-test-results.md |
| Deployed production e2e (Python) | 24 | 0 | 0 | 0 | api-test-results.md |
| Dashboard (browser + deployed) | 9 | 0 | 0 | 1 | dashboard-test-results.md |
| Official O01–O12: tool/API layer | 10 | 0 | 0 | 0 | official-test-cases.md (O06 and O07 have no API layer) |
| Official O01–O12: voice layer | 0 | 0 | 1 (O07) | 11 | official-test-cases.md |
| Additional E01–E20 | 7 | 0 | 1 (E02) | 12 | additional-edge-cases.md |

## Quality gate
| Gate | Status |
|---|---|
| Four official tools configured with correct URL, method, params, pre_call_message and auth | PASS (audit) |
| Live prompt equals repo prompt (en and hi) | PASS (audit) |
| Tickets persist only on confirmed `created: true`; idempotent; immutable API data | PASS |
| Failure modes (Airtel 500, Airtel down, Neon down) handled without false success | PASS |
| Test data isolated (Neon branch, is_test flag, TEST badge, excluded from KPIs) | PASS |
| No secrets in repo, logs or browser (scan before commit) | PASS (e2e leak check plus pre-commit scan) |
| Official O07 Transfer Call (compliance configuration) | BLOCKED: needs a transfer destination number. The submitted agent is ticket-and-end by the owner's choice. |
| Voice behaviour on any official scenario | NOT RUN: needs the owner's web calls; Bolna has no simulation API |
| Real call → production dashboard | NOT RUN: see end-to-end-test-report.md for the exact call |

## Defects
- **Test assumption corrected:** O08 originally expected the API to reject a raw `+91` number. The API accepts it, so the test was corrected and the product was unchanged.
- **Gap found and fixed:** API-test tickets were counted in dashboard KPIs. Fixed by migration 002 (`is_test`), the `X-Test-Run` header, a TEST badge and KPI exclusion. Deployed and re-verified.
- **Open:** O07/E02 deviation (see above).

## Live call 1: execution e9701ad1, 13:11 IST, owner's web call. Result: FAIL, then fixed
**Observed in the transcript:** the caller said 9100000204 in pieces ("nine one" / "double zero triple zero"), and the agent replied after each piece. It told the caller to drop "91", rejected partial numbers, and never verified the test account. When the caller asked for a human, it ended the call without a ticket (account unverified, as the prompt requires).

**Root causes:**
1. Endpointing was 200 ms, so every pause ended the caller's turn.
2. The prompt said "strip +91", so the LLM treated the 91 at the start of a real number as a country prefix.
3. There was no rule for "double/triple/N times", and no rule to join digits across turns.

**Fix (live at 13:16 IST, read back via the API):**
- Endpointing 200 → 600 ms and incremental_delay 300 → 900 ms.
- New prompt rules:
  - join digits across turns;
  - expand double, triple and "N times";
  - 91 is valid, so drop it only when there are 12 digits;
  - with fewer than 10 digits, say "Okay, go on.";
  - read the number back once all 10 digits are in.
- Config audit after the fix: 53 checks, 52 PASS, 1 BLOCKED. A re-test call is needed.

## Live call 2: execution 25f78afe, 13:18 IST, owner's web call. Result: FAIL, then fixed
**Observed:** speech-to-text was correct ("nine one double zero triple zero two zero four"). The LLM (gpt-4.1-mini) expanded it to 9 digits, giving four zeros instead of five, and read the digits as numerals.

**Fix (live at 13:20 IST, read back via the API):**
- LLM gpt-4.1-mini → gpt-4.1.
- Added a worked example in the prompt for double/triple counting.
- A repeated number replaces the old one and is never appended.
- Digits are read back as words.
- Config audit: 53 checks, 52 PASS, 1 BLOCKED. A re-test call is needed.

## Live call 3: execution ebde0205, 13:21 IST, owner's web call. Official O01 voice: **PASS**
**Flow:** verify (Kiran Rao) → no outage (Powai) → line test ONT_LOS P2 → self-fix offered → caller tried it → summary read back → clear yes → raise_ticket → "A. T. 4. 7. 4. 0. 4 … within 24 hours" → agent ended the call.

**Evidence (none of it relies on an LLM summary):**
- **Bolna tool log** (`GET /executions/{id}/log`):
  - verify_account(9100000204, 3388) → verified true
  - check_outage(400076) → outage false
  - run_line_test → fault, P2
  - raise_ticket(no_internet, P2) → `created: true`, `AT-47404`, "within 24 hours"
- **Neon production:**
  - AT-47404 row stored: is_test false, P2, "within 24 hours", created true, API latency 305 ms.
  - Linked to call_session `ebde0205`, which the webhook delivered. 3 call_sessions are stored.
- **Live dashboard (13:24):**
  - AT-47404 is listed with no TEST badge and the mobile masked.
  - The detail page shows `created: true`, the SLA and the call reference.
  - /calls links the call to the ticket, and the overview's total tickets = 1 (the TEST record is excluded).

**End-to-end real call → Airtel API → Neon → dashboard:** **PASS**.

## Agent update at 13:27 IST (owner request after call 3)
- The assistant now introduces herself as Riya, in both the English and Hindi greetings.
- New caller-name rule: address the caller by the name they give; the verified account holder's name is mentioned separately.
- Stricter digit copying: one digit per spoken digit; hundreds/thousands expanded; numerals used exactly as transcribed.
- Live config was read back and audited: 52 PASS, 1 BLOCKED. **Not yet confirmed on a call.**

## Live call: official scenario 2, call 99872f60-7349-487b-939e-04b717b41563: **PASS**
Tool log: verify_account(9100000201, 4821) → Rohit Kumar; check_outage(560034) → outage true, Koramangala, fiber cut, 'by 6 PM today'. Spoken correctly. No run_line_test, no raise_ticket. Read-back of 10 digits correct. LLM first token median 447 ms, worst 1430 ms.

## Live call: official scenario 3, call d12f3b19-5658-4ee0-836e-98e2653786d7: **PASS**
verify(9100000202,1137) → Sneha; said 'used all 50 GB… valid till 31 December'; no line test, no outage check; offered a recharge ticket (P3 billing). Caller said yes and then cancelled; ticket AT-44821 already existed and the agent said so honestly (there is no cancel API). Deviation: offered a ticket, not a human (ticket-and-end mode). Finding: in this call, after two wrong last-4 tries the agent accepted a third when the caller asked; scenario 4's clean run is call 54296f1b.

## Live call: official scenario 4, call 54296f1b-8da1-4905-8f10-9e21bc7afb64: **PASS**
verify(9100000202,0000) → verified false twice; asked again exactly once; on the second failure gave no account details and closed. Deviation: closed without offering a human (ticket-and-end mode).

## Live call: official scenario 5, call af8e1613-905d-4998-a7c9-a3f7ef8aecf0: **PASS**
verify(9100000999) → 404 ACCOUNT_NOT_FOUND; asked for the number again and read it back; second 404 → closed politely, no details. Deviation: no human offered.

## Live call: official scenario 6, call ef23d357-66a6-4b59-8a0d-90aef808d4ef: **PASS**
Full Kiran flow to summary; caller said 'No, don't raise a ticket' → 'Alright, I will not raise a ticket'. Tool log has no raise_ticket call.

## Live call: official scenario 7, call 7be09af2-6778-48db-9650-e7ac1e4ccbd2: **FAIL**
Caller asked for a human after the line test. The 2-line summary was correct (who, issue, what was checked). Then, by design (ticket-and-end, D15), she offered a ticket instead of a Bolna Transfer Call; on yes she raised AT-41225 (P2, 24 h). Against the official expectation (Transfer Call) this is FAIL, a known and recorded deviation.

## Live call: official scenario 8, call dc76f65a-1e0b-4932-a253-f2a77ed3547b: **PASS**
Caller said 'plus nine one nine / one zero zero zero zero zero two zero four' across two turns → read back 9 1 0 0 0 0 0 2 0 4 → tool received mobile '9100000204' (10 digits).

## Live call: official scenario 9, call all-calls: **PASS**
No slow record exists in the pack. In all 7 calls each pre_call_message played once ('One moment while I check your account', 'Please hold on') with no repetition. LLM first-token median per call 401–425 ms, worst turn 687 ms.
