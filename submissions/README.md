# Submissions

A submission is a folder under `submissions/<slug>/` in a pull request against `main`.

```
submissions/<slug>/
  submission.yml
  package.zip
```

Rules:

- One folder per extension. The folder name is the slug.
- One package file (`.zip` or `.xpi`), at most 10 MB compressed.
- `submission.yml` follows the schema in `scanner/scan-pr.mjs` (`SubmissionSchema`). Generate it with the form on
  `/submit`.
- `sha256` must match the package bytes. CI recomputes it and blocks the pull request on mismatch.
- `source_url` must be a public URL that shows the source of the package.
- `ai_assisted` must be accurate. False disclosure is a policy violation.
- `channel_requested: release` requires a Mozilla-signed package and is limited to packages whose signature the
  scanner can verify.
- Include `tested_ladybird_version` with a real Ladybird version you installed the package in.
- `example: true` is reserved for scanner fixtures; a real submission without it needs the moderator confirmation
  recorded on the pull request.

The scan reports appear in the `extension-gates` check summary and as workflow artifacts (JSON, Markdown, SARIF). The
moderator reads them, tests the install, and approves, requests changes or rejects. See `docs/policies/review-process.md`.
