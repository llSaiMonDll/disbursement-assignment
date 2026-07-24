# 04 — Finance Approval & Settlement

**What to build:** Enable the Finance Officer to view requests requiring final sign-off (amount > 10,000 THB or skipped manager approval), approve them, and mark them as Paid. Include a CSV export feature for all "Ready to Pay" requests.

**Blocked by:** 03 — Manager Approval Workflow

**Status:** ready-for-agent

- [ ] Implement API endpoint: `GET /api/requests/pending-finance` (Amount > Threshold OR Self-Request skip)
- [ ] Implement API endpoints: `POST /api/requests/:id/finance-approve`, `POST /api/requests/:id/pay`
- [ ] Implement `GET /api/requests/export-csv` (filters by status MANAGER_APPROVED/FINANCE_APPROVED)
- [ ] Build Finance Dashboard UI (list of high-value requests, Mark Paid button)
- [ ] Verify: Finance can mark a request as PAID and download a CSV containing it
