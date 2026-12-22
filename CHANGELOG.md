# Changelog

All notable changes to this project are documented in this file. The format follows Keep a Changelog and the project
uses Semantic Versioning for the portal and `schema_version` for the registry.

## [Unreleased]

### Changed

- Redesigned the portal after the ladybird.org visual language: white canvas, violet accent `#6a39db`, brand
  indigo band `#2a1373` to `#190c4a`, General Sans variable bundled locally, pill buttons, 12px cards, light
  footer and a translucent sticky header with an original four-tile mark (`components/BrandMark.tsx`).
- New home: light hero with radial glow and a browser-window preview built from real registry data, three-column
  brand band, single-listing feature card in the catalog, 2x2 submission path cards, harmonised inner page
  headers and 404 page. Decisions and exceptions in `docs/design.md`.

- Package storage moved out of git to a public Vercel Blob store at content-addressed paths `packages/<sha256>.zip`.
  `submission.yml` and the registry require an https `package_url`; committed `.zip`/`.xpi` files under `submissions/`
  or `public/` are rejected by `validate:registry` and by the extension gates.
- Gates download the package from `package_url` with https-only, 10 MB cap, 30 s timeout and redirect limit, verify
  its SHA-256 against the submission and the registry, then scan the downloaded bytes.
- Added `scripts/upload-package.mjs` (`npm run upload-package`) and `.env.example` with `BLOB_READ_WRITE_TOKEN`.
- Package binaries purged from git history (`git filter-branch`) and the example package uploaded to Blob.
- `/submit` form generates `package_url`; publish and security-gate docs updated; ADR-0006 added.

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
