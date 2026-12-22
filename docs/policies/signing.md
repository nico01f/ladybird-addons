# Signing policy

## What Ladybird does

Ladybird 2026.51.0 installs extensions from `.xpi` and `.zip` files. Ladybird 2026.51.1 verifies Mozilla's signature
on extension packages and blocks unsigned packages by default. Advanced settings can allow unsigned packages, with a
confirmation for each installation.

## Channels

| Channel | Requirement | Shown as |
|---------|-------------|----------|
| `release` | Verified Mozilla signature on the exact package bytes | Signed |
| `dev` | Any accepted package, including unsigned or unverified signatures | Dev only |

The registry schema and the extension gates reject a `release` version whose signing status is not verified. A
`dev` package page explains the Advanced setting and warns that each install needs confirmation.

## How to obtain a signed package

Mozilla signs add-ons listed on addons.mozilla.org, including unlisted versions intended for self-distribution. The
publishing guide describes the process. This project does not run a signing service and does not sign packages.

## Current verification status

Scanner 0.1 reads `META-INF/mozilla.rsa`, `META-INF/cose.sig` and `META-INF/manifest.mf`, reports the signer name when
`openssl` is available, and stops at `signature_present_unverified`. Certificate chain and digest verification against
Mozilla roots is the next security milestone. Until it lands, every package stays in `dev`, including packages that
carry Mozilla signature files. This is deliberate: the site does not claim a verification it cannot perform.

## What users should know

A signature proves the package is the one Mozilla reviewed for identity and integrity. It says nothing about whether
the permissions fit the purpose. Read the permission list and the publisher confirmation on the extension page.
