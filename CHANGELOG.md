# Changelog

All notable changes to this project are documented in this file. The format follows Keep a Changelog and the project
uses Semantic Versioning for the portal and `schema_version` for the registry.

## [0.1.0] - 2026-12-22

### Added

- Next.js 16 portal with Bootstrap 5.3: catalog, extension detail, version history, submission builder, moderation
  queue, policy pages, health endpoint.
- Git registry at `registry/extensions/<slug>/extension.yml` validated with zod.
- Submission flow through pull requests with `submission.yml`, SHA-256 pinning and an example fixture.
- Scanner with static checks (zip safety, manifest and Ladybird compatibility, permissions, code patterns, hidden
  content, secrets, signature metadata, heuristic signatures) and optional semantic analysis.
- Report formats: terminal, JSON, Markdown, SARIF, with triage policy and gate mapping.
- GitHub Actions: `ci`, `extension-gates`, `dependency-review`, `codeql`.
- Policies in `docs/policies/` and ADRs in `docs/adr/`.
- Branch ruleset on `main` requiring moderator approval and passing checks.

### Known limits

- Mozilla signature chain verification is not implemented; every listing is `dev`.
- Portal accounts, database and object storage are not part of this version.
