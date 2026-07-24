# 02 — Requester Workflow (Draft to Submit)

**What to build:** Enable a Requester to create a disbursement request with multiple line items, save it as a draft, edit it, and submit it for approval. Include the ability to cancel a submitted request if it hasn't been approved.

**Blocked by:** 01 — Project Scaffold & Authentication

**Status:** ready-for-agent

- [ ] Define `Request` and `LineItem` models in Prisma
- [ ] Implement API endpoints: `POST /api/requests` (create draft), `PUT /api/requests/:id` (update), `POST /api/requests/:id/submit`
- [ ] Implement `POST /api/requests/:id/cancel` (only if status is SUBMITTED)
- [ ] Build the Request Form UI (add/remove line items, auto-calculate total)
- [ ] Build the "My Requests" list UI showing status
- [ ] Verify: A requester can submit a request and see it change status to SUBMITTED
