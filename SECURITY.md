# Security policy

## Reporting a vulnerability

Report vulnerabilities in the portal, the scanner, the workflows or the registry through GitHub private vulnerability
reporting on this repository (Security tab, Report a vulnerability). Include the affected file or URL, a reproduction,
and the impact you believe it has. Do not open a public issue for a portal or scanner vulnerability before a fix is
published.

Target: acknowledgement within 72 hours.

## Reporting a malicious published extension

Use the Report this extension link on the extension page, or open an issue with the report template. This is a public
report on purpose: the package and its hash are public and the record of the delisting should stay public.

## Scope

In scope: the Next.js portal, the scanner and its rules, GitHub workflows, the registry format, and published packages.
Out of scope: vulnerabilities in the Ladybird browser itself (report them to the Ladybird project), bugs in third-party
sites extensions interact with, and findings that require access to a private account the reporter does not own.

## What to expect

1. We confirm the report and ask follow-up questions if needed.
2. We reproduce and fix, or document why the behavior is intended.
3. We publish the fix and credit the reporter unless they prefer otherwise.

## Current known limit

Scanner 0.1 detects signature metadata from Mozilla but does not verify the certificate chain yet, so every listing
stays in the `dev` channel. Packages that carry signature files are labeled `signature_present_unverified`. This is a
declared limit, not a vulnerability, and it is tracked in `docs/adr/0004-signing-policy.md`.

## Safe harbor

Good-faith research that respects this policy and avoids privacy violations, data destruction and service disruption
is welcome. Do not test against other people's accounts or publish personal data.
