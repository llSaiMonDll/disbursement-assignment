# Software Requirements Specification (SRS)

> **Project:** Disbursement System (Pilot)
> **Version:** 1.0
> **Date:** 2026-07-24
> **Prepared by:** BA Team (via Claude Code)
> **Stakeholders:** Carol (Finance), Bob (Ops Manager), Dave (IT/Audit), Alice's Team (Requesters)

---

## 1. Introduction

### 1.1 Purpose
This document specifies the functional and non-functional requirements for the Disbursement System pilot — a web-based application to replace the current paper + LINE reimbursement workflow.

### 1.2 Scope
The pilot covers the full request-to-pay lifecycle for internal employees:
- Employees submit reimbursement requests with line items
- Managers approve or reject requests
- Finance provides secondary approval for high-value requests and marks payments as settled
- All actions are recorded in an immutable audit trail
- Finance can export approved requests to CSV for the payment run

**Out of scope for the pilot:** multi-currency (USD), mobile native app, SSO/LDAP, direct bank API integration, receipt OCR, and category management UI.

### 1.3 Definitions & Acronyms
See [`CONTEXT.md`](../CONTEXT.md) for the domain glossary.

### 1.4 References
- [`CONTEXT.md`](../CONTEXT.md) — Domain Glossary
- [`ADR.md`](./ADR.md) — Architecture Decision Records
- [`ER-DIAGRAM.md`](./ER-DIAGRAM.md) — Entity-Relationship Diagram
- Raw meeting notes: `assignments-materials/meeting-notes/meeting-note-raw.md`

---

## 2. Overall Description

### 2.1 Product Perspective
A standalone web application deployed internally. No integration with external systems during the pilot.

### 2.2 User Roles

| Role | Description | Key Permissions |
|---|---|---|
| **Requester** | Any employee who submits reimbursement requests | Create/edit/submit/cancel own requests |
| **Manager (Approver)** | Team lead who reviews requests from their team | Approve/reject team members' requests |
| **Finance Officer** | Finance staff (e.g., Carol) who handles high-value sign-off and payment | Secondary approval (> threshold), mark as Paid, CSV export |
| **Admin** | IT super-user (e.g., Dave) | Manage users, settings, view audit logs, intervene in stuck workflows |

> **Note:** Roles are mutually exclusive in the pilot. A user has exactly one role.

### 2.3 Request State Machine

```
                    ┌──────────┐
                    │  DRAFT   │ ← Requester creates/edits
                    └────┬─────┘
                         │ submit
                         ▼
                    ┌──────────┐
              ┌─────│SUBMITTED │ ← Awaiting Manager
              │     └────┬─────┘
              │          │ manager approves
     reject   │          ▼
     (any     │   ┌──────────────┐     amount > threshold
     stage)   │   │MGR_APPROVED  │────────────────────────┐
              │   └──────┬───────┘                        │
              │          │ amount <= threshold             │
              │          │ (skip Finance)                  ▼
              │          │                         ┌──────────────┐
              │          │                         │PENDING_FINANCE│
              │          │                         └──────┬───────┘
              │          │                                │ finance approves
              │          ▼                                ▼
              │   ┌──────────────┐               ┌──────────────┐
              │   │    PAID      │◄──────────────│FIN_APPROVED  │
              │   └──────────────┘  mark paid    └──────────────┘
              │
              ▼
        ┌──────────┐
        │ REJECTED │
        └──────────┘

   Requester may CANCEL from DRAFT or SUBMITTED (pre-approval)
```

### 2.4 Assumptions & Constraints
| # | Item | Type |
|---|---|---|
| A1 | All users are internal employees on a trusted network | Assumption |
| A2 | A user has exactly one role (no multi-role in pilot) | Assumption |
| A3 | Manager hierarchy is a simple `manager_id` FK on User | Assumption |
| A4 | Currency is THB only (see ADR-006) | Constraint |
| A5 | No receipt/attachment upload in pilot | Constraint |
| A6 | Email notifications are console-logged (no SMTP in pilot) | Constraint |

