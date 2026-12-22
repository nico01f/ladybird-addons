# Project context

Living state document for contributors and future sessions. Update it in the same pull request that changes the state.

## Current state (v0.1, 2026-12-22)

- Portal deployed on Vercel from `main` of `nico01f/ladybird-addons`.
- Data comes from `registry/extensions/*/extension.yml` read at build time. No database, no cookies, no accounts.
- Submission flow is pull request based: `submissions/<slug>/{submission.yml,package.zip}`.
- Packages live in `public/packages/` and are pinned by SHA-256 in the registry.
- One listing exists: `hello-ladybird`, marked `example: true`, channel `dev`, unsigned.
- Moderation: branch ruleset on `main` with required code owner approval (`@nico01f`), required checks `ci` and
  `extension-gates`, linear history, owner bypass for self-authored changes.
- Security gates: `scanner/` static checks plus optional semantic analysis (skipped without provider secrets).
- Signature chain verification is not implemented. Every listing is limited to `dev`.

## Commands

```
npm ci
npm test
npm run test:scanner
npm run lint
npm run typecheck
npm run validate:registry
npm run build
npm run scan:example
node scanner/scan.mjs --input scanner/fixtures/remote-script.zip --gate
```

## Known limits

1. Portal accounts with verified email, per-version confirmation code and attestation records are not implemented.
   GitHub verified accounts and moderator review cover identity for now.
2. Mozilla signature verification stops at metadata inspection (`signature_present_unverified`).
3. Semantic analysis requires `SCANNER_LLM_API_KEY`, `SCANNER_LLM_MODEL` in the workflow environment.
4. `/review` reads the public GitHub API without a token and can hit the 60 requests per hour limit.
5. Package files live in the git repository under `public/packages/`.

## Next milestones

1. Signature verification module with PKCS#7 and COSE checks and real signed-package fixtures.
2. Database (Neon), email verification (Resend) and object storage (R2) for portal accounts and uploads.
3. Second moderator, remove the owner bypass from the ruleset.
4. First real extension in the catalog.
