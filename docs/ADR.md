# Architecture Decision Records (ADR)

> Disbursement System — Pilot Phase

---

## ADR-001: Application Stack — Next.js + Prisma + SQLite

**Status:** Accepted
**Date:** 2026-07-24
**Deciders:** BA Team, Dave (IT)

### Context
The team needs a web-based disbursement system to replace paper + LINE workflows. The pilot is internal-only with a small user base (~20–50 users). The system must be simple to deploy and maintain, with no dedicated DevOps team.

### Options Considered
| Option | Pros | Cons |
|---|---|---|
| **Next.js + Prisma + SQLite** | Single repo, SSR + API in one, zero-config DB, easy to demo | SQLite not suited for high concurrency |
| React + Express + PostgreSQL | Production-grade DB, well-known stack | Two repos or monorepo complexity, DB server setup |
| Rails + PostgreSQL | Fast CRUD scaffolding | Team has no Ruby experience |

### Decision
Use **Next.js (App Router) + Prisma ORM + SQLite** for the pilot. The single-repo, single-deployable model reduces operational overhead. SQLite is sufficient for the pilot's concurrency level.

### Consequences
- ✅ One `npm run dev` to start everything
- ✅ Prisma allows swapping to PostgreSQL later by changing the datasource block
- ⚠️ SQLite does not support concurrent writes well — acceptable for pilot scale
- ⚠️ No full-text search — use `LIKE` queries for the pilot

---

## ADR-002: Authentication — Simple JWT, No SSO

**Status:** Accepted
**Date:** 2026-07-24
**Deciders:** Carol (Finance), Dave (IT)

### Context
Carol's P.S. in the kickoff notes: *"login can be simple for the pilot, we're all internal. Don't spend time on fancy SSO yet."* The organization does not have an IdP ready for integration.

### Options Considered
| Option | Pros | Cons |
|---|---|---|
| **Username/Password + JWT** | Simple, no external dependency, fast to build | Password management overhead |
| OAuth2 / OIDC (SSO) | Centralized identity, no password storage | Requires IdP setup, delays pilot |
| Magic Link (email) | No passwords | Requires email service setup |

### Decision
Use **username/password with bcrypt hashing + JWT** for session management. No SSO for the pilot.

### Consequences
- ✅ Can ship login in a single ticket
- ✅ JWT is stateless — no session store needed
- ⚠️ Must implement password reset manually (admin-only for pilot)
- ⚠️ SSO will be a future enhancement; auth module should be isolated for swap

---

## ADR-003: Configurable Approval Threshold

**Status:** Accepted
**Date:** 2026-07-24
**Deciders:** Carol (Finance)

### Context
Carol stated: *"the cutoff is ten thousand baht… (we can change the number later, make it a setting?)"* The threshold determines whether Finance approval is required after Manager approval.

### Options Considered
| Option | Pros | Cons |
|---|---|---|
| **Hard-code 10,000 THB** | Simplest | Requires code change + redeploy to adjust |
| **Database `Setting` table** | Admin can change at runtime, no redeploy | Slightly more schema |
| Environment variable | No code change | Requires server access to change |

### Decision
Store the threshold in a **`Setting` table** (key-value) with a default of `10000`. Admin UI allows updating it at runtime.

### Consequences
- ✅ Finance can adjust the threshold without IT involvement
- ✅ Audit log captures threshold changes (who/when)
- ⚠️ Threshold is evaluated at submission time, not approval time — a request submitted at 9,000 THB won't suddenly need Finance approval if the threshold drops to 8,000

---

## ADR-004: Self-Approval Prohibition — Skip to Finance

**Status:** Accepted (Recommended)
**Date:** 2026-07-24
**Deciders:** Claude (recommendation), pending Carol/Bob confirmation

### Context
Carol's open question: *"if Bob is the one who raised the request… can he approve his own? feels wrong but nobody said."* This is a segregation-of-duties concern.

