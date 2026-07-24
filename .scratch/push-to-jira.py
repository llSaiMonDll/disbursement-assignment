#!/usr/bin/env python3
"""Push EPIC/STORY/TASK hierarchy from JIRA-TASKS.md to KAN board."""
import json, os, sys, time, base64, urllib.request, urllib.error

# Fix Windows console encoding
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
                print(f"    ⏳ Rate limited — waiting {wait}s...")
                time.sleep(wait)
                continue
            print(f"    ❌ HTTP {e.code}: {err[:300]}")
            return None
        except Exception as e:
            print(f"    ❌ {e}")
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
    # JIRA REST API does not support taskList/taskItem in ADF descriptions.
    # Use bulletList with a checkbox prefix instead.
    return {"type": "bulletList", "content": [
        {"type": "listItem", "content": [para(f"[ ] {i}")]} for i in items
    ]}

def doc(*blocks):
    return {"type": "doc", "version": 1, "content": list(blocks)}

# ── Issue creation ───────────────────────────────────────────
def create(summary, issuetype, desc=None, parent=None, labels=None):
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
        print(f"  ✅ {key}  {summary}")
        return key
    print(f"  ❌ FAILED  {summary}")
    return None

# ── Data ─────────────────────────────────────────────────────
EPIC = {
    "summary": "EPIC-1: Disbursement System — Pilot",
    "desc": doc(
        para("Build a web-based disbursement system to replace paper + LINE reimbursement workflows for internal employees.", bold=True),
        para("Full request-to-pay lifecycle: employees submit requests → managers approve → finance signs off on high-value items → payment is settled. Includes immutable audit trail, configurable threshold, and CSV export."),
        para("See docs/SRS.md for full requirements.", bold=True),
    ),
}

