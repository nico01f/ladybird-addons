export const RULESET_VERSION = "0.1.0";
export const SCANNER_VERSION = "0.1.0";

const SEVERITY_RANK = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };

export function computeVerdict(findings, signature) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const item of findings) {
    counts[item.severity] = (counts[item.severity] ?? 0) + 1;
  }
  let recommendation = "SAFE";
  if (counts.critical > 0 || counts.high > 0) recommendation = "UNSAFE";
  else if (counts.medium > 0) recommendation = "REVIEW";

  if (signature?.status === "invalid") recommendation = "UNSAFE";

  const allowedChannels = signature?.allowedChannels ?? ["dev"];
  return {
    recommendation,
    counts,
    allowedChannels,
    gate: recommendation === "SAFE" ? "pass" : recommendation === "REVIEW" ? "moderator_review_required" : "block",
    triage: triageAdvice(findings),
  };
}

export function triageAdvice(findings) {
  const advice = new Set();
  for (const item of findings) {
    if (item.rule.startsWith("SIGN")) advice.add("Signing: verify Mozilla signature before release channel; otherwise dev only");
    if (item.rule.startsWith("HIDDEN")) advice.add("Hidden or encoded content: remove it or explain it in the submission");
    if (item.rule === "CAP01") advice.add("Underdeclared capability: add host permissions or remove the network call");
    if (item.rule.startsWith("CODE0") || item.rule.startsWith("SIG:")) advice.add("Critical or high finding: block release until fixed or formally accepted by a maintainer");
    if (item.rule === "OBF01") advice.add("Minified or obfuscated code: link a public source repository and build instructions");
    if (item.rule === "PERM01") advice.add("Broad host access: justify it in the description or narrow the matches");
    if (item.rule.startsWith("MAN")) advice.add("Compatibility: fix manifest issues for Ladybird 2026.51.x");
    if (item.rule === "LINT01") advice.add("Linter warnings: fix or note in the submission");
    if (item.rule.startsWith("SEM")) advice.add("Description-behavior mismatch: update the description or change the code");
  }
  return [...advice];
}

export function renderTerminal(report) {
  const lines = [];
  lines.push(`Ladybird Addons scanner ${report.scanner_version} (ruleset ${report.ruleset_version})`);
  lines.push(`Input: ${report.input}`);
  lines.push(`Mode: ${report.analysis_mode}${report.semantic.status === "skipped_no_provider" ? " (semantic skipped: no provider configured)" : ""}`);
  if (report.manifest) {
    lines.push(`Extension: ${report.manifest.name ?? "?"} ${report.manifest.version ?? "?"} (manifest v${report.manifest.manifest_version ?? "?"})`);
  }
  lines.push(`Signature: ${report.signing.status}${report.signing.signer ? ` (${report.signing.signer})` : ""}`);
  lines.push(`Allowed channels: ${report.verdict.allowedChannels.join(", ") || "none"}`);
  lines.push(`Recommendation: ${report.verdict.recommendation} (${report.verdict.gate})`);
  lines.push(
    `Findings: ${report.verdict.counts.critical} critical, ${report.verdict.counts.high} high, ${report.verdict.counts.medium} medium, ${report.verdict.counts.low} low, ${report.verdict.counts.info} info`,
  );
  for (const item of report.findings) {
    lines.push(`  [${item.severity}] ${item.rule}${item.file ? ` ${item.file}` : ""}${item.line ? `:${item.line}` : ""} - ${item.message}`);
  }
  for (const tip of report.verdict.triage) lines.push(`  triage: ${tip}`);
  return lines.join("\n");
}

export function renderMarkdown(report) {
  const lines = [];
  lines.push(`# Extension scan report: ${report.manifest?.name ?? report.input}`);
  lines.push("");
  lines.push(`- Scanner: ${report.scanner_version} (ruleset ${report.ruleset_version})`);
  lines.push(`- Input: \`${report.input}\``);
  lines.push(`- Analysis mode: ${report.analysis_mode} (semantic: ${report.semantic.status})`);
  lines.push(`- Manifest: ${report.manifest ? `v${report.manifest.manifest_version}, ${report.manifest.name} ${report.manifest.version}` : "not found"}`);
  lines.push(`- Signature: ${report.signing.status}`);
  lines.push(`- Allowed channels: ${report.verdict.allowedChannels.join(", ") || "none"}`);
  lines.push(`- Recommendation: **${report.verdict.recommendation}** (${report.verdict.gate})`);
  lines.push(
    `- Counts: ${report.verdict.counts.critical} critical, ${report.verdict.counts.high} high, ${report.verdict.counts.medium} medium, ${report.verdict.counts.low} low, ${report.verdict.counts.info} info`,
  );
  lines.push("");
  lines.push("## Findings");
  lines.push("");
  if (report.findings.length === 0) {
    lines.push("No findings.");
  } else {
    lines.push("| Severity | Rule | File | Message |");
    lines.push("|----------|------|------|---------|");
    for (const item of report.findings) {
      const file = item.file ? `\`${item.file}${item.line ? `:${item.line}` : ""}\`` : "";
      lines.push(`| ${item.severity} | ${item.rule} | ${file} | ${item.message.replace(/\|/g, "\\|")} |`);
    }
  }
  lines.push("");
  lines.push("## Permissions in plain words");
  lines.push("");
  if (report.permission_messages.length === 0) {
    lines.push("No permissions requested.");
  } else {
    for (const item of report.permission_messages) {
      lines.push(`- \`${item.name}\`: ${item.message}`);
    }
  }
  lines.push("");
  lines.push("## Triage");
  lines.push("");
  if (report.verdict.triage.length === 0) lines.push("No action required.");
  for (const tip of report.verdict.triage) lines.push(`- ${tip}`);
  return lines.join("\n");
}

export function renderSarif(report) {
  const levelFor = (severity) =>
    severity === "critical" || severity === "high" ? "error" : severity === "medium" ? "warning" : "note";

  const ruleIds = [...new Set(report.findings.map((item) => item.rule))];
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "ladybird-addons-scanner",
            version: report.scanner_version,
            rules: ruleIds.map((id) => ({ id, name: id })),
          },
        },
        results: report.findings.map((item) => ({
          ruleId: item.rule,
          level: levelFor(item.severity),
          message: { text: item.message },
          ...(item.file
            ? {
                locations: [
                  {
                    physicalLocation: {
                      artifactLocation: { uri: item.file },
                      ...(item.line ? { region: { startLine: item.line } } : {}),
                    },
                  },
                ],
              }
            : {}),
        })),
      },
    ],
  };
}

export function maxSeverityRank(findings) {
  return findings.reduce((max, item) => Math.max(max, SEVERITY_RANK[item.severity] ?? 0), 0);
}
