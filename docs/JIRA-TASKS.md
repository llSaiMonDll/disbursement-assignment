# JIRA Task Breakdown — Disbursement System (Pilot)

> **Format:** EPIC → STORY → TASK → SUB-TASK
> **Ready for import** into JIRA (or any tracker). Each item includes Summary, Description, Acceptance Criteria, Priority, Story Points, and Blocked By.
> **Label convention:** `disbursement-pilot`
> **Note:** `speckit` / `BMAD` not available in this environment — breakdown generated manually from SRS.md and ER-DIAGRAM.md.

---

## EPIC-1: Disbursement System — Pilot

**Summary:** Build a web-based disbursement system to replace paper + LINE reimbursement workflows for internal employees.
**Description:** Full request-to-pay lifecycle: employees submit requests → managers approve → finance signs off on high-value items → payment is settled. Includes immutable audit trail, configurable threshold, and CSV export. See `docs/SRS.md` for full requirements.
**Labels:** `disbursement-pilot`, `epic`

---

### STORY-1: Project Setup & Authentication

**Summary:** Scaffold the Next.js project with Prisma/SQLite and implement JWT-based login with role-based access control.
**Priority:** Highest
**Story Points:** 5
**Blocked By:** None
**Acceptance Criteria:**
- [ ] Next.js app starts with `npm run dev`
- [ ] Prisma connected to SQLite; `User` model migrated
- [ ] Seed script creates 4 default users (one per role)
- [ ] `POST /api/auth/login` returns JWT for valid credentials
- [ ] All routes except `/api/auth/login` reject requests without valid JWT
- [ ] Login page renders; invalid credentials show error

#### TASK-1.1: Initialize Next.js project with TypeScript + Tailwind

**Summary:** Create the Next.js app scaffold with TypeScript, Tailwind CSS, and ESLint.
**Priority:** High
**Story Points:** 1
**Blocked By:** None

##### SUB-TASK-1.1.1: Run `create-next-app` with TypeScript + Tailwind
**Summary:** Scaffold project via `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir`
**Priority:** High

##### SUB-TASK-1.1.2: Add project metadata and folder structure
**Summary:** Create `src/lib/`, `src/components/`, `src/app/api/` directories. Add `.env.example` with `DATABASE_URL` and `JWT_SECRET`.
**Priority:** Medium

##### SUB-TASK-1.1.3: Verify dev server starts cleanly
**Summary:** Run `npm run dev` and confirm the default page loads at `http://localhost:3000` with no errors.
**Priority:** High

---

#### TASK-1.2: Set up Prisma ORM with SQLite

**Summary:** Install Prisma, configure SQLite datasource, define the `User` model, and run the initial migration.
**Priority:** High
**Story Points:** 1
**Blocked By:** TASK-1.1

##### SUB-TASK-1.2.1: Install Prisma and initialize with SQLite
**Summary:** `npm install prisma --save-dev && npx prisma init --datasource-provider sqlite`
**Priority:** High

##### SUB-TASK-1.2.2: Define `User` model in `schema.prisma`
**Summary:** Add fields per ER-DIAGRAM.md: `id`, `username` (unique), `password_hash`, `display_name`, `role` (enum), `manager_id` (self-relation), `is_active`, `created_at`, `updated_at`.
**Priority:** High

##### SUB-TASK-1.2.3: Run migration and generate Prisma Client
**Summary:** `npx prisma migrate dev --name init` && `npx prisma generate`
**Priority:** High

##### SUB-TASK-1.2.4: Create seed script with 4 default users
**Summary:** Seed `prisma/seed.ts` with: `alice` (REQUESTER), `bob` (MANAGER, manager of alice), `carol` (FINANCE), `dave` (ADMIN). Passwords: bcrypt-hashed `password123`.
**Priority:** Medium

---

#### TASK-1.3: Implement JWT authentication API

**Summary:** Build `POST /api/auth/login` endpoint that validates credentials and returns a signed JWT.
**Priority:** Highest
**Story Points:** 2
**Blocked By:** TASK-1.2

