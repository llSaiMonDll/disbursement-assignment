# Disbursement System Spec

## Problem Statement

The current reimbursement process relies on paper forms and LINE messaging, leading to lost documents, slow approval times (days), and a lack of audit trails for year-end audits. Finance staff manually copy-paste data for payment runs, and approvers are unaware of pending requests until pinged personally.

## Solution

A web-based Disbursement System that digitizes the request-to-pay workflow. It provides a structured form for employees, a dashboard for managers to approve/reject, and a finance view for high-value sign-off and payment settlement. The system enforces an approval threshold (10,000 THB) and maintains an immutable audit log.

## User Stories

1. As a **Requester**, I want to create a draft request with multiple line items (description, category, qty, price), so that I can claim expenses accurately.
2. As a **Requester**, I want the system to automatically calculate the total amount, so that I don't make math errors.
3. As a **Requester**, I want to submit a draft when ready, so that it enters the approval flow.
4. As a **Requester**, I want to cancel a submitted request if it hasn't been approved yet, so that I can fix mistakes.
5. As an **Approver (Manager)**, I want to see a list of requests waiting for my approval, so that I don't miss them.
6. As an **Approver**, I want to approve or reject a request (with a mandatory reason for rejection), so that I can control team spend.
7. As a **Finance Officer**, I want to be notified of requests exceeding 10,000 THB that have manager approval, so that I can perform final sign-off.
8. As a **Finance Officer**, I want to mark a fully approved request as "Paid", so that the workflow is closed.
9. As a **Finance Officer**, I want to export a CSV of all "Ready to Pay" requests, so that I can process the bank payment run.
10. As an **Admin**, I want to manage users and their roles/managers, so that the workflow hierarchy is correct.
11. As an **Admin**, I want to update the approval threshold setting, so that policy changes can be accommodated.
12. As an **Auditor**, I want to view the complete history of actions on any request, so that I can verify compliance.

## Implementation Decisions

- **Stack**: Next.js (React) for the frontend and API routes, Prisma ORM with SQLite for the database (simple pilot deployment).
- **Authentication**: Simple username/password authentication using JWT. No SSO for the pilot.
- **Roles**: Four fixed roles: `REQUESTER`, `MANAGER`, `FINANCE`, `ADMIN`.
- **Approval Logic**:
  - Requests <= Threshold: `SUBMITTED` -> `MANAGER_APPROVED` -> `PAID`.
  - Requests > Threshold: `SUBMITTED` -> `MANAGER_APPROVED` -> `FINANCE_APPROVED` -> `PAID`.
  - **Self-Approval Constraint**: A Manager cannot approve a request where they are the Requester. Such requests skip Manager approval and go directly to Finance (or require Admin intervention if <= threshold). *Decision: Skip to Finance for simplicity and safety.*
- **Corrections**: No "un-pay" or editing submitted requests. Errors are handled via a new "Adjustment Request" (manual process for pilot).
- **Notifications**: In-app notification badge + simple email notification (console log for pilot) on submission/approval.

## Testing Decisions

- **Unit Tests**: Verify approval threshold logic and total calculation.
- **Integration Tests**: Verify the full state transition flow (Draft -> Paid) via API.
- **E2E Tests**: Playwright test for a "Happy Path" submission and approval.

## Out of Scope

- Multi-currency support (USD is parked).
- Mobile native app.
- SSO / LDAP integration.
- Direct bank API integration for payments.

## Further Notes

- The "Category" field is a simple enum for now, but should be extensible.
- Audit logs must be append-only.
