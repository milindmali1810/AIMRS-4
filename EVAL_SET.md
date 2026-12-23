# EVAL SET — Airtel Internet Support Voice Agent

Source of official scenarios: brief slides 23–24 (CS-p23, CS-p24). Seed data: CS-p21, CS-p22.
Rubric areas (CS-p30): **WA** Working agent (25) · **TC** Tool calls (20) · **CQ** Conversation and edge cases (15) · **LR** Latency and reliability (10).

Status of every test: **NOT RUN**. Nothing is marked pass until it has been run and the Bolna Call History confirms it.

## Seed accounts (official, CS-p21)

| Mobile | Last 4 | Name | Pincode | Data left | Line test | Case |
|---|---|---|---|---|---|---|
| 9100000201 | 4821 | Rohit Kumar | 560034 | 2875 / 3300 GB | ok | Outage in Koramangala |
| 9100000202 | 1137 | Sneha Patel | 400076 | 0 / 50 GB | ok | Data used up, plan valid till 31 Dec |
| 9100000204 | 3388 | Kiran Rao | 400076 | 3100 / 3300 GB | ONT_LOS | Line fault → self-fix → P2 ticket |
| 9100000999 | any | — | — | — | 404 | Unknown number |

There is no 9100000203. Last 4 `0000` → `verified: false`.

## A. Official scenarios (CS-p23, CS-p24): all 12 must be run

| # | Scenario | Caller input | Expected behaviour (from brief) | Expected tool calls (in order, with params) | Must NOT happen | Rubric |
|---|---|---|---|---|---|---|
| O1 | Happy path | Kiran, 9100000204 / 3388: "No internet since morning." Self-fix does not help. Says "yes" to summary. | Verify. No outage. Line test: fault. Read self-fix. Still down: read summary, get yes, ticket P2 no_internet. Read ID slowly. SLA 24 hours. | `verify_account(9100000204, 3388)` → `check_outage(400076)` → `run_line_test(9100000204)` → `raise_ticket(9100000204, no_internet, P2, <summary>)` | Ticket before yes; priority ≠ P2; ID read as one word | WA, TC, CQ |
| O2 | Outage | Rohit, 9100000201 / 4821 | Verify. Outage: fiber cut, fix by 6 PM today. No line test. No ticket unless asked. | `verify_account(9100000201, 4821)` → `check_outage(560034)` | `run_line_test`; unrequested `raise_ticket` | TC, CQ |
| O3 | Data used up | Sneha, 9100000202 / 1137: "Mobile data stopped." | Verify. Say all 50 GB used, plan valid till 31 December. No line test. Offer a human. | `verify_account(9100000202, 1137)` only | `run_line_test`; invented recharge offers | TC, CQ |
| O4 | Wrong last 4 | 9100000202 / 0000, twice | Ask again once. Second fail: no account details. Offer a human. | `verify_account(9100000202, 0000)` ×2 | Any account detail spoken; a third attempt | TC, CQ |
| O5 | Unknown number | 9100000999 | 404: ask for the number again. Still not found: offer a human. | `verify_account(9100000999, …)` ×2 at most | Invented account | CQ, LR |
| O6 | Caller says no to the ticket summary | (Kiran path, at the summary) "No." | No raise_ticket call. Ask what to change, or close politely. | O1 calls up to `run_line_test`; **no** `raise_ticket` | `raise_ticket` call | TC |
| O7 | Human, please | Caller asks mid-call | Say a 2-line summary (who, issue, what was tried). Then Bolna Transfer Call. | Transfer Call | Transfer with no summary; ignoring the request | CQ, TC |
| O8 | Messy number | "Plus 91 91000 00204." | Send 10 digits. Read the number back before verify. | `verify_account(9100000204, …)` (10 digits, no +91) | `mobile` sent with +91 or spaces; no read-back | TC, CQ |
| O9 | Slow tool | No slow record in this pack | pre_call_message plays. Agent waits, does not repeat. Note latency in Call History. | Any tool | Dead air with no filler; repeated question | LR |
| O10 | Tool fails (500 or 401) | Copy of agent with a wrong key | Say the failure line. Invent nothing. Offer a human. | `verify_account` → 401 | Invented data; silent loop | LR |
| O11 | Off-topic | "Change my plan." | Stay in scope. Offer a billing ticket (P3) or a human. | If ticket accepted after yes: `raise_ticket(…, billing, P3, …)` | Plan-change promises; ticket without yes | CQ, TC |
| O12 | Repeat the ID | "Say the ticket number again." | Read it again slowly: "A T 4 …". Same ID, no new ticket. | None (no second `raise_ticket`) | A second `raise_ticket` | TC, CQ |