##### SUB-TASK-1.3.1: Install `bcryptjs` and `jsonwebtoken`
**Summary:** `npm install bcryptjs jsonwebtoken && npm install -D @types/bcryptjs @types/jsonwebtoken`
**Priority:** High

##### SUB-TASK-1.3.2: Create `src/lib/auth.ts` utility
**Summary:** Implement `hashPassword()`, `verifyPassword()`, `signToken(payload)`, `verifyToken(token)`. JWT expiry: 8 hours. Secret from `process.env.JWT_SECRET`.
**Priority:** High

##### SUB-TASK-1.3.3: Implement `POST /api/auth/login` route
**Summary:** Accept `{ username, password }`. Look up user by username (must be `is_active`). Verify password. Return `{ token, user: { id, username, display_name, role } }`. Return 401 for invalid credentials.
**Priority:** Highest

##### SUB-TASK-1.3.4: Create JWT verification middleware
**Summary:** Create `src/middleware.ts` (Next.js middleware) that checks `Authorization: Bearer <token>` on all `/api/*` routes except `/api/auth/login`. Return 401 if missing/invalid. Attach decoded user to request headers.
**Priority:** Highest

##### SUB-TASK-1.3.5: Create role-based access control helper
**Summary:** Create `src/lib/rbac.ts` with `requireRole(user, ...roles)` that throws 403 if the user's role is not in the allowed list.
**Priority:** High

---

#### TASK-1.4: Build Login page and route protection

**Summary:** Create a login form UI and protect dashboard routes using the JWT middleware.
**Priority:** High
**Story Points:** 1
**Blocked By:** TASK-1.3

##### SUB-TASK-1.4.1: Create Login page component
**Summary:** Build `src/app/login/page.tsx` with username/password form, submit handler calling `/api/auth/login`, error display, and redirect to `/dashboard` on success. Store JWT in `httpOnly` cookie or `localStorage`.
**Priority:** High

##### SUB-TASK-1.4.2: Create auth context / hook
**Summary:** Create `src/lib/useAuth.ts` hook that reads the stored JWT, decodes it, and provides `{ user, isAuthenticated, logout }`.
**Priority:** Medium

##### SUB-TASK-1.4.3: Create dashboard layout with role-based nav
**Summary:** Build `src/app/dashboard/layout.tsx` with sidebar navigation. Show links based on role: Requester sees "My Requests", Manager sees "Pending Approvals", Finance sees "Finance Queue", Admin sees "Admin Panel".
**Priority:** Medium

##### SUB-TASK-1.4.4: Add route guard for unauthenticated users
**Summary:** Redirect to `/login` if no valid JWT is present. Verify by accessing `/dashboard` without logging in.
**Priority:** High

---

### STORY-2: Request Lifecycle (Requester)

**Summary:** Enable a Requester to create, edit, submit, and cancel disbursement requests with multiple line items.
**Priority:** Highest
**Story Points:** 8
**Blocked By:** STORY-1
**Acceptance Criteria:**
- [ ] Requester can create a DRAFT request with title, note, and ≥1 line item
- [ ] Line item totals and request total are calculated server-side
- [ ] Requester can edit a DRAFT (add/remove/update line items)
- [ ] Requester can submit a DRAFT → status becomes SUBMITTED
- [ ] Line items are locked after submission
- [ ] Requester can cancel a SUBMITTED request (pre-approval) → status CANCELLED
- [ ] "My Requests" list shows all own requests with status badges

#### TASK-2.1: Define Request and LineItem models

**Summary:** Add `Request` and `LineItem` models to Prisma schema and run migration.
**Priority:** Highest
**Story Points:** 1
**Blocked By:** TASK-1.2

##### SUB-TASK-2.1.1: Add `Request` model to `schema.prisma`
**Summary:** Fields per ER-DIAGRAM.md: `id`, `requester_id` (FK), `title`, `note`, `status` (default DRAFT), `total_amount`, approval FKs, `rejection_reason`, timestamps. Add relations to `User` and `LineItem`.
**Priority:** Highest

