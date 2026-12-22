# Permissions policy

Extensions get the least access that makes the stated purpose work. The manifest is the source of truth, and the
extension page translates it into plain words before anyone downloads the package.

## Rules

1. Request only the API permissions the feature uses. A popup that stores a counter needs `storage`, not `tabs`.
2. Prefer specific host patterns over `<all_urls>`. If a content script runs on every site, the description must say
   why.
3. Ask for `optional_permissions` when access is only needed after a user action.
4. Never request `management`, `nativeMessaging`, `proxy`, `privacy`, or `cookies` without a paragraph in the
   description explaining the exact use.
5. A version that adds any permission or host gets a new review and shows the added access on the extension page.
6. Content scripts on `<all_urls>` that also read the clipboard have to justify the combination; the scanner blocks
   the pairing when it appears with network access.

## How users see it

Ladybird shows its own permission prompt before installing. The extension page shows the same inventory in plain
English and lists host patterns individually, so a user can see a site scope before installing. The versions page
shows added and removed permissions between versions.

## Plain-language source

`shared/permissions.json` maps WebExtension permission names to messages used by the portal and by scanner reports.
A permission without a mapping is displayed with a generic message and named in review so the mapping can be added.
