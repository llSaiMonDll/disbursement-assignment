#!/usr/bin/env python3
"""Push SDLC Phase cards (0-6) to KAN board as Stories under EPIC-1 (KAN-2)."""
import json, os, sys, time, base64, urllib.request, urllib.error

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

EMAIL = "zerotwotv@gmail.com"
TOKEN = os.environ.get("JIRA_API_TOKEN", "")
BASE = "https://zerotwotv.atlassian.net/rest/api/3"
PROJECT = "KAN"
EPIC_KEY = os.environ.get("JIRA_EPIC_KEY", "KAN-2")

if not TOKEN:
    print("ERROR: JIRA_API_TOKEN env var not set")
    sys.exit(1)

auth = base64.b64encode(f"{EMAIL}:{TOKEN}".encode()).decode()
created = {}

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
                print(f"    Rate limited - waiting {wait}s...")
                time.sleep(wait)
                continue
            print(f"    HTTP {e.code}: {err[:300]}")
            return None
        except Exception as e:
            print(f"    {e}")
            if attempt < 2:
                time.sleep(2)
    return None

# ── ADF helpers ──────────────────────────────────────────────
def para(text, bold=False):
    t = {"type": "text", "text": text}
    if bold:
        t["marks"] = [{"type": "strong"}]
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

def status_badge(text):
    return {"type": "paragraph", "content": [{"type": "text", "text": text, "marks": [{"type": "strong"}]}]}

# ── Issue creation ───────────────────────────────────────────
def create(summary, issuetype, desc=None, parent=None, labels=None, status=None):
    fields = {
        "project": {"key": PROJECT},
        "summary": summary,
        "issuetype": {"name": issuetype},
    }
    if desc:
        fields["description"] = desc
    if parent:
        fields["parent"] = {"key": parent}
    if labels:
        fields["labels"] = labels

    result = api("POST", "/issue", {"fields": fields})
    if result and "key" in result:
        key = result["key"]
        print(f"  OK {key}  {summary}")
        # Transition to Done if requested
        if status:
            transition(key, status)
        return key
    print(f"  FAILED  {summary}")
    return None

def transition(key, target_status):
    """Transition issue to target status (e.g., 'Done')."""
    result = api("GET", f"/issue/{key}/transitions")
    if not result or "transitions" not in result:
        return
    for t in result["transitions"]:
        if t["to"]["name"].lower() == target_status.lower():
            api("POST", f"/issue/{key}/transitions", {"transition": {"id": t["id"]}})
            print(f"    -> {t['to']['name']}")
            return

# ── SDLC Phase Data ─────────────────────────────────────────