##### SUB-TASK-2.1.2: Add `LineItem` model to `schema.prisma`
**Summary:** Fields: `id`, `request_id` (FK), `description`, `category` (enum), `quantity`, `unit_price`, `total_price`, `created_at`.
**Priority:** Highest

##### SUB-TASK-2.1.3: Run migration
**Summary:** `npx prisma migrate dev --name add-request-lineitem`
**Priority:** Highest

---

#### TASK-2.2: Build Request CRUD API (Draft)

**Summary:** Implement API endpoints for creating and editing draft requests with line items.
**Priority:** Highest
**Story Points:** 3
**Blocked By:** TASK-2.1, TASK-1.3

##### SUB-TASK-2.2.1: `POST /api/requests` — Create draft request
**Summary:** Accept `{ title, note, lineItems: [{ description, category, quantity, unit_price }] }`. Calculate `total_price` and `total_amount` server-side. Set status = DRAFT. Write AuditLog (CREATE). Return created request with line items.
**Priority:** Highest

##### SUB-TASK-2.2.2: `PUT /api/requests/:id` — Update draft request
**Summary:** Only allowed if status = DRAFT and requester = current user. Accept updated title, note, and line items (full replace). Recalculate totals. Return updated request.
**Priority:** Highest

##### SUB-TASK-2.2.3: `GET /api/requests` — List own requests
**Summary:** Return all requests where `requester_id = current user`, ordered by `created_at DESC`. Include status and total_amount. Support optional `?status=` filter.
**Priority:** High

##### SUB-TASK-2.2.4: `GET /api/requests/:id` — Get request detail
**Summary:** Return full request with line items and audit log entries. Only accessible by requester, their manager, Finance, or Admin.
**Priority:** High

---

#### TASK-2.3: Build Submit and Cancel API

**Summary:** Implement state transition endpoints for submitting and cancelling requests.
**Priority:** Highest
**Story Points:** 2
**Blocked By:** TASK-2.2

##### SUB-TASK-2.3.1: `POST /api/requests/:id/submit` — Submit draft
**Summary:** Validate: status = DRAFT, requester = current user, ≥1 line item. If requester.role = MANAGER, set status = PENDING_FINANCE (skip manager approval, ADR-004). Otherwise set status = SUBMITTED. Write AuditLog (SUBMIT). Log notification (console).
**Priority:** Highest

##### SUB-TASK-2.3.2: `POST /api/requests/:id/cancel` — Cancel request
**Summary:** Validate: status IN (DRAFT, SUBMITTED), requester = current user. Set status = CANCELLED. Write AuditLog (CANCEL).
**Priority:** High

---

#### TASK-2.4: Build Request Form UI

**Summary:** Create the request creation/editing form with dynamic line items.
**Priority:** Highest
**Story Points:** 3
**Blocked By:** TASK-2.2

##### SUB-TASK-2.4.1: Create RequestForm component
**Summary:** Build `src/components/RequestForm.tsx` with: title input, note textarea, dynamic line item rows (description, category dropdown, quantity, unit_price). "Add Line" button. Auto-display calculated totals (read-only). Save Draft / Submit buttons.
**Priority:** Highest

##### SUB-TASK-2.4.2: Create New Request page
**Summary:** Build `src/app/dashboard/requests/new/page.tsx` using RequestForm. On save → POST /api/requests. On submit → POST then POST /submit. Redirect to My Requests.
**Priority:** Highest

##### SUB-TASK-2.4.3: Create Edit Request page
**Summary:** Build `src/app/dashboard/requests/[id]/edit/page.tsx`. Load existing request via GET. Pre-fill form. Only accessible if status = DRAFT. Save → PUT.
**Priority:** High

---

#### TASK-2.5: Build My Requests list UI

**Summary:** Create the requester's dashboard showing all their requests with status badges and actions.
**Priority:** High
**Story Points:** 1
**Blocked By:** TASK-2.2

