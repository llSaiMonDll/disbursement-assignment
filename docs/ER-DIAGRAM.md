# ER Diagram & Data Dictionary

> **Project:** Disbursement System (Pilot)
> **Date:** 2026-07-24

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER {
        int id PK
        string username UK "unique, login identifier"
        string password_hash "bcrypt, never exposed"
        string display_name "shown in UI"
        string role "REQUESTER | MANAGER | FINANCE | ADMIN"
        int manager_id FK "nullable; self-ref to User.id"
        boolean is_active "soft-deactivate flag"
        datetime created_at
        datetime updated_at
    }

    REQUEST {
        int id PK
        int requester_id FK "User.id"
        string title "short description"
        string note "optional free-text"
        string status "DRAFT | SUBMITTED | MGR_APPROVED | PENDING_FINANCE | FIN_APPROVED | REJECTED | PAID | CANCELLED"
        decimal total_amount "server-calculated, sum of line items"
        int approved_by_manager FK "nullable; User.id"
        datetime manager_approved_at "nullable"
        int approved_by_finance FK "nullable; User.id"
        datetime finance_approved_at "nullable"
        int paid_by FK "nullable; User.id"
        datetime paid_at "nullable"
        string rejection_reason "nullable; set on REJECTED"
        datetime created_at
        datetime updated_at
    }

    LINE_ITEM {
        int id PK
        int request_id FK "Request.id"
        string description "what was purchased"
        string category "TRAVEL | EQUIPMENT | ENTERTAINMENT | MISC"
        int quantity "must be >= 1"
        decimal unit_price "in THB"
        decimal total_price "quantity x unit_price, server-calculated"
        datetime created_at
    }

    AUDIT_LOG {
        int id PK
        int request_id FK "Request.id"
        int user_id FK "User.id — who performed the action"
        string action "CREATE | SUBMIT | APPROVE | REJECT | CANCEL | PAY | SETTING_CHANGE"
        string details "nullable; e.g. rejection reason, old/new threshold"
        datetime timestamp "server-generated, immutable"
    }

    SETTING {
        string key PK "e.g. APPROVAL_THRESHOLD"
        string value "e.g. 10000"
        string description "human-readable label"
        datetime updated_at
        int updated_by FK "User.id"
    }

    USER ||--o{ REQUEST : "creates"
    USER ||--o{ AUDIT_LOG : "performs"
    USER ||--o{ USER : "manages (manager_id)"
    REQUEST ||--|{ LINE_ITEM : "contains"
    REQUEST ||--|{ AUDIT_LOG : "has history"
```

---

## Data Dictionary

### USER

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Unique user identifier |
| `username` | TEXT | UNIQUE, NOT NULL | Login identifier (e.g., `carol.f`) |
| `password_hash` | TEXT | NOT NULL | bcrypt hash of password |
| `display_name` | TEXT | NOT NULL | Full name shown in UI (e.g., "Carol Finance") |
| `role` | TEXT | NOT NULL, CHECK IN (`REQUESTER`, `MANAGER`, `FINANCE`, `ADMIN`) | User's system role |
| `manager_id` | INTEGER | FK → USER.id, NULLABLE | The user's direct manager (for approval routing). NULL for top-level or ADMIN |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT `true` | Soft-deactivate flag; inactive users cannot log in |
| `created_at` | DATETIME | NOT NULL, DEFAULT NOW | Record creation timestamp |
| `updated_at` | DATETIME | NOT NULL, DEFAULT NOW | Last modification timestamp |

**Business Rules:**
- A user has exactly one role (pilot constraint)
- `manager_id` must reference a user with role `MANAGER` or `ADMIN`
- A user cannot be their own manager

---

### REQUEST

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Unique request identifier |
| `requester_id` | INTEGER | FK → USER.id, NOT NULL | The employee who created the request |
| `title` | TEXT | NOT NULL | Short description (e.g., "Office supplies Q3") |
| `note` | TEXT | NULLABLE | Optional free-text context |
| `status` | TEXT | NOT NULL, DEFAULT `DRAFT` | Current workflow state (see state machine in SRS) |
| `total_amount` | DECIMAL(12,2) | NOT NULL, DEFAULT 0 | Sum of all line item totals (server-calculated) |
| `approved_by_manager` | INTEGER | FK → USER.id, NULLABLE | Manager who approved (NULL if skipped or pending) |
| `manager_approved_at` | DATETIME | NULLABLE | Timestamp of manager approval |
| `approved_by_finance` | INTEGER | FK → USER.id, NULLABLE | Finance officer who approved (NULL if not required or pending) |
| `finance_approved_at` | DATETIME | NULLABLE | Timestamp of finance approval |
| `paid_by` | INTEGER | FK → USER.id, NULLABLE | Finance officer who marked as paid |
| `paid_at` | DATETIME | NULLABLE | Timestamp of payment settlement |
| `rejection_reason` | TEXT | NULLABLE | Mandatory when status = REJECTED |
| `created_at` | DATETIME | NOT NULL, DEFAULT NOW | Record creation timestamp |
| `updated_at` | DATETIME | NOT NULL, DEFAULT NOW | Last modification timestamp |

**Business Rules:**
- `total_amount` is recalculated server-side whenever line items change (DRAFT only)
- Status transitions must follow the state machine (see SRS §2.3)
- Once status is PAID, no further modifications are allowed
- `rejection_reason` is required when transitioning to REJECTED

---

### LINE_ITEM

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Unique line item identifier |
| `request_id` | INTEGER | FK → REQUEST.id, NOT NULL | Parent request |
| `description` | TEXT | NOT NULL | What was purchased (e.g., "Monitor 27-inch") |
| `category` | TEXT | NOT NULL, CHECK IN (`TRAVEL`, `EQUIPMENT`, `ENTERTAINMENT`, `MISC`) | Expense category for reporting |
| `quantity` | INTEGER | NOT NULL, CHECK >= 1 | Number of units |
| `unit_price` | DECIMAL(12,2) | NOT NULL, CHECK >= 0 | Price per unit in THB |
| `total_price` | DECIMAL(12,2) | NOT NULL | `quantity × unit_price` (server-calculated) |
| `created_at` | DATETIME | NOT NULL, DEFAULT NOW | Record creation timestamp |

**Business Rules:**
- Line items are immutable once the parent request is SUBMITTED
- `total_price` is always calculated server-side
- All prices are in THB (pilot constraint, see ADR-006)

---

### AUDIT_LOG

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Unique log entry identifier |
| `request_id` | INTEGER | FK → REQUEST.id, NOT NULL | The request this action pertains to |
| `user_id` | INTEGER | FK → USER.id, NOT NULL | Who performed the action |
| `action` | TEXT | NOT NULL, CHECK IN (`CREATE`, `SUBMIT`, `APPROVE`, `REJECT`, `CANCEL`, `PAY`, `SETTING_CHANGE`) | Type of action |
| `details` | TEXT | NULLABLE | Additional context (e.g., rejection reason, threshold old→new) |
| `timestamp` | DATETIME | NOT NULL, DEFAULT NOW | When the action occurred |

**Business Rules:**
- **APPEND-ONLY**: No UPDATE or DELETE operations permitted on this table
- One row is written per state-changing action
- `timestamp` is set server-side and cannot be overridden by the client

---

### SETTING

| Column | Type | Constraints | Description |
|---|---|---|---|
| `key` | TEXT | PK | Setting identifier (e.g., `APPROVAL_THRESHOLD`) |
| `value` | TEXT | NOT NULL | Setting value (e.g., `10000`) |
| `description` | TEXT | NULLABLE | Human-readable label |
| `updated_at` | DATETIME | NOT NULL, DEFAULT NOW | Last modification timestamp |
| `updated_by` | INTEGER | FK → USER.id, NOT NULL | Who last changed this setting |

**Seed Data:**
| key | value | description |
|---|---|---|
| `APPROVAL_THRESHOLD` | `10000` | Amount (THB) above which Finance approval is required |

---

## Indexes (Recommended)

| Table | Index | Columns | Purpose |
|---|---|---|---|
| REQUEST | `idx_request_status` | `status` | Filter pending requests for dashboards |
| REQUEST | `idx_request_requester` | `requester_id` | "My Requests" list |
| LINE_ITEM | `idx_lineitem_request` | `request_id` | Load line items for a request |
| AUDIT_LOG | `idx_audit_request` | `request_id` | Load history for a request |
| AUDIT_LOG | `idx_audit_user` | `user_id` | Filter by actor |
| AUDIT_LOG | `idx_audit_timestamp` | `timestamp` | Date range queries for audit |
