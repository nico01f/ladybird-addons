# ADR-0004: Signing policy and channel separation

Status: accepted
Date: 2026-12-22

## Context

Ladybird 2026.51.0 installs extensions from `.xpi` and `.zip` files. Ladybird 2026.51.1 verifies Mozilla's signature
on extension packages and blocks unsigned packages by default; an Advanced setting can allow unsigned packages with a
confirmation per install. There is no third-party signing by Ladybird and no browser store. Our scanner does not yet
verify the Mozilla certificate chain or the COSE signature against Mozilla roots.

## Decision

Two channels:

- `release`: requires a verified Mozilla signature on the exact package bytes. The registry schema and the CI gate
  reject a release version without it.
- `dev`: every accepted package, including unsigned or unverified. The extension page explains the Advanced setting
  and the risk.

Scanner 0.1 classifies a package as `unsigned`, `signature_present_unverified`, or `invalid` (manifest.mf without a
signature file). Until chain verification lands, `allowed_channels` is always `["dev"]` and the site claims no
signature verification. The signing verification is implemented as one module (`scanner/checks/signature.mjs`) so the
change is isolated.

## Consequences

- No package can be presented as verified before the scanner actually verifies it.
- Publishers who already have AMO-signed packages must publish in `dev` until the verification module lands.
- When verification lands: implement PKCS#7 and COSE checks, test with a real signed package and a tampered copy,
  update `signing.mjs`, the registry gate and this ADR.

## Alternatives considered

- Trust the presence of `META-INF/mozilla.rsa` as signed: rejected, the file can be copied from another package.
- Let the user's browser be the verifier and label the package signed: rejected, the site would still misstate what
  it knows.

## Exceptions and fallback

If chain verification cannot be completed, keep every listing in `dev`, require a moderator install test and state
the limit on every page. That fallback is already the current behavior.
