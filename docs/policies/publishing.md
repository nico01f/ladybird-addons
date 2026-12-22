# Publishing guide

## 1. Package the extension

- `manifest.json` at the root of the `.zip` or `.xpi` (or inside one top-level folder with the manifest).
- Manifest V2 or V3. Ladybird 2026.51.x does not run Manifest V3 extensions whose background is only a service worker.
- Limits: 10 MB compressed, 50 MB uncompressed, 2000 entries, path depth 20.
- File types: html, css, js, mjs, json, txt, md, images (png, svg, jpg, webp, gif), fonts (woff, woff2, ttf, otf),
  properties files. No binaries, scripts, wasm, certificates or keys.
- No minified or obfuscated JavaScript unless it is the build output of a linked public repository.

## 2. Write the submission

Use the form on `/submit` to generate `submission.yml`, or write it by hand:

```yaml
schema_version: 1
slug: my-extension
name: "My Extension"
version: "1.0.0"
description: "What it does, which sites it touches, why it needs each permission."
source_url: https://github.com/you/my-extension
license: MIT
ai_assisted: false
channel_requested: dev
sha256: "64 lowercase hex characters of the package file"
tested_ladybird_version: "2026.51.2"
```

Request `release` only when the package carries a valid Mozilla signature and the scanner verification step is
available. Until then every accepted package is `dev`.

## 3. Open the pull request

1. Fork the repository.
2. Add `submissions/<slug>/submission.yml` and `submissions/<slug>/<package>.zip` (or `.xpi`).
3. Commit, push and open a pull request against `main`.
4. Wait for `ci` and `extension-gates`. Read the step summary in the checks tab. Fix blocking findings and push again.

## 4. What the moderator does

The moderator reads the report, installs the package in Ladybird on the stated version, checks the permissions
against the description, and writes a decision on the pull request. On approval the registry entry is added with the
package URL, SHA-256, signing status, channel and permissions. Merging publishes the listing.

## 5. Signed packages (release channel, later phase)

Mozilla signs add-ons listed on addons.mozilla.org, including unlisted versions for self-distribution. Create an AMO
account, submit the build as unlisted, download the signed `.xpi`, and include that exact file in the pull request.
The signature covers the bytes; do not re-zip or rename inside the archive after signing. See `signing.md` for the
current verification status.

## Tips that avoid a round trip

- Keep `description` concrete. Name each site or host you touch.
- Test the install in Ladybird 2026.51.2 or later before opening the pull request.
- Link the public source repository; reviewers use it when a file is built.
- Bump the version for every new package; the registry rejects duplicate versions.
