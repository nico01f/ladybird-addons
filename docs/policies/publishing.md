# Publishing guide

## 1. Package the extension

- `manifest.json` at the root of the `.zip` or `.xpi` (or inside one top-level folder with the manifest).
- Manifest V2 or V3. Ladybird 2026.51.x does not run Manifest V3 extensions whose background is only a service worker.
- Limits: 10 MB compressed, 50 MB uncompressed, 2000 entries, path depth 20.
- File types: html, css, js, mjs, json, txt, md, images (png, svg, jpg, webp, gif), fonts (woff, woff2, ttf, otf),
  properties files. No binaries, scripts, wasm, certificates or keys.
- No minified or obfuscated JavaScript unless it is the build output of a linked public repository.

## 2. Store the package outside the repository

Package bytes never go into git. The pull request carries only YAML. The gates reject any `.zip` or `.xpi` committed
under `submissions/` or `public/`.

Current storage is a public Vercel Blob store, addressed by content:

```
npm run upload-package -- path/to/package.zip
# needs BLOB_READ_WRITE_TOKEN: run `vercel env pull .env.local` first, then load it
```

The script prints the `url` (`packages/<sha256>.zip`), `sha256` and `size_bytes`. It never overwrites an existing
object, so a published hash always resolves to the same bytes.

Authors without access to the store can host the exact file at any HTTPS URL (for example a release asset of their own
repository) and put that URL in `submission.yml`. The gates download it, enforce https, a 10 MB cap, a 30 second
timeout and at most 4 redirects, and verify its SHA-256 before scanning. If the URL stops serving those bytes, the
gate and the registry check fail until the bytes match the pinned hash again.

## 3. Write the submission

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
package_url: https://sxjbg6srfhru6vgj.public.blob.vercel-storage.com/packages/<sha256>.zip
tested_ladybird_version: "2026.51.2"
```

Request `release` only when the package carries a valid Mozilla signature and the scanner verification step is
available. Until then every accepted package is `dev`.

## 4. Open the pull request

1. Fork the repository.
2. Add `submissions/<slug>/submission.yml`. Nothing else: no package, no binary.
3. Commit, push and open a pull request against `main`.
4. Wait for `ci` and `extension-gates`. Read the step summary in the checks tab. Fix blocking findings and push again.

## 5. What the moderator does

The moderator reads the report, downloads the package from the pinned URL, installs it in Ladybird on the stated
version, checks the permissions against the description, and writes a decision on the pull request. On approval the
registry entry is added with the same `package_url`, `sha256`, signing status, channel and permissions. Merging
publishes the listing.

## 6. Signed packages (release channel, later phase)

Mozilla signs add-ons listed on addons.mozilla.org, including unlisted versions for self-distribution. Create an AMO
account, submit the build as unlisted, download the signed `.xpi`, and upload that exact file to storage. The signature
covers the bytes; do not re-zip or rename inside the archive after signing. See `signing.md` for the current
verification status.

## Tips that avoid a round trip

- Keep `description` concrete. Name each site or host you touch.
- Test the install in Ladybird 2026.51.2 or later before opening the pull request.
- Link the public source repository; reviewers use it when a file is built.
- Bump the version for every new package; the registry rejects duplicate versions.
- Check the hash of the uploaded object: `curl -sL <package_url> | shasum -a 256`.