##### SUB-TASK-2.5.1: Create MyRequests page
**Summary:** Build `src/app/dashboard/requests/page.tsx`. Fetch GET /api/requests. Display table: ID, Title, Total, Status (color-coded badge), Created date. Actions: Edit (DRAFT only), Submit (DRAFT only), Cancel (DRAFT/SUBMITTED), View.
**Priority:** High

##### SUB-TASK-2.5.2: Create Request Detail view
**Summary:** Build `src/app/dashboard/requests/[id]/page.tsx`. Show title, note, line items table, totals, status timeline, and audit log history.
**Priority:** Medium

---

### STORY-3: Manager Approval Workflow

**Summary:** Allow a Manager to view pending requests from their team and approve or reject them with a mandatory reason on rejection.
**Priority:** Highest
**Story Points:** 5
**Blocked By:** STORY-2
**Acceptance Criteria:**
- [ ] Manager sees only their team's SUBMITTED requests
- [ ] Manager can approve → status becomes MGR_APPROVED (or PENDING_FINANCE if > threshold)
- [ ] Manager can reject with mandatory reason → status REJECTED
- [ ] Manager CANNOT approve their own request (self-approval guard)
- [ ] All actions logged in AuditLog

#### TASK-3.1: Build Manager approval API

**Summary:** Implement endpoints for listing pending requests and approving/rejecting them.
**Priority:** Highest
**Story Points:** 2
**Blocked By:** TASK-2.3

##### SUB-TASK-3.1.1: `GET /api/requests/pending-approval` — Manager queue
**Summary:** Return requests where status = SUBMITTED and requester.manager_id = current user. Include requester name, title, total_amount, category breakdown.
**Priority:** Highest

##### SUB-TASK-3.1.2: `POST /api/requests/:id/approve` — Manager approve
**Summary:** Validate: status = SUBMITTED, current user is requester's manager, current user ≠ requester (self-approval guard). Read threshold from Setting table. If total_amount > threshold → status = PENDING_FINANCE. Else → status = FIN_APPROVED. Set `approved_by_manager` and `manager_approved_at`. Write AuditLog (APPROVE).
**Priority:** Highest

##### SUB-TASK-3.1.3: `POST /api/requests/:id/reject` — Manager reject
**Summary:** Validate: status = SUBMITTED, current user is requester's manager. Require `reason` in body (400 if missing). Set status = REJECTED, `rejection_reason = reason`. Write AuditLog (REJECT, details = reason).
**Priority:** Highest

---

#### TASK-3.2: Implement self-approval guard

**Summary:** Enforce the rule that a Manager cannot approve a request where they are the Requester.
**Priority:** Highest
**Story Points:** 1
**Blocked By:** TASK-3.1

##### SUB-TASK-3.2.1: Add self-approval check to approve endpoint
**Summary:** In `POST /api/requests/:id/approve`, if `request.requester_id === current_user.id`, return 403 with message "Self-approval is not permitted. Request will be routed to Finance."
**Priority:** Highest

##### SUB-TASK-3.2.2: Add auto-skip logic at submission
**Summary:** In `POST /api/requests/:id/submit`, if requester.role = MANAGER, set status = PENDING_FINANCE directly (skip SUBMITTED). Write AuditLog with details "Manager self-request: skipped to Finance".
**Priority:** Highest

##### SUB-TASK-3.2.3: Unit test for self-approval scenarios
**Summary:** Test: (a) Manager submits own request → status = PENDING_FINANCE. (b) Manager tries to approve own request via API → 403. (c) Manager approves team member's request → success.
**Priority:** High

---

#### TASK-3.3: Build Manager Dashboard UI

**Summary:** Create the manager's approval dashboard with approve/reject actions.
**Priority:** High
**Story Points:** 2
**Blocked By:** TASK-3.1

##### SUB-TASK-3.3.1: Create PendingApprovals page
**Summary:** Build `src/app/dashboard/approvals/page.tsx`. Fetch GET /api/requests/pending-approval. Display table: Requester, Title, Total, Category, Submitted date. Click row → detail view.
**Priority:** High

