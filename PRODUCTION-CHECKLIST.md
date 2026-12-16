# OpenCode production checklist — archived migration snapshot

> **MOVED — DO NOT CLAIM TASKS HERE.** The authoritative production tracker is now [Agent-Production-Tracker](https://github.com/walladanger/Agent-Production-Tracker). Use its [live coding checklist](https://github.com/walladanger/Agent-Production-Tracker/blob/production-state/PRODUCTION-CHECKLIST.md), [maintenance checklist](https://github.com/walladanger/Agent-Production-Tracker/blob/production-state/MAINTENANCE-CHECKLIST.md), and `tracker.py` CLI. See the [migration map](https://github.com/walladanger/Agent-Production-Tracker/blob/main/docs/OPENCODE-MIGRATION.md) for the replacement task IDs. This branch is retained for historical reference only and must not be merged into `dev`. All eleven original claims were unchecked at migration; verify any unrecorded work before beginning a replacement task.

---

## Original tracker (historical, no longer authoritative)

Former coordination tracker: this file on branch **production-tracker**. Application integration target: **dev**. This coordination branch is permanent and is not a feature branch or a PR candidate. Do not merge it into dev. Read dev's AGENTS.md and relevant nested instructions before coding.

Adapted from [Revline's production operating standard](https://github.com/walladanger/Revline/blob/main/AGENTS.md): stable task IDs, explicit ownership, stage gates, evidence, remote handover, and verified integration. Unlike Revline's completion-only checkbox, this tracker has a separate claim checkbox. A checkbox is a visible record, not a lock by itself.

## Mandatory claim procedure — before touching code

1. Fetch the latest remote production-tracker branch. Use a dedicated tracker clone/worktree, not your coding worktree.
2. Choose an unchecked Claim row that is READY, with satisfied dependencies. Confirm no other task owns overlapping branches/files. Read the associated PR and current dev instructions.
3. Change only that task's Claim from [ ] to [x]; set Owner to your exact bot name, status CLAIMED, and add UTC timestamp, session ID, intended branch/PR and scope. Do not check Done.
4. Commit the tracker change and push normally (never force). A successful normal fast-forward push is required **before** coding. The remote Git ref update serializes concurrent claims. If two agents claim from the same tracker revision, the second stale push must fail; discard/rebuild only your unpushed claim from the newest remote tracker, not another agent's changes. If your intended row is now claimed, choose another READY row. Do not automatically merge or rebase stale claim edits.
5. Fetch again and confirm the remote row names you and your session ID. Only then begin coding. If push outcome is uncertain, fetch and inspect before proceeding. A message in group chat, issue comment, local checkbox or local commit alone is NOT a claim.
6. Maintain the same claim until explicit handover/release. Update status and evidence using the same fetch/edit/commit/normal-push protocol. Never clear another agent's claim without Warwick's authorization. No automatic claim expiry.

Example (PowerShell; first time, choose an unused directory):
```powershell
git clone --single-branch --branch production-tracker https://github.com/walladanger/opencode.git opencode-production-tracker
Set-Location opencode-production-tracker
git fetch origin production-tracker
git merge --ff-only origin/production-tracker
# Edit PRODUCTION-CHECKLIST.md: exactly one READY task, set Claim, Owner, status, timestamp and session.
git add PRODUCTION-CHECKLIST.md
git commit -m "docs: claim OC-110 as Repo Lead"
git push origin HEAD:production-tracker
# If push fails, STOP; do not code or force-push. Save any unrelated work separately.
# In this dedicated tracker checkout ONLY, after verifying no unrelated local work:
# git fetch origin production-tracker
# git reset --hard origin/production-tracker
# Read latest rows, choose an available task and retry from the beginning.
git fetch origin production-tracker
git show origin/production-tracker:PRODUCTION-CHECKLIST.md
```

Do not edit the canonical tracker on dev or in a feature PR. Do not use the GitHub web checkbox or an issue body edit to claim a task: these lack the mandatory Git push conflict gate. If you cannot access Git or push, report BLOCKED and request an explicit assignment from Warwick; no uncoordinated implementation.

## Team and lifecycle

Warwick: commander; authorizes merge, destructive changes, release/build/deployment workflows. ChatGPT: technical direction and independent final audit when available; no claimed audit until actual review. Repo Lead and Lead Programmer: equal coding engineers, separate worktrees and independent tasks. GitHub Ops: RTX 4070, inventory, logs, command execution, queue maintenance and evidence; no complex code changes. Both coding engineers should work concurrently wherever independent.

Status: BACKLOG, READY, CLAIMED, IMPLEMENTING, TESTING, REVIEW, MERGE_READY, BLOCKED, REOPENED, DONE. Claim [x] means reserved, not completed. Done [x] means merged into dev and verified on integrated revision; only after owner approval and actual evidence. A reopened task clears Done and records prior evidence. A claim can be released with explicit handover, preserving history; another agent must then claim via the same protocol.

## Live vertical roadmap

Snapshot: initial queue based on observed open PRs #11, #12, #13 and previously requested feature areas. Refresh current state before work. Candidate branch names must be verified. No task below is asserted completed or currently claimed.

### OC-010 — Active branch and PR inventory
- [ ] Claim — Owner: unassigned | Status: READY | Session/UTC: — | Branch/PR: — | Scope: inventory only
- [ ] Done — Evidence: —
- Eligible: GitHub Ops. Fetch active branches, distinguish fork work from inherited upstream, list PRs, CI/reviews/conflicts and exact SHAs; create one child task per meaningful independent branch; identify existing PRs and overlap. Do not create redundant PRs or include production-tracker.
- Acceptance: evidence-backed branch/PR matrix; no duplicate IDs; each actionable item has scope, dependencies and test gate.

### OC-110 — Desktop dev profile race (PR #11)
- [ ] Claim — Owner: unassigned | Status: READY | Session/UTC: — | Branch/PR: fix/desktop-dev-profile-race / #11 | Scope: desktop profile lifecycle
- [ ] Done — Evidence: —
- Eligible: Repo Lead or Lead Programmer. Verify atomic clone creation, application identity finding, concurrent launch regression and cleanup. Inspect current PR head and comments first.
- Acceptance: targeted regression, relevant desktop checks, no unresolved review findings, independent audit and owner-approved integration.

### OC-120 — Composer and CI failures (PR #13)
- [ ] Claim — Owner: unassigned | Status: READY | Session/UTC: — | Branch/PR: fork-ci-layout / #13 | Scope: composer layout and CI runner compatibility
- [ ] Done — Evidence: —
- Eligible: Repo Lead or Lead Programmer. Reproduce current failures; verify composer expectations and appropriate runner compatibility; repair without weakening coverage.
- Acceptance: affected UI/browser and Rust checks as applicable, verified CI on head, audit and integration.
- Exclusive scope: CI workflow files shared with OC-130 must not be edited concurrently.

### OC-130 — Fork CI consolidation (PR #12)
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: chore-fork-ci / #12 | Scope: CI workflow definitions
- [ ] Done — Evidence: —
- Dependency: reconcile overlap with OC-120 before READY. Preserve automatic security and code-quality checks; no automatic compilation/release/deployment without Warwick approval. Compare required checks and ensure no missing coverage.
- Acceptance: validated workflow and authorized checks, no lost required coverage, review and integration.

### OC-210 — Subagent recovery
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: inventory required | Scope: subagent lifecycle
- [ ] Done — Evidence: —
- Dependency: OC-010. Confirm actual branch, PR, overlapping recovery work; add regression tests for failure/recovery and verify integration.

### OC-220 — Durable subagent links
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: inventory required | Scope: durable agent links
- [ ] Done — Evidence: —
- Dependency: OC-010; reconcile with OC-210. Validate persistence, restart, stale links, and recovery.

### OC-230 — Background agent restart and recovery
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: inventory required | Scope: background lifecycle
- [ ] Done — Evidence: —
- Dependency: OC-010; split independent branches into child tasks and establish overlap gates. Verify restart, cancellation, checkpoint, cleanup and recovery.

### OC-240 — Context budgeting
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: inventory required | Scope: context limits
- [ ] Done — Evidence: —
- Dependency: OC-010. Verify limits, compaction, overflow and regression tests.

### OC-250 — Right-pane subagent interface
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: inventory required | Scope: UI
- [ ] Done — Evidence: —
- Dependency: OC-010; coordinate composer/shared UI files with OC-120. Verify layout, switching, state and regressions without changing unrelated appearance.

### OC-300 — Remaining active branches and missing PRs
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: inventory required | Scope: coordination
- [ ] Done — Evidence: —
- Dependency: OC-010. Expand into one child per meaningful branch. Open draft PRs only after comparing against dev and checking existing PRs. Keep this parent open until all required children are resolved.

### OC-400 — Final independent audit and integration
- [ ] Claim — Owner: unassigned | Status: BACKLOG | Session/UTC: — | Branch/PR: per candidate | Scope: final verification
- [ ] Done — Evidence: —
- Dependency: relevant implementation task reaches REVIEW. Add per-PR audit child tasks; send actual diffs, SHAs and test evidence to ChatGPT via Warwick/group handoff. Correct findings and rerun checks. No merge without Warwick approval. Verify merged revision before checking Done.

## Per-task production gates (record in each PR / tracker evidence)

- [ ] Baseline, exact SHA, dependencies and ownership verified.
- [ ] Root cause reproduced; acceptance criteria and actual commands identified.
- [ ] Regression test demonstrates defect where feasible.
- [ ] Minimal coherent repair implemented; no unrelated changes.
- [ ] Relevant tests, lint, type checks and authorized CI run; exact results recorded.
- [ ] Commit pushed, PR linked, remote head verified.
- [ ] Independent final audit performed; findings resolved and retested.
- [ ] Required checks and review gates pass; Warwick authorizes merge.
- [ ] Integrated dev revision verified; record merge SHA and mark Done.

Handoff: task ID, owner/session, branch/PR, base/head SHA, modified files, root cause, test commands/results/exit codes, CI links, risks, status and next action. Preserve evidence history; no secrets or unredacted logs. Do not invent results. If the local bots cannot reach ChatGPT directly, post the handoff to the group for Warwick to relay. Do not mark audit complete until ChatGPT actually reviews.

## History

- Tracker initialized: all tasks unclaimed and unverified. No implementation, CI runs or merges performed by initialization.
