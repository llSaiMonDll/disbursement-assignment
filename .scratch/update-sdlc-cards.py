#!/usr/bin/env python3
"""Update all SDLC Phase Story cards on JIRA — embed full to-do checklists into each card description."""
import json, os, sys, time, base64, urllib.request, urllib.error

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

EMAIL = "zerotwotv@gmail.com"
TOKEN = os.environ.get("JIRA_API_TOKEN", "")
BASE = "https://zerotwotv.atlassian.net/rest/api/3"
PROJECT = "KAN"

if not TOKEN:
    print("ERROR: JIRA_API_TOKEN env var not set")
    sys.exit(1)

auth = base64.b64encode(f"{EMAIL}:{TOKEN}".encode()).decode()

def api(method, path, data=None):
    url = f"{BASE}{path}"
    headers = {
        "Authorization": f"Basic {auth}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
    body = json.dumps(data).encode() if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req) as resp:
                raw = resp.read().decode()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            err = e.read().decode()
            if e.code == 429:
                wait = int(e.headers.get("Retry-After", 5))
                print(f"  Rate limited - waiting {wait}s...")
                time.sleep(wait)
                continue
            print(f"  HTTP {e.code}: {err[:300]}")
            return None
        except Exception as e:
            print(f"  {e}")
            if attempt < 2:
                time.sleep(2)
    return None

# ── ADF helpers ──────────────────────────────────────────────
def para(text, bold=False, italic=False):
    t = {"type": "text", "text": text}
    marks = []
    if bold: marks.append({"type": "strong"})
    if italic: marks.append({"type": "em"})
    if marks: t["marks"] = marks
    return {"type": "paragraph", "content": [t]}

def heading(text, level=3):
    return {"type": "heading", "attrs": {"level": level}, "content": [{"type": "text", "text": text}]}

def bullets(items):
    return {"type": "bulletList", "content": [
        {"type": "listItem", "content": [para(i)]} for i in items
    ]}

def checklist(items):
    return {"type": "bulletList", "content": [
        {"type": "listItem", "content": [para(f"[ ] {i}")]} for i in items
    ]}

def checked_list(items):
    return {"type": "bulletList", "content": [
        {"type": "listItem", "content": [para(f"[x] {i}")]} for i in items
    ]}

def doc(*blocks):
    return {"type": "doc", "version": 1, "content": list(blocks)}

def hr():
    return {"type": "rule"}

# ── Phase data with full to-do lists ────────────────────────

