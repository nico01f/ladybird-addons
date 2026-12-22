import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ExtensionSchema, latestVersion, loadRegistry } from "@/lib/registry";

describe("registry", () => {
  const registry = loadRegistry();

  it("loads at least the example entry and validates every file", () => {
    expect(registry.length).toBeGreaterThanOrEqual(1);
    for (const ext of registry) {
      expect(() => ExtensionSchema.parse(ext)).not.toThrow();
    }
  });

  it("only allows release channel with a moz_signed version", () => {
    const bad = {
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
          package_url: "/packages/x.zip",
          signing: "unsigned",
          channel: "release",
          published_at: "2026-12-22T00:00:00Z",
        },
      ],
    };
    expect(ExtensionSchema.safeParse(bad).success).toBe(false);
  });

  it("pins the example package hash to the bytes in public/packages", () => {
    const ext = registry.find((item) => item.slug === "hello-ladybird");
    expect(ext).toBeDefined();
    const version = latestVersion(ext!);
    const file = path.join(process.cwd(), "public", version.package_url.replace(/^\//, ""));
    const digest = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
    expect(digest).toBe(version.sha256);
  });
});
