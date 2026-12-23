# Bolna configuration audit

Live agent `bf790f18-bdb0-4187-8de2-1193c218daf1` read via `GET /v2/agent/{id}` at 2026-12-23 13:17:48 IST by `scripts/bolna_config_audit.py`. Secrets compared by equality only.

| Area | Check | Result | Actual |
|---|---|---|---|
| Identity | Agent ID | PASS | bf790f18-bdb0-4187-8de2-1193c218daf1 |
| Identity | Agent name | PASS | Airtel Internet Support |
| Prompt | English system prompt == bolna/system_prompt.md | PASS | 6554 chars |
| Prompt | Hindi-track system prompt == repo prompt | PASS |  |
| Prompt | Welcome message (English) == user's opening script | PASS | Hello! Thank you for calling Airtel Internet Support. I'm yo |
| Prompt | Hindi welcome == user's Hindi opening | PASS |  |
| Prompt rules (presence only, not behaviour) | consent rule (clear yes, maybe != yes) | PASS |  |
| Prompt rules (presence only, not behaviour) | read ticket ID one character at a time | PASS |  |
| Prompt rules (presence only, not behaviour) | no line test on outage | PASS |  |
| Prompt rules (presence only, not behaviour) | no line test on data 0 | PASS |  |
| Prompt rules (presence only, not behaviour) | never claim ticket without created true | PASS |  |
| Prompt rules (presence only, not behaviour) | repeat same ID, never new ticket | PASS |  |
| Prompt rules (presence only, not behaviour) | human request -> ticket offer, no dialling | PASS |  |
| Prompt rules (presence only, not behaviour) | verify before details | PASS |  |
| Prompt rules (presence only, not behaviour) | digit joining, double/triple, 91 kept + read-back | PASS |  |
| Prompt rules (presence only, not behaviour) | failure line + one retry | PASS |  |
| Prompt rules (presence only, not behaviour) | language follow/switch | PASS |  |
| Tools | Exactly the 4 official tool names | PASS | check_outage, raise_ticket, run_line_test, verify_account |
| Tool verify_account | method | PASS | GET |
| Tool verify_account | endpoint | PASS | https://api-production-ace1b4c4.up.railway.app/v1/telecom/accounts |
| Tool verify_account | param template keys | PASS | account_last4,mobile |
| Tool verify_account | required params | PASS | account_last4,mobile |
| Tool verify_account | pre_call_message (brief) | PASS | Thank you. One moment while I check your |
| Tool verify_account | auth token correct (compared, not shown) | PASS | matches |
| Tool check_outage | method | PASS | GET |
| Tool check_outage | endpoint | PASS | https://api-production-ace1b4c4.up.railway.app/v1/telecom/outages |
| Tool check_outage | param template keys | PASS | pincode |
| Tool check_outage | required params | PASS | pincode |
| Tool check_outage | pre_call_message (brief) | PASS | Let me check for any network issue in yo |
| Tool check_outage | auth token correct (compared, not shown) | PASS | matches |
| Tool run_line_test | method | PASS | POST |
| Tool run_line_test | endpoint | PASS | https://api-production-ace1b4c4.up.railway.app/v1/telecom/line-test |
| Tool run_line_test | param template keys | PASS | mobile |
| Tool run_line_test | required params | PASS | mobile |
| Tool run_line_test | pre_call_message (brief) | PASS | I am running a quick test on your line.  |
| Tool run_line_test | auth token correct (compared, not shown) | PASS | matches |
| Tool raise_ticket | method | PASS | POST |
| Tool raise_ticket | endpoint | PASS | https://aimrs4-support-dashboard.vercel.app/api/tools/raise_ticket |
| Tool raise_ticket | param template keys | PASS | issue,mobile,priority,summary |
| Tool raise_ticket | required params | PASS | issue,mobile,priority,summary |
| Tool raise_ticket | pre_call_message (brief) | PASS | I am raising a ticket for our technical  |
| Tool raise_ticket | auth token correct (compared, not shown) | PASS | matches |
| Languages | English and Hindi enabled | PASS | en,hi |
| Speech | en: STT configured | PASS | deepgram nova-3 en |
| Speech | en: TTS voice configured | PASS | elevenlabs eleven_turbo_v2_5 Tripti - Calm and Clear |
| Speech | hi: STT configured | PASS | bolna syl hi |
| Speech | hi: TTS voice configured | PASS | elevenlabs eleven_turbo_v2_5 Tripti - Soothing Customer Care Agent |
| LLM | model / temperature | PASS | openai gpt-4.1-mini temp 0.2 max_tokens 250 |
| Call ending | LLM-driven hangup enabled (hangup_after_LLMCall) | PASS | True |
| Call ending | hangup on silence / max duration | PASS | silence 30 s, max 600 s |
| Integration | webhook -> dashboard with correct secret | PASS | set |
| Handoff | Ticket-and-end mode: no transfer tool on submitted agent | PASS | no transfer_call |
| Handoff | Exam-compliance mode (Bolna Transfer Call) available | BLOCKED | No destination number provided; not configured |

**Totals:** 52 PASS · 0 FAIL · 1 BLOCKED (of 53).

Prompt-rule rows prove the rule is in the saved prompt, not that the LLM follows it. Behaviour is verified only by calls (see official-test-cases.md).
