# Review process

## Who approves

The repository ruleset on `main` requires a pull request approval from a code owner and passing `ci` and
`extension-gates` checks. `CODEOWNERS` assigns every path to `@nico01f`, who is the moderator in first instance.
Direct pushes, force pushes, and merges without approval are rejected by GitHub. No one can approve their own pull
request; when the moderator authors a change, they use the maintainer bypass recorded in the ruleset and note the
reason in the pull request.

Additional moderators can be added to `CODEOWNERS` through a pull request once the governance document has a recorded
nomination.

## Steps for a submission

1. The pull request adds `submissions/<slug>/submission.yml` and exactly one `.zip` or `.xpi` package.
2. `ci` runs lint, type checks, unit tests, registry validation, the application build, the scanner test suite and the
   SBOM job. `extension-gates` runs the scanner on the changed package and writes JSON, Markdown and SARIF reports.
3. The moderator reads the report and checks:
   - The verdict is `SAFE` or the `REVIEW` findings are understood and acceptable.
   - Each permission has a reason in the description. Broad hosts are justified or narrowed.
   - Source is readable or linked, with build instructions when the package is built.
   - The AI disclosure matches the code.
   - The package installs in Ladybird and works as described, tested by the moderator on the stated version.
   - The SHA-256 in `submission.yml` matches the file and the registry.
4. The moderator writes a decision on the pull request: approve, request changes, or reject, with reasons.
5. On approval the registry entry is added in the same pull request or a follow-up, pinning the package URL, SHA-256,
   signing status, channel and the permissions shown to users. Merging publishes the listing.
6. Every version repeats this path. New permissions, new hosts, changed source or changed AI disclosure require a
   fresh install test.

## Rejection reasons

Use one of these labels in the review note:

- `Quality`: placeholder or broken functionality, no working install, misleading screenshots.
- `Security`: blocking finding, dangerous permissions without justification, hidden behavior.
- `Misrepresentation`: false AI disclosure, impersonation, description that does not match behavior.
- `Policy`: violates the acceptable use policy, permissions policy, or signing policy.
- `Duplicate`: near-copy of an existing listing or slug.
- `Unresponsive`: the author did not answer review notes within 30 days.

## Delisting

A moderator can delist a published extension when a report is credible or a new finding appears. Delisting marks the
registry entry as delisted, keeps the history, and shows a notice on the extension page. Re-listing requires a fresh
scan and a new install test. The reason goes into the pull request and the moderation record.

## Appeals

An author can reply on the pull request or open an issue mentioning the moderator. A maintainer who did not make the
original decision reviews the appeal. The decision and the reason are added to the record.
