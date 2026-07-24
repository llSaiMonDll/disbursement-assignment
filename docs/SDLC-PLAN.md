# SDLC Master Plan — Disbursement System (Pilot)

> **Project:** Disbursement System — Pilot
> **Methodology:** Agile (Scrum) with 3 Sprints + surrounding SDLC phases
> **Date:** 2026-07-24
> **Status:** Phase 1–2 Complete, Phase 3 Ready to Start

---

## Overview — End-to-End Lifecycle

```
Phase 0          Phase 1           Phase 2          Phase 3            Phase 4         Phase 5        Phase 6
Initiation  -->  Requirements -->  Design      -->  Implementation --> Testing    -->  Deployment --> Operations
(1 day)          (2 days)          (2 days)         (3 sprints)        (1 sprint)      (1 day)        (ongoing)
                                                    
   [DONE]           [DONE]            [DONE]          [NEXT]            [PLANNED]       [PLANNED]      [PLANNED]
```

### Timeline (Estimated)

```
Week 1                    Week 2                    Week 3                    Week 4
Mon  Tue  Wed  Thu  Fri | Mon  Tue  Wed  Thu  Fri | Mon  Tue  Wed  Thu  Fri | Mon  Tue
─────────────────────────────────────────────────────────────────────────────────────
[P0][P1: Requirements  ][P2: Design              ]
                         [CONTEXT.md][SRS/ADR/ER  ]
                                                  [Sprint 1: Foundation + Requester  ]
                                                  [Auth ][Request CRUD][Submit/Cancel]
                                                                                [Sprint 2: Approval Flow        ]
                                                                                [Manager ][Finance ][CSV Export ]
                                                                                                          [Sprint 3: Audit+Admin+QA     ]
                                                                                                          [Audit ][Admin ][Tests       ]
                                                                                                                       [UAT][Deploy][Handover]
```

---

## Phase 0: Project Initiation `[DONE]`

> **Goal:** Define the project, identify stakeholders, and set boundaries.

| Item | Detail |
|---|---|
| **Trigger** | Carol (Finance) emailed raw meeting notes requesting a spec |
| **Stakeholders** | Carol (Finance/Owner), Bob (Ops/Manager), Dave (IT/Audit), Alice's team (End users) |
| **Problem** | Paper + LINE reimbursement is slow (days), loses documents, has no audit trail |
| **Objective** | Digitize the request-to-pay workflow for internal employees |
| **Scope** | Full lifecycle: submit → approve → pay. THB only. No SSO. No mobile app. |
| **Out of Scope** | Multi-currency (USD), mobile native app, SSO/LDAP, bank API integration, receipt OCR |
| **Success Criteria** | Team stops using paper; approval time drops from days to hours; year-end audit is traceable |

