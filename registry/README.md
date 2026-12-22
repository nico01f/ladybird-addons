# Registry

`registry/extensions/<slug>/extension.yml` is the public listing record. The portal reads these files at build time.
Postgres is not used in version 0.1. Package bytes are not stored in the repository: every version points to an
https `package_url` in external object storage (Vercel Blob today) at a content-addressed path
`packages/<sha256>.zip` or `.xpi`.

A listing is added or changed only by a pull request that a moderator approves. The extension gates verify that:

1. The folder name matches `slug`.
2. `package_url` is an https URL to external storage; site-relative paths and committed packages are rejected.
3. The package is downloaded and its SHA-256 matches the `sha256` pinned in the registry entry.
4. Every version has scanned clean or has only review-level findings, with no blocking finding.
5. `channel: release` is allowed only with a verified Mozilla signature. In version 0.1 the scanner cannot verify the
   signature chain yet, so every listing is `channel: dev`.
6. `example: true` marks a fixture that is not a reviewed release. Any other listing must include an `attestation`
   block with the tested Ladybird version, policy version and confirmation date.

Schema: `lib/registry.ts` (zod). Validate locally with:

```
npm run validate:registry
```

Registry metadata and documentation are licensed CC0-1.0. The portal code is MIT.