STORIES = [
    {
        "id": "STORY-1",
        "summary": "STORY-1: Project Setup & Authentication",
        "points": 5,
        "desc": doc(
            para("Scaffold the Next.js project with Prisma/SQLite and implement JWT-based login with role-based access control."),
            heading("Acceptance Criteria"),
            checklist([
                "Next.js app starts with npm run dev",
                "Prisma connected to SQLite; User model migrated",
                "Seed script creates 4 default users (one per role)",
                "POST /api/auth/login returns JWT for valid credentials",
                "All routes except /api/auth/login reject requests without valid JWT",
                "Login page renders; invalid credentials show error",
            ]),
        ),
        "tasks": [
            {"id": "TASK-1.1", "summary": "TASK-1.1: Initialize Next.js project with TypeScript + Tailwind",
             "subs": ["Run create-next-app with TypeScript + Tailwind + ESLint", "Add project metadata and folder structure (src/lib, src/components, src/app/api)", "Verify dev server starts cleanly at localhost:3000"]},
            {"id": "TASK-1.2", "summary": "TASK-1.2: Set up Prisma ORM with SQLite",
             "subs": ["Install Prisma and initialize with SQLite provider", "Define User model (id, username, password_hash, display_name, role, manager_id, is_active, timestamps)", "Run migration and generate Prisma Client", "Create seed script with 4 default users (alice/bob/carol/dave)"]},
            {"id": "TASK-1.3", "summary": "TASK-1.3: Implement JWT authentication API",
             "subs": ["Install bcryptjs and jsonwebtoken", "Create src/lib/auth.ts (hashPassword, verifyPassword, signToken, verifyToken; 8h expiry)", "Implement POST /api/auth/login route", "Create JWT verification middleware for all /api/* routes", "Create role-based access control helper (requireRole)"]},
            {"id": "TASK-1.4", "summary": "TASK-1.4: Build Login page and route protection",
             "subs": ["Create Login page component with form + error display", "Create auth context/hook (useAuth)", "Create dashboard layout with role-based sidebar nav", "Add route guard redirecting unauthenticated users to /login"]},
        ],
    },
    {
        "id": "STORY-2",
        "summary": "STORY-2: Request Lifecycle (Requester)",
        "points": 8,
        "desc": doc(
            para("Enable a Requester to create, edit, submit, and cancel disbursement requests with multiple line items."),
            heading("Acceptance Criteria"),
            checklist([
                "Requester can create a DRAFT request with title, note, and ≥1 line item",
                "Line item totals and request total are calculated server-side",
                "Requester can edit a DRAFT (add/remove/update line items)",
                "Requester can submit a DRAFT → status becomes SUBMITTED",
                "Line items are locked after submission",
                "Requester can cancel a SUBMITTED request (pre-approval) → CANCELLED",
                "My Requests list shows all own requests with status badges",
            ]),
        ),
        "tasks": [
            {"id": "TASK-2.1", "summary": "TASK-2.1: Define Request and LineItem models",
             "subs": ["Add Request model to schema.prisma (all fields per ER-DIAGRAM.md)", "Add LineItem model to schema.prisma", "Run migration: add-request-lineitem"]},
            {"id": "TASK-2.2", "summary": "TASK-2.2: Build Request CRUD API (Draft)",
             "subs": ["POST /api/requests — Create draft with server-calculated totals + AuditLog(CREATE)", "PUT /api/requests/:id — Update draft (DRAFT only, full line item replace)", "GET /api/requests — List own requests with optional ?status= filter", "GET /api/requests/:id — Get request detail with line items and audit log"]},
            {"id": "TASK-2.3", "summary": "TASK-2.3: Build Submit and Cancel API",
             "subs": ["POST /api/requests/:id/submit — Validate DRAFT, ≥1 item; Manager self-request → PENDING_FINANCE; else → SUBMITTED; AuditLog(SUBMIT)", "POST /api/requests/:id/cancel — Validate DRAFT/SUBMITTED; set CANCELLED; AuditLog(CANCEL)"]},
            {"id": "TASK-2.4", "summary": "TASK-2.4: Build Request Form UI",
             "subs": ["Create RequestForm component (dynamic line items, category dropdown, auto-totals)", "Create New Request page (POST + submit redirect)", "Create Edit Request page (DRAFT only, pre-fill form)"]},
            {"id": "TASK-2.5", "summary": "TASK-2.5: Build My Requests list UI",
             "subs": ["Create MyRequests page (table with status badges, Edit/Submit/Cancel/View actions)", "Create Request Detail view (line items, totals, status timeline, audit history)"]},
        ],
    },
    {
        "id": "STORY-3",
        "summary": "STORY-3: Manager Approval Workflow",
        "points": 5,
        "desc": doc(
            para("Allow a Manager to view pending requests from their team and approve or reject them with a mandatory reason on rejection."),
            heading("Acceptance Criteria"),
            checklist([
                "Manager sees only their team's SUBMITTED requests",
                "Manager can approve → MGR_APPROVED (or PENDING_FINANCE if > threshold)",
                "Manager can reject with mandatory reason → REJECTED",
                "Manager CANNOT approve their own request (self-approval guard)",
                "All actions logged in AuditLog",
            ]),
        ),
        "tasks": [
            {"id": "TASK-3.1", "summary": "TASK-3.1: Build Manager approval API",
             "subs": ["GET /api/requests/pending-approval — Filter by requester.manager_id = current user", "POST /api/requests/:id/approve — Self-approval guard; threshold check → PENDING_FINANCE or FIN_APPROVED; AuditLog(APPROVE)", "POST /api/requests/:id/reject — Mandatory reason; set REJECTED; AuditLog(REJECT)"]},
            {"id": "TASK-3.2", "summary": "TASK-3.2: Implement self-approval guard",
             "subs": ["Add self-approval check: requester_id === current_user.id → 403", "Add auto-skip at submission: Manager self-request → PENDING_FINANCE directly", "Unit test: 3 scenarios (self-submit, self-approve 403, team-approve 200)"]},
            {"id": "TASK-3.3", "summary": "TASK-3.3: Build Manager Dashboard UI",
             "subs": ["Create PendingApprovals page (table: Requester, Title, Total, Category, Date)", "Create Approval detail view (Approve green / Reject red + mandatory reason modal)", "Add notification badge for pending count on nav link"]},
        ],
    },
    {
        "id": "STORY-4",
        "summary": "STORY-4: Finance Approval & Settlement",
        "points": 5,
        "desc": doc(
            para("Enable the Finance Officer to perform secondary approval on high-value requests, mark approved requests as Paid, and export a CSV for the payment run."),
            heading("Acceptance Criteria"),
            checklist([
                "Finance sees PENDING_FINANCE requests (> threshold or manager self-requests)",
                "Finance can approve → FIN_APPROVED",
                "Finance can reject with mandatory reason → REJECTED",
                "Finance can mark FIN_APPROVED requests as PAID",
                "CSV export includes all FIN_APPROVED requests with required columns",
                "PAID status is terminal — no further edits",
            ]),
        ),
        "tasks": [
            {"id": "TASK-4.1", "summary": "TASK-4.1: Build Finance approval API",
             "subs": ["GET /api/requests/pending-finance — Status = PENDING_FINANCE", "POST /api/requests/:id/finance-approve — Set FIN_APPROVED; AuditLog(APPROVE, Finance)", "POST /api/requests/:id/finance-reject — Mandatory reason; REJECTED; AuditLog(REJECT)"]},
            {"id": "TASK-4.2", "summary": "TASK-4.2: Build Payment settlement API",
             "subs": ["POST /api/requests/:id/pay — Validate FIN_APPROVED + FINANCE role; set PAID; AuditLog(PAY)", "Enforce terminal state: all transition endpoints reject if status = PAID"]},
            {"id": "TASK-4.3", "summary": "TASK-4.3: Build CSV export endpoint",
             "subs": ["Implement CSV generation (Request ID, Requester, Title, Total, Categories, Approval dates)", "GET /api/requests/export-csv — Content-Type: text/csv; FINANCE/ADMIN only"]},
            {"id": "TASK-4.4", "summary": "TASK-4.4: Build Finance Dashboard UI",
             "subs": ["Create Finance Queue page (2 tabs: Pending Finance Approval / Ready to Pay)", "Create Finance detail view (Approve/Reject for pending; Mark as Paid with confirmation)", "Add Download CSV button on Ready to Pay tab"]},
        ],
    },
    {
        "id": "STORY-5",
        "summary": "STORY-5: Audit Trail & Administration",
        "points": 5,
        "desc": doc(
            para("Implement the append-only audit log, admin user management, and configurable approval threshold."),
            heading("Acceptance Criteria"),
            checklist([
                "Every state-changing action writes an AuditLog row",
                "AuditLog table has no UPDATE/DELETE operations in any API route",
                "Request detail page shows full audit history",
                "Admin can create/edit/deactivate users and assign roles/managers",
                "Admin can update the approval threshold at runtime",
                "Threshold change is logged in AuditLog",
            ]),
        ),
        "tasks": [
            {"id": "TASK-5.1", "summary": "TASK-5.1: Define AuditLog and Setting models",
             "subs": ["Add AuditLog model (request_id, user_id, action, details, timestamp) + indexes", "Add Setting model (key PK, value, description, updated_at, updated_by)", "Seed APPROVAL_THRESHOLD = 10000; run migration"]},
            {"id": "TASK-5.2", "summary": "TASK-5.2: Implement AuditLog write helper",
             "subs": ["Create src/lib/audit.ts — writeAuditLog(prisma, {requestId, userId, action, details?})", "Integrate audit logging into ALL state-transition endpoints (create, submit, cancel, approve, reject, pay)", "GET /api/requests/:id/audit — Return audit history with user display names"]},
            {"id": "TASK-5.3", "summary": "TASK-5.3: Build Admin user management API",
             "subs": ["GET /api/admin/users — List all users (ADMIN only)", "POST /api/admin/users — Create user with hashed password (ADMIN only)", "PUT /api/admin/users/:id — Update role, manager, is_active (ADMIN only)", "PUT /api/admin/settings — Update threshold + AuditLog(SETTING_CHANGE)"]},
            {"id": "TASK-5.4", "summary": "TASK-5.4: Build Admin UI",
             "subs": ["Create User Management page (table + Add/Edit/Deactivate)", "Create Settings page (threshold input + save)", "Create Audit Log viewer (filterable table: date, user, action)"]},
        ],
    },
    {
        "id": "STORY-6",
        "summary": "STORY-6: Testing & Quality Assurance",
        "points": 5,
        "desc": doc(
            para("Write unit, integration, and E2E tests to verify the approval workflow, threshold logic, and audit trail integrity."),
            heading("Acceptance Criteria"),
            checklist([
                "Unit tests cover threshold evaluation and total calculation",
                "Integration tests cover full state machine (Draft → Paid)",
                "E2E test covers the happy path submission and approval",
                "Self-approval guard is tested",
                "Audit log append-only constraint is verified",
            ]),
        ),
        "tasks": [
            {"id": "TASK-6.1", "summary": "TASK-6.1: Unit tests for business logic",
             "subs": ["Test total calculation (qty × unit_price; edge cases: qty=0, negative, empty)", "Test threshold evaluation (10000 → FIN_APPROVED; 10001 → PENDING_FINANCE; changed threshold)", "Test self-approval guard (self-submit → PENDING_FINANCE; self-approve → 403)"]},
            {"id": "TASK-6.2", "summary": "TASK-6.2: Integration tests for API workflows",
             "subs": ["Test happy path ≤ threshold (Draft→Submit→Approve→FIN_APPROVED→Paid; 4 audit entries)", "Test happy path > threshold (adds PENDING_FINANCE→Finance Approve step)", "Test rejection flow (Submit→Reject with reason→REJECTED; audit has REJECT)", "Test cancel flow (Submit→Cancel→CANCELLED; post-approval cancel → 400)", "Test CSV export (2 FIN_APPROVED → both in CSV; PAID excluded)"]},
            {"id": "TASK-6.3", "summary": "TASK-6.3: E2E test with Playwright",
             "subs": ["Install and configure Playwright (chromium)", "Write happy path E2E: alice submits → bob approves → carol marks paid → verify PAID"]},
        ],
    },
]