### Deliverables
- [x] Stakeholder list identified
- [x] Problem statement defined
- [x] Scope boundaries set (see SRS.md Section 1.2)
- [x] JIRA project created: [KAN Board](https://zerotwotv.atlassian.net/jira/software/projects/KAN/boards/2)

---

## Phase 1: Requirements Engineering `[DONE]`

> **Goal:** Transform messy raw notes into structured, unambiguous requirements.

### 1.1 Requirements Gathering
| Step | Tool/Method | Output |
|---|---|---|
| Collected raw meeting notes | Email from Carol | `assignments-materials/meeting-notes/meeting-note-raw.md` |
| Grilled requirements with AI | `/grill-with-docs` skill | Resolved ambiguities, identified gaps |
| Flagged assumptions | Manual review | 5 ambiguities documented (see SRS.md Section 2.5) |

### 1.2 Requirements Analysis & Specification
| Deliverable | File | Status |
|---|---|---|
| Domain Glossary (Ubiquitous Language) | [`CONTEXT.md`](../CONTEXT.md) | Done |
| Software Requirements Specification | [`docs/SRS.md`](./SRS.md) | Done |
| Functional Requirements (FR-01 to FR-07) | SRS.md Section 3 | Done |
| Non-Functional Requirements (NFR-01 to NFR-08) | SRS.md Section 4 | Done |
| Request State Machine | SRS.md Section 2.3 | Done |
| Acceptance Criteria Summary | SRS.md Section 6 | Done |

### 1.3 Key Decisions from Requirements Phase
| # | Decision | Rationale |
|---|---|---|
| 1 | Self-approval prohibited → skip to Finance | Segregation of duties (ADR-004) |
| 2 | Post-payment errors → new Adjustment Request | No "un-pay"; keeps audit trail clean |
| 3 | THB only for pilot | Team agreed to park USD (ADR-006) |
| 4 | Notifications = in-app badge + console log | No SMTP in pilot; keep it simple |
| 5 | Categories = fixed enum | Not urgent; no CRUD UI needed for pilot |

### Gate Review: Requirements Sign-off
- [ ] Carol confirms FR-01 to FR-07 are complete
- [ ] Bob confirms approval workflow matches his expectation
- [ ] Dave confirms audit trail requirements (FR-04) satisfy year-end audit
- [ ] All 5 flagged assumptions (SRS 2.5) confirmed or corrected

---

## Phase 2: System Design `[DONE]`

> **Goal:** Translate requirements into an implementable technical blueprint.

### 2.1 Architecture Design
| Deliverable | File | Status |
|---|---|---|
| Architecture Decision Records (7 ADRs) | [`docs/ADR.md`](./ADR.md) | Done |
| Tech Stack: Next.js + Prisma + SQLite + JWT | ADR-001, ADR-002 | Done |
| Configurable Approval Threshold | ADR-003 | Done |
| Append-only Audit Log | ADR-005 | Done |

### 2.2 Data Design
| Deliverable | File | Status |
|---|---|---|
| ER Diagram (Mermaid) | [`docs/ER-DIAGRAM.md`](./ER-DIAGRAM.md) | Done |
| Data Dictionary (5 tables) | ER-DIAGRAM.md | Done |
| Index recommendations | ER-DIAGRAM.md | Done |

### 2.3 API Design (from SRS)
| Endpoint | Method | Role | Purpose |
|---|---|---|---|
| `/api/auth/login` | POST | All | Authenticate, get JWT |
| `/api/requests` | GET | Requester | List own requests |
| `/api/requests` | POST | Requester | Create draft |
| `/api/requests/:id` | GET | All (scoped) | Request detail + audit |
| `/api/requests/:id` | PUT | Requester | Edit draft |
| `/api/requests/:id/submit` | POST | Requester | Submit for approval |
| `/api/requests/:id/cancel` | POST | Requester | Cancel (pre-approval) |
| `/api/requests/:id/approve` | POST | Manager | Manager approve |
| `/api/requests/:id/reject` | POST | Manager | Manager reject |
| `/api/requests/pending-approval` | GET | Manager | Manager queue |
| `/api/requests/:id/finance-approve` | POST | Finance | Finance approve |
| `/api/requests/:id/finance-reject` | POST | Finance | Finance reject |
| `/api/requests/pending-finance` | GET | Finance | Finance queue |
| `/api/requests/:id/pay` | POST | Finance | Mark as Paid |
| `/api/requests/export-csv` | GET | Finance/Admin | CSV payment run |
| `/api/requests/:id/audit` | GET | All (scoped) | Audit history |
| `/api/admin/users` | GET/POST | Admin | User management |
| `/api/admin/users/:id` | PUT | Admin | Edit user |
| `/api/admin/settings` | PUT | Admin | Update threshold |

### 2.4 UI Design (Page Map)
```
/login                          ← Public: username/password form
/dashboard                      ← Layout: role-based sidebar
/dashboard/requests             ← Requester: My Requests list
/dashboard/requests/new         ← Requester: New request form
/dashboard/requests/[id]        ← All: Request detail + audit trail
/dashboard/requests/[id]/edit   ← Requester: Edit draft
/dashboard/approvals            ← Manager: Pending approval queue
/dashboard/approvals/[id]       ← Manager: Approve/Reject
/dashboard/finance              ← Finance: 2 tabs (Pending / Ready to Pay)
/dashboard/finance/[id]         ← Finance: Approve/Reject/Mark Paid
/dashboard/admin/users          ← Admin: User management
/dashboard/admin/settings       ← Admin: Threshold config
/dashboard/admin/audit          ← Admin: Audit log viewer
```

### Gate Review: Design Sign-off
- [ ] Dave confirms tech stack is acceptable for IT
- [ ] Carol confirms UI page map covers her workflow
- [ ] API design covers all FR-01 to FR-07 endpoints
- [ ] Data model supports all SRS requirements

---

## Phase 3: Implementation `[NEXT — 3 Sprints]`

> **Goal:** Build the system in vertical slices, each demoable at the end of the sprint.

### Sprint Planning Overview

| Sprint | Duration | Stories | Points | Demo Target |
|---|---|---|---|---|
| **Sprint 1** | Week 2 (Mon–Fri) | STORY-1, STORY-2 | 13 pts | "Alice can submit a request online" |
| **Sprint 2** | Week 3 (Mon–Fri) | STORY-3, STORY-4 | 10 pts | "Bob approves, Carol pays — full flow works" |
| **Sprint 3** | Week 4 (Mon–Wed) | STORY-5, STORY-6 | 10 pts | "Audit trail works, admin panel ready, tests pass" |

---

### Sprint 1: Foundation + Requester Workflow (Week 2)

**Sprint Goal:** A Requester can log in, create a multi-line-item request, save as draft, and submit it.

| Day | Tasks | JIRA Keys |
|---|---|---|
| **Mon** | TASK-1.1: Scaffold Next.js + Tailwind | KAN-4 |
| **Mon** | TASK-1.2: Prisma + SQLite + User model + seed | KAN-5 |
| **Tue** | TASK-1.3: JWT auth API (login, middleware, RBAC) | KAN-6 |
| **Tue** | TASK-1.4: Login page + route protection | KAN-7 |
| **Wed** | TASK-2.1: Request + LineItem models + migration | KAN-9 |
| **Wed** | TASK-2.2: Request CRUD API (create/edit/list/detail) | KAN-10 |
| **Thu** | TASK-2.3: Submit + Cancel API | KAN-11 |
| **Thu** | TASK-2.4: Request Form UI (dynamic line items) | KAN-12 |
| **Fri** | TASK-2.5: My Requests list + detail view | KAN-13 |
| **Fri** | **Sprint Review + Demo** | — |

**Definition of Done (Sprint 1):**
- [ ] `npm run dev` starts the app
- [ ] Can log in as alice/password123
- [ ] Can create a draft with 3 line items, totals auto-calculated
- [ ] Can submit the draft → status shows SUBMITTED
- [ ] Can cancel a submitted request → CANCELLED
- [ ] My Requests page shows all requests with status badges

---

### Sprint 2: Approval Flow (Week 3)

**Sprint Goal:** Full approval chain works — Manager approves/rejects, Finance signs off on high-value, marks as Paid, and exports CSV.

| Day | Tasks | JIRA Keys |
|---|---|---|
| **Mon** | TASK-3.1: Manager approval API (approve/reject/queue) | KAN-15 |
| **Mon** | TASK-3.2: Self-approval guard + auto-skip logic | KAN-16 |
| **Tue** | TASK-3.3: Manager Dashboard UI | KAN-17 |
| **Tue** | TASK-4.1: Finance approval API | KAN-19 |
| **Wed** | TASK-4.2: Payment settlement API (mark Paid) | KAN-20 |
| **Wed** | TASK-4.3: CSV export endpoint | KAN-21 |
| **Thu** | TASK-4.4: Finance Dashboard UI (2 tabs + actions) | KAN-22 |
| **Fri** | Integration smoke test: full flow Draft → Paid | — |
| **Fri** | **Sprint Review + Demo** | — |

**Definition of Done (Sprint 2):**
- [ ] Bob sees Alice's submitted request in his queue
- [ ] Bob can approve → if > 10,000 THB, goes to Carol; if <= 10,000, goes to Ready to Pay
- [ ] Bob can reject with a mandatory reason
- [ ] Bob CANNOT approve his own request (403 error)
- [ ] Bob's own submission skips directly to Carol
- [ ] Carol can approve/reject high-value requests
- [ ] Carol can mark as Paid → status is terminal
- [ ] Carol can download CSV of all Ready to Pay requests

---

### Sprint 3: Audit, Admin & QA (Week 4, Mon–Wed)

**Sprint Goal:** Audit trail is complete, Admin can manage users/settings, and all tests pass.

| Day | Tasks | JIRA Keys |
|---|---|---|
| **Mon** | TASK-5.1: AuditLog + Setting models + migration | KAN-24 |
| **Mon** | TASK-5.2: AuditLog write helper + integrate into all endpoints | KAN-25 |
| **Mon** | TASK-5.3: Admin user management API | KAN-26 |
| **Tue** | TASK-5.4: Admin UI (users, settings, audit viewer) | KAN-27 |
| **Tue** | TASK-6.1: Unit tests (threshold, totals, self-approval) | KAN-29 |
| **Wed** | TASK-6.2: Integration tests (full lifecycle, rejection, cancel, CSV) | KAN-30 |
| **Wed** | TASK-6.3: E2E test with Playwright (happy path) | KAN-31 |
| **Wed** | **Sprint Review + Demo** | — |

**Definition of Done (Sprint 3):**
- [ ] Every action (create, submit, approve, reject, cancel, pay) appears in audit log
- [ ] Audit log is append-only (no UPDATE/DELETE in any route)
- [ ] Dave can create/edit/deactivate users via Admin panel
- [ ] Dave can change the approval threshold at runtime
- [ ] Threshold change is recorded in audit log
- [ ] All unit tests pass (`npm test`)
- [ ] All integration tests pass
- [ ] E2E happy path passes in Playwright

---

## Phase 4: Testing & UAT `[PLANNED — Week 4 Thu–Fri]`

> **Goal:** Verify the system meets requirements with real stakeholders before go-live.

### 4.1 Test Levels

| Level | Scope | Owner | Status |
|---|---|---|---|
| **Unit Tests** | Threshold logic, total calculation, self-approval guard | Dev (Claude) | Planned (TASK-6.1) |
| **Integration Tests** | Full API lifecycle: Draft→Submit→Approve→Pay | Dev (Claude) | Planned (TASK-6.2) |
| **E2E Tests** | Browser-based happy path via Playwright | Dev (Claude) | Planned (TASK-6.3) |
| **UAT** | Real users walk through their actual workflow | Carol, Bob, Dave | Planned |

### 4.2 UAT Plan

| # | Scenario | Actor | Steps | Expected |
|---|---|---|---|---|
| UAT-1 | Submit a small request (<= 10k) | Alice | Login → New Request → 2 items → Submit | Status = SUBMITTED |
| UAT-2 | Approve small request | Bob | Login → Approvals → Approve | Status = FIN_APPROVED (skips Finance) |
| UAT-3 | Submit a large request (> 10k) | Alice | Login → New Request → 15,000 THB → Submit | Status = SUBMITTED |
| UAT-4 | Approve large request | Bob | Login → Approvals → Approve | Status = PENDING_FINANCE |
| UAT-5 | Finance approve + pay | Carol | Login → Finance → Approve → Mark Paid | Status = PAID |
| UAT-6 | Reject with reason | Bob | Login → Approvals → Reject + reason | Status = REJECTED, reason visible |
| UAT-7 | Cancel before approval | Alice | Login → My Requests → Cancel | Status = CANCELLED |
| UAT-8 | Self-approval blocked | Bob | Login → Submit own request | Skips to Finance automatically |
| UAT-9 | CSV export | Carol | Login → Finance → Ready to Pay → Download CSV | CSV has correct columns + data |
| UAT-10 | Audit trail complete | Dave | Login → Admin → Audit → filter by request | All actions visible with timestamps |
| UAT-11 | Change threshold | Dave | Login → Admin → Settings → set 5000 → Save | New requests > 5000 go to Finance |

### 4.3 UAT Sign-off
- [ ] Carol signs off: Finance workflow works correctly
- [ ] Bob signs off: Approval workflow works correctly
- [ ] Dave signs off: Audit trail satisfies year-end audit requirements
- [ ] All critical bugs fixed before go-live

---

## Phase 5: Deployment `[PLANNED — Week 4 Fri]`

> **Goal:** Deploy to production environment with zero data loss and a rollback plan.

### 5.1 Pre-Deployment Checklist

| # | Item | Owner | Status |
|---|---|---|---|
| 1 | All tests pass (unit + integration + E2E) | Dev | [ ] |
| 2 | UAT sign-off from all stakeholders | Carol/Bob/Dave | [ ] |
| 3 | No critical/high bugs open | Dev | [ ] |
| 4 | `.env` configured for production (JWT_SECRET, DATABASE_URL) | Dave | [ ] |
| 5 | Database backup strategy confirmed | Dave | [ ] |
| 6 | Seed production users (real usernames, temp passwords) | Dave | [ ] |
| 7 | Set production APPROVAL_THRESHOLD = 10000 | Carol | [ ] |

### 5.2 Deployment Steps

```bash
# 1. Build the app
npm run build

# 2. Run database migration (production)
npx prisma migrate deploy

# 3. Seed production users
npx prisma db seed

# 4. Start the production server
npm start

# 5. Verify health check
curl http://localhost:3000/api/health
```

### 5.3 Rollback Plan

| Scenario | Action |
|---|---|
| App crashes on startup | Revert to previous build; restore DB from backup |
| Data corruption | Restore SQLite file from pre-deployment backup |
| Users can't log in | Check seed script; re-seed if needed |
| Critical bug found post-launch | Hotfix branch → deploy; or rollback entirely |

### 5.4 Go-Live Communication

| Who | What | When |
|---|---|---|
| All employees | "The new disbursement system is live at [URL]. Login with your username. Contact Dave for password reset." | Go-live day |
| Carol/Bob | "Your approval queue is at /dashboard/approvals (Bob) and /dashboard/finance (Carol)." | Go-live day |
| Dave | "Admin panel is at /dashboard/admin. Audit logs are at /dashboard/admin/audit." | Go-live day |

---

## Phase 6: Operations & Maintenance `[PLANNED — Ongoing]`

> **Goal:** Keep the system running, collect feedback, and plan enhancements.

### 6.1 Post-Launch Monitoring (First 2 Weeks)

| Item | Frequency | Owner |
|---|---|---|
| Check server logs for errors | Daily | Dave |
| Review audit logs for stuck requests | Daily | Carol |
| Collect user feedback (LINE group) | Weekly | Carol |
| Check for requests stuck in SUBMITTED > 3 days | Weekly | Dave |

### 6.2 Maintenance Tasks

| Task | Frequency | Owner |
|---|---|---|
| Database backup | Daily (cron) | Dave |
| Password resets | As needed | Dave |
| Threshold adjustments | As needed (Admin UI) | Carol |
| User onboarding (new employees) | As needed | Dave |
| User offboarding (deactivate) | As needed | Dave |

### 6.3 Known Future Enhancements (Post-Pilot)

| # | Enhancement | Priority | Trigger |
|---|---|---|---|
| 1 | Multi-currency (USD) support | Medium | Overseas trip expenses increase |
| 2 | SSO / LDAP integration | Medium | IT standardizes on an IdP |
| 3 | Receipt/attachment upload | High | Finance requests proof of purchase |
| 4 | Real email/LINE notifications | High | Approvers complain about missing in-app badges |
| 5 | Category management UI (CRUD) | Low | Carol wants custom categories |
| 6 | Mobile-responsive improvements | Medium | Users access from phones |
| 7 | Partial approval / line-item rejection | Low | Managers want granular control |
| 8 | Cryptographic audit log (hash chaining) | Low | External audit requires tamper-proofing |
| 9 | Dashboard / analytics (spend by category, month) | Medium | Carol wants monthly reports |
| 10 | Multi-level manager hierarchy | Low | Org structure becomes complex |

### 6.4 Pilot Review (End of Month 1)

| Question | Metric |
|---|---|
| Has paper usage stopped? | Count of paper forms submitted vs. online |
| How fast are approvals now? | Avg time from SUBMITTED to MGR_APPROVED |
| Are there stuck requests? | Count of requests in SUBMITTED > 3 days |
| Is the audit trail complete? | Spot-check 10 random requests for full history |
| What do users hate? | Feedback from LINE group / UAT follow-up |
| What breaks? | Error logs, bug reports |

---

## Risk Register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | SQLite concurrency issues under load | Low (pilot scale) | Medium | Monitor; migrate to PostgreSQL if needed (Prisma makes this easy) |
| R2 | Users resist change from LINE/paper | Medium | High | Keep UI dead simple; Carol champions adoption; run parallel for 1 week |
| R3 | Self-approval rule is wrong | Low | Medium | Flagged as assumption; confirm with Carol/Bob before Sprint 2 |
| R4 | Threshold change mid-approval confuses users | Low | Low | Threshold evaluated at submission time, not approval time (documented in ADR-003) |
| R5 | No real notifications → approvers forget | Medium | Medium | In-app badge for pilot; fast-track email/LINE notifications post-pilot |
| R6 | Dave is the only Admin (bus factor = 1) | Low | High | Document admin procedures; train a backup admin |
| R7 | Scope creep during pilot | Medium | Medium | Strict Out-of-Scope list in SRS; park all new requests to Phase 6 backlog |

---

## Document Map

| Phase | Document | File | Status |
|---|---|---|---|
| Phase 0 | Raw meeting notes | `assignments-materials/meeting-notes/meeting-note-raw.md` | Done |
| Phase 1 | Domain Glossary | `CONTEXT.md` | Done |
| Phase 1 | SRS (Requirements Spec) | `docs/SRS.md` | Done |
| Phase 2 | Architecture Decisions | `docs/ADR.md` | Done |
| Phase 2 | ER Diagram + Data Dictionary | `docs/ER-DIAGRAM.md` | Done |
| Phase 2 | Data Model (draft) | `docs/data-model.md` | Done |
| Phase 3 | JIRA Task Breakdown | `docs/JIRA-TASKS.md` | Done |
| Phase 3 | Local Tickets | `.scratch/disbursement-system/issues/` | Done |
| Phase 3 | Spec (PRD) | `.scratch/disbursement-system/spec.md` | Done |
| All | **This SDLC Plan** | `docs/SDLC-PLAN.md` | **This file** |

---

## JIRA Board

🔗 **https://zerotwotv.atlassian.net/jira/software/projects/KAN/boards/2**

| Issue | Title | Sprint |
|---|---|---|
| KAN-2 | EPIC-1: Disbursement System — Pilot | All |
| KAN-3 | STORY-1: Project Setup & Authentication | Sprint 1 |
| KAN-8 | STORY-2: Request Lifecycle (Requester) | Sprint 1 |
| KAN-14 | STORY-3: Manager Approval Workflow | Sprint 2 |
| KAN-18 | STORY-4: Finance Approval & Settlement | Sprint 2 |
| KAN-23 | STORY-5: Audit Trail & Administration | Sprint 3 |
| KAN-28 | STORY-6: Testing & Quality Assurance | Sprint 3 |

---

## Next Action

> **Start Sprint 1, Day 1, TASK-1.1:** Scaffold the Next.js project.
>
> Say **"เริ่ม Sprint 1"** or **"implement TASK-1.1"** to begin coding.