PHASES = [
    {
        "id": "PHASE-0",
        "summary": "Phase 0: Project Initiation",
        "done": True,
        "desc": doc(
            status_badge("[DONE]"),
            para("Define the project, identify stakeholders, and set boundaries."),
            heading("Details"),
            bullets([
                "Trigger: Carol (Finance) emailed raw meeting notes requesting a spec",
                "Stakeholders: Carol (Finance/Owner), Bob (Ops/Manager), Dave (IT/Audit), Alice's team (End users)",
                "Problem: Paper + LINE reimbursement is slow (days), loses documents, has no audit trail",
                "Objective: Digitize the request-to-pay workflow for internal employees",
                "Scope: Full lifecycle submit -> approve -> pay. THB only. No SSO. No mobile app.",
                "Out of Scope: Multi-currency (USD), mobile native app, SSO/LDAP, bank API integration, receipt OCR",
                "Success Criteria: Team stops using paper; approval time drops from days to hours; year-end audit is traceable",
            ]),
        ),
        "tasks": [
            {"id": "P0-1", "summary": "Identify stakeholders and define problem statement",
             "subs": ["Identify all stakeholders (Carol, Bob, Dave, Alice's team)", "Write problem statement", "Define project objective"]},
            {"id": "P0-2", "summary": "Set scope boundaries and out-of-scope list",
             "subs": ["Define in-scope: full lifecycle submit -> approve -> pay", "Define out-of-scope: USD, mobile app, SSO, bank API, OCR", "Document success criteria"]},
            {"id": "P0-3", "summary": "Create JIRA project and board",
             "subs": ["Create KAN project on Atlassian Cloud", "Configure Kanban board", "Set up issue types (Epic, Story, Subtask)"]},
            {"id": "P0-4", "summary": "Collect raw meeting notes",
             "subs": ["Receive raw notes from Carol via email", "Store in assignments-materials/meeting-notes/meeting-note-raw.md"]},
        ],
    },
    {
        "id": "PHASE-1",
        "summary": "Phase 1: Requirements Engineering",
        "done": True,
        "desc": doc(
            status_badge("[DONE]"),
            para("Transform messy raw notes into structured, unambiguous requirements."),
            heading("Deliverables"),
            bullets([
                "CONTEXT.md - Domain Glossary (Ubiquitous Language) with 12 canonical terms",
                "docs/SRS.md - Software Requirements Specification (FR-01 to FR-07, NFR-01 to NFR-08)",
                "Request State Machine (DRAFT -> SUBMITTED -> MGR_APPROVED -> PENDING_FINANCE -> FIN_APPROVED -> PAID)",
                "Acceptance Criteria Summary (8 scenarios)",
                "5 Flagged Ambiguities with resolutions",
            ]),
            heading("Key Decisions"),
            bullets([
                "Self-approval prohibited -> skip to Finance (ADR-004)",
                "Post-payment errors -> new Adjustment Request (no un-pay)",
                "THB only for pilot (ADR-006)",
                "Notifications = in-app badge + console log",
                "Categories = fixed enum (TRAVEL, EQUIPMENT, ENTERTAINMENT, MISC)",
            ]),
            heading("Gate Review: Requirements Sign-off"),
            checklist([
                "Carol confirms FR-01 to FR-07 are complete",
                "Bob confirms approval workflow matches his expectation",
                "Dave confirms audit trail requirements (FR-04) satisfy year-end audit",
                "All 5 flagged assumptions (SRS 2.5) confirmed or corrected",
            ]),
        ),
        "tasks": [
            {"id": "P1-1", "summary": "Grill requirements from raw meeting notes",
             "subs": ["Run grill-with-docs skill against raw notes", "Resolve ambiguities and identify gaps", "Flag assumptions for stakeholder confirmation"]},
            {"id": "P1-2", "summary": "Create CONTEXT.md domain glossary",
             "subs": ["Define 12 canonical domain terms with definitions", "Add _Avoid_ lists for each term", "Establish ubiquitous language for the team"]},
            {"id": "P1-3", "summary": "Write SRS.md (Functional + Non-Functional Requirements)",
             "subs": ["FR-01: Request Management (Requester) - 8 requirements", "FR-02: Manager Approval - 5 requirements", "FR-03: Finance Approval & Settlement - 6 requirements", "FR-04: Audit Trail - 4 requirements", "FR-05: Administration - 4 requirements", "FR-06: Authentication - 4 requirements", "FR-07: Notifications - 2 requirements", "NFR-01 to NFR-08: Usability, Performance, Auditability, Security, Data Integrity, Availability, Portability, Simplicity"]},
            {"id": "P1-4", "summary": "Define Request State Machine and Acceptance Criteria",
             "subs": ["Document state machine: DRAFT -> SUBMITTED -> MGR_APPROVED -> PENDING_FINANCE -> FIN_APPROVED -> PAID (+ REJECTED, CANCELLED)", "Write 8 acceptance criteria scenarios", "Document 5 flagged ambiguities with resolutions"]},
        ],
    },
    {
        "id": "PHASE-2",
        "summary": "Phase 2: System Design",
        "done": True,
        "desc": doc(
            status_badge("[DONE]"),
            para("Translate requirements into an implementable technical blueprint."),
            heading("Architecture"),
            bullets([
                "7 ADRs documented (docs/ADR.md)",
                "Tech Stack: Next.js (App Router) + Prisma ORM + SQLite + JWT + Tailwind CSS",
                "Configurable approval threshold via Setting table (ADR-003)",
                "Append-only AuditLog table (ADR-005)",
                "Simple JWT auth, no SSO (ADR-002)",
            ]),
            heading("Data Design"),
            bullets([
                "ER Diagram with 5 tables: USER, REQUEST, LINE_ITEM, AUDIT_LOG, SETTING",
                "Full data dictionary with types, constraints, business rules",
                "6 recommended indexes",
            ]),
            heading("API Design"),
            para("19 endpoints designed across auth, requests, approvals, finance, admin, and audit modules. See docs/SDLC-PLAN.md Phase 2.3."),
            heading("UI Design"),
            para("12 pages mapped: login, dashboard layout, requests (list/new/detail/edit), approvals, finance (2 tabs), admin (users/settings/audit)."),
            heading("Gate Review: Design Sign-off"),
            checklist([
                "Dave confirms tech stack is acceptable for IT",
                "Carol confirms UI page map covers her workflow",
                "API design covers all FR-01 to FR-07 endpoints",
                "Data model supports all SRS requirements",
            ]),
        ),
        "tasks": [
            {"id": "P2-1", "summary": "Write Architecture Decision Records (ADRs)",
             "subs": ["ADR-001: Next.js + Prisma + SQLite stack", "ADR-002: Simple JWT auth, no SSO", "ADR-003: Configurable approval threshold (Setting table)", "ADR-004: Self-approval prohibition -> skip to Finance", "ADR-005: Append-only AuditLog table", "ADR-006: THB-only currency (USD parked)", "ADR-007: Local Markdown issue tracker (interim)"]},
            {"id": "P2-2", "summary": "Design ER Diagram and Data Dictionary",
             "subs": ["Draw Mermaid ER diagram (USER, REQUEST, LINE_ITEM, AUDIT_LOG, SETTING)", "Write full data dictionary with types and constraints", "Document business rules per table", "Define seed data (4 users, APPROVAL_THRESHOLD=10000)", "Recommend indexes"]},
            {"id": "P2-3", "summary": "Design API endpoints (19 routes)",
             "subs": ["Auth: POST /api/auth/login", "Requests: GET/POST /api/requests, GET/PUT /api/requests/:id", "Requester actions: submit, cancel", "Manager actions: pending-approval, approve, reject", "Finance actions: pending-finance, finance-approve, finance-reject, pay, export-csv", "Admin: GET/POST /api/admin/users, PUT /api/admin/users/:id, PUT /api/admin/settings", "Audit: GET /api/requests/:id/audit"]},
            {"id": "P2-4", "summary": "Design UI page map (12 pages)",
             "subs": ["/login - Public login form", "/dashboard - Role-based sidebar layout", "/dashboard/requests - My Requests list", "/dashboard/requests/new - New request form", "/dashboard/requests/[id] - Request detail + audit", "/dashboard/requests/[id]/edit - Edit draft", "/dashboard/approvals - Manager pending queue", "/dashboard/approvals/[id] - Approve/Reject", "/dashboard/finance - Finance 2 tabs", "/dashboard/finance/[id] - Finance actions", "/dashboard/admin/users - User management", "/dashboard/admin/settings - Threshold config"]},
        ],
    },
    {
        "id": "PHASE-3",
        "summary": "Phase 3: Implementation (3 Sprints)",
        "done": False,
        "desc": doc(
            status_badge("[NEXT]"),
            para("Build the system in vertical slices, each demoable at the end of the sprint."),
            para("Implementation tasks are tracked as separate Stories under this Epic:", bold=True),
            bullets([
                "STORY-1 (KAN-3): Project Setup & Authentication - Sprint 1",
                "STORY-2 (KAN-8): Request Lifecycle (Requester) - Sprint 1",
                "STORY-3 (KAN-14): Manager Approval Workflow - Sprint 2",
                "STORY-4 (KAN-18): Finance Approval & Settlement - Sprint 2",
                "STORY-5 (KAN-23): Audit Trail & Administration - Sprint 3",
                "STORY-6 (KAN-28): Testing & Quality Assurance - Sprint 3",
            ]),
            heading("Sprint Plan"),
            bullets([
                "Sprint 1 (Week 2): Foundation + Requester - 13 pts - Demo: Alice can submit a request online",
                "Sprint 2 (Week 3): Approval Flow - 10 pts - Demo: Bob approves, Carol pays - full flow works",
                "Sprint 3 (Week 4 Mon-Wed): Audit + Admin + QA - 10 pts - Demo: Audit trail works, admin panel ready, tests pass",
            ]),
        ),
        "tasks": [
            {"id": "P3-1", "summary": "Sprint 1: Foundation + Requester Workflow (Week 2)",
             "subs": [
                 "Mon: TASK-1.1 Scaffold Next.js + Tailwind (KAN-4)",
                 "Mon: TASK-1.2 Prisma + SQLite + User model + seed (KAN-5)",
                 "Tue: TASK-1.3 JWT auth API - login, middleware, RBAC (KAN-6)",
                 "Tue: TASK-1.4 Login page + route protection (KAN-7)",
                 "Wed: TASK-2.1 Request + LineItem models + migration (KAN-9)",
                 "Wed: TASK-2.2 Request CRUD API - create/edit/list/detail (KAN-10)",
                 "Thu: TASK-2.3 Submit + Cancel API (KAN-11)",
                 "Thu: TASK-2.4 Request Form UI - dynamic line items (KAN-12)",
                 "Fri: TASK-2.5 My Requests list + detail view (KAN-13)",
                 "Fri: Sprint Review + Demo",
             ]},
            {"id": "P3-2", "summary": "Sprint 2: Approval Flow (Week 3)",
             "subs": [
                 "Mon: TASK-3.1 Manager approval API - approve/reject/queue (KAN-15)",
                 "Mon: TASK-3.2 Self-approval guard + auto-skip logic (KAN-16)",
                 "Tue: TASK-3.3 Manager Dashboard UI (KAN-17)",
                 "Tue: TASK-4.1 Finance approval API (KAN-19)",
                 "Wed: TASK-4.2 Payment settlement API - mark Paid (KAN-20)",
                 "Wed: TASK-4.3 CSV export endpoint (KAN-21)",
                 "Thu: TASK-4.4 Finance Dashboard UI - 2 tabs + actions (KAN-22)",
                 "Fri: Integration smoke test - full flow Draft -> Paid",
                 "Fri: Sprint Review + Demo",
             ]},
            {"id": "P3-3", "summary": "Sprint 3: Audit, Admin & QA (Week 4 Mon-Wed)",
             "subs": [
                 "Mon: TASK-5.1 AuditLog + Setting models + migration (KAN-24)",
                 "Mon: TASK-5.2 AuditLog write helper + integrate into all endpoints (KAN-25)",
                 "Mon: TASK-5.3 Admin user management API (KAN-26)",
                 "Tue: TASK-5.4 Admin UI - users, settings, audit viewer (KAN-27)",
                 "Tue: TASK-6.1 Unit tests - threshold, totals, self-approval (KAN-29)",
                 "Wed: TASK-6.2 Integration tests - full lifecycle, rejection, cancel, CSV (KAN-30)",
                 "Wed: TASK-6.3 E2E test with Playwright - happy path (KAN-31)",
                 "Wed: Sprint Review + Demo",
             ]},
        ],
    },
    {
        "id": "PHASE-4",
        "summary": "Phase 4: Testing & UAT",
        "done": False,
        "desc": doc(
            status_badge("[PLANNED - Week 4 Thu-Fri]"),
            para("Verify the system meets requirements with real stakeholders before go-live."),
            heading("Test Levels"),
            bullets([
                "Unit Tests: Threshold logic, total calculation, self-approval guard (TASK-6.1)",
                "Integration Tests: Full API lifecycle Draft->Submit->Approve->Pay (TASK-6.2)",
                "E2E Tests: Browser-based happy path via Playwright (TASK-6.3)",
                "UAT: Real users walk through their actual workflow",
            ]),
            heading("UAT Sign-off"),
            checklist([
                "Carol signs off: Finance workflow works correctly",
                "Bob signs off: Approval workflow works correctly",
                "Dave signs off: Audit trail satisfies year-end audit requirements",
                "All critical bugs fixed before go-live",
            ]),
        ),
        "tasks": [
            {"id": "P4-1", "summary": "UAT-1 to UAT-3: Requester scenarios (Alice)",
             "subs": [
                 "UAT-1: Submit a small request (<= 10k) -> Status = SUBMITTED",
                 "UAT-2: Approve small request (Bob) -> Status = FIN_APPROVED (skips Finance)",
                 "UAT-3: Submit a large request (> 10k) -> Status = SUBMITTED",
             ]},
            {"id": "P4-2", "summary": "UAT-4 to UAT-6: Approval scenarios (Bob + Carol)",
             "subs": [
                 "UAT-4: Approve large request (Bob) -> Status = PENDING_FINANCE",
                 "UAT-5: Finance approve + pay (Carol) -> Status = PAID",
                 "UAT-6: Reject with reason (Bob) -> Status = REJECTED, reason visible",
             ]},
            {"id": "P4-3", "summary": "UAT-7 to UAT-9: Cancel, self-approval, CSV",
             "subs": [
                 "UAT-7: Cancel before approval (Alice) -> Status = CANCELLED",
                 "UAT-8: Self-approval blocked (Bob) -> Skips to Finance automatically",
                 "UAT-9: CSV export (Carol) -> CSV has correct columns + data",
             ]},
            {"id": "P4-4", "summary": "UAT-10 to UAT-11: Admin scenarios (Dave)",
             "subs": [
                 "UAT-10: Audit trail complete (Dave) -> All actions visible with timestamps",
                 "UAT-11: Change threshold (Dave) -> New requests > 5000 go to Finance",
             ]},
            {"id": "P4-5", "summary": "UAT Sign-off and bug triage",
             "subs": [
                 "Carol signs off: Finance workflow works correctly",
                 "Bob signs off: Approval workflow works correctly",
                 "Dave signs off: Audit trail satisfies year-end audit requirements",
                 "Triage and fix all critical bugs before go-live",
             ]},
        ],
    },
    {
        "id": "PHASE-5",
        "summary": "Phase 5: Deployment",
        "done": False,
        "desc": doc(
            status_badge("[PLANNED - Week 4 Fri]"),
            para("Deploy to production environment with zero data loss and a rollback plan."),
            heading("Deployment Steps"),
            bullets([
                "1. npm run build",
                "2. npx prisma migrate deploy (production)",
                "3. npx prisma db seed (production users)",
                "4. npm start",
                "5. Verify health check: curl http://localhost:3000/api/health",
            ]),
            heading("Rollback Plan"),
            bullets([
                "App crashes on startup -> Revert to previous build; restore DB from backup",
                "Data corruption -> Restore SQLite file from pre-deployment backup",
                "Users can't log in -> Check seed script; re-seed if needed",
                "Critical bug post-launch -> Hotfix branch -> deploy; or rollback entirely",
            ]),
        ),
        "tasks": [
            {"id": "P5-1", "summary": "Pre-deployment checklist",
             "subs": [
                 "All tests pass (unit + integration + E2E)",
                 "UAT sign-off from all stakeholders",
                 "No critical/high bugs open",
                 ".env configured for production (JWT_SECRET, DATABASE_URL)",
                 "Database backup strategy confirmed",
                 "Seed production users (real usernames, temp passwords)",
                 "Set production APPROVAL_THRESHOLD = 10000",
             ]},
            {"id": "P5-2", "summary": "Execute deployment",
             "subs": [
                 "Build the app: npm run build",
                 "Run database migration: npx prisma migrate deploy",
                 "Seed production users: npx prisma db seed",
                 "Start production server: npm start",
                 "Verify health check endpoint",
             ]},
            {"id": "P5-3", "summary": "Go-live communication",
             "subs": [
                 "Notify all employees: system is live at [URL], login with username, contact Dave for password reset",
                 "Notify Carol/Bob: approval queue locations (/dashboard/approvals, /dashboard/finance)",
                 "Notify Dave: admin panel at /dashboard/admin, audit logs at /dashboard/admin/audit",
             ]},
        ],
    },
    {
        "id": "PHASE-6",
        "summary": "Phase 6: Operations & Maintenance",
        "done": False,
        "desc": doc(
            status_badge("[PLANNED - Ongoing]"),
            para("Keep the system running, collect feedback, and plan enhancements."),
            heading("Post-Launch Monitoring (First 2 Weeks)"),
            bullets([
                "Daily: Check server logs for errors (Dave)",
                "Daily: Review audit logs for stuck requests (Carol)",
                "Weekly: Collect user feedback via LINE group (Carol)",
                "Weekly: Check for requests stuck in SUBMITTED > 3 days (Dave)",
            ]),
            heading("Maintenance Tasks"),
            bullets([
                "Daily: Database backup (cron) - Dave",
                "As needed: Password resets - Dave",
                "As needed: Threshold adjustments via Admin UI - Carol",
                "As needed: User onboarding/offboarding - Dave",
            ]),
            heading("Pilot Review (End of Month 1)"),
            checklist([
                "Has paper usage stopped? (count paper forms vs online)",
                "How fast are approvals now? (avg time SUBMITTED -> MGR_APPROVED)",
                "Are there stuck requests? (count SUBMITTED > 3 days)",
                "Is the audit trail complete? (spot-check 10 random requests)",
                "What do users hate? (feedback from LINE group)",
                "What breaks? (error logs, bug reports)",
            ]),
        ),
        "tasks": [
            {"id": "P6-1", "summary": "Post-launch monitoring (Week 1-2)",
             "subs": [
                 "Daily: Check server logs for errors",
                 "Daily: Review audit logs for stuck requests",
                 "Weekly: Collect user feedback via LINE group",
                 "Weekly: Check for requests stuck in SUBMITTED > 3 days",
             ]},
            {"id": "P6-2", "summary": "Maintenance routines setup",
             "subs": [
                 "Set up daily database backup (cron job)",
                 "Document password reset procedure",
                 "Document user onboarding/offboarding procedure",
                 "Train backup admin (bus factor mitigation for R6)",
             ]},
            {"id": "P6-3", "summary": "Pilot review (End of Month 1)",
             "subs": [
                 "Measure: paper usage stopped?",
                 "Measure: approval speed (SUBMITTED -> MGR_APPROVED)",
                 "Measure: stuck requests count",
                 "Spot-check 10 random requests for complete audit trail",
                 "Collect user feedback and bug reports",
                 "Present findings to stakeholders",
             ]},
            {"id": "P6-4", "summary": "Post-pilot backlog (future enhancements)",
             "subs": [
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
             ]},
        ],
    },
]