### Options Considered
| Option | Pros | Cons |
|---|---|---|
| **Skip to Finance** | Simple, maintains segregation of duties | Finance gets small requests they'd normally not see |
| Delegate to peer Manager | Keeps threshold logic intact | Requires Manager-to-Manager hierarchy, complex |
| Allow self-approval with flag | Simplest | Defeats the purpose of approval controls |
| Block submission entirely | Strictest | Bob can't buy team supplies at all |

### Decision
**A Manager cannot approve their own request.** If the Requester is also a Manager, the request **skips the Manager approval step** and routes directly to Finance (regardless of amount). This is the simplest rule that preserves segregation of duties.

### Consequences
- ✅ No self-approval possible
- ✅ Simple to implement: check `requester_id == approver_id` at submission
- ⚠️ Finance may see more small requests from Managers — acceptable trade-off
- ⚠️ Flagged as **assumption** — needs confirmation from Carol/Bob

---

## ADR-005: Append-Only Audit Log

**Status:** Accepted
**Date:** 2026-07-24
**Deciders:** Dave (IT/Audit)

### Context
Dave was firm: *"we need a record of who did what when — every approve, reject, who, timestamp. For the year-end audit. Nothing should be quietly editable after the fact."*

### Options Considered
| Option | Pros | Cons |
|---|---|---|
| **Append-only `AuditLog` table** | Simple, queryable, tamper-evident | Table grows indefinitely |
| Event sourcing | Full replay, strong auditability | Over-engineered for pilot |
| Application-level logging (files) | No schema change | Hard to query, not tamper-evident |

### Decision
Use an **append-only `AuditLog` table**. No `UPDATE` or `DELETE` operations are permitted on this table. Every state-changing action on a Request writes one row: `(request_id, user_id, action, details, timestamp)`.

### Consequences
- ✅ Satisfies year-end audit requirement
- ✅ Simple to query: `SELECT * FROM AuditLog WHERE request_id = ?`
- ⚠️ Table will grow ~5 rows per request — negligible for pilot scale
- ⚠️ No cryptographic tamper-proofing (hash chaining) — future enhancement if needed

---

## ADR-006: THB-Only Currency for Pilot

**Status:** Accepted (Parked)
**Date:** 2026-07-24
**Deciders:** Carol (Finance), Dave (IT)

### Context
Dave asked *"what about the overseas trips, USD?"* The team decided to *"park it. Default THB for now."*

### Decision
The pilot supports **THB only**. No currency field on Line Items. All amounts are assumed to be in Thai Baht.

### Consequences
- ✅ Simplifies schema (no `currency` column, no exchange rates)
- ⚠️ USD/multi-currency is a known future requirement — schema should be extensible (add `currency` column later with default `'THB'`)
- ⚠️ Overseas trip expenses must be manually converted to THB before entry during the pilot

---

## ADR-007: Issue Tracker — Local Markdown (Pilot)

**Status:** Accepted (Interim)
**Date:** 2026-07-24
**Deciders:** Claude (recommendation)

### Context
The README specifies *"Use JIRA to track the work… either `acli` or using MCP."* However, `acli` installed via npm (`acli@1.1.2`) is a **project scaffolding tool**, not the Atlassian CLI. No JIRA MCP server is configured. `gh` CLI is available but no GitHub remote is set up for this repo.

### Options Considered
| Option | Pros | Cons |
|---|---|---|
| **Local Markdown (`.scratch/`)** | Zero setup, works offline, version-controlled | Not a "real" tracker |
| JIRA via Atlassian CLI | Matches README requirement | Wrong package installed; needs Atlassian account + API token |
| GitHub Issues via `gh` | Real tracker, `gh` is installed | No remote configured for this repo |

### Decision
Use **Local Markdown** (`.scratch/<feature>/issues/`) as the interim issue tracker. This follows the `setup-matt-pocock-skills` convention and keeps all work version-controlled.

### Consequences
- ✅ Can proceed immediately without external account setup
- ✅ Tickets are plain markdown — easy to migrate to JIRA/GitHub later
- ⚠️ No native blocking links, labels, or assignees — tracked via text conventions
- ⚠️ Should migrate to a real tracker before team-wide rollout
