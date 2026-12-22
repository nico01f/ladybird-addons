import fs from "node:fs";
import path from "node:path";
import yauzl from "yauzl";

export const LIMITS = {
  maxCompressedBytes: 10 * 1024 * 1024,
  maxUncompressedBytes: 50 * 1024 * 1024,
  maxEntries: 2000,
  maxDepth: 20,
  maxSingleFileBytes: 20 * 1024 * 1024,
};

const ALLOWED_EXTENSIONS = new Set([
  "html",
  "htm",
  "css",
  "js",
  "mjs",
  "json",
  "txt",
  "md",
  "png",
  "jpg",
  "jpeg",
  "svg",
  "webp",
  "gif",
  "woff",
  "woff2",
  "ttf",
  "otf",
  "properties",
]);

const ALLOWED_BASENAMES = new Set(["LICENSE", "LICENCE", "README", "CHANGELOG", "NOTICE", "COPYING"]);

const SIGNATURE_METADATA = new Set([
  "META-INF/mozilla.rsa",
  "META-INF/mozilla.sf",
  "META-INF/manifest.mf",
  "META-INF/cose.sig",
]);

const FORBIDDEN_EXTENSIONS = new Set([
  "exe",
  "dll",
  "so",
  "dylib",
  "msi",
  "dmg",
  "pkg",
  "sh",
  "bash",
  "zsh",
  "bat",
  "cmd",
  "ps1",
  "py",
  "rb",
  "pl",
  "wasm",
  "jar",
  "com",
  "scr",
  "vbs",
  "apk",
  "pem",
  "key",
  "p12",
  "pfx",
  "crt",
  "der",
]);

function finding(rule, severity, message, file) {
  return { rule, severity, message, ...(file ? { file } : {}) };
}

function normalizeEntryName(name) {
  return name.replace(/\\/g, "/");
}

function pathProblem(name) {
  if (!name) return "empty entry name";
  if (name.startsWith("/")) return "absolute path";
  if (/^[A-Za-z]:/.test(name)) return "Windows drive path";
  if (name.includes("\0")) return "NUL byte in entry name";
  const parts = name.split("/");
  if (parts.some((part) => part === "..")) return "parent directory traversal";
  if (parts.some((part) => part === ".")) return "dot segment";
  if (parts.length > 1 && parts[parts.length - 1] === "") return null;
  if (name.length > 255) return "entry name too long";
  return null;
}

function depthOf(name) {
  return name.split("/").filter(Boolean).length;
}

function extensionOf(name) {
  const base = name.split("/").pop() || "";
  const index = base.lastIndexOf(".");
  return index === -1 ? "" : base.slice(index + 1).toLowerCase();
}

function isDirectoryEntry(name) {
  return name.endsWith("/");
}

export function classifyEntry(name) {
  if (SIGNATURE_METADATA.has(name)) return { kind: "signature-metadata", allowed: true };
  if (isDirectoryEntry(name)) return { kind: "directory", allowed: true };
  const base = name.split("/").pop() || "";
  if (ALLOWED_BASENAMES.has(base)) return { kind: "file", allowed: true };
  const ext = extensionOf(name);
  if (ALLOWED_EXTENSIONS.has(ext)) return { kind: "file", allowed: true };
  if (FORBIDDEN_EXTENSIONS.has(ext)) return { kind: "file", allowed: false, forbidden: true };
  return { kind: "file", allowed: false, forbidden: false };
}

