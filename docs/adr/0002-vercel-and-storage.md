# ADR-0002: Hosting on Vercel and package storage in the repository for version 0.1

Status: accepted. Package storage part superseded by ADR-0006 (Vercel Blob, content-addressed URLs).
Date: 2026-12-22

## Context

The plan targets Vercel for the Next.js portal, Neon Postgres for the index and Cloudflare R2 for packages. At the
first deploy, no Neon or R2 or email credentials exist yet, and the user asked to bring the site up on Vercel connected
to the repository with the moderation gate active.

## Decision

Version 0.1 deploys the portal to Vercel from `main` with no database and no object storage. Registry data is read
from git at build time. Packages under `public/packages/` are served as static files and pinned by SHA-256 in the
registry. The review queue page reads open pull requests from the public GitHub API with a 2 minute revalidation.
Submissions use GitHub accounts (which require verified email to contribute) through pull requests.

## Consequences

- The site works today with zero secrets and zero recurring cost beyond the existing accounts.
- Package files are in the repository, which is fine for the 10 MB cap and a small catalog, and a migration to
  content-addressed object storage is documented as the next step.
- Portal accounts with email verification, per-version confirmation codes and a database audit log are pending
  credentials (Neon, Resend) and are listed in ROADMAP.md.
- The `/review` page depends on the unauthenticated GitHub API rate limit (60 requests per hour per server IP); the
  page falls back to a link to the pull request list on error.

## Alternatives considered

- Vercel Blob or Neon provisioned through the marketplace: blocked without credentials and interactive account setup.
- GitHub Releases as package storage: valid option later, but harder to verify inside CI than a file under `public/`.

## Exceptions and fallback

If the repository size becomes a problem, move package files to R2 or GitHub Releases and keep `package_url` in the
registry, updating the registry gate to fetch and hash the remote object. If the GitHub API rate limit affects
`/review`, add a server token or replace the page with a static link to pull requests.
