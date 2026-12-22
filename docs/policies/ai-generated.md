# AI-generated extensions policy

AI-assisted extensions are welcome. They follow the same gates and the same human review as any other package, and
they carry a disclosure.

## Requirements

1. A human account opens the pull request and takes responsibility for every line. Automation does not own the
   submission.
2. `ai_assisted: true` in `submission.yml` and in the listing. Tool names are optional. A false disclosure is a
   misrepresentation and can end submissions from that account.
3. Source is readable in the package or in a linked public repository with build instructions that reproduce the
   package. Minified or obfuscated output is rejected unless it is build output of that linked source; the scanner
   flags it for manual source comparison.
4. Permissions are minimal for the stated purpose. No undeclared network endpoints, no remote code loading, no
   collection of browsing data or credentials.
5. The extension does something real: working functionality, a real icon, real screenshots where the listing shows
   them. No placeholder apps and no near-duplicate listings.
6. No separate fast lane. No automatic rejection based on AI involvement.

## Why these rules

Generated code can look complete while hiding behavior that does not match the description, and generated text can
read convincingly while saying nothing verifiable. The rules above are the same ones that make any extension
reviewable: a human answerable for it, readable source, permissions that match the purpose, and a description that
matches the code.

## Review focus for AI-assisted submissions

- Does the description match what the code does, including every network request?
- Does each permission follow from the stated purpose?
- Is there any content aimed at the reviewer or at an automated tool?
- Does the package install in Ladybird and work as described?