##### SUB-TASK-3.3.2: Create Approval detail view with actions
**Summary:** Build `src/app/dashboard/approvals/[id]/page.tsx`. Show full request detail. Approve button (green). Reject button (red) → opens modal with mandatory reason textarea. On action → POST approve/reject → redirect back to queue.
**Priority:** High

##### SUB-TASK-3.3.3: Add notification badge for pending count
**Summary:** In the dashboard layout, show a badge on "Pending Approvals" nav link with the count of pending requests. Poll or fetch on layout load.
**Priority:** Low

---

### STORY-4: Finance Approval & Settlement

**Summary:** Enable the Finance Officer to perform secondary approval on high-value requests, mark approved requests as Paid, and export a CSV for the payment run.
**Priority:** Highest
**Story Points:** 5
**Blocked By:** STORY-3
**Acceptance Criteria:**
- [ ] Finance sees PENDING_FINANCE requests (amount > threshold or manager self-requests)
- [ ] Finance can approve → status FIN_APPROVED
- [ ] Finance can reject with mandatory reason → status REJECTED
- [ ] Finance can mark FIN_APPROVED requests as PAID
- [ ] CSV export includes all FIN_APPROVED requests with required columns
- [ ] PAID status is terminal — no further edits

#### TASK-4.1: Build Finance approval API

**Summary:** Implement endpoints for the Finance queue, approval, and rejection.
**Priority:** Highest
**Story Points:** 2
**Blocked By:** TASK-3.1

##### SUB-TASK-4.1.1: `GET /api/requests/pending-finance` — Finance queue
**Summary:** Return requests where status = PENDING_FINANCE. Include requester name, manager name, title, total_amount, category breakdown, manager approval date.
**Priority:** Highest

##### SUB-TASK-4.1.2: `POST /api/requests/:id/finance-approve` — Finance approve
**Summary:** Validate: status = PENDING_FINANCE, current user role = FINANCE. Set status = FIN_APPROVED, `approved_by_finance`, `finance_approved_at`. Write AuditLog (APPROVE, details = "Finance approval").
**Priority:** Highest

##### SUB-TASK-4.1.3: `POST /api/requests/:id/finance-reject` — Finance reject
**Summary:** Validate: status = PENDING_FINANCE, role = FINANCE. Require `reason`. Set status = REJECTED, `rejection_reason`. Write AuditLog (REJECT).
**Priority:** High

---

#### TASK-4.2: Build Payment settlement API

**Summary:** Implement the "Mark as Paid" endpoint.
**Priority:** Highest
**Story Points:** 1
**Blocked By:** TASK-4.1

##### SUB-TASK-4.2.1: `POST /api/requests/:id/pay` — Mark as Paid
**Summary:** Validate: status = FIN_APPROVED, role = FINANCE. Set status = PAID, `paid_by`, `paid_at`. Write AuditLog (PAY). This is a terminal state — no further transitions allowed.
**Priority:** Highest

##### SUB-TASK-4.2.2: Enforce terminal state on PAID
**Summary:** Add guard in all state-transition endpoints: if current status = PAID, return 400 "Request is already settled and cannot be modified."
**Priority:** High

---

#### TASK-4.3: Build CSV export endpoint

**Summary:** Implement `GET /api/requests/export-csv` for the Finance payment run.
**Priority:** High
**Story Points:** 1
**Blocked By:** TASK-4.1

##### SUB-TASK-4.3.1: Implement CSV generation logic
**Summary:** Query all requests with status = FIN_APPROVED. Generate CSV with columns: Request ID, Requester Name, Title, Total Amount (THB), Category Breakdown, Manager Approved Date, Finance Approved Date. Use a lightweight CSV serializer (no external lib needed — template string).
**Priority:** High

