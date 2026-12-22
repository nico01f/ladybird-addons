# ADR-0001: Git registry with pull request publication

Status: accepted
Date: 2026-12-22

## Context

A community marketplace needs an auditable record of what is published, who approved it and which bytes were
approved. The project starts with one moderator and no database budget. Similar community marketplaces (Obsidian
community plugins, Raycast store, Homebrew taps) keep their registry in git and use pull requests as the review
record.

## Decision

`registry/extensions/<slug>/extension.yml` is the source of truth for public listings. The portal reads it at build
time; there is no database in version 0.1. Submissions arrive as pull requests under `submissions/<slug>/` with a
package and `submission.yml`. CI verifies hashes and runs the scanner; a moderator approves; the merge publishes.

## Consequences

- Every published version has a public, signed-off review trail in git.
- Rollback is a revert. The deployed site always matches `main`.
- Large numbers of submissions or versions will need a database index and object storage; those become derived
  indexes, never the source of truth.
- Packages added to the repository must stay small (10 MB limit per package).

## Alternatives considered

- Database only: simpler writes, loses the public audit trail and requires credentials from day one.
- Separate registry repository: more moving parts for a project this size.

## Exceptions and fallback

The example fixture lives in `submissions/hello-ladybird/` and `public/packages/` with `example: true`. Real listings
must carry an attestation block.
