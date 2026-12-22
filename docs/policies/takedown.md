# Takedown and incident policy

## Report a malicious or broken extension

Use the Report this extension link on the extension page, which opens a GitHub issue with the report template. Include
the extension name, version, what you observed, and any network requests you saw. Do not include personal data.

## What happens next

| Severity | Example | First response | Target |
|----------|---------|----------------|--------|
| High | Published package steals data, injects ads, or runs hidden code | Acknowledge report, open a moderation record | Delist within 24 hours if credible |
| Medium | Permissions exceed the description, broken install, misleading listing | Acknowledge report | Decision within 7 days |
| Low | Typos, screenshots, metadata | Triage | Next review cycle |

Delisting marks the registry entry as delisted, keeps the history and the pinned hashes, shows a notice on the
extension page, and opens a pull request documenting the reason. Re-listing requires a fresh scan and a new install
test.

## Copyright and trademark complaints

Send the complaint through the repository issue tracker addressed to the maintainers with the package name, version,
the material claimed, and a statement of authorization. The maintainer can delist the package while the claim is
reviewed. This project does not provide legal advice.

## Portal or scanner incidents

If a security gate is bypassed, a secret leaks, or the site is defaced, the maintainer pauses publishing through the
workflow settings, rotates affected credentials, and records what happened in the repository issue tracker after the
fix. The scanner ruleset version is bumped when a rule changes.

## Contact

GitHub private vulnerability reporting on the repository is the preferred private channel for portal or scanner
vulnerabilities. A public issue is fine for published packages.