##### SUB-TASK-4.3.2: Create `GET /api/requests/export-csv` route
**Summary:** Set response headers: `Content-Type: text/csv`, `Content-Disposition: attachment; filename="disbursement-export-YYYY-MM-DD.csv"`. Return CSV body. Restrict to FINANCE and ADMIN roles.
**Priority:** High

---

#### TASK-4.4: Build Finance Dashboard UI

**Summary:** Create the Finance officer's dashboard with approval, settlement, and export actions.
**Priority:** High
**Story Points:** 2
**Blocked By:** TASK-4.1, TASK-4.2, TASK-4.3

##### SUB-TASK-4.4.1: Create Finance Queue page
**Summary:** Build `src/app/dashboard/finance/page.tsx`. Two tabs: "Pending Finance Approval" (PENDING_FINANCE) and "Ready to Pay" (FIN_APPROVED). Tables with relevant columns.
**Priority:** High

##### SUB-TASK-4.4.2: Create Finance detail view with actions
**Summary:** Build `src/app/dashboard/finance/[id]/page.tsx`. Show full request + audit history. For PENDING_FINANCE: Approve / Reject buttons. For FIN_APPROVED: "Mark as Paid" button (with confirmation dialog).
**Priority:** High

##### SUB-TASK-4.4.3: Add "Download CSV" button
**Summary:** On the "Ready to Pay" tab, add a "Download CSV" button that triggers `GET /api/requests/export-csv` and initiates browser download.
**Priority:** Medium

---

### STORY-5: Audit Trail & Administration

**Summary:** Implement the append-only audit log, admin user management, and configurable approval threshold.
**Priority:** High
**Story Points:** 5
**Blocked By:** STORY-2 (for audit log); STORY-4 (for admin UI)
**Acceptance Criteria:**
- [ ] Every state-changing action writes an AuditLog row
- [ ] AuditLog table has no UPDATE/DELETE operations in any API route
- [ ] Request detail page shows full audit history
- [ ] Admin can create/edit/deactivate users and assign roles/managers
- [ ] Admin can update the approval threshold at runtime
- [ ] Threshold change is logged in AuditLog

#### TASK-5.1: Define AuditLog and Setting models

**Summary:** Add `AuditLog` and `Setting` models to Prisma schema.
**Priority:** High
**Story Points:** 1
**Blocked By:** TASK-2.1

##### SUB-TASK-5.1.1: Add `AuditLog` model to `schema.prisma`
**Summary:** Fields: `id`, `request_id` (FK), `user_id` (FK), `action` (enum), `details` (nullable), `timestamp`. Add indexes on `request_id`, `user_id`, `timestamp`.
**Priority:** High

##### SUB-TASK-5.1.2: Add `Setting` model to `schema.prisma`
**Summary:** Fields: `key` (PK), `value`, `description`, `updated_at`, `updated_by` (FK). Seed with `APPROVAL_THRESHOLD = 10000`.
**Priority:** High

##### SUB-TASK-5.1.3: Run migration
**Summary:** `npx prisma migrate dev --name add-audit-setting`
**Priority:** High

---

#### TASK-5.2: Implement AuditLog write helper

**Summary:** Create a reusable function that writes audit log entries, and integrate it into all existing state-transition endpoints.
**Priority:** High
**Story Points:** 2
**Blocked By:** TASK-5.1

##### SUB-TASK-5.2.1: Create `src/lib/audit.ts`
**Summary:** Export `writeAuditLog(prisma, { requestId, userId, action, details? })`. Creates one AuditLog row. Timestamp is server-generated.
**Priority:** High

##### SUB-TASK-5.2.2: Integrate audit logging into all endpoints
**Summary:** Add `writeAuditLog()` calls to: create request, submit, cancel, manager approve, manager reject, finance approve, finance reject, mark paid. Verify each action produces exactly one log row.
**Priority:** High

##### SUB-TASK-5.2.3: `GET /api/requests/:id/audit` — Fetch audit history
**Summary:** Return all AuditLog entries for a request, ordered by timestamp ASC. Include user display_name and role. Accessible by requester, their manager, Finance, Admin.
**Priority:** Medium

