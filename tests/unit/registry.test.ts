import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { describe, expect, it } from "vitest";
import { ExtensionSchema, latestVersion, loadRegistry } from "@/lib/registry";

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function baseEntry(overrides: Record<string, unknown> = {}) {
  return {
    schema_version: 1,
    slug: "bad",
    name: "Bad",
    summary: "Bad example summary here",
    description: "Long enough description for the schema",
    categories: ["privacy"],
    license: "MIT",
    ai_assisted: false,
    example: true,
    submitted_by: "x",
    versions: [
      {
        version: "1.0.0",
        sha256: "a".repeat(64),
        size_bytes: 1,
        package_url: "https://sxjbg6srfhru6vgj.public.blob.vercel-storage.com/packages/x.zip",
        signing: "unsigned",
        channel: "dev",
        published_at: "2026-12-22T00:00:00Z",
        ...overrides,
      },
    ],
  };
}

describe("registry", () => {
  const registry = loadRegistry();

  it("loads at least the example entry and validates every file", () => {
    expect(registry.length).toBeGreaterThanOrEqual(1);
    for (const ext of registry) {
      expect(() => ExtensionSchema.parse(ext)).not.toThrow();
    }
  });

  it("only allows release channel with a moz_signed version", () => {
    expect(ExtensionSchema.safeParse(baseEntry({ channel: "release" })).success).toBe(false);
    expect(ExtensionSchema.safeParse(baseEntry({ channel: "release", signing: "moz_signed" })).success).toBe(true);
  });

  it("requires package_url to be an https URL outside the repository", () => {
    expect(ExtensionSchema.safeParse(baseEntry({ package_url: "/packages/x.zip" })).success).toBe(false);
    expect(ExtensionSchema.safeParse(baseEntry({ package_url: "http://example.com/x.zip" })).success).toBe(false);
  });

  it("keeps the example submission aligned with the registry entry", () => {
    const ext = registry.find((item) => item.slug === "hello-ladybird");
    expect(ext).toBeDefined();
    const version = latestVersion(ext!);
    const submission = YAML.parse(
      fs.readFileSync(path.join(process.cwd(), "submissions", "hello-ladybird", "submission.yml"), "utf8"),
    );
    expect(submission.sha256).toBe(version.sha256);
    expect(submission.package_url).toBe(version.package_url);
    expect(submission.package_url).toMatch(/^https:\/\/.+\/packages\/[a-f0-9]{64}\.zip$/);
  });

  it("does not commit package bytes under submissions/ or public/", () => {
    const committed = [...walk(path.join(process.cwd(), "submissions")), ...walk(path.join(process.cwd(), "public"))].filter(
      (file) => /\.(zip|xpi)$/i.test(file),
    );
    expect(committed).toEqual([]);
  });
});