### 2.5 Flagged Ambiguities (from raw notes)
| # | Question | Resolution | Source |
|---|---|---|---|
| Q1 | Can a Manager approve their own request? | **No** — skip to Finance (ADR-004) | ⚠️ Recommendation, needs confirmation |
| Q2 | What happens after payment if the request was wrong? | New **Adjustment Request** — no "un-pay" | ⚠️ Recommendation |
| Q3 | Multi-currency (USD)? | **Parked** — THB only (ADR-006) | Confirmed in meeting |
| Q4 | How to notify approvers? | In-app badge + console-logged email | ⚠️ Recommendation |
| Q5 | Are categories urgent? | **No** — fixed enum for pilot | Confirmed in meeting |

---

## 3. Functional Requirements

### FR-01: Request Management (Requester)

| ID | Requirement | Priority |
|---|---|---|
| FR-01.1 | The system shall allow a Requester to create a new Disbursement Request with a title and optional note | Must |
| FR-01.2 | The system shall allow a Requester to add multiple Line Items (description, category, quantity, unit price) to a request | Must |
| FR-01.3 | The system shall auto-calculate `total_price = quantity × unit_price` per line item and `total_amount = Σ total_price` per request | Must |
| FR-01.4 | The system shall save requests as DRAFT by default, allowing editing of title, note, and line items | Must |
| FR-01.5 | The system shall allow a Requester to submit a DRAFT request, changing status to SUBMITTED | Must |
| FR-01.6 | The system shall allow a Requester to cancel a request in DRAFT or SUBMITTED status (pre-approval) | Must |
| FR-01.7 | The system shall prevent editing of line items once a request is SUBMITTED | Must |
| FR-01.8 | The system shall display a list of the Requester's own requests with status | Must |

### FR-02: Manager Approval

| ID | Requirement | Priority |
|---|---|---|
| FR-02.1 | The system shall display a dashboard of pending requests for the Manager's team (status = SUBMITTED) | Must |
| FR-02.2 | The system shall allow a Manager to approve a request, changing status to MGR_APPROVED | Must |
| FR-02.3 | The system shall allow a Manager to reject a request with a **mandatory** rejection reason | Must |
| FR-02.4 | The system shall **prohibit** a Manager from approving a request where they are the Requester (see ADR-004) | Must |
| FR-02.5 | If the Requester is a Manager, the system shall skip Manager approval and route directly to PENDING_FINANCE | Must |

### FR-03: Finance Approval & Settlement

| ID | Requirement | Priority |
|---|---|---|
| FR-03.1 | The system shall route requests with `total_amount > threshold` to PENDING_FINANCE after Manager approval | Must |
| FR-03.2 | The system shall route requests with `total_amount <= threshold` directly to FIN_APPROVED (ready to pay) after Manager approval | Must |
| FR-03.3 | The system shall allow a Finance Officer to approve or reject a PENDING_FINANCE request | Must |
| FR-03.4 | The system shall allow a Finance Officer to mark a FIN_APPROVED request as PAID | Must |
| FR-03.5 | The system shall provide a "Download CSV" button that exports all requests in FIN_APPROVED status | Must |
| FR-03.6 | The CSV export shall include: Request ID, Requester Name, Title, Total Amount, Category breakdown, Approval dates | Must |

### FR-04: Audit Trail

| ID | Requirement | Priority |
|---|---|---|
| FR-04.1 | The system shall record an AuditLog entry for every state-changing action (create, submit, approve, reject, cancel, pay) | Must |
| FR-04.2 | Each AuditLog entry shall capture: `request_id`, `user_id`, `action`, `details` (e.g., rejection reason), `timestamp` | Must |
| FR-04.3 | The AuditLog table shall be **append-only** — no UPDATE or DELETE operations permitted | Must |
| FR-04.4 | The system shall display the full audit history for a request on its detail page | Should |

### FR-05: Administration

