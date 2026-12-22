import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import YAML from "yaml";
import { readDirectory, readZip } from "./lib/readPackage.mjs";
import { inspectManifest } from "./checks/manifest.mjs";
import { inspectCode } from "./checks/code.mjs";
import { inspectSecrets } from "./checks/secrets.mjs";
import { inspectSignature } from "./checks/signature.mjs";
import { runSemanticAnalysis } from "./lib/semantic.mjs";
import {
  RULESET_VERSION,
  SCANNER_VERSION,
  computeVerdict,
  renderMarkdown,
  renderSarif,
  renderTerminal,
} from "./lib/report.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PERMISSION_MESSAGES = JSON.parse(
  fs.readFileSync(path.join(here, "..", "shared", "permissions.json"), "utf8"),
);

function describeHost(pattern) {
  if (pattern === "<all_urls>" || /^(\*|https?):\/\/\*\/\*\/?$/.test(pattern)) {
    return "Read and change all your data on all websites";
  }
  const match = /^(?:(\*|https?):\/\/)?([^/]+)/.exec(pattern);
  if (!match) return `Read and change data on ${pattern}`;
  const host = match[2];
  if (host === "*") return "Read and change data on all websites";
  if (host.startsWith("*.")) return `Read and change data on ${host.slice(2)} and its subdomains`;
  return `Read and change data on ${host}`;
}

function describePermissions(permissions) {
  const result = permissions.api.map((name) => ({
    name,
    message: PERMISSION_MESSAGES[name] ?? `Use the "${name}" browser API`,
  }));
  for (const pattern of permissions.hosts) {
    result.push({ name: `host:${pattern}`, message: describeHost(pattern) });
  }
  return result;
}

export async function scanPath(inputPath, options = {}) {
  const absolute = path.resolve(inputPath);
  const stat = fs.statSync(absolute);
  const findings = [];
  let pkg;

  if (stat.isDirectory()) {
    pkg = readDirectory(absolute);
  } else {
    pkg = await readZip(fs.readFileSync(absolute));
  }
  findings.push(...pkg.findings);

  const manifestResult = inspectManifest(pkg.files);
  findings.push(...manifestResult.findings);

  const manifestInfo = {
    manifest: manifestResult.manifest,
    permissions: manifestResult.permissions,
  };

  const codeResult = inspectCode(pkg.files, manifestInfo);
  findings.push(...codeResult.findings);

  findings.push(...inspectSecrets(pkg.files));

  const signing = inspectSignature(pkg.metadata);
  findings.push(...signing.findings);

  const summary = {
    manifest: manifestResult.manifest,
    permissions: manifestResult.permissions,
    signing,
  };

  const semantic = await runSemanticAnalysis({
    files: pkg.files,
    summary,
    submission: options.submission,
    llm: options.llm !== false,
  });
  for (const item of semantic.findings) findings.push(item);

  const verdict = computeVerdict(findings, signing);
  const report = {
    scanner_version: SCANNER_VERSION,
    ruleset_version: RULESET_VERSION,
    input: options.label ?? path.basename(absolute),
    scanned_at: new Date().toISOString(),
    analysis_mode: semantic.status === "completed" ? "static+semantic" : "static",
    semantic: { status: semantic.status, ...(semantic.message ? { message: semantic.message } : {}) },
    manifest: manifestResult.manifest
      ? {
          name: manifestResult.manifest.name,
          version: manifestResult.manifest.version,
          manifest_version: manifestResult.manifest.manifest_version,
          description: manifestResult.manifest.description ?? "",
          manifest_path: manifestResult.manifestPath,
        }
      : null,
    permissions: manifestResult.permissions,
    permission_messages: describePermissions(manifestResult.permissions),
    signing: { status: signing.status, allowed_channels: signing.allowedChannels, ...(signing.signer ? { signer: signing.signer } : {}) },
    stats: { files: pkg.files.size, entries: pkg.stats.entryCount, uncompressed_bytes: pkg.stats.totalUncompressed },
    verdict,
    findings,
  };

  return report;
}

export function serializeReport(report, format) {
  if (format === "json") return JSON.stringify(report, null, 2);
  if (format === "markdown") return renderMarkdown(report);
  if (format === "sarif") return JSON.stringify(renderSarif(report), null, 2);
  return renderTerminal(report);
}

function parseArgs(argv) {
  const args = { input: null, format: "terminal", output: null, llm: true, submission: null, gate: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--input") args.input = argv[++i];
    else if (arg === "--format") args.format = argv[++i];
    else if (arg === "--output") args.output = argv[++i];
    else if (arg === "--submission") args.submission = argv[++i];
    else if (arg === "--no-llm") args.llm = false;
    else if (arg === "--gate") args.gate = true;
    else if (arg === "--help" || arg === "-h") args.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function readSubmission(file) {
  if (!file) return null;
  return YAML.parse(fs.readFileSync(path.resolve(file), "utf8"));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input) {
    console.log(
      [
        "Usage: node scanner/scan.mjs --input <zip|dir> [--format terminal|json|markdown|sarif]",
        "       [--output file] [--submission submission.yml] [--no-llm] [--gate]",
      ].join("\n"),
    );
    process.exit(args.help ? 0 : 2);
  }

  const report = await scanPath(args.input, {
    llm: args.llm,
    submission: readSubmission(args.submission),
  });
  const text = serializeReport(report, args.format);
  if (args.output) {
    fs.writeFileSync(path.resolve(args.output), text);
    console.log(`Report written to ${args.output}`);
    if (args.format !== "terminal") console.log(renderTerminal(report));
  } else {
    console.log(text);
  }

  if (args.gate && report.verdict.recommendation === "UNSAFE") {
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`Scanner error: ${error.message}`);
    process.exit(2);
  });
}
