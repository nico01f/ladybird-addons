# Security gates

Every pull request that touches `submissions/`, `registry/`, or the scanner runs two gates: `ci` and `extension-gates`.
Nothing merges to `main` unless both pass and a moderator approves the pull request.

## What runs on every pull request

| Gate | Blocks when |
|------|-------------|
| Package storage | Any `.zip` or `.xpi` committed under `submissions/` or `public/`; a `package_url` that is not https, returns an error, exceeds 10 MB, takes longer than 30 seconds or redirects more than 4 times |
| Package integrity | Bad zip, encrypted entries, duplicate entries, more than 2000 entries, more than 20 path levels, more than 50 MB uncompressed, more than 10 MB compressed |
| Path safety | Absolute paths, `..` traversal, Windows drive paths, backslash tricks, symlinks, special files, NUL bytes |
| File types | Any extension outside the allowlist, with an explicit block on executables, libraries, installers, shell and script files, wasm, certificates and private keys |
| Manifest | Missing `manifest.json`, invalid JSON, `manifest_version` other than 2 or 3, missing or invalid name or version, unsafe `content_security_policy` |
| Ladybird compatibility | Manifest V3 background that is only `service_worker` (does not run in Ladybird 2026.51.x); service worker combined with scripts is routed to moderator review |
| Permissions | Inventory of API and host permissions, plain-language messages, broad host access flagged for review |
| Hidden content | Zero-width characters, instruction-like HTML comments, long encoded blobs |
| Code patterns | `eval`, `new Function`, string timers, remote script loading, dynamic remote imports, script injection |
| Dangerous combinations | `management` or `nativeMessaging` with downloads, cookies, scripting or host access |
| Minification | Unreadable or obfuscated JavaScript, heavy hex escaping, source-map-free bundles |
| Secrets | Private key blocks, cloud keys, GitHub, Slack or OpenAI-style tokens, `.env`, `.pem`, `.key` files |
| Signatures | Signature metadata without a signature file, or metadata that cannot be verified; unsigned packages are limited to `dev` |
| Submission folder | Missing `submission.yml`, schema errors, slug mismatch, missing `package_url`, committed package files, SHA-256 mismatch between the downloaded bytes and the submission |
| Registry entry | Non-https `package_url`, download failure, SHA-256 mismatch with the downloaded bytes, `release` channel without a verified Mozilla signature |
| Heuristic signatures | Crypto miner markers, cookie exfiltration pattern, keystroke capture with network send, clipboard read with network send, chat webhooks, remote form actions, decoded blob execution |
| Repository supply chain | `npm audit --audit-level=high`, dependency review on pull requests, CodeQL analysis on main and scheduled runs |

## Package storage and hash binding

Packages live in external object storage (Vercel Blob today), at content-addressed paths `packages/<sha256>.zip` or
`.xpi`, with a public URL. The repository holds only YAML. The gate downloads the exact bytes from `package_url`,
enforces https, a 10 MB cap, a 30 second timeout and at most 4 redirects, then checks the SHA-256 against both the
submission and the registry entry before scanning. A URL whose bytes stop matching the pinned hash fails the gate;
an attacker cannot swap the file behind a published hash.

## Scanner flow

The scanner (`scanner/`) follows the same shape as NVIDIA SkillSpector for agent skills: scan before installation,
static checks first, optional model-assisted analysis, machine-readable reports, and a triage policy that turns
findings into an install or publish decision.

```
node scanner/scan.mjs --input <zip|folder> [--format terminal|json|markdown|sarif] [--no-llm] [--gate]
node scanner/scan-pr.mjs            # used by the extension-gates workflow on a pull request
```

1. **Static checks** run with no credentials and no execution of package code: archive structure, manifest, code
   patterns, hidden content, secrets, signature metadata, heuristic signatures.
2. **Semantic analysis** is optional. When `SCANNER_LLM_API_KEY` and `SCANNER_LLM_MODEL` are set in the workflow
   environment and `--no-llm` is not passed, the scanner asks a configured model whether the declared description and
   permissions match the code. Without those secrets the report says `semantic: skipped_no_provider` and the
   analysis mode is `static`. The scanner never presents skipped analysis as completed.
3. **Reports** are written as JSON, Markdown and SARIF in `scan-reports/` and uploaded as workflow artifacts. The
   workflow step summary shows the verdict and the findings table.

## Triage policy

Adapted from the SkillSpector triage policy for browser extensions:

| Finding | Recommendation | Action |
|---------|----------------|--------|
| Critical or high severity | `UNSAFE` | Block. Release until fixed or formally accepted by a maintainer with a written reason |
| Medium severity | `REVIEW` | Pass the gate, require moderator review before approval |
| Low or info only | `SAFE` | Moderator still reviews and approves |
| Hidden instructions or encoded content | `REVIEW` | Remove the content or explain it in the submission |
| Underdeclared capability | `REVIEW` | Add the host permission or remove the network call |
| Minified or obfuscated code | `REVIEW` | Link a public source repository with build instructions |
| Signature metadata not verifiable | `REVIEW` | Keep the package in `dev`; `release` requires the signing verification step |
| Description-behavior mismatch | `REVIEW` | Rewrite the description or change the code |

The goal is not only a clean report. The declared purpose, permissions, code and documented risks must agree.

## Signing status

Scanner version 0.1 detects signature metadata and reports the signer when `openssl` is available. It does not yet
verify the Mozilla certificate chain or the COSE signature against Mozilla roots, so a package with signature files
is reported as `signature_present_unverified` and remains limited to `dev`. The chain verification is tracked in
`docs/adr/0004-signing-policy.md` and must land before any package enters `release`.

## Limits of the gates

Static checks are a first filter, not a proof. Human review is mandatory. Rules are public, so an attacker can read
them; the gates exist to remove obvious and accidental risks cheaply and to make the review consistent. A clean gate
report never replaces the moderator install test. Storage availability is part of the chain: if a package URL goes
offline, the listing download breaks even though the registry keeps the hash.
