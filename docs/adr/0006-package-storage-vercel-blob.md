# ADR-0006: Package storage on Vercel Blob with content-addressed URLs

Status: accepted
Date: 2026-12-22
Supersedes the storage part of ADR-0002.

## Context

Version 0.1 stored package bytes in the git repository (`public/packages/` and `submissions/<slug>/package.zip`).
Extension packages are binaries up to 10 MB; keeping them in git bloats every clone and every pull request, and mixes
distribution artifacts with source history. A browser-extension registry needs object storage or an artifact store for
package bytes while the registry keeps only metadata and hashes.

At migration time the repository had one 1150-byte example package. Vercel CLI was authenticated and exposes
`vercel blob create-store`, `vercel blob put`, `vercel blob list`, `vercel blob delete`. A public Blob store
`ladybird-addons-packages` (store_sxJBg6srFhrU6vGJ, region iad1) was created and linked to the Vercel project; the
project environment holds `BLOB_READ_WRITE_TOKEN`.

## Decision

1. Package bytes live outside git. Current store: Vercel Blob, public access, objects at `packages/<sha256>.zip` or
   `.xpi` (content-addressed, `addRandomSuffix: false`, `allowOverwrite: false`).
2. `scripts/upload-package.mjs` (root devDependency `@vercel/blob`) computes the SHA-256, uploads the file and prints
   `url`, `sha256` and `size_bytes`. It requires `BLOB_READ_WRITE_TOKEN`, pulled locally with `vercel env pull`.
3. `submissions/<slug>/submission.yml` carries `package_url` (https) and `sha256`; the submission folder holds no
   package. Registry versions carry the same `package_url` and `sha256`.
4. The gate (`scanner/scan-pr.mjs`) rejects any committed `.zip` or `.xpi` under `submissions/` or `public/`,
   downloads `package_url` through `scanner/lib/fetchPackage.mjs` (https only, 10 MB cap, 30 s timeout, 4 redirects
   max), verifies the SHA-256 against the submission or registry entry, and scans the downloaded bytes in a temp
   directory that is deleted afterwards.
5. `validate:registry` enforces https URLs and rejects committed package files in the same directories.
6. The example package was uploaded to
   `https://sxjbg6srfhru6vgj.public.blob.vercel-storage.com/packages/7d67fb67c2c10846195c71f1db8572e38c981f985951601622545bccc91fd918.zip`
   and the package files were purged from git history with `git filter-branch` and a force push (owner bypass on the
   branch ruleset). `scanner/fixtures/*.zip` stay: they are tiny synthetic scanner test inputs, not extension packages.

## Consequences

- Pull requests contain text only; forks and CI checkouts stay small.
- Downloads come from the Blob CDN; the registry pins the bytes by hash, so a compromised or swapped object fails the
  gate and a manual hash check.
- The repository only stores what can be reviewed in a diff.
- An upload by an author without the store token is not yet self-service: today they either submit an https URL that
  serves the exact bytes or ask the moderator to run `npm run upload-package`. An authenticated portal upload endpoint
  writing to the same store is the next milestone.
- The Blob store is public; unpublished submissions hosted by authors are not mirrored into it until a moderator uploads
  them during approval.

## Alternatives considered

- Git LFS: still stores bytes in GitHub, adds bandwidth quota and does not solve public distribution.
- GitHub Releases as package storage: moves bytes out of git but keeps the artifact on GitHub, contrary to the
  requirement to use storage outside the repository.
- Cloudflare R2: matches the original plan and remains a supported target; blocked at migration time because no
  Cloudflare credentials were available. `package_url` is provider-agnostic, so moving to R2 is a URL rewrite plus a
  new upload adapter.

## Exceptions and fallback

The example listing points to the Blob store; every other listing can point to any https URL whose bytes match the
pinned SHA-256. If the Blob store is unavailable, existing packages cannot be downloaded; the registry remains readable
and a mirror can be produced by uploading the same bytes to another store and updating `package_url` through a pull
request. Scanner test fixtures remain committed under `scanner/fixtures/` as test data.