# ── Main ─────────────────────────────────────────────────────
def main():
    print("=" * 60)
    print("  Pushing SDLC Phase cards to JIRA - KAN board")
    print("=" * 60)
    print(f"\n  Epic: {EPIC_KEY}")

    for phase in PHASES:
        print(f"\n--- Creating {phase['id']}...")
        status = "Done" if phase.get("done") else None
        story_key = create(
            phase["summary"], "Story", phase["desc"],
            parent=EPIC_KEY,
            labels=["disbursement-pilot", "sdlc"],
            status=status,
        )
        if not story_key:
            print(f"  WARNING: Skipping {phase['id']} tasks (story creation failed)")
            continue
        created[phase["id"]] = story_key

        for task in phase["tasks"]:
            print(f"  Creating {task['id']}...")
            task_desc = doc(
                para(task["summary"], bold=True),
                heading("Sub-tasks"),
                checklist(task["subs"]),
            )
            task_key = create(
                task["summary"], "Subtask", task_desc,
                parent=story_key,
                labels=["disbursement-pilot", "sdlc"],
            )
            if task_key:
                created[task["id"]] = task_key
                # Transition subtasks of done phases to Done
                if phase.get("done"):
                    transition(task_key, "Done")
            time.sleep(0.3)

        time.sleep(0.3)

    # Summary
    print("\n" + "=" * 60)
    print(f"  Done! Created {len(created)} SDLC issues on KAN board")
    print("=" * 60)
    print(f"\n  Board: https://zerotwotv.atlassian.net/jira/software/projects/KAN/boards/2")
    print(f"  Epic: {EPIC_KEY}")
    for phase in PHASES:
        k = created.get(phase["id"], "FAILED")
        print(f"  {k}: {phase['summary']}")
        for t in phase["tasks"]:
            tk = created.get(t["id"], "FAILED")
            print(f"     {tk}: {t['summary']}")

if __name__ == "__main__":
    main()