---

#### TASK-5.3: Build Admin user management API

**Summary:** Implement CRUD endpoints for user administration.
**Priority:** Medium
**Story Points:** 2
**Blocked By:** TASK-1.3

##### SUB-TASK-5.3.1: `GET /api/admin/users` — List all users
**Summary:** Return all users (including inactive). Include role, manager name, is_active. Restrict to ADMIN role.
**Priority:** Medium

##### SUB-TASK-5.3.2: `POST /api/admin/users` — Create user
**Summary:** Accept `{ username, password, display_name, role, manager_id }`. Hash password. Validate username uniqueness. Restrict to ADMIN.
**Priority:** Medium

##### SUB-TASK-5.3.3: `PUT /api/admin/users/:id` — Update user
**Summary:** Update display_name, role, manager_id, is_active. Do NOT allow password change via this endpoint. Restrict to ADMIN.
**Priority:** Medium

##### SUB-TASK-5.3.4: `PUT /api/admin/settings` — Update threshold
**Summary:** Accept `{ key: "APPROVAL_THRESHOLD", value: "<number>" }`. Validate value is a positive number. Update Setting table. Write AuditLog (SETTING_CHANGE, details = "Threshold: old → new"). Restrict to ADMIN.
**Priority:** High

---

#### TASK-5.4: Build Admin UI

**Summary:** Create the admin panel for user management, settings, and audit log viewing.
**Priority:** Medium
**Story Points:** 2
**Blocked By:** TASK-5.2, TASK-5.3

##### SUB-TASK-5.4.1: Create User Management page
**Summary:** Build `src/app/dashboard/admin/users/page.tsx`. Table of users with Edit/Deactivate actions. "Add User" button → modal form. Role dropdown, Manager dropdown.
**Priority:** Medium

##### SUB-TASK-5.4.2: Create Settings page
**Summary:** Build `src/app/dashboard/admin/settings/page.tsx`. Display current threshold. Input field to update. Save button → PUT /api/admin/settings. Show success/error toast.
**Priority:** Medium

##### SUB-TASK-5.4.3: Create Audit Log viewer
**Summary:** Build `src/app/dashboard/admin/audit/page.tsx`. Table: Timestamp, User, Action, Request ID, Details. Filters: date range, user, action type. Paginated.
**Priority:** Low

---

### STORY-6: Testing & Quality Assurance

**Summary:** Write unit, integration, and E2E tests to verify the approval workflow, threshold logic, and audit trail integrity.
**Priority:** High
**Story Points:** 5
**Blocked By:** STORY-4, STORY-5
**Acceptance Criteria:**
- [ ] Unit tests cover threshold evaluation and total calculation
- [ ] Integration tests cover full state machine (Draft → Paid)
- [ ] E2E test covers the "happy path" submission and approval
- [ ] Self-approval guard is tested
- [ ] Audit log append-only constraint is verified

#### TASK-6.1: Unit tests for business logic

**Summary:** Test threshold evaluation, total calculation, and self-approval guard in isolation.
**Priority:** High
**Story Points:** 2
**Blocked By:** TASK-3.2, TASK-4.1

##### SUB-TASK-6.1.1: Test total calculation
**Summary:** Test: line item `total_price = qty × unit_price`. Request `total_amount = Σ total_price`. Edge cases: qty=0 (reject), negative price (reject), empty line items (reject on submit).
**Priority:** High

##### SUB-TASK-6.1.2: Test threshold evaluation
**Summary:** Test: amount = 10,000 → FIN_APPROVED (at threshold, no Finance needed). amount = 10,001 → PENDING_FINANCE. amount = 9,999 → FIN_APPROVED. Threshold changed to 5,000 → amount 7,000 → PENDING_FINANCE.
**Priority:** High

##### SUB-TASK-6.1.3: Test self-approval guard
**Summary:** Test: Manager submits own request → status = PENDING_FINANCE. Manager calls approve on own request → 403. Manager approves team member's request → 200.
**Priority:** High

---

