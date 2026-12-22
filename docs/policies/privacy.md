# Privacy policy

This site is a static-first portal reading a registry stored in a public GitHub repository. It does not run analytics,
advertising, tracking pixels, or third-party fonts.

## What the site collects

- Server logs kept by the hosting provider (Vercel) for the pages you request, including IP address and user agent,
  used for security and operations.
- The moderation page calls the public GitHub API from the server to list open pull requests. It does not send your
  data to GitHub.
- If you open a pull request or an issue, GitHub processes your account data under GitHub's privacy statement. The
  content you submit is public: submission files, package bytes, the SHA-256, your GitHub handle, and review comments.
- Email or other personal data inside an extension package is treated as a policy violation and removed.

## What the site stores

Version 0.1 has no portal accounts, no database, and no cookies of its own. Everything the marketplace publishes lives
in git.

## Retention

Submissions and reviews stay in git history so that published packages can be verified against their pinned hashes
and the decision record. Removing a package delists it but keeps the historical record. To request removal of personal
data that you included by mistake, open an issue and the maintainer will handle it.

## Processors

Vercel (hosting), GitHub (repository, pull requests, issues, API), Cloudflare and Resend are not used by version 0.1.
When a database, email verification, or package storage is added, this page is updated before the change ships.
