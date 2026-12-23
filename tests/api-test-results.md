# API test results

Suite `dashboard/tests/integration.test.mjs` (node --test) finished 2026-12-23T07:30:15.345Z:
- Isolation: test writes go only to Neon branch `automated-tests`, with requests marked `X-Test-Run: 1` (is_test).
- Production DB untouched.
- Raw results: `dashboard/tests/results/integration-results.json`.

| ID | Layer | Result | Evidence |
|---|---|---|---|
| O01 | tool/API + DB + dashboard | **PASS** | verify 200 verified=true name=Kiran Rao pincode=400076 (151 ms) → outage(400076) outage=false (174 ms) → line-test result=fault ONT_LOS rec=P2 (94 ms) → raise_ticket via proxy 200 created=true AT-45122 P2 'within 24 hours' (1943 ms) → Neon rows=1 mobile/issue/priority/sla/summary match → dashboard list shows ID, mobile masked; detail shows SLA + created:true |
| O02 | tool/API | **PASS** | verify Rohit Kumar pincode 560034; outage=true area='Koramangala, Bengaluru' cause='Fiber cut on the main line' eta='by 6 PM today' (47 ms) |
| O03 | tool/API | **PASS** | verify Sneha Patel: data_left_gb=0/50, plan_expires_on=2026-12-31 (50 ms) |
| O04 | tool/API | **PASS** | 2× verify(0000): 200 verified=false/false; fields returned: verified,mobile,message |
| O05 | tool/API | **PASS** | 404 ACCOUNT_NOT_FOUND: 'I could not find an account with this mobile number.' |
| O08 | tool/API | **PASS** | '9100000204' → verified=true (68 ms). Finding: raw '+91 91000 00204' → 200 verified=true; the API normalises too, so only the mobile param in Bolna's tool log can show the agent sent 10 digits (voice check). Initial test assumed the raw form would fail; corrected. |
| O09 | tool/API latency | **PASS** | verify_account: median 52 ms, worst 65 ms; check_outage: median 53 ms, worst 68 ms; run_line_test: median 49 ms, worst 52 ms. No slow record exists in this pack (CS-p6); pre_call_message on all 4 tools verified in config audit. |
| O10 | tool/API | **PASS** | 401 UNAUTHORIZED: 'Missing or wrong API key. Send the header Authorization: Bearer <CLASS_KEY>.'. Copy agent 680ba590 uses this wrong key on all 4 tools (config audit). |
| O11 | tool/API + DB | **PASS** | 200 AT-42059 billing P3 'within 48 hours'; Neon rows=1 |
| O12/E18/E20 | backend idempotency | **PASS** | 3 identical requests → AT-42740 ×3; Neon rows=1; duplicates audited=2 |
| E06/E07 | tool/API | **PASS** | 9 digits → 422 BAD_REQUEST mobile; 9100000203 → 404 ACCOUNT_NOT_FOUND. No account data returned. |
| E12 | tool/API + DB | **PASS** | slow_speed → 200 AT-47636; issue 'slow' → 422 issue |
| E16a | backend failure injection | **PASS** | proxy returned 500 'Injected failure (test mock).' unchanged; created absent; tickets 10→10; Airtel mock hit 1× |
| E16b | backend failure injection | **PASS** | 502 UPSTREAM_UNAVAILABLE: 'Sorry, I could not create the ticket because our system is not responding.'; tickets 10→10 |
| E17 | backend failure injection | **PASS** | caller got 200 created=true TEST-MOCK-MXZTBE32; DB write failed → signed UNPERSISTED_TICKET logged=true; reconcile #1 inserted=true, #2 inserted=false (idempotent), forged record → 400; rows=1; Airtel create calls total=1 (reconcile made 0) |
| WEBHOOK | backend + dashboard | **PASS** | 2 deliveries → call_sessions rows=1; ticket AT-45122 linked to qa-exec-MXZTBE32; /calls shows ticket; detail shows call ref |
| DASH-LOCAL | dashboard | **PASS** | filters priority/issue/id/customer/status OK; P1 filter excludes AT-42059; status→resolved saved, history null→open, open→resolved, audited 1; anonymous /tickets → 307 |

**Deployed production suite:** `scripts/e2e_dashboard_test.py` passed 24/24 at 13:01:13 IST. It covers health, auth, a 401 without the secret, 422 passthrough, create plus identical repeat, cookie flags, masking, status, notes, CSRF 403, a webhook 401, page coverage and a secret-leak check. It reuses the deterministic ticket AT-46258, now flagged `is_test`.

**Unit tests** (`dashboard/tests/unit.test.mjs`): 6/6 PASS.
- maskMobile
- slaHours
- slaDue
- normId (spoken ID matching)
- session sign/verify/tamper/expiry
- safeEqual

**Defect found and corrected during testing:** the O08 test assumed the API would reject `+91 91000 00204`. It accepts it (200, verified). The test assertion was wrong, not the product, and it was corrected. Consequence: only Bolna's tool log can prove the agent itself normalised the number.
