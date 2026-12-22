# Architecture

Version 0.1. Decisions and their trade-offs are in `docs/adr/`.

## Components

```
Author -> upload package to object storage (Vercel Blob, packages/<sha256>.zip, https URL)
      -> fork + pull request (submissions/<slug>/submission.yml with package_url + sha256, YAML only)
                 |
                 v
GitHub Actions
  |-- ci: npm ci, lint, typecheck, unit tests, registry validation, scanner tests, build, audit, SBOM
  |-- extension-gates: download package by URL, verify SHA-256 against submission and registry,
  |                    scanner on the downloaded bytes, reports as JSON/Markdown/SARIF
  |-- dependency-review (pull requests), codeql (main + weekly)
                 |
                 v
Moderator (@nico01f via CODEOWNERS + ruleset) approves, merges to main
                 |
                 v
Vercel builds Next.js portal from main
  |-- reads registry/*.yml at build time
  |-- download links point to content-addressed object storage URLs
  |-- /review reads open pull requests from public GitHub API (revalidate 120 s)
  |-- /api/health reports registry count and commit
```

## Security boundaries

1. The portal is static-first. It never executes extension code and holds no secrets.
2. The scanner runs on ephemeral GitHub runners with read-only repository permission, never executes package code and
   never uses package contents as instructions.
3. The registry is only changed by merged pull requests. The gates recompute hashes of the downloaded package bytes
   (submission and registry) against the pinned SHA-256; a mismatch blocks before a human sees the request. Package
   bytes live in external object storage (Vercel Blob, `packages/<sha256>.zip`), never in the repository: the gate
   rejects any committed `.zip` or `.xpi` under `submissions/` or `public/`.
4. Package bytes are pinned by SHA-256 in the registry and in the submission. A release channel requires a verified
   Mozilla signature, which today no package can obtain from this scanner, so the release channel is closed.

## Data flow of a scan

`scanner/scan.mjs` reads a zip or folder into two maps: allowed files and signature metadata. Checks produce findings
with a rule id and severity. `computeVerdict` maps findings to `SAFE`, `REVIEW` or `UNSAFE` and to allowed channels.
`serializeReport` writes terminal, Markdown, JSON or SARIF. `scanner/scan-pr.mjs` downloads the packages referenced by
changed submissions and registry entries through `scanner/lib/fetchPackage.mjs` (https only, 10 MB cap, 30 s timeout,
4 redirects max), verifies each SHA-256, runs the same scan function on the downloaded bytes, adds structural gate
errors (missing fields, committed package files, hash mismatch), writes reports into `scan-reports/` and fails the job
on gate errors or `UNSAFE`.

## Package storage

Vercel Blob store `ladybird-addons-packages` (public), objects at `packages/<sha256>.zip` or `.xpi`, created by
`scripts/upload-package.mjs` (`@vercel/blob`, `addRandomSuffix: false`, `allowOverwrite: false`). The project holds
`BLOB_READ_WRITE_TOKEN`; local uploads pull it with `vercel env pull .env.local`. Registry and submission YAML reference
the object by https URL and SHA-256; any other https host is accepted when its bytes match the pinned hash. Full
rationale in `docs/adr/0006-package-storage-vercel-blob.md`.

## Static vs semantic analysis

Static checks are deterministic and always run. Semantic analysis runs only when `SCANNER_LLM_API_KEY` and
`SCANNER_LLM_MODEL` are configured and `--no-llm` is not passed. The prompt only includes manifest fields, permission
inventory and bounded excerpts of eligible text files, never binaries. A missing provider is reported as
`skipped_no_provider` and the mode stays `static`.

## Deployment

Vercel project connected to `nico01f/ladybird-addons`. Production deploys from `main`; pull requests get preview
deployments. Environment variables: none required in version 0.1; optional `NEXT_PUBLIC_GITHUB_REPO` overrides the
repository slug used in links and in the review queue.

## Testing

- Root: `vitest` for registry schema, package hash pinning, permission messages and the submission builder.
- Scanner: `vitest` over committed fixtures (clean, traversal, symlink, forbidden file, MV3 service worker only,
  remote script, eval blob, secret, miner, hidden instructions), plus a mocked semantic provider.
- Build: `next build` prerenders home, extension pages, policy pages and the health route.
