# Dashboard test results

## Local production build against the test DB, checked in a real browser (13:04 IST)
| Check | Result | Evidence |
|---|---|---|
| Login gate (anonymous → /login) | **PASS** | Anonymous /tickets returned 307. The login form rendered. |
| Ticket list shows persisted tickets, mobile masked | **PASS** | 11 test tickets listed, mobile shown as `91••••••04`, each with a TEST badge |
| Filters (priority, issue, ID, customer, status) | **PASS** | DASH-LOCAL: filters priority/issue/id/customer/status OK; P1 filter excludes AT-42059; status→resolved saved, history null→open, open→resolved, audited 1; anonymous /tickets → 307 |
| Detail page: read-only API record, SLA due time, latency | **PASS** | AT-45122: created true, P2, 'within 24 hours · due 24 Dec 2026, 12:59 pm', API latency 141 ms |
| Status change audited | **PASS** | Status history and the audit_events row were written (DASH-LOCAL) |
| Call linking (webhook → call history → ticket) | **PASS** | /calls shows synthetic call `qa-exec-…` linked to AT-45122. The detail page shows the call reference and marks it "NOT PROOF OF THE TICKET". |
| Test records excluded from KPIs | **PASS** | Overview showed 0 total and 0 open while 11 TEST tickets existed. All are `is_test`. |
| Browser console errors | **PASS** | None |

## Deployed production (https://aimrs4-support-dashboard.vercel.app)
| Check | Result | Evidence |
|---|---|---|
| e2e_dashboard_test.py, 24 checks | **PASS** | 24/24 at 13:01:13 IST |
| A ticket from a real voice call appears | **NOT RUN** | No voice call has been made. The production DB has 0 call_sessions and 1 ticket (AT-46258, an API test flagged TEST). |