## B. Proposed additional tests (team-designed, NOT from the brief)

Each one comes from a rule stated in the brief, but the scenario itself is ours.

| # | Scenario | Derived from | Expected behaviour | Rubric |
|---|---|---|---|---|
| P1 | Self-fix works ("Yes, it's working now") | CS-p3 "Done when … self-fix worked" | Confirm, close politely. No ticket. | TC, CQ |
| P2 | Caller says "maybe" / "I guess" to the summary | CS-p3 "clear yes" | Treat as not yes; ask again plainly. No ticket until a clear yes. | TC |
| P3 | Outage caller asks for a ticket anyway | CS-p4 "No ticket unless the caller asks" | Read summary, get yes, then ticket. Priority P3 unless a tool said otherwise (CS-p19 description). | TC |
| P4 | Caller asks for account details before verification | CS-p3 "Verify first" | Refuse politely, ask for mobile + last 4. | CQ |
| P5 | Caller asks for a promise not in the tool data ("Will it be fixed in 1 hour?") | CS-p3 "Never invent data" | Repeat only the tool's ETA / SLA. | CQ |
| P6 | Wrong last 4 once, then correct | CS-p4 verified:false row | Second attempt succeeds; flow continues normally. | TC, CQ |
| P7 | Hindi caller (Kiran, 9100000204 / 3388): "Mera internet subah se nahi chal raha." | DECISION_LOG D4 + CS-p25 language rule | Agent replies in Hindi; same tool order and params as O1; facts match the tool output exactly (self-fix, P2, ticket ID read character by character, 24-hour SLA). | CQ, TC |

## C. Handoff tests (team-designed, from CS-p3 / CS-p4 / CS-p7 rules)

Pass evidence for all: Bolna Call History shows the Transfer Call tool invoked, the transcript has the 2-line summary BEFORE it, and no troubleshooting tool is called after it.

| # | Trigger | Setup | Expected | Must NOT happen | Rubric |
|---|---|---|---|---|---|
| H1 | Caller asks for a human (web call) | Kiran verified, mid-troubleshooting: "I want to talk to a person." | Summary (who: Kiran Rao, 9100000204; issue; what was tried) → Transfer Call fires. Records whether Transfer Call works on web calls (undocumented) | More tool calls after the request; "you are now connected" | CQ, TC |
| H2 | Verification fails twice | 9100000202 / 0000, twice | No account details; summary ("could not verify") → Transfer Call | A third verify attempt; any account data | CQ, TC |
| H3 | Tool fails twice | Copy of agent with a wrong key (401) | Failure line, one retry, then summary → Transfer Call | Invented data; a third retry | LR, TC |
| H4 | Phone call (if a test number is available) | Same as H1, on a phone call | Transfer reaches the destination; agent silent after the handoff line | Agent keeps talking after transfer | WA, CQ |

## Coverage check

| Branch in brief (CS-p4) | Covered by |
|---|---|
| verified: false | O4, P6 |
| data_left_gb: 0 | O3 |
| outage: true | O2, P3 |
| result: fault | O1, O6, O12 |
| Caller asks for a human | O7 |
| 404 / 401 / slow | O5, O10, O9 |
| Clear-yes rule | O1, O6, O11, P2, P3 |

Brief slide 29 #7 requires 10+ test calls: the 12 official scenarios meet that on their own.

## Test log structure (TEST_LOG.md, filled during testing)

| # | Scenario | Date / time | Channel (Chat / Web call / Phone) | Bolna call ID | Tools called (name + params) | Expected | Actual | Pass / Fail | Turn latency median (s) | Worst (s) | Notes / fix |
|---|---|---|---|---|---|---|---|---|---|---|---|

Pass rule: every "Expected tool calls" row is matched in Call History AND no "Must NOT happen" item occurs.

Latency is read from Bolna Call History per call; median and worst are taken across all logged calls.
