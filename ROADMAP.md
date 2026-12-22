# Roadmap

## Now (v0.1, current)

- Deployed portal on Vercel connected to `main`
- Git registry as the source of truth for listings
- Pull request submission flow with SHA-256 binding
- Security gates: package, manifest, permissions, code, hidden content, secrets, signatures, heuristic signatures
- Optional semantic analysis when a provider secret is configured
- Branch ruleset with required moderator approval, required checks, no direct pushes
- Policies rendered on the site

## Next

- Verify Mozilla signature chains and COSE digests in the scanner, then enable the `release` channel
- Portal accounts with verified email and per-version confirmation code
- Database-backed review queue, audit log and attestation records
- Package storage on object storage with content-addressed keys
- Real extension in the catalog (signed release and a dev example)
- Image screenshots in listings

## Later

- Two-reviewer rule for new listings and permission increases
- TOTP for moderators
- Verified source ownership (GitHub OAuth linking)
- Public JSON API for catalog clients
- Search upgrade when the registry grows
- Transparency reports under `docs/transparency/`

## Not planned

Official integration with Ladybird, remote install or auto-update inside the browser, payments, ratings, telemetry.