# ── Main ─────────────────────────────────────────────────────
def main():
    print("═" * 60)
    print("  Pushing tasks to JIRA — KAN board")
    print("═" * 60)

    # 1. Reuse existing Epic KAN-2 (created in previous run)
    epic_key = os.environ.get("JIRA_EPIC_KEY", "")
    if epic_key:
        print(f"\n📌 Reusing existing Epic: {epic_key}")
        created["EPIC-1"] = epic_key
    else:
        print("\n📌 Creating Epic...")
        epic_key = create(EPIC["summary"], "Epic", EPIC["desc"], labels=["disbursement-pilot"])
        if not epic_key:
            print("FATAL: Could not create Epic. Aborting.")
            sys.exit(1)
        created["EPIC-1"] = epic_key

    # 2. Create Stories + Tasks
    for story in STORIES:
        print(f"\n📖 Creating {story['id']}...")
        story_key = create(
            story["summary"], "Story", story["desc"],
            parent=epic_key,
            labels=["disbursement-pilot"],
        )
        if not story_key:
            print(f"  ⚠️  Skipping {story['id']} tasks (story creation failed)")
            continue
        created[story["id"]] = story_key

        # 3. Create Tasks as Subtasks of the Story
        for task in story["tasks"]:
            print(f"  🔧 Creating {task['id']}...")
            task_desc = doc(
                para(task["summary"], bold=True),
                heading("Sub-tasks"),
                checklist(task["subs"]),
            )
            task_key = create(
                task["summary"], "Subtask", task_desc,
                parent=story_key,
                labels=["disbursement-pilot"],
            )
            if task_key:
                created[task["id"]] = task_key
            time.sleep(0.3)  # gentle rate-limit buffer

        time.sleep(0.3)

    # 4. Summary
    print("\n" + "═" * 60)
    print(f"  ✅ Done! Created {len(created)} issues on KAN board")
    print("═" * 60)
    print(f"\n  🔗 https://zerotwotv.atlassian.net/jira/software/projects/KAN/boards/2")
    print(f"  📌 Epic: {created.get('EPIC-1', 'N/A')}")
    for s in STORIES:
        k = created.get(s["id"], "FAILED")
        print(f"  📖 {k}: {s['summary']}")
        for t in s["tasks"]:
            tk = created.get(t["id"], "FAILED")
            print(f"     🔧 {tk}: {t['summary']}")

if __name__ == "__main__":
    main()