| ID | Requirement | Priority |
|---|---|---|
| FR-05.1 | The system shall allow an Admin to create, edit, and deactivate user accounts | Must |
| FR-05.2 | The system shall allow an Admin to assign a role and a manager to each user | Must |
| FR-05.3 | The system shall allow an Admin to update the Approval Threshold setting (default: 10,000 THB) | Must |
| FR-05.4 | The system shall allow an Admin to view all audit logs with filtering by user, request, action, and date range | Should |

### FR-06: Authentication

| ID | Requirement | Priority |
|---|---|---|
| FR-06.1 | The system shall authenticate users via username/password (bcrypt-hashed) | Must |
| FR-06.2 | The system shall issue a JWT upon successful login | Must |
| FR-06.3 | The system shall protect all API routes (except `/api/auth/login`) with JWT verification | Must |
| FR-06.4 | The system shall restrict API access based on user role (e.g., only Finance can mark as Paid) | Must |

### FR-07: Notifications

| ID | Requirement | Priority |
|---|---|---|
| FR-07.1 | The system shall display an in-app notification badge for approvers with pending requests | Should |
| FR-07.2 | The system shall log a notification message (console) when a request is submitted or approved | Should |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | **Usability** | The UI shall be simple enough that Alice's team can use it without training — replacing paper must feel easier, not harder |
| NFR-02 | **Performance** | Page loads shall complete in < 2 seconds on internal network |
| NFR-03 | **Auditability** | All state changes shall be traceable to a specific user and timestamp (see FR-04) |
| NFR-04 | **Security** | Passwords shall be hashed with bcrypt (cost factor ≥ 10). JWTs shall expire after 8 hours |
| NFR-05 | **Data Integrity** | Line item totals and request totals shall be calculated server-side, never trusted from the client |
| NFR-06 | **Availability** | The system shall be available during business hours (08:00–18:00 ICT). No SLA for pilot |
| NFR-07 | **Portability** | The database layer (Prisma) shall allow migration from SQLite to PostgreSQL with config-only changes |
| NFR-08 | **Simplicity** | The system shall be deployable as a single Node.js process with no external service dependencies |

---

## 5. Data Model Reference

See [`ER-DIAGRAM.md`](./ER-DIAGRAM.md) for the full entity-relationship diagram and data dictionary.

### Key Entities
- **User** — system actor with role and manager hierarchy
- **Request** — aggregate root; tracks status and total amount
- **LineItem** — individual expense entry within a Request
- **AuditLog** — append-only history of all actions
- **Setting** — key-value configuration (e.g., approval threshold)

---

## 6. Acceptance Criteria Summary

| Scenario | Expected Outcome |
|---|---|
| Requester submits a 5,000 THB request | Status → SUBMITTED → MGR_APPROVED → FIN_APPROVED (skips PENDING_FINANCE) |
| Requester submits a 15,000 THB request | Status → SUBMITTED → MGR_APPROVED → PENDING_FINANCE → FIN_APPROVED → PAID |
| Manager submits their own request | Status → SUBMITTED → PENDING_FINANCE (skips Manager approval) |
| Manager rejects a request | Status → REJECTED with mandatory reason logged in AuditLog |
| Requester cancels a SUBMITTED request | Status → CANCELLED (only if no approval has occurred) |
| Finance marks a request as PAID | Status → PAID; immutable — no further edits allowed |
| Finance downloads CSV | CSV contains all FIN_APPROVED requests with required columns |
| Admin changes threshold to 5,000 THB | New requests > 5,000 THB require Finance approval |

---

## 7. Open Items & Future Enhancements

| # | Item | Status |
|---|---|---|
| 1 | Multi-currency (USD) support | Parked — post-pilot |
| 2 | SSO / LDAP integration | Parked — post-pilot |
| 3 | Receipt/attachment upload | Not in pilot |
| 4 | Mobile native app | Not in pilot |
| 5 | Category management UI (CRUD) | Post-pilot; fixed enum for now |
| 6 | Real email/LINE notifications | Post-pilot; console log for now |
| 7 | Cryptographic audit log (hash chaining) | Post-pilot if audit requires |
| 8 | Partial approval / line-item level rejection | Not in pilot |
