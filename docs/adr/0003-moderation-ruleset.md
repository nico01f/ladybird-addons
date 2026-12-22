# ADR-0003: Moderation gate through branch ruleset and CODEOWNERS

Status: accepted
Date: 2026-12-22

## Context

The owner requires that nothing merges to `main` without moderator approval, and that the owner is the moderator in
first instance. The repository is under a personal account, so only one human can approve today.

## Decision

A branch ruleset protects `main`:

- Pull request required, at least one approving review, approval from a code owner required (`CODEOWNERS` assigns
  every path to `@nico01f`).
- Stale approvals dismissed when new commits are pushed; approval required from someone other than the last pusher.
- Required status checks: `ci` and `extension-gates`, with strict up-to-date branch requirement.
- Linear history, no force pushes, no deletions, direct pushes blocked.
- Bypass is limited to the repository owner role so the moderator can merge changes they authored, because GitHub
  does not allow self-approval. External contributions cannot bypass anything.

## Consequences

- No external pull request can merge without an explicit moderator approval and green checks.
- Changes authored by the moderator are merged by the moderator using the owner bypass; the ruleset does not pretend
  to create a second reviewer that does not exist.
- When a second moderator exists, remove the owner bypass, add the second moderator to `CODEOWNERS`, and raise the
  approval count for new listings if needed.

## Alternatives considered

- Classic branch protection: works, but rulesets give a clearer list of bypass actors and JSON export for audit.
- Separate bot account as sole approver: adds an account without adding human judgment.

## Exceptions and fallback

The owner bypass is the declared exception to "approval required". It exists because of the self-approval limitation
for a single maintainer.
