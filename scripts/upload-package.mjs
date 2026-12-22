#!/usr/bin/env node
// Upload an extension package to the public Vercel Blob store.
//
// Usage:
//   BLOB_READ_WRITE_TOKEN=... node scripts/upload-package.mjs path/to/package.zip
//
// The pathname is content-addressed: packages/<sha256>.zip. Uploading never overwrites
// an existing object, so a published hash always resolves to the same bytes.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/upload-package.mjs <package.zip|package.xpi>");
  process.exit(2);
}
if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.error("BLOB_READ_WRITE_TOKEN is required. Run: vercel env pull .env.local, then source it or pass the token.");
  process.exit(2);
}

const bytes = fs.readFileSync(file);
if (bytes.length > 10 * 1024 * 1024) {
  console.error(`Package is ${bytes.length} bytes, over the 10 MB limit.`);
  process.exit(1);
}
const ext = path.extname(file).toLowerCase();
if (ext !== ".zip" && ext !== ".xpi") {
  console.error("Package must be a .zip or .xpi file.");
  process.exit(1);
}
const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
const pathname = `packages/${sha256}${ext}`;

const blob = await put(pathname, bytes, {
  access: "public",
  addRandomSuffix: false,
  allowOverwrite: false,
  contentType: ext === ".xpi" ? "application/x-xpinstall" : "application/zip",
});

console.log(`url: ${blob.url}`);
console.log(`sha256: ${sha256}`);
console.log(`size_bytes: ${bytes.length}`);
console.log("");
console.log("Use these values in submission.yml (package_url, sha256) and in the registry entry.");
