# Contributing

Thanks for helping. This project is English only: code, comments, docs, commit messages and pull requests.

## Setup

Requirements: Node 22 or newer, npm.

```
npm ci
cd scanner && npm ci && cd ..
npm test
npm run test:scanner
```

`scanner/` has its own `package.json` and lockfile on purpose: the scanner runs in its own workflow step and its
dependencies do not need to match the portal.

## Checks before opening a pull request

```
npm run lint
npm run typecheck
npm test
npm run test:scanner
npm run validate:registry
npm run build
```

All must pass. Paste the real output in the pull request under Verification.

## Commits and pull requests

- Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, `ci:`, `security:`.
- Sign off your commits with `git commit -s` (DCO).
- Keep pull requests small and focused. One concern per pull request.
- The pull request template asks for what changed, how it was verified, and risk with rollback.
- `main` is protected: a moderator approval and the `ci` and `extension-gates` checks are required. Do not ask for the
  rules to be bypassed; fix the finding or explain it in the pull request.

## Adding or changing a submission

Submissions go through pull requests, not through an account system in version 0.1. Read
`docs/policies/publishing.md` and use the form on `/submit` to generate `submission.yml`. CI blocks on any mismatch
between the file hash and the pinned SHA-256.

## Changing the scanner or a policy

- A new scanner rule needs a fixture under `scanner/fixtures/` and a test in `scanner/test/scan.test.mjs`.
- Bump `RULESET_VERSION` in `scanner/lib/report.mjs` when a rule changes severity or meaning.
- Policy changes are pull requests against `docs/policies/` and are rendered on the site after review.
- Architectural changes need an ADR in `docs/adr/` using the template.

## Adding a dependency

Say why in one line in the pull request. Prefer no dependency over a small one. The scanner should stay small and
auditable. Dependabot opens weekly updates; they still need the full check list.

## Reporting security problems

See `SECURITY.md`. For a published extension, use the Report this extension link on its page.
