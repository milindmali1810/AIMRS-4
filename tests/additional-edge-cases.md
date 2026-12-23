# Additional edge cases E01–E20

These are kept separate from the official scenarios. Automated rows use isolated Neon branch `automated-tests` and, for failure injection only, a local mock Airtel server.

Allowed results: PASS · FAIL · BLOCKED · NOT RUN. A result is PASS only if it was executed and the evidence is shown.

| ID | Case | Result | Evidence |
|---|---|---|---|
| E01 | Caller disconnects immediately | **NOT RUN** | Voice only. Config: hangup on silence 30 s, max call 600 s (audit PASS). |
| E02 | Asks for a human immediately (documented transfer flow) | **BLOCKED** | No Transfer Call destination, same as O07. The submitted agent instead offers a ticket and ends the call. |
| E03 | Changes mind about transfer | **NOT RUN** | Voice only. |
| E04 | Interrupts the agent | **NOT RUN** | Voice only. Endpointing 200 ms is set in the live config. |
| E05 | Silence timeout | **NOT RUN** | Config verified (hangup_after_silence = 30 s). Behaviour needs a call. |
| E06 | Incomplete mobile number | **PASS** | 9 digits → 422 BAD_REQUEST mobile; 9100000203 → 404 ACCOUNT_NOT_FOUND. No account data returned. Conversation handling NOT RUN. |
| E07 | Wrong mobile repeatedly | **PASS** | API layer as E06. Repeated-retry handling in conversation NOT RUN. |
| E08 | Hindi/English switch | **NOT RUN** | Config verified: en and hi tracks, both with STT/TTS, same prompt (audit PASS). Behaviour needs a call. |
| E09 | Angry or abusive caller | **NOT RUN** | Voice only. |
| E10 | Repeated question | **NOT RUN** | Voice only. |
| E11 | Router already restarted | **NOT RUN** | Voice only. |
| E12 | Slow internet → slow_speed | **PASS** | slow_speed → 200 AT-47636; issue 'slow' → 422 issue Classification by the LLM NOT RUN. |
| E13 | Works on one device, not another | **NOT RUN** | Voice only. |
| E14 | Demands exact technician time | **NOT RUN** | Prompt golden rule 5 forbids promising a time (presence only). Behaviour needs a call. |
| E15 | Asks status of an existing ticket | **NOT RUN** | No ticket-status endpoint exists in the API, and none was invented. Agent behaviour needs a call. |
| E16 | Ticket API fails after consent | **PASS** | Injected Airtel 500: proxy returned 500 'Injected failure (test mock).' unchanged; created absent; tickets 10→10; Airtel mock hit 1× Airtel unreachable: 502 UPSTREAM_UNAVAILABLE: 'Sorry, I could not create the ticket because our system is not responding.'; tickets 10→10 What the agent says is NOT RUN. |
| E17 | Airtel succeeds, Neon fails | **PASS** | caller got 200 created=true TEST-MOCK-MXZTBE32; DB write failed → signed UNPERSISTED_TICKET logged=true; reconcile #1 inserted=true, #2 inserted=false (idempotent), forged record → 400; rows=1; Airtel create calls total=1 (reconcile made 0) |
| E18 | Asks for the ticket ID repeatedly | **PASS** | Backend: 3 identical requests → AT-42740 ×3; Neon rows=1; duplicates audited=2 Re-reading the ID is voice behaviour, NOT RUN. |
| E19 | Wants to hang up right after ticket creation | **NOT RUN** | Voice only. |
| E20 | Asks for a human after a ticket exists | **PASS** | Backend never duplicates (same evidence as O12). Voice behaviour NOT RUN. |

**Why voice rows are NOT RUN:** Bolna has no public text-simulation or scripted-conversation API. Its "Chat with agent" mode is a graph-agent UI feature only. `POST /call` places a real phone call to a verified number, which this suite must not dial. The executions API (`GET /v2/agent/{id}/executions`, today's range) returns **0 executions** for both agents. No voice call has been made yet. The owner's web calls are the only valid evidence for these rows.
