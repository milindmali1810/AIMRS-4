# RESEARCH: business-case inputs (researched 2026-12-23)

Labels: **VERIFIED-PRIMARY** (read on the official source) · **SECONDARY** (news or analyst report, not checked against the primary) · **BENCHMARK** (industry or vendor figure, NOT Airtel's) · **ASSUMPTION** / **ILLUSTRATIVE** (ours, disclosed).

## 1. Market size (deck slide 2)

| # | Figure | Value | Source | Date | Label |
|---|---|---|---|---|---|
| R1 | Airtel fixed wired broadband subscribers, India | **11.55 million** (No. 2 after Jio's 14.92 M) | TRAI Press Release No. 140/2026, "Top Five Fixed Wired Access Broadband Service providers". https://trai.gov.in/sites/default/files/2026-10/PR_No140of2026.pdf | Issued 27 Oct 2026; data at end of Sep 2026 | VERIFIED-PRIMARY (text extracted from the PDF) |
| R2 | Airtel total broadband (wired + wireless) | **388.86 million** | Same TRAI release, "Top five Broadband (Wired & Wireless) Service providers" | Sep 2026 | VERIFIED-PRIMARY |
| R3 | Airtel wireless (fixed wireless + mobile) broadband | **377.31 million** | Same TRAI release | Sep 2026 | VERIFIED-PRIMARY |
| R4 | India wireline broadband subscribers | **48.89 million** | Same TRAI release, highlights table | Sep 2026 | VERIFIED-PRIMARY |
| R5 | Airtel Homes customers (Airtel's own count, includes FWA) | **15.4 million**, +676k in the quarter | Q2 FY27 results coverage, e.g. https://telecomlead.com/4g-lte/bharti-airtel-q2-fy2027-revenue-rises-17-to-%E2%82%B960878-crore-arpu-hits-%E2%82%B9271-subscribers-reach-692-6-million-128569 | Quarter ended 30 Sep 2026; article date ~Nov 2026 (not verified) | SECONDARY: confirm on airtel.in investor release before final |

Note: R1 (TRAI, wired only) and R5 (Airtel, Homes incl. fixed wireless) measure different things. The deck quotes both with labels and does not mix them.

## 2. Cost inputs

| # | Figure | Value | Source | Date | Label |
|---|---|---|---|---|---|
| R6 | Bolna Standard models, per minute | **$0.06** (₹5.52 shown on the pricing page). Breakdown: voice agent 3.5¢ + telephony 0.5¢ + platform 2¢ | https://bolna.ai/pricing ; https://www.bolna.ai/docs/pricing/call-pricing | Fetched 23 Dec 2026; pages carry no date | VERIFIED-PRIMARY |
| R7 | Bolna Value models, per minute | **$0.04** (₹3.68) | Same | Same | VERIFIED-PRIMARY |
| R8 | Bolna rate covers | STT + LLM + TTS + platform fee + telephony for India calls on Bolna numbers. Billed per pulse ("such as 30 seconds"). INR payments + 18% GST. Enterprise "as low as ₹1.5/min" | Same | Same | VERIFIED-PRIMARY |
| R9 | Human cost per voice contact, India | **₹60–₹130** per contact (fully loaded; the source says ₹15–25 quotes count salary only) | caller.digital blog (an AI-voice vendor): https://caller.digital/blog/cost-per-resolved-contact-chat-vs-voice-ai-india-2026 | 2026 (exact date not verified) | BENCHMARK, vendor source with a commercial interest. Not Airtel data. Best India figure found; no primary source located |
| R10 | Frontline agent salary, India | ₹15,000–25,000 / month | Vendor guide (search result; exact page not verified) | 2026 | BENCHMARK, not used in calculations |

## 3. Market context and caution (deck slides 3, 9)

| # | Figure | Source | Date | Label |
|---|---|---|---|---|
| R11 | Gartner forecast: conversational AI cuts contact-centre agent labour costs by $80 B in 2026; 1 in 10 interactions automated by 2026 | Gartner press release (31 Aug 2022), via https://www.cxtoday.com/contact-centre/gartner-bots-cut-agent-labor-costs-80bn (primary at gartner.com newsroom) | 2022 forecast | SECONDARY quote of a primary forecast; old |
| R12 | Gartner: GenAI cost per resolution will exceed $3 by 2030, above many offshore human agents | https://www.gartner.com/en/newsroom/press-releases/2026-01-26-gartner-predicts-genai-cost-per-resolution-for-customer-service-will-exceed-offshore-human-agent-costs-by-2030 | 26 Jan 2026 | Primary URL (title read in search; body not fetched) |
| R13 | Gartner: half of companies that cut service staff due to AI will rehire by 2027 | https://www.gartner.com/en/newsroom/press-releases/2026-02-03-gartner-predicts-half-of-companies-that-cut-customer-service-staff-due-to-ai-will-rehire-by-2027 | 3 Feb 2026 | Primary URL (title read) |

Use R12 and R13 on the risks slide: they support our pitch of a **hybrid design (AI + warm handoff)**, not replacing humans.

## 4. Not found (placeholders kept)
- Airtel support calls per month: **not public**. Kept as a placeholder; the model below is per 100,000 calls.
- Share of "no internet" calls: **not public**. ASSUMPTION / ILLUSTRATIVE only.
- Airtel's internal cost per human call: **not public**. Use the R9 benchmark, clearly labelled.
- TRAI complaint totals: only secondary coverage found. Not used.

## 5. Business calculation (methodology)

**Definitions**
- H = human cost per call (R9 benchmark). Conservative case uses the **low end, ₹60**.
- m = average AI call length in minutes. **ASSUMPTION: 3.0 min** (replace with the measured median from Call History).
- r = Bolna rate = ₹5.52/min (R6, Standard). With 18% GST: ₹6.51/min.
- A = AI cost per call = m × r × 1.18 = 3 × 5.52 × 1.18 = **₹19.54**
- c = containment rate: share of calls finished by the agent with no human (outage told, data issue told, self-fix worked, or ticket raised).

**Model (conservative):** every call starts with the AI; uncontained calls still cost a full human call (no credit for the shorter, pre-summarised handoff).
- Cost per call with AI = A + (1 − c) × H
- Saving per call = H − [A + (1 − c) × H] = **c × H − A**
- **Break-even containment c\* = A ÷ H = 19.54 ÷ 60 = 32.6%**

**Per 100,000 calls (ILLUSTRATIVE, H = ₹60, A = ₹19.54)**

| Containment c | Saving per call (c×60 − 19.54) | Saving per 100k calls |
|---|---|---|
| 30% | −₹1.54 | −₹1.54 lakh (loss) |
| 40% | ₹4.46 | ₹4.46 lakh |
| 50% | ₹10.46 | ₹10.46 lakh |
| 60% | ₹16.46 | ₹16.46 lakh |

Sensitivity: at H = ₹130 (top of R9), break-even c\* = 19.54 ÷ 130 = 15.0%. At Bolna Value pricing (₹3.68), A = ₹13.03 and c\* = 21.7% at H = ₹60.

**Payback:** = one-time build and integration cost ÷ monthly saving. Build cost is not known → placeholder. Monthly saving = (monthly no-internet calls) × (c × H − A). Monthly volume is the missing Airtel input.

**The go/no-go number:** containment must beat **~33%** (break-even at the conservative cost). Proposed pilot rule: GO if containment ≥ 45% (break-even plus margin) with CSAT and repeat-call rate no worse than baseline. Thresholds are PROPOSED for the buyer to set, not claims.

## 6. Latency (kept separate)
- **API only (VERIFIED, our probe 23 Dec):** 0.15–0.38 s per Mesa API request.
- **Full voice turn latency (STT + LLM + TTS + tool):** NOT MEASURED yet. Comes from Bolna Call History after testing.
