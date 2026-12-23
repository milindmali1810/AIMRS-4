# Persona final review (23 Dec 2026, before testing)

Desk review only. No live calls or API tests were made, and no Bolna credits were used.

## Head of QA: tool definitions vs the brief (slides 16–20) and API_SPEC.md

| Check | Result |
|---|---|
| name, description, pre_call_message, parameters, required, key, method, param, url: all 4 tools | MATCH, word for word with the brief (pdftotext of slides 16–20) |
| `api_token` | `Bearer PASTE_KEY` in the repo; the real key is pasted only in Bolna |
| `headers` | Was `X-Mesa-Soft-Errors: 1`; **changed to `{}` to match the brief**. The brief adds the header only "if your tool runner drops non-2xx bodies", which is UNKNOWN for Bolna. Fallback documented in bolna/SETUP.md, decided by test O10 |
| JSON validity | All 4 parse (python json) |
| GET tools send query params; POST tools send a JSON body | Per API_SPEC (VERIFIED by probe for verify/outage/line-test) |
| raise_ticket | Never called live (no probe, to avoid side effects). UNKNOWN until test O1 |
| Test results | None claimed. TEST_LOG.md is all NOT RUN |

Verdict: **PASS for configuration**. Not yet a pass for behaviour, which needs the tests.

## Chief Solution Architect: workflow vs the brief (slide 4 call flow, slide 25 skeleton)

| Brief rule | Prompt section | Result |
|---|---|---|
| Verify first; verified:false → ask again, second fail → offer a human | STEP 1 | MATCH |
| data_left_gb 0 → data used + plan date, no line test, offer human for recharge | STEP 2 | MATCH (also skips the outage check, following the brief's order) |
| outage:true → cause + fix time, no line test, no ticket unless asked | STEP 3 | MATCH |
| fault → self-fix; still down → ticket with recommended_priority | STEPS 4–6 | MATCH |
| Read the summary back; raise_ticket only after a clear yes | STEP 6, rule 3 | MATCH ("maybe" ≠ yes) |
| Read IDs one character at a time | STEP 6 | MATCH |
| Human asked → 2-line summary → Bolna Transfer Call (not an API tool) | HANDOFF | MATCH; never claims connection |
| Failure line, never guess data | ERRORS, rule 1 | MATCH; one retry, then handoff (PROPOSED) |
| Hindi / English rule | LANGUAGE | MATCH (D4) |

ASSUMPTIONS to confirm in testing: line test `ok` but still down → offer a P3 ticket or a person (the brief doesn't cover it); the prompt is 833 words (no brief limit), so watch turn latency.
Open: the Transfer Call destination is a required Bolna field (configuration dependency); transfer on a web call is UNKNOWN (test H1).

Verdict: **PASS**.

## Chief Product Strategist: deck and business case

| Check | Result |
|---|---|
| 10 slides, in the brief's slide-29 order | PASS |
| It works / it is safe / it pays | Slides 4–6 / 7, 9 / 8, 10 |
| External figures cited with source and date | TRAI PR 140/2026 (slide 2); Bolna pricing (slides 3, 8); vendor benchmark labelled "not Airtel data"; Gartner 3 Feb 2026 (slide 9) |
| Industry vs Airtel data kept apart | PASS. Airtel call volume is marked "not public"; the per-100k table is labelled illustrative |
| Arithmetic | 3 × 5.52 × 1.18 = ₹19.54; c* = 19.54/60 = 32.6%; rows −1.54 / 4.46 / 10.46 / 16.46 per call. Rechecked |
| No invented results | Slide 7 results, latency, demo links and model names are bracketed placeholders |
| Ask | Slide 10: 4-week pilot, GO ≥ 45% containment (PROPOSED threshold) |

To fill after testing: slide 4 links, slide 6 model names, slide 7 results and latency, slide 1 [Section].

Verdict: **PASS as a pre-test deck**. Not final until the placeholders are filled from real calls.
