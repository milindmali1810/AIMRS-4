# HANDOFF — AIMRS 4 (paste into a new chat to continue)

Last updated: 2026-12-23 ~11:30 IST. Deck + Bolna prompt/tools built and reviewed. Next: user submits the eval set + deck, then configures Bolna and tests.

## Who I am / how to work
- Mesa student, MRS #4 AI Assessment Day exam, 23 Dec 2026. Ends 2:00 PM IST. Testing window 11:20–1:30; the eval set and pitch deck must be submitted BEFORE going out to test.
- The master prompt has 5 personas (Architect, Backend, Voice AI, QA, Product). Never invent APIs, results or numbers. Never commit keys. Ask before spending Bolna credits or making live calls. Results stay NOT RUN until tested.
- Project root: `D:\AIMRS 4`. Everything stays in it.
- When the context gets near 400k tokens, update this file and give it to me.

## Task
A Bolna voice agent for "Airtel internet not working" inbound calls. Official brief: `voice-ai-mesa-final-assignment-Airtel-internet-support.pdf` (gitignored; prints the class key). Flow: verify → data left → check_outage → run_line_test → self-fix → raise_ticket only after a clear yes → read the ID one character at a time. Handoff = 2-line summary → Bolna Transfer Call.

## Built (all in repo https://github.com/milindmali1810/AIMRS-4)
- `bolna/system_prompt.md`: welcome message + full prompt (English + Hindi, 833 words)
- `bolna/tools/*.json`: 4 tools, word for word from brief slides 16–20, `Bearer PASTE_KEY`, `"headers": {}` (soft-errors header = fallback if O10 shows error bodies are dropped)
- `bolna/SETUP.md`: Bolna click steps incl. Transfer Call config; `bolna/TEST_LOG.md`: all NOT RUN
- Deck: Claude deck https://claude.ai/artifact/VpGmYgsYGrAxuhwaKAwp7i (10 slides, brief order). Source `deck/project/` (deck.json, deck.css, slides/*.html). Placeholders: slide 1 [Section], 4 links, 6 STT/LLM/TTS, 7 results + latency
- `REVIEW.md`: QA / Architect / Product review, all PASS pre-test
- `SUBMISSION_CHECKLIST.md`: what's ready vs to-do
- Earlier: REQUIREMENTS, RUBRIC_MATRIX, API_SPEC, EVAL_SET, DECK_OUTLINE, RESEARCH, DECISION_LOG (D1–D7), ARCHITECTURE, README

## Configuration dependencies (user does these)
1. Transfer Call destination (phone number in international format or SIP URI): a required Bolna field, typed by the user, not stored in the repo
2. Transfer on web calls: UNKNOWN (test H1)
3. Enable Hindi in Bolna Languages & Voice; note the STT/LLM/TTS for slide 6
4. Bolna API key (form only) + agent ID + web-call link + 60 s recording + Claude history link

## Next step
User submits EVAL_SET.md + deck. Then: configure Bolna per bolna/SETUP.md → Chat test → web-call tests O1–O12 → fill TEST_LOG.md from Call History → fill deck placeholders → commit + push (key scan first).
