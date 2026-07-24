# Data Model

## ER Diagram

```mermaid
erDiagram
    USER {
        int id PK
        string username
        string password_hash
        string role "REQUESTER, MANAGER, FINANCE, ADMIN"
        int manager_id FK "Nullable, for hierarchy"
    }
    REQUEST {
        int id PK
        int requester_id FK
        string title
        string note
        string status "DRAFT, SUBMITTED, MANAGER_APPROVED, FINANCE_APPROVED, REJECTED, PAID, CANCELLED"
        float total_amount
        datetime created_at
        datetime updated_at
    }
    LINE_ITEM {
        int id PK
        int request_id FK
        string description
        string category "TRAVEL, EQUIPMENT, ENTERTAINMENT, MISC"
        int quantity
        float unit_price
        float total_price
    }
    AUDIT_LOG {
        int id PK
        int request_id FK
        int user_id FK
        string action "SUBMIT, APPROVE, REJECT, PAY, CANCEL"
        string details "e.g. Rejection reason"
        datetime timestamp
    }
    SETTING {
        string key PK
        string value
    }

    USER ||--o{ REQUEST : "creates"
    REQUEST ||--|{ LINE_ITEM : "contains"
    REQUEST ||--|{ AUDIT_LOG : "has history"
    USER ||--|{ AUDIT_LOG : "performs"
```

## Data Dictionary

- **User**: System actor. Roles are mutually exclusive for the pilot (a Manager is not a Finance Officer).
- **Request**: The aggregate root. Total amount is derived from Line Items but stored for sorting/reporting.
- **Line Item**: Immutable once the Request is submitted (corrections require a new Request or Adjustment).
- **Audit Log**: Append-only. No updates or deletes.
- **Setting**: Key-value store for configuration (e.g., `APPROVAL_THRESHOLD = 10000`).
