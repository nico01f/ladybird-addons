# Ladybird Addons

Community-run marketplace for extensions built for the [Ladybird browser](https://ladybird.org). The catalog, review
flow and security gates live in this repository, and the portal is deployed on Vercel from `main`.

**Independent project.** Not affiliated with, sponsored by, or endorsed by the Ladybird project or Mozilla.

- Portal: https://ladybird-addons.vercel.app
- Registry: `registry/extensions/<slug>/extension.yml` (source of truth, versioned in git)
- Policy pages on the site: `/policies`
- Review queue on the site: `/review`

## How it works

1. An author uploads the package to external object storage (Vercel Blob today) and opens a pull request under
   `submissions/<slug>/` with a `submission.yml` carrying the https `package_url` and the package SHA-256. Package
   bytes are never committed to the repository; the gates reject committed `.zip` and `.xpi` files.
2. GitHub Actions runs `ci` and `extension-gates`. The gates download the package from `package_url`, verify the
   SHA-256 against the submission, and the scanner checks the package structure, manifest, permissions, code patterns,
   hidden content, secrets, signature metadata, heuristic malware signatures, and optionally a semantic analysis when
   a model provider secret is configured. Reports are produced as JSON, Markdown and SARIF.
3. A moderator reviews the report, installs the package in Ladybird, and approves, requests changes or rejects.
4. Only an approved pull request is merged to `main`. The registry entry pins the package hash, signing status,
   channel and permissions. Vercel deploys the portal from `main`.

Nothing merges to `main` without a moderator approval. The branch ruleset requires an approving review from the code
owner (`@nico01f`), the `ci` and `extension-gates` checks, linear history, and blocks direct pushes and force pushes.

## Security model in one screen

| Control | Where |
|---------|-------|
| Package storage | Vercel Blob public store, content-addressed `packages/<sha256>.zip`, uploaded with `npm run upload-package`; no package bytes in git |
| Package limits and safe zip handling | `scanner/lib/readPackage.mjs`, remote download guards in `scanner/lib/fetchPackage.mjs` |
| Manifest and Ladybird compatibility rules | `scanner/checks/manifest.mjs` |
| Code patterns, hidden content, underdeclared hosts | `scanner/checks/code.mjs` |
| Secret scan | `scanner/checks/secrets.mjs` |
| Heuristic malware signatures | `scanner/rules/signatures.json` |
| Signature metadata inspection | `scanner/checks/signature.mjs` |
| Triage policy, verdict, reports | `scanner/lib/report.mjs` |
| Pull request gates and registry integrity | `scanner/scan-pr.mjs`, `.github/workflows/extension-gates.yml` |
| Dependency, CodeQL and audit checks | `.github/workflows/ci.yml`, `codeql.yml`, `dependency-review.yml` |
| Review and takedown rules | `docs/policies/review-process.md`, `docs/policies/takedown.md` |
| Signing policy | `docs/policies/signing.md` (verification chain pending, so all listings are `dev`) |

Full rule table and triage mapping: [docs/policies/security-gates.md](docs/policies/security-gates.md).

## Channels

- `release`: requires a verified Mozilla signature on the exact package bytes. Shown as **Signed**.
- `dev`: every accepted package, including unsigned. Shown as **Dev only**. Ladybird 2026.51.1 and later block unsigned
  packages by default, so users enable *Allow unsigned extensions* in Advanced settings for each install.

Scanner 0.1 does not yet verify the Mozilla certificate chain. Until it does, every listing stays in `dev` and the
site says so. See [docs/adr/0004-signing-policy.md](docs/adr/0004-signing-policy.md).

## Local development

Requirements: Node 22 or newer.

```
npm ci
npm test
npm run test:scanner
npm run lint
npm run typecheck
npm run validate:registry
npm run build
npm run dev
```

Open http://localhost:3000. Useful commands:

```
npm run scan:example
npm run upload-package -- path/to/package.zip   # needs BLOB_READ_WRITE_TOKEN (vercel env pull .env.local)
node scanner/scan.mjs --input scanner/fixtures/mv2-clean.zip --format markdown
node scanner/scan.mjs --input scanner/fixtures/remote-script.zip --gate
cd scanner && npm test
```

## Repository map

| Path | What it is |
|------|------------|
| `app/` | Next.js 16 App Router portal with Bootstrap 5.3 |
| `components/` | UI components (catalog, submission builder, navigation) |
| `lib/` | Registry schema, permission messages, policies, constants |
| `shared/permissions.json` | Plain-language messages for permissions, used by portal and scanner |
| `scanner/` | Static and optional semantic scanner, CLI, pull request gate runner, fixtures, tests |
| `registry/` | Published listings, one folder per extension |
| `submissions/` | Pull request submission manifests (YAML only, no package bytes) and the example |
| `docs/policies/` | Policies rendered on the site |
| `docs/adr/` | Architectural decisions |
| `docs/context.md` | Current state of the project for contributors |
| `.github/workflows/` | CI, extension gates, dependency review, CodeQL |

## Status

Version 0.1 is a working, deployed portal backed by the git registry with the pull request submission flow. Portal
accounts with email verification, database-backed review queue, package hosting on object storage and verified
Mozilla signature chains are planned. See [ROADMAP.md](ROADMAP.md) and [docs/context.md](docs/context.md).

## License

Code is MIT (`LICENSE`). Registry metadata and documentation are CC0-1.0.
