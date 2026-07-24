# 03 — Manager Approval Workflow

**What to build:** Allow a Manager to view requests submitted by their team, and approve or reject them. Enforce the rule that a Manager cannot approve their own request (skip to Finance if self-request).

**Blocked by:** 02 — Requester Workflow (Draft to Submit)

**Status:** ready-for-agent

- [ ] Implement API endpoint: `GET /api/requests/pending-approval` (filtered by manager hierarchy)
- [ ] Implement API endpoints: `POST /api/requests/:id/approve`, `POST /api/requests/:id/reject` (with reason)
- [ ] Add logic: If Requester == Manager, status transitions to `MANAGER_APPROVED` (or `FINANCE_APPROVED` if <= threshold? No, spec says skip to Finance) upon submission or auto-approve step. *Correction: Spec says skip to Finance. Implement logic to set status to `MANAGER_APPROVED` automatically if self-request, or route to Finance.*
- [ ] Build Manager Dashboard UI (list of pending requests, Approve/Reject buttons)
- [ ] Verify: A manager can approve a team member's request, changing status to MANAGER_APPROVED