export async function readZip(inputBuffer) {
  const findings = [];
  const files = new Map();
  const metadata = new Map();
  const seen = new Set();
  let entryCount = 0;
  let totalUncompressed = 0;

  if (inputBuffer.length > LIMITS.maxCompressedBytes) {
    findings.push(
      finding(
        "ZIP004",
        "high",
        `Compressed package is ${inputBuffer.length} bytes, over the ${LIMITS.maxCompressedBytes} byte limit`,
      ),
    );
    return { files, metadata, findings, stats: { entryCount: 0, totalUncompressed: 0 } };
  }

  return await new Promise((resolve) => {
    yauzl.fromBuffer(
      inputBuffer,
      { lazyEntries: true, decodeStrings: true, validateEntrySizes: true },
      (openError, zipfile) => {
        if (openError || !zipfile) {
          findings.push(finding("ZIP001", "high", `Invalid zip archive: ${openError?.message ?? "unknown error"}`));
          resolve({ files, metadata, findings, stats: { entryCount: 0, totalUncompressed: 0 } });
          return;
        }

        const fail = (message) => {
          findings.push(finding("ZIP001", "high", message));
          zipfile.close();
          resolve({ files, metadata, findings, stats: { entryCount, totalUncompressed } });
        };

        zipfile.on("error", (error) => fail(`Zip read error: ${error.message}`));

        zipfile.on("entry", (entry) => {
          entryCount += 1;
          const name = normalizeEntryName(entry.fileName);

          if (entryCount > LIMITS.maxEntries) {
            if (findings.filter((f) => f.rule === "ZIP004").length === 0) {
              findings.push(finding("ZIP004", "high", `Package has more than ${LIMITS.maxEntries} entries`));
            }
            zipfile.close();
            resolve({ files, metadata, findings, stats: { entryCount, totalUncompressed } });
            return;
          }

          if (entry.generalPurposeBitFlag & 0x1) {
            findings.push(finding("ZIP001", "high", "Encrypted zip entries are not accepted", name));
            zipfile.readEntry();
            return;
          }

          const problem = pathProblem(entry.fileName);
          if (problem) {
            findings.push(finding("ZIP002", "high", `Unsafe entry path (${problem})`, entry.fileName.slice(0, 120)));
            zipfile.readEntry();
            return;
          }

          if (depthOf(name) > LIMITS.maxDepth) {
            findings.push(finding("ZIP004", "high", `Entry path depth exceeds ${LIMITS.maxDepth}`, name));
            zipfile.readEntry();
            return;
          }

          const unixMode = (entry.externalFileAttributes >>> 16) & 0o170000;
          if (unixMode === 0o120000) {
            findings.push(finding("ZIP003", "high", "Symlink inside package", name));
            zipfile.readEntry();
            return;
          }

          totalUncompressed += entry.uncompressedSize;
          if (totalUncompressed > LIMITS.maxUncompressedBytes) {
            findings.push(
              finding(
                "ZIP004",
                "high",
                `Uncompressed content exceeds ${LIMITS.maxUncompressedBytes} bytes (zip bomb protection)`,
              ),
            );
            zipfile.close();
            resolve({ files, metadata, findings, stats: { entryCount, totalUncompressed } });
            return;
          }

          if (seen.has(name.toLowerCase())) {
            findings.push(finding("ZIP001", "medium", "Duplicate entry name in package", name));
            zipfile.readEntry();
            return;
          }
          seen.add(name.toLowerCase());

          const classification = classifyEntry(name);
          if (!classification.allowed) {
            if (classification.forbidden) {
              findings.push(finding("ZIP005", "high", "Forbidden file type inside package", name));
            } else {
              findings.push(finding("ZIP005", "high", "File type is not on the allowlist", name));
            }
            zipfile.readEntry();
            return;
          }

          if (classification.kind === "directory") {
            zipfile.readEntry();
            return;
          }

          if (entry.uncompressedSize > LIMITS.maxSingleFileBytes) {
            findings.push(finding("ZIP004", "high", "Single entry is too large", name));
            zipfile.readEntry();
            return;
          }

          zipfile.openReadStream(entry, (streamError, stream) => {
            if (streamError || !stream) {
              findings.push(finding("ZIP001", "high", `Cannot read entry: ${streamError?.message ?? "unknown"}`));
              zipfile.readEntry();
              return;
            }
            const chunks = [];
            let size = 0;
            stream.on("data", (chunk) => {
              size += chunk.length;
              if (size > LIMITS.maxSingleFileBytes) {
                findings.push(finding("ZIP004", "high", "Entry inflates beyond the single file limit", name));
                stream.destroy();
                return;
              }
              chunks.push(chunk);
            });
            stream.on("error", (error) => {
              findings.push(finding("ZIP001", "high", `Entry stream error: ${error.message}`, name));
              zipfile.readEntry();
            });
            stream.on("end", () => {
              const buffer = Buffer.concat(chunks);
              if (classification.kind === "signature-metadata") {
                metadata.set(name, buffer);
              } else {
                files.set(name, buffer);
              }
              zipfile.readEntry();
            });
          });
        });

        zipfile.on("end", () => {
          resolve({ files, metadata, findings, stats: { entryCount, totalUncompressed } });
        });

        zipfile.readEntry();
      },
    );
  });
}

export function readDirectory(dir) {
  const findings = [];
  const files = new Map();
  const metadata = new Map();
  let totalUncompressed = 0;
  let entryCount = 0;

  const walk = (current, relative) => {
    const entries = fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      const rel = relative ? `${relative}/${entry.name}` : entry.name;
      entryCount += 1;
      if (entryCount > LIMITS.maxEntries) {
        findings.push(finding("ZIP004", "high", `Directory has more than ${LIMITS.maxEntries} entries`));
        return;
      }
      const problem = pathProblem(rel);
      if (problem) {
        findings.push(finding("ZIP002", "high", `Unsafe path (${problem})`, rel));
        continue;
      }
      if (entry.isSymbolicLink()) {
        findings.push(finding("ZIP003", "high", "Symlink inside package", rel));
        continue;
      }
      if (entry.isDirectory()) {
        walk(full, rel);
        continue;
      }
      if (!entry.isFile()) {
        findings.push(finding("ZIP003", "high", "Special file inside package", rel));
        continue;
      }
      const classification = classifyEntry(rel);
      if (!classification.allowed) {
        findings.push(finding("ZIP005", "high", "File type is not on the allowlist", rel));
        continue;
      }
      const data = fs.readFileSync(full);
      totalUncompressed += data.length;
      if (totalUncompressed > LIMITS.maxUncompressedBytes) {
        findings.push(finding("ZIP004", "high", "Total uncompressed size exceeds the limit"));
        return;
      }
      if (classification.kind === "signature-metadata") {
        metadata.set(rel, data);
      } else {
        files.set(rel, data);
      }
    }
  };

  walk(dir, "");
  return { files, metadata, findings, stats: { entryCount, totalUncompressed } };
}