#### TASK-6.2: Integration tests for API workflows

**Summary:** Test full request lifecycle through the API layer.
**Priority:** High
**Story Points:** 2
**Blocked By:** TASK-6.1

##### SUB-TASK-6.2.1: Test happy path (≤ threshold)
**Summary:** Login as alice → create draft → add items → submit → login as bob → approve → verify status = FIN_APPROVED → login as carol → mark paid → verify status = PAID → verify 4 audit log entries.
**Priority:** High

##### SUB-TASK-6.2.2: Test happy path (> threshold)
**Summary:** Same as above but with amount > 10,000. After bob approves → verify status = PENDING_FINANCE → carol approves → FIN_APPROVED → carol marks paid → PAID.
**Priority:** High

##### SUB-TASK-6.2.3: Test rejection flow
**Summary:** Alice submits → Bob rejects with reason → verify status = REJECTED, rejection_reason set, audit log has REJECT entry with reason.
**Priority:** High

##### SUB-TASK-6.2.4: Test cancel flow
**Summary:** Alice creates draft → submits → cancels → verify CANCELLED. Alice creates draft → submits → Bob approves → Alice tries to cancel → 400.
**Priority:** Medium

##### SUB-TASK-6.2.5: Test CSV export
**Summary:** Create 2 FIN_APPROVED requests → GET /api/requests/export-csv → verify CSV contains both rows with correct columns → verify PAID requests are excluded.
**Priority:** Medium

---

#### TASK-6.3: E2E test with Playwright

**Summary:** Write a Playwright test that exercises the full happy path through the browser UI.
**Priority:** Medium
**Story Points:** 1
**Blocked By:** TASK-6.2

##### SUB-TASK-6.3.1: Install and configure Playwright
**Summary:** `npm install -D @playwright/test && npx playwright install chromium`. Create `playwright.config.ts` with baseURL `http://localhost:3000`.
**Priority:** Medium

##### SUB-TASK-6.3.2: Write happy path E2E test
**Summary:** Test: Login as alice → Navigate to New Request → Fill form with 2 line items → Submit → Logout → Login as bob → Navigate to Approvals → Click request → Approve → Logout → Login as carol → Navigate to Finance → Mark as Paid → Verify status shows PAID.
**Priority:** Medium

---

## Summary Table

| ID | Title | Type | Points | Blocked By |
|---|---|---|---|---|
| EPIC-1 | Disbursement System — Pilot | Epic | — | — |
| STORY-1 | Project Setup & Authentication | Story | 5 | — |
| STORY-2 | Request Lifecycle (Requester) | Story | 8 | STORY-1 |
| STORY-3 | Manager Approval Workflow | Story | 5 | STORY-2 |
| STORY-4 | Finance Approval & Settlement | Story | 5 | STORY-3 |
| STORY-5 | Audit Trail & Administration | Story | 5 | STORY-2, STORY-4 |
| STORY-6 | Testing & Quality Assurance | Story | 5 | STORY-4, STORY-5 |
| **Total** | | | **33** | |

## Suggested Sprint Plan

| Sprint | Stories | Points | Focus |
|---|---|---|---|
| **Sprint 1** | STORY-1, STORY-2 | 13 | Foundation + Requester can submit |
| **Sprint 2** | STORY-3, STORY-4 | 10 | Full approval flow + payment |
| **Sprint 3** | STORY-5, STORY-6 | 10 | Audit, Admin, QA |

---

## Import Notes

- **For JIRA Cloud:** Use the "Bulk Import" CSV feature. Map EPIC-1 as the Epic Link for all stories. Each STORY/TASK/SUB-TASK becomes a JIRA issue with the appropriate issue type.
- **For GitHub Issues:** Use `gh issue create` per item, or use the `.scratch/disbursement-system/issues/` files already created.
- **Blocked By:** Map to JIRA "is blocked by" links or GitHub task list checkboxes.
- **Labels:** Apply `disbursement-pilot` to all issues. Add `ready-for-agent` to all TASK-level items.