PHASES = [
    {
        "key": "KAN-32",
        "done": True,
        "desc": doc(
            para("[DONE] Phase 0: Project Initiation", bold=True),
            para("Define the project, identify stakeholders, and set boundaries."),
            hr(),
            heading("Project Context"),
            bullets([
                "Trigger: Carol (Finance) emailed raw meeting notes requesting a spec",
                "Stakeholders: Carol (Finance/Owner), Bob (Ops/Manager), Dave (IT/Audit), Alice's team (End users)",
                "Problem: Paper + LINE reimbursement is slow (days), loses documents, has no audit trail",
                "Objective: Digitize the request-to-pay workflow for internal employees",
            ]),
            hr(),
            heading("To-Do List"),
            heading("P0-1: Identify stakeholders and define problem statement"),
            checked_list([
                "Identify all stakeholders (Carol, Bob, Dave, Alice's team)",
                "Write problem statement",
                "Define project objective",
            ]),
            heading("P0-2: Set scope boundaries and out-of-scope list"),
            checked_list([
                "Define in-scope: full lifecycle submit -> approve -> pay",
                "Define out-of-scope: USD, mobile app, SSO, bank API, OCR",
                "Document success criteria",
            ]),
            heading("P0-3: Create JIRA project and board"),
            checked_list([
                "Create KAN project on Atlassian Cloud",
                "Configure Kanban board",
                "Set up issue types (Epic, Story, Subtask)",
            ]),
            heading("P0-4: Collect raw meeting notes"),
            checked_list([
                "Receive raw notes from Carol via email",
                "Store in assignments-materials/meeting-notes/meeting-note-raw.md",
            ]),
            hr(),
            heading("Success Criteria"),
            bullets([
                "Team stops using paper",
                "Approval time drops from days to hours",
                "Year-end audit is traceable",
            ]),
        ),
    },
    {
        "key": "KAN-37",
        "done": True,
        "desc": doc(
            para("[DONE] Phase 1: Requirements Engineering", bold=True),
            para("Transform messy raw notes into structured, unambiguous requirements."),
            hr(),
            heading("To-Do List"),
            heading("P1-1: Grill requirements from raw meeting notes"),
            checked_list([
                "Run grill-with-docs skill against raw notes",
                "Resolve ambiguities and identify gaps",
                "Flag assumptions for stakeholder confirmation",
            ]),
            heading("P1-2: Create CONTEXT.md domain glossary"),
            checked_list([
                "Define 12 canonical domain terms with definitions",
                "Add _Avoid_ lists for each term",
                "Establish ubiquitous language for the team",
            ]),
            heading("P1-3: Write SRS.md (Functional + Non-Functional Requirements)"),
            checked_list([
                "FR-01: Request Management (Requester) - 8 requirements",
                "FR-02: Manager Approval - 5 requirements",
                "FR-03: Finance Approval & Settlement - 6 requirements",
                "FR-04: Audit Trail - 4 requirements",
                "FR-05: Administration - 4 requirements",
                "FR-06: Authentication - 4 requirements",
                "FR-07: Notifications - 2 requirements",
                "NFR-01 to NFR-08: Usability, Performance, Auditability, Security, Data Integrity, Availability, Portability, Simplicity",
            ]),
            heading("P1-4: Define Request State Machine and Acceptance Criteria"),
            checked_list([
                "Document state machine: DRAFT -> SUBMITTED -> MGR_APPROVED -> PENDING_FINANCE -> FIN_APPROVED -> PAID (+ REJECTED, CANCELLED)",
                "Write 8 acceptance criteria scenarios",
                "Document 5 flagged ambiguities with resolutions",
            ]),
            hr(),
            heading("Key Decisions"),
            bullets([
                "Self-approval prohibited -> skip to Finance (ADR-004)",
                "Post-payment errors -> new Adjustment Request (no un-pay)",
                "THB only for pilot (ADR-006)",
                "Notifications = in-app badge + console log",
                "Categories = fixed enum (TRAVEL, EQUIPMENT, ENTERTAINMENT, MISC)",
            ]),
            hr(),
            heading("Deliverables"),
            bullets([
                "CONTEXT.md - Domain Glossary (12 canonical terms)",
                "docs/SRS.md - Full SRS (7 FR groups, 8 NFRs, State Machine, Acceptance Criteria)",
            ]),
            hr(),
            heading("Gate Review: Requirements Sign-off"),
            checklist([
                "Carol confirms FR-01 to FR-07 are complete",
                "Bob confirms approval workflow matches his expectation",
                "Dave confirms audit trail requirements (FR-04) satisfy year-end audit",
                "All 5 flagged assumptions (SRS 2.5) confirmed or corrected",
            ]),
        ),
    },
    {
        "key": "KAN-42",
        "done": True,
        "desc": doc(
            para("[DONE] Phase 2: System Design", bold=True),
            para("Translate requirements into an implementable technical blueprint."),
            hr(),
            heading("To-Do List"),
            heading("P2-1: Write Architecture Decision Records (ADRs)"),
            checked_list([
                "ADR-001: Next.js + Prisma + SQLite stack",
                "ADR-002: Simple JWT auth, no SSO",
                "ADR-003: Configurable approval threshold (Setting table)",
                "ADR-004: Self-approval prohibition -> skip to Finance",
                "ADR-005: Append-only AuditLog table",
                "ADR-006: THB-only currency (USD parked)",
                "ADR-007: Local Markdown issue tracker (interim)",
            ]),
            heading("P2-2: Design ER Diagram and Data Dictionary"),
            checked_list([
                "Draw Mermaid ER diagram (USER, REQUEST, LINE_ITEM, AUDIT_LOG, SETTING)",
                "Write full data dictionary with types and constraints",
                "Document business rules per table",
                "Define seed data (4 users, APPROVAL_THRESHOLD=10000)",
                "Recommend 6 indexes",
            ]),
            heading("P2-3: Design API endpoints (19 routes)"),
            checked_list([
                "Auth: POST /api/auth/login",
                "Requests: GET/POST /api/requests, GET/PUT /api/requests/:id",
                "Requester actions: POST submit, POST cancel",
                "Manager actions: GET pending-approval, POST approve, POST reject",
                "Finance actions: GET pending-finance, POST finance-approve, POST finance-reject, POST pay, GET export-csv",
                "Admin: GET/POST /api/admin/users, PUT /api/admin/users/:id, PUT /api/admin/settings",
                "Audit: GET /api/requests/:id/audit",
            ]),
            heading("P2-4: Design UI page map (12 pages)"),
            checked_list([
                "/login - Public login form",
                "/dashboard - Role-based sidebar layout",
                "/dashboard/requests - My Requests list",
                "/dashboard/requests/new - New request form",
                "/dashboard/requests/[id] - Request detail + audit trail",
                "/dashboard/requests/[id]/edit - Edit draft",
                "/dashboard/approvals - Manager pending queue",
                "/dashboard/approvals/[id] - Approve/Reject",
                "/dashboard/finance - Finance 2 tabs (Pending / Ready to Pay)",
                "/dashboard/finance/[id] - Finance actions (Approve/Reject/Mark Paid)",
                "/dashboard/admin/users - User management",
                "/dashboard/admin/settings - Threshold config",
            ]),
            hr(),
            heading("Deliverables"),
            bullets([
                "docs/ADR.md - 7 Architecture Decision Records",
                "docs/ER-DIAGRAM.md - ER Diagram + Data Dictionary (5 tables)",
                "docs/SDLC-PLAN.md - API Design (19 endpoints) + UI Page Map (12 pages)",
            ]),
            hr(),
            heading("Gate Review: Design Sign-off"),
            checklist([
                "Dave confirms tech stack is acceptable for IT",
                "Carol confirms UI page map covers her workflow",
                "API design covers all FR-01 to FR-07 endpoints",
                "Data model supports all SRS requirements",
            ]),
        ),
    },
    {
        "key": "KAN-47",
        "done": False,
        "desc": doc(
            para("[NEXT] Phase 3: Implementation (3 Sprints)", bold=True),
            para("Build the system in vertical slices, each demoable at the end of the sprint."),
            para("Total: 33 story points across 6 Stories and 20 Tasks.", italic=True),
            hr(),
            heading("To-Do List"),
            heading("Sprint 1: Foundation + Requester Workflow (Week 2) - 13 pts"),
            para("Sprint Goal: A Requester can log in, create a multi-line-item request, save as draft, and submit it.", italic=True),
            checklist([
                "Mon: TASK-1.1 Scaffold Next.js + TypeScript + Tailwind (KAN-4)",
                "Mon: TASK-1.2 Set up Prisma ORM with SQLite + User model + seed 4 users (KAN-5)",
                "Tue: TASK-1.3 Implement JWT auth API - login, middleware, requireRole RBAC (KAN-6)",
                "Tue: TASK-1.4 Build Login page + useAuth hook + route protection (KAN-7)",
                "Wed: TASK-2.1 Define Request + LineItem models + migration (KAN-9)",
                "Wed: TASK-2.2 Build Request CRUD API - create/edit/list/detail with server-calculated totals (KAN-10)",
                "Thu: TASK-2.3 Build Submit + Cancel API with state validation (KAN-11)",
                "Thu: TASK-2.4 Build Request Form UI - dynamic line items, category dropdown, auto-totals (KAN-12)",
                "Fri: TASK-2.5 Build My Requests list + Request Detail view with status badges (KAN-13)",
                "Fri: Sprint Review + Demo",
            ]),
            heading("Definition of Done - Sprint 1"),
            checklist([
                "npm run dev starts the app",
                "Can log in as alice/password123",
                "Can create a draft with 3 line items, totals auto-calculated",
                "Can submit the draft -> status shows SUBMITTED",
                "Can cancel a submitted request -> CANCELLED",
                "My Requests page shows all requests with status badges",
            ]),
            hr(),
            heading("Sprint 2: Approval Flow (Week 3) - 10 pts"),
            para("Sprint Goal: Full approval chain works - Manager approves/rejects, Finance signs off on high-value, marks as Paid, and exports CSV.", italic=True),
            checklist([
                "Mon: TASK-3.1 Build Manager approval API - approve/reject/pending-approval queue (KAN-15)",
                "Mon: TASK-3.2 Implement self-approval guard + auto-skip logic (KAN-16)",
                "Tue: TASK-3.3 Build Manager Dashboard UI - PendingApprovals table + Approve/Reject modal (KAN-17)",
                "Tue: TASK-4.1 Build Finance approval API - finance-approve/finance-reject/pending-finance (KAN-19)",
                "Wed: TASK-4.2 Build Payment settlement API - mark Paid with terminal state enforcement (KAN-20)",
                "Wed: TASK-4.3 Build CSV export endpoint - FIN_APPROVED requests with required columns (KAN-21)",
                "Thu: TASK-4.4 Build Finance Dashboard UI - 2 tabs (Pending / Ready to Pay) + Download CSV (KAN-22)",
                "Fri: Integration smoke test - full flow Draft -> Paid",
                "Fri: Sprint Review + Demo",
            ]),
            heading("Definition of Done - Sprint 2"),
            checklist([
                "Bob sees Alice's submitted request in his queue",
                "Bob can approve -> if > 10,000 THB goes to Carol; if <= 10,000 goes to Ready to Pay",
                "Bob can reject with a mandatory reason",
                "Bob CANNOT approve his own request (403 error)",
                "Bob's own submission skips directly to Carol (PENDING_FINANCE)",
                "Carol can approve/reject high-value requests",
                "Carol can mark as Paid -> status is terminal",
                "Carol can download CSV of all Ready to Pay requests",
            ]),
            hr(),
            heading("Sprint 3: Audit, Admin & QA (Week 4 Mon-Wed) - 10 pts"),
            para("Sprint Goal: Audit trail is complete, Admin can manage users/settings, and all tests pass.", italic=True),
            checklist([
                "Mon: TASK-5.1 Define AuditLog + Setting models + migration + seed APPROVAL_THRESHOLD=10000 (KAN-24)",
                "Mon: TASK-5.2 Implement AuditLog write helper + integrate into ALL state-transition endpoints (KAN-25)",
                "Mon: TASK-5.3 Build Admin user management API - GET/POST/PUT users + PUT settings (KAN-26)",
                "Tue: TASK-5.4 Build Admin UI - User Management, Settings page, Audit Log viewer (KAN-27)",
                "Tue: TASK-6.1 Unit tests - threshold evaluation, total calculation, self-approval guard (KAN-29)",
                "Wed: TASK-6.2 Integration tests - full lifecycle, rejection, cancel, CSV export (KAN-30)",
                "Wed: TASK-6.3 E2E test with Playwright - happy path alice->bob->carol->PAID (KAN-31)",
                "Wed: Sprint Review + Demo",
            ]),
            heading("Definition of Done - Sprint 3"),
            checklist([
                "Every action (create, submit, approve, reject, cancel, pay) appears in audit log",
                "Audit log is append-only (no UPDATE/DELETE in any route)",
                "Dave can create/edit/deactivate users via Admin panel",
                "Dave can change the approval threshold at runtime",
                "Threshold change is recorded in audit log",
                "All unit tests pass (npm test)",
                "All integration tests pass",
                "E2E happy path passes in Playwright",
            ]),
            hr(),
            heading("Implementation Stories (under this Epic)"),
            bullets([
                "KAN-3 / STORY-1: Project Setup & Authentication - 5 pts - Sprint 1",
                "KAN-8 / STORY-2: Request Lifecycle (Requester) - 8 pts - Sprint 1",
                "KAN-14 / STORY-3: Manager Approval Workflow - 5 pts - Sprint 2",
                "KAN-18 / STORY-4: Finance Approval & Settlement - 5 pts - Sprint 2",
                "KAN-23 / STORY-5: Audit Trail & Administration - 5 pts - Sprint 3",
                "KAN-28 / STORY-6: Testing & Quality Assurance - 5 pts - Sprint 3",
            ]),
        ),
    },
    {
        "key": "KAN-51",
        "done": False,
        "desc": doc(
            para("[PLANNED] Phase 4: Testing & UAT (Week 4 Thu-Fri)", bold=True),
            para("Verify the system meets requirements with real stakeholders before go-live."),
            hr(),
            heading("Test Levels"),
            bullets([
                "Unit Tests: Threshold logic, total calculation, self-approval guard (TASK-6.1 / KAN-29)",
                "Integration Tests: Full API lifecycle Draft->Submit->Approve->Pay (TASK-6.2 / KAN-30)",
                "E2E Tests: Browser-based happy path via Playwright (TASK-6.3 / KAN-31)",
                "UAT: Real users walk through their actual workflow (Carol, Bob, Dave)",
            ]),
            hr(),
            heading("To-Do List: UAT Scenarios"),
            heading("UAT-1 to UAT-3: Requester scenarios (Alice)"),
            checklist([
                "UAT-1: Submit a small request (<= 10k) -> Status = SUBMITTED",
                "UAT-2: Approve small request (Bob) -> Status = FIN_APPROVED (skips Finance)",
                "UAT-3: Submit a large request (> 10k) -> Status = SUBMITTED",
            ]),
            heading("UAT-4 to UAT-6: Approval scenarios (Bob + Carol)"),
            checklist([
                "UAT-4: Approve large request (Bob) -> Status = PENDING_FINANCE",
                "UAT-5: Finance approve + pay (Carol) -> Status = PAID",
                "UAT-6: Reject with reason (Bob) -> Status = REJECTED, reason visible",
            ]),
            heading("UAT-7 to UAT-9: Cancel, self-approval, CSV"),
            checklist([
                "UAT-7: Cancel before approval (Alice) -> Status = CANCELLED",
                "UAT-8: Self-approval blocked (Bob) -> Skips to Finance automatically",
                "UAT-9: CSV export (Carol) -> CSV has correct columns + data",
            ]),
            heading("UAT-10 to UAT-11: Admin scenarios (Dave)"),
            checklist([
                "UAT-10: Audit trail complete (Dave) -> All actions visible with timestamps",
                "UAT-11: Change threshold (Dave) -> New requests > 5000 go to Finance",
            ]),
            heading("UAT Sign-off and bug triage"),
            checklist([
                "Carol signs off: Finance workflow works correctly",
                "Bob signs off: Approval workflow works correctly",
                "Dave signs off: Audit trail satisfies year-end audit requirements",
                "Triage and fix all critical bugs before go-live",
            ]),
        ),
    },
    {
        "key": "KAN-57",
        "done": False,
        "desc": doc(
            para("[PLANNED] Phase 5: Deployment (Week 4 Fri)", bold=True),
            para("Deploy to production environment with zero data loss and a rollback plan."),
            hr(),
            heading("To-Do List"),
            heading("P5-1: Pre-deployment checklist"),
            checklist([
                "All tests pass (unit + integration + E2E)",
                "UAT sign-off from all stakeholders (Carol, Bob, Dave)",
                "No critical/high bugs open",
                ".env configured for production (JWT_SECRET, DATABASE_URL)",
                "Database backup strategy confirmed",
                "Seed production users (real usernames, temp passwords)",
                "Set production APPROVAL_THRESHOLD = 10000",
            ]),
            heading("P5-2: Execute deployment"),
            checklist([
                "Build the app: npm run build",
                "Run database migration: npx prisma migrate deploy",
                "Seed production users: npx prisma db seed",
                "Start production server: npm start",
                "Verify health check: curl http://localhost:3000/api/health",
            ]),
            heading("P5-3: Go-live communication"),
            checklist([
                "Notify all employees: system is live at [URL], login with username, contact Dave for password reset",
                "Notify Carol/Bob: approval queue locations (/dashboard/approvals, /dashboard/finance)",
                "Notify Dave: admin panel at /dashboard/admin, audit logs at /dashboard/admin/audit",
            ]),
            hr(),
            heading("Rollback Plan"),
            bullets([
                "App crashes on startup -> Revert to previous build; restore DB from backup",
                "Data corruption -> Restore SQLite file from pre-deployment backup",
                "Users can't log in -> Check seed script; re-seed if needed",
                "Critical bug post-launch -> Hotfix branch -> deploy; or rollback entirely",
            ]),
        ),
    },
    {
        "key": "KAN-61",
        "done": False,
        "desc": doc(
            para("[PLANNED] Phase 6: Operations & Maintenance (Ongoing)", bold=True),
            para("Keep the system running, collect feedback, and plan enhancements."),
            hr(),
            heading("To-Do List"),
            heading("P6-1: Post-launch monitoring (Week 1-2)"),
            checklist([
                "Daily: Check server logs for errors (Dave)",
                "Daily: Review audit logs for stuck requests (Carol)",
                "Weekly: Collect user feedback via LINE group (Carol)",
                "Weekly: Check for requests stuck in SUBMITTED > 3 days (Dave)",
            ]),
            heading("P6-2: Maintenance routines setup"),
            checklist([
                "Set up daily database backup (cron job)",
                "Document password reset procedure",
                "Document user onboarding/offboarding procedure",
                "Train backup admin (bus factor mitigation for Risk R6)",
            ]),
            heading("P6-3: Pilot review (End of Month 1)"),
            checklist([
                "Measure: Has paper usage stopped? (count paper forms vs online)",
                "Measure: How fast are approvals now? (avg time SUBMITTED -> MGR_APPROVED)",
                "Measure: Are there stuck requests? (count SUBMITTED > 3 days)",
                "Spot-check 10 random requests for complete audit trail",
                "Collect user feedback and bug reports",
                "Present findings to stakeholders",
            ]),
            heading("P6-4: Post-pilot backlog (future enhancements)"),
            checklist([
                "Receipt/attachment upload (High priority)",
                "Real email/LINE notifications (High priority)",
                "Multi-currency USD support (Medium)",
                "SSO/LDAP integration (Medium)",
                "Mobile-responsive improvements (Medium)",
                "Dashboard/analytics - spend by category, month (Medium)",
                "Category management UI CRUD (Low)",
                "Partial approval / line-item rejection (Low)",
                "Cryptographic audit log hash chaining (Low)",
                "Multi-level manager hierarchy (Low)",
            ]),
            hr(),
            heading("Risk Register"),
            bullets([
                "R1: SQLite concurrency under load - Low likelihood / Medium impact - Migrate to PostgreSQL if needed",
                "R2: Users resist change from LINE/paper - Medium / High - Keep UI simple; Carol champions adoption",
                "R3: Self-approval rule is wrong - Low / Medium - Confirm with Carol/Bob before Sprint 2",
                "R4: Threshold change mid-approval confuses - Low / Low - Evaluated at submission time (ADR-003)",
                "R5: No real notifications -> approvers forget - Medium / Medium - In-app badge for pilot",
                "R6: Dave is only Admin (bus factor = 1) - Low / High - Document procedures; train backup",
                "R7: Scope creep during pilot - Medium / Medium - Strict Out-of-Scope list; park to Phase 6 backlog",
            ]),
        ),
    },
]

# ── Main ─────────────────────────────────────────────────────
def main():
    print("=" * 60)
    print("  Updating SDLC Phase cards with full to-do lists")
    print("=" * 60)

    updated = 0
    for phase in PHASES:
        key = phase["key"]
        print(f"\n  Updating {key}...")
        result = api("PUT", f"/issue/{key}", {
            "fields": {
                "description": phase["desc"],
            }
        })
        if result is not None:
            print(f"  OK {key} updated")
            updated += 1
        else:
            print(f"  FAILED {key}")
        time.sleep(0.3)

    print("\n" + "=" * 60)
    print(f"  Done! Updated {updated}/{len(PHASES)} cards")
    print("=" * 60)
    print(f"\n  Board: https://zerotwotv.atlassian.net/jira/software/projects/KAN/boards/2")

if __name__ == "__main__":
    main()
