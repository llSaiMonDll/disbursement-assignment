# Disbursement Assignment

## Git Workflow Rules

### Worktree (MANDATORY)
- **Always create a new worktree before starting work on any task.**
- Use the `EnterWorktree` tool or `git worktree add` to create an isolated worktree.
- Never work directly on the `main` branch.

### Pull Requests (MANDATORY)
- **Never push to `main` directly.**
- All changes must go through a Pull Request via `gh pr create`.
- Workflow: worktree branch -> commit -> push branch -> `gh pr create` -> merge via PR.

### Remote
- `origin` = https://github.com/llSaiMonDll/disbursement-assignment (push target)
- `upstream` = https://github.com/batprem/disbursement-assignment (source)

## Agent skills

### Issue tracker

Issues are tracked as local markdown files in `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage labels are used. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context domain model. See `docs/agents/domain.md` and `CONTEXT.md`.
