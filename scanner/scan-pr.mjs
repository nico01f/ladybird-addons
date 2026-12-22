import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { z } from "zod";
import { fetchPackage } from "./lib/fetchPackage.mjs";
import { scanPath, serializeReport } from "./scan.mjs";

const HttpsUrl = z
  .string()
  .url()
  .refine((value) => value.startsWith("https://"), "package_url must be an https URL");

const SubmissionSchema = z.object({
  schema_version: z.literal(1),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().min(1).max(60),
  version: z.string().regex(/^\d+(\.\d+){0,3}$/),
  description: z.string().min(10).max(500),
  source_url: z.string().url(),
  license: z.string().min(1),
  ai_assisted: z.boolean(),
  channel_requested: z.enum(["release", "dev"]),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  package_url: HttpsUrl,
  tested_ladybird_version: z.string().min(1).optional(),
  notes: z.string().max(1000).optional(),
  example: z.boolean().optional(),
});

function sha256Buffer(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function changedFiles(baseSha) {
  if (!baseSha) {
    return execFileSync("git", ["ls-files", "submissions", "registry"], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  }
  return execFileSync("git", ["diff", "--name-only", "--diff-filter=AMR", `${baseSha}...HEAD`], {
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean);
}

async function main() {
  const baseSha = process.env.BASE_SHA || "";
  const outDir = path.resolve("scan-reports");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ladybird-addons-gate-"));
  fs.mkdirSync(outDir, { recursive: true });

  const downloads = new Map();

  const download = async (url) => {
    if (!downloads.has(url)) {
      const buffer = await fetchPackage(url);
      const ext = /\.xpi$/i.test(new URL(url).pathname) ? "xpi" : "zip";
      const file = path.join(tmpDir, `${sha256Buffer(buffer).slice(0, 16)}.${ext}`);
      fs.writeFileSync(file, buffer);
      downloads.set(url, { buffer, sha256: sha256Buffer(buffer), file });
    }
    return downloads.get(url);
  };

  const files = changedFiles(baseSha);
  const submissionDirs = new Set();
  const registrySlugs = new Set();
  for (const file of files) {
    const sub = /^submissions\/([^/]+)\//.exec(file);
    if (sub) submissionDirs.add(sub[1]);
    const reg = /^registry\/extensions\/([^/]+)\/extension\.yml$/.exec(file);
    if (reg) registrySlugs.add(reg[1]);
  }

  const gateErrors = [];
  const summaries = [];
  const scanned = new Set();

  const writeReports = (label, report) => {
    fs.writeFileSync(path.join(outDir, `${label}.report.json`), serializeReport(report, "json"));
    fs.writeFileSync(path.join(outDir, `${label}.report.md`), serializeReport(report, "markdown"));
    fs.writeFileSync(path.join(outDir, `${label}.report.sarif`), serializeReport(report, "sarif"));
  };

  for (const slug of [...submissionDirs].sort()) {
    const dir = path.join("submissions", slug);
    const submissionFile = path.join(dir, "submission.yml");
    if (!fs.existsSync(submissionFile)) {
      gateErrors.push(`submissions/${slug}: missing submission.yml`);
      continue;
    }
    const committedPackages = fs.existsSync(dir)
      ? fs.readdirSync(dir).filter((name) => /\.(zip|xpi)$/i.test(name))
      : [];
    if (committedPackages.length > 0) {
      gateErrors.push(
        `submissions/${slug}: package files must not be committed to the repository (${committedPackages.join(", ")}). Upload the package to storage and reference it with package_url`,
      );
      continue;
    }
    let submission;
    try {
      submission = SubmissionSchema.parse(YAML.parse(fs.readFileSync(submissionFile, "utf8")));
    } catch (error) {
      gateErrors.push(`submissions/${slug}: invalid submission.yml (${error.message})`);
      continue;
    }
    if (submission.slug !== slug) {
      gateErrors.push(`submissions/${slug}: slug in submission.yml (${submission.slug}) must match folder name`);
      continue;
    }
    let pkg;
    try {
      pkg = await download(submission.package_url);
    } catch (error) {
      gateErrors.push(`submissions/${slug}: ${error.message}`);
      continue;
    }
    if (pkg.sha256 !== submission.sha256) {
      gateErrors.push(
        `submissions/${slug}: sha256 mismatch (submission.yml says ${submission.sha256}, downloaded package is ${pkg.sha256})`,
      );
      continue;
    }
    const label = `${slug}-${submission.version}`;
    const report = await scanPath(pkg.file, { submission, label: submission.package_url });
    writeReports(label, report);
    scanned.add(submission.package_url);
    summaries.push({ label: `submission ${slug}@${submission.version}`, report });

    if (submission.channel_requested === "release" && !report.verdict.allowedChannels.includes("release")) {
      gateErrors.push(
        `submissions/${slug}: release channel requested but the scanner could not confirm a verified Mozilla signature (allowed: ${report.verdict.allowedChannels.join(", ") || "none"})`,
      );
    }
  }

  for (const slug of [...registrySlugs].sort()) {
    const file = path.join("registry", "extensions", slug, "extension.yml");
    if (!fs.existsSync(file)) continue;
    let entry;
    try {
      entry = YAML.parse(fs.readFileSync(file, "utf8"));
    } catch (error) {
      gateErrors.push(`registry/${slug}: YAML parse error (${error.message})`);
      continue;
    }
    if (!entry || !Array.isArray(entry.versions)) {
      gateErrors.push(`registry/${slug}: missing versions list`);
      continue;
    }
    for (const version of entry.versions) {
      if (typeof version.package_url !== "string" || !version.package_url.startsWith("https://")) {
        gateErrors.push(
          `registry/${slug}@${version.version}: package_url must be an https URL to external storage; packages are not stored in the repository`,
        );
        continue;
      }
      let pkg;
      try {
        pkg = await download(version.package_url);
      } catch (error) {
        gateErrors.push(`registry/${slug}@${version.version}: ${error.message}`);
        continue;
      }
      if (pkg.sha256 !== version.sha256) {
        gateErrors.push(
          `registry/${slug}@${version.version}: sha256 mismatch (registry says ${version.sha256}, downloaded package is ${pkg.sha256})`,
        );
        continue;
      }
      if (scanned.has(version.package_url)) continue;
      const label = `registry-${slug}-${version.version}`;
      const report = await scanPath(pkg.file, { label: version.package_url });
      writeReports(label, report);
      summaries.push({ label: `registry ${slug}@${version.version}`, report });
      if (version.channel === "release" && report.signing.status !== "moz_signed") {
        gateErrors.push(
          `registry/${slug}@${version.version}: release channel requires a verified Mozilla signature (scanner says ${report.signing.status})`,
        );
      }
    }
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });

  const lines = [];
  lines.push("# Extension security gates");
  lines.push("");
  if (files.length === 0) {
    lines.push("No submission or registry files changed in this run.");
  }
  if (summaries.length === 0 && gateErrors.length === 0 && files.length > 0) {
    lines.push("No packages were changed in submissions/ or registry/.");
  }
  for (const { label, report } of summaries) {
    lines.push(`## ${label}`);
    lines.push("");
    lines.push(`- Recommendation: **${report.verdict.recommendation}** (${report.verdict.gate})`);
    lines.push(`- Allowed channels: ${report.verdict.allowedChannels.join(", ") || "none"}`);
    lines.push(`- Signature: ${report.signing.status}`);
    lines.push(`- Analysis mode: ${report.analysis_mode} (semantic: ${report.semantic.status})`);
    lines.push(
      `- Findings: ${report.verdict.counts.critical} critical, ${report.verdict.counts.high} high, ${report.verdict.counts.medium} medium, ${report.verdict.counts.low} low, ${report.verdict.counts.info} info`,
    );
    if (report.findings.length > 0) {
      lines.push("");
      lines.push("| Severity | Rule | File | Message |");
      lines.push("|----------|------|------|---------|");
      for (const item of report.findings.slice(0, 40)) {
        lines.push(
          `| ${item.severity} | ${item.rule} | ${item.file ? `\`${item.file}\`` : ""} | ${item.message.replace(/\|/g, "\\|")} |`,
        );
      }
    }
    lines.push("");
  }
  if (gateErrors.length > 0) {
    lines.push("## Gate errors (blocking)");
    lines.push("");
    for (const error of gateErrors) lines.push(`- ${error}`);
    lines.push("");
  }

  const summary = lines.join("\n") + "\n";
  fs.writeFileSync(path.join(outDir, "summary.md"), summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  }
  console.log(summary);

  const anyUnsafe = summaries.some(({ report }) => report.verdict.recommendation === "UNSAFE");
  if (gateErrors.length > 0 || anyUnsafe) {
    console.error("Security gates failed.");
    process.exit(1);
  }
  console.log("Security gates passed.");
}

main().catch((error) => {
  console.error(`Gate error: ${error.message}`);
  process.exit(2);
});
