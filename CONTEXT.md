# Disbursement System

A system to digitize the employee reimbursement process, replacing paper and LINE-based workflows with a structured, auditable online approval flow.

## Language

### Core Concepts

**Disbursement Request**:
A formal claim for reimbursement submitted by an employee, containing a list of expenses and a total amount.
_Avoid_: Expense report, claim form, petition

**Line Item**:
A single expense entry within a request, detailing a description, quantity, and unit price.
_Avoid_: Detail, row, entry

**Category**:
A classification for a line item (e.g., Travel, Equipment, Entertainment, Misc) used for reporting and filtering.
_Avoid_: Tag, type, label

**Adjustment Request**:
A new request created to correct a financial error after settlement (e.g., a refund or clawback), linked to the original request.
_Avoid_: Reversal, un-pay, edit

### Roles

**Requester**:
An employee who creates and submits a disbursement request.
_Avoid_: User, employee, claimant

**Approver**:
A manager responsible for reviewing and authorizing requests. An Approver cannot approve a request where they are also the Requester.
_Avoid_: Boss, supervisor, signatory

**Finance Officer**:
A specific role responsible for the final approval of high-value requests and marking requests as paid.
_Avoid_: Admin, accountant, finance team

**Admin**:
A super-user with permissions to intervene in stuck workflows, manage users, or configure system settings.
_Avoid_: Superuser, IT support

### Workflow & Rules

**Approval Threshold**:
A configurable monetary limit (default 10,000 THB). Requests exceeding this amount require Finance Officer approval in addition to Approver approval.
_Avoid_: Cutoff, limit, cap

**Audit Trail**:
An immutable, chronological record of every action taken on a request (submission, approval, rejection, payment), capturing the actor and timestamp.
_Avoid_: History, log, activity feed

**Settlement**:
The final state where the Finance Officer marks a fully approved request as "Paid" after funds have been transferred.
_Avoid_: Payment, completion, closure

**Rejection Reason**:
A mandatory explanation provided by an Approver or Finance Officer when declining a request.
_Avoid_: Comment, note, feedback
