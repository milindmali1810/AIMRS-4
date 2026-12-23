# Bolna setup steps

Status 12:50 IST: steps 1–4 and 6 DONE via the Bolna API (DECISION_LOG D8–D11, D17). raise_ticket now targets the dashboard proxy with `Bearer <TOOL_PROXY_SECRET>`. Step 5 (Transfer Call) is the documented exam-compliance mode, NOT active (D15/D16). Step 8 done: copy 680ba590-….

1. platform.bolna.ai → Agent Studio → new agent, name `Airtel Internet Support`.
2. **Agent tab:** paste the welcome message and the prompt from `system_prompt.md`. Save.
3. **Languages & Voice:** enable English and Hindi. Choose STT/TTS that handle both, preferring Bolna Value or Standard models (pricing tier; see RESEARCH.md R6). Note the chosen STT, LLM and TTS for deck slide 6.
4. **Tools tab → Write manually (custom function):** paste each file in `tools/`, one at a time: verify_account, check_outage, run_line_test, raise_ticket. In each, replace `PASTE_KEY` with the class key from the brief (slide 5). Save after each.
5. **Tools tab → Transfer Call (built-in):**
   - Description: `Use only after you have said the 2-line handoff summary, when the caller asks for a human, verification failed twice and the caller accepted, or a tool failed twice.`
   - Transfer destination: **you enter it** (a phone number in international format, e.g. +91…, or a SIP URI). Bolna requires one. It is not stored in this repo.
   - Pre-tool message (English): `Connecting you to a member of our team now. Please stay on the line.`
   - Pre-tool message (Hindi): `Main aapko hamari team ke ek sadasya se jod rahi hoon. Kripya line par bane rahiye.`
   - Pre-call webhook: off (the brief names no endpoint).
   - Error-body fallback: the tool files use `"headers": {}` exactly as the brief does. If test O10 shows the agent gets no error message on a failure (Bolna dropping non-2xx bodies), set `"headers": {"X-Mesa-Soft-Errors": "1"}` in all four tools. The brief documents this header for that case.
6. **Save agent.** Copy the Agent ID.
7. Test in **Chat** first (it uses no voice minutes, though LLM usage may still bill), then **Web Call**. Read each tool call in **Call History**.
8. **Failure-test copy (O10 / H3):** duplicate the agent and set one tool's key to a wrong value. Never change the main agent.
9. Developers → API Keys → new key, 30-day expiry. It goes ONLY in the submission form.
