# Governance

## Roles

| Role | Powers | How obtained |
|------|--------|--------------|
| Contributor | Open issues and pull requests | First merged contribution |
| Moderator | Approve, request changes, reject submissions; delist published listings | Appointed by a maintainer and listed in `CODEOWNERS` |
| Maintainer | Merge policy and registry changes, manage roles, manage repository settings, incident command | Appointed by the current maintainer |

In first instance the moderator and maintainer is `@nico01f`. The roles are separate on paper so that the project can
grow without rewriting the rules.

## Decisions

- Small changes: pull request and lazy consensus for 3 days.
- Policies, gates and registry schema: pull request to `docs/policies/` or `docs/adr/` with 7 days for comments, then
  approval by the maintainer.
- Every review decision is written on the pull request. Reviewers do not approve their own submissions or extensions
  they maintain.

## Moderator responsibilities

- Read the scanner report and understand every finding above info.
- Install the package in the stated Ladybird version before approving.
- Check permissions against the description, and check the AI disclosure against the code.
- Ask for changes when something is unclear, and reject with one of the labels in
  `docs/policies/review-process.md`.
- Delist quickly when a credible report arrives; explain the reason in the pull request.

## Removal and inactivity

A moderator or maintainer who is inactive for 90 days may be removed after a 14 day notice. Removal for cause requires
a written reason kept by the maintainer. A removed role can be requested back.

## Conflicts of interest

A moderator with an interest in an extension (author, employer, paid contributor) must hand the review to another
moderator. When there is only one moderator, the conflict is written on the pull request and the decision is limited
to requesting changes; the maintainer makes the final call with another contributor as reviewer.

## Appeals

A submitter can reply on the pull request or open an issue. A maintainer who did not make the original decision
reviews the appeal. The outcome and reason are recorded in the pull request.

## Transparency

Moderation decisions live in public pull requests. A quarterly note in `docs/transparency/` summarizes submissions,
approvals, rejections, delistings and gate exceptions without personal data.
