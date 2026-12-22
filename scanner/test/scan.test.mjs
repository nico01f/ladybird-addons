import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { scanPath, serializeReport } from "../scan.mjs";
import { runSemanticAnalysis } from "../lib/semantic.mjs";
import { renderSarif } from "../lib/report.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.join(here, "..", "fixtures");
const example = path.join(here, "..", "..", "examples", "hello-ladybird");

const rulesOf = (report) => report.findings.map((item) => item.rule);

describe("scanner", () => {
  it("passes a clean Manifest V2 extension as SAFE, dev channel only", async () => {
    const report = await scanPath(example, { llm: false });
    expect(report.verdict.recommendation).toBe("SAFE");
    expect(report.verdict.allowedChannels).toEqual(["dev"]);
    expect(report.signing.status).toBe("unsigned");
    expect(report.manifest.manifest_version).toBe(2);
    expect(report.permissions).toEqual({ api: ["storage"], hosts: [] });
    expect(report.permission_messages[0].message).toMatch(/settings and data/);
  });

  it("blocks path traversal entries", async () => {
    const report = await scanPath(path.join(fixtures, "zip-slip.zip"), { llm: false });
    expect(report.verdict.recommendation).toBe("UNSAFE");
    expect(rulesOf(report).some((rule) => rule === "ZIP001" || rule === "ZIP002")).toBe(true);
  });

  it("blocks symlinks", async () => {
    const report = await scanPath(path.join(fixtures, "symlink.zip"), { llm: false });
    expect(report.verdict.recommendation).toBe("UNSAFE");
    expect(rulesOf(report)).toContain("ZIP003");
  });

  it("blocks forbidden file types", async () => {
    const report = await scanPath(path.join(fixtures, "forbidden-file.zip"), { llm: false });
    expect(rulesOf(report)).toContain("ZIP005");
  });

  it("blocks Manifest V3 with a service-worker-only background", async () => {
    const report = await scanPath(path.join(fixtures, "mv3-sw-only.zip"), { llm: false });
    expect(report.verdict.recommendation).toBe("UNSAFE");
    expect(rulesOf(report)).toContain("MAN004");
  });

  it("blocks remote script loading", async () => {
    const report = await scanPath(path.join(fixtures, "remote-script.zip"), { llm: false });
    expect(report.verdict.recommendation).toBe("UNSAFE");
    expect(rulesOf(report)).toContain("CODE01");
  });

  it("blocks eval and decoded blobs", async () => {
    const report = await scanPath(path.join(fixtures, "eval-code.zip"), { llm: false });
    expect(report.verdict.recommendation).toBe("UNSAFE");
    expect(rulesOf(report)).toContain("CODE01");
    expect(rulesOf(report)).toContain("SIG:SIG-EVAL-OBFUSCATED");
  });

  it("blocks embedded private keys", async () => {
    const report = await scanPath(path.join(fixtures, "embedded-secret.zip"), { llm: false });
    expect(rulesOf(report)).toContain("SEC001");
  });

  it("blocks heuristic miner signature", async () => {
    const report = await scanPath(path.join(fixtures, "miner.zip"), { llm: false });
    expect(rulesOf(report)).toContain("SIG:SIG-MINER");
    expect(report.verdict.recommendation).toBe("UNSAFE");
  });

  it("sends hidden instruction comments to moderator review", async () => {
    const report = await scanPath(path.join(fixtures, "hidden-instructions.zip"), { llm: false });
    expect(report.verdict.recommendation).toBe("REVIEW");
    expect(rulesOf(report)).toContain("HIDDEN01");
  });

  it("produces markdown and sarif reports", async () => {
    const report = await scanPath(path.join(fixtures, "mv2-clean.zip"), { llm: false });
    const markdown = serializeReport(report, "markdown");
    expect(markdown).toMatch(/# Extension scan report/);
    expect(markdown).toMatch(/Recommendation: \*\*SAFE\*\*/);
    const sarif = renderSarif(report);
    expect(sarif.version).toBe("2.1.0");
    expect(sarif.runs[0].tool.driver.name).toBe("ladybird-addons-scanner");
    expect(sarif.runs[0].results.length).toBeGreaterThan(0);
  });

  it("reports semantic analysis as skipped when no provider is configured", async () => {
    const report = await scanPath(path.join(fixtures, "mv2-clean.zip"), { llm: true });
    expect(report.analysis_mode).toBe("static");
    expect(report.semantic.status).toBe("skipped_no_provider");
  });

  it("maps semantic findings from a configured provider", async () => {
    const previous = { key: process.env.SCANNER_LLM_API_KEY, model: process.env.SCANNER_LLM_MODEL };
    process.env.SCANNER_LLM_API_KEY = "test-key";
    process.env.SCANNER_LLM_MODEL = "test-model";
    try {
      const fetchImpl = async () => ({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  findings: [{ severity: "medium", rule: "SEM001", file: "popup.js", message: "Description mismatch" }],
                }),
              },
            },
          ],
        }),
      });
      const files = new Map([["popup.js", Buffer.from("console.log('hi')")]]);
      const result = await runSemanticAnalysis({
        files,
        summary: { manifest: { name: "x", description: "y" }, permissions: { api: [], hosts: [] }, signing: { allowedChannels: ["dev"] } },
        submission: null,
        llm: true,
        fetchImpl,
      });
      expect(result.status).toBe("completed");
      expect(result.mode).toBe("static+semantic");
      expect(result.findings[0].rule).toBe("SEM001");
    } finally {
      if (previous.key === undefined) delete process.env.SCANNER_LLM_API_KEY;
      else process.env.SCANNER_LLM_API_KEY = previous.key;
      if (previous.model === undefined) delete process.env.SCANNER_LLM_MODEL;
      else process.env.SCANNER_LLM_MODEL = previous.model;
    }
  });
});
