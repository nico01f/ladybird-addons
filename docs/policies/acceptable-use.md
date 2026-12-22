# Acceptable use policy

This registry distributes browser extensions for the Ladybird browser. A listing exists because a pull request was
scanned and a moderator approved it. This policy says what a package must not do, and what happens when it does.

## What an extension must not do

1. Collect browsing history, page content, form fields, cookies, credentials, or clipboard contents unless that
   collection is the extension's stated single purpose and is disclosed in the description.
2. Send user data to a host that is not declared in the manifest permissions or explained in the description.
3. Load or execute code from a remote URL, or hide code inside encoded or obfuscated blobs that cannot be reviewed.
4. Escalate privileges beyond what the stated purpose needs, including asking for `<all_urls>` to change a feature
   that only needs one site.
5. Impersonate another extension, project, or person, including names, icons, descriptions, or source links.
6. Mislead the user with hidden text, invisible elements, fake install prompts, or instructions aimed at reviewers
   or automated tools.
7. Include malware, crypto miners, ad injection, affiliate or referral rewriting, or unwanted redirects.
8. Bundle credentials, private keys, tokens, or personal data.
9. Modify browser settings, search engines, new tab pages, or proxy settings without saying so in the description.
10. Break the law, infringe copyright, or violate the Ladybird or Mozilla trademark policies.

## Channels and labels

A package without a verified Mozilla signature is limited to the `dev` channel. The `release` channel requires a
verified Mozilla signature. Labels shown on the site (`Signed`, `Dev only`, `AI-assisted`, `Example`) must match the
package and the submission.

## AI-assisted extensions

Allowed under the AI-generated extensions policy. The submitter is accountable for the code, the disclosure, and the
permissions, exactly as for hand-written code.

## Reporting a problem

Use the Report this extension link on the extension page, or open a pull request or issue against the repository.
Reports about a published package are handled under the takedown policy and the incident runbook.

## Enforcement

A moderator can request changes, reject a version, delist a listing, or close a submission. Repeated violations,
false disclosure, or attempts to bypass the gates can lead to all submissions from that account being refused. Every
decision is recorded in the pull request and, when a version is delisted, in the moderation record in the repository.
