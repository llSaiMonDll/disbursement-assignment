# 05 — Audit Trail & Admin Settings

**What to build:** Implement a global Audit Log that records every state change (who, what, when). Create an Admin interface to view these logs and update the system approval threshold setting.

**Blocked by:** 04 — Finance Approval & Settlement

**Status:** ready-for-agent

- [ ] Define `AuditLog` and `Setting` models
- [ ] Refactor approval/payment endpoints to write to `AuditLog` on every action
- [ ] Implement API endpoint: `GET /api/admin/audit-logs`
- [ ] Implement API endpoint: `PUT /api/admin/settings` (update threshold)
- [ ] Build Admin UI (Audit Log table, Settings form)
- [ ] Verify: Changing the threshold affects the Finance approval queue; all actions appear in the log
