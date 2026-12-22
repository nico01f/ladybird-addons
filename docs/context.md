# Project context

Living state document for contributors and future sessions. Update it in the same pull request that changes the state.

## Current state (v0.1, 2026-12-22)

- Portal deployed on Vercel from `main` of `nico01f/ladybird-addons`.
- Data comes from `registry/extensions/*/extension.yml` read at build time. No database, no cookies, no accounts.
- Submission flow is pull request based: `submissions/<slug>/submission.yml` only. Package bytes are never committed.
- Package storage is a public Vercel Blob store `ladybird-addons-packages` (store_sxJBg6srFhrU6vGJ, region iad1),
  linked to the Vercel project. Objects are content-addressed: `packages/<sha256>.zip` or `.xpi`, uploaded with
  `scripts/upload-package.mjs` (`npm run upload-package -- path/to/package.zip`). Package binaries were removed from
  git history on 2026-12-22 and `validate:registry` plus the gates reject committed `.zip`/`.xpi` under
  `submissions/` and `public/`.
- One listing exists: `hello-ladybird`, marked `example: true`, channel `dev`, unsigned. Its package lives in Blob:
  `https://sxjbg6srfhru6vgj.public.blob.vercel-storage.com/packages/7d67fb67c2c10846195c71f1db8572e38c981f985951601622545bccc91fd918.zip`
- Moderation: branch ruleset on `main` with required code owner approval (`@nico01f`), required checks `ci` and
  `extension-gates`, linear history, owner bypass for self-authored changes.
- Security gates: `scanner/` static checks plus optional semantic analysis (skipped without provider secrets). Gates
  download the package from `package_url` (https only, size and timeout limits, redirect limit) and verify its
  SHA-256 against the submission and against the registry entry before scanning.
- Signature chain verification is not implemented. Every listing is limited to `dev`.
- Visual system follows ladybird.org (palette, General Sans, indigo band, pill buttons). Tokens, decisions and
  exceptions live in `docs/design.md`; the only bundled font is `app/fonts/GeneralSans-Variable.woff2` (see
  `app/fonts/NOTICE.md`).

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
npm run upload-package -- path/to/package.zip   # needs BLOB_READ_WRITE_TOKEN from vercel env pull
node scanner/scan.mjs --input scanner/fixtures/remote-script.zip --gate
```

## Known limits

1. Portal accounts with verified email, per-version confirmation code and attestation records are not implemented.
   GitHub verified accounts and moderator review cover identity for now.
2. Mozilla signature verification stops at metadata inspection (`signature_present_unverified`).
3. Semantic analysis requires `SCANNER_LLM_API_KEY`, `SCANNER_LLM_MODEL` in the workflow environment.
4. `/review` reads the public GitHub API without a token and can hit the 60 requests per hour limit.
5. Upload to Blob is a moderator tool today. Authors can submit any https URL that serves the exact bytes; the gates
   verify the hash. A portal upload endpoint with accounts and rate limits is the next step.
6. Test fixtures under `scanner/fixtures/` stay in the repository: they are tiny synthetic inputs for the scanner tests,
   not extension packages.

## Next milestones

1. Signature verification module with PKCS#7 and COSE checks and real signed-package fixtures.
2. Database (Neon), email verification (Resend) and an authenticated upload endpoint that writes to the Blob store.
3. Second moderator, remove the owner bypass from the ruleset.
4. First real extension in the catalog.
