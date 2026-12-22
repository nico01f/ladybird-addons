import { describe, expect, it } from "vitest";
import YAML from "yaml";
import { buildSubmissionYml } from "@/components/SubmitHelper";

describe("submission.yml generator", () => {
  const yaml = buildSubmissionYml({
    slug: "reading-list",
    name: 'Reading "List"',
    version: "1.2.0",
    description: "Saves links.\nWith a newline.",
    sourceUrl: "https://github.com/example/reading-list",
    license: "MIT",
    aiAssisted: true,
    channel: "dev",
    sha256: "b".repeat(64),
    packageUrl: "https://store.example/packages/reading-list.zip",
    testedVersion: "2026.51.2",
    notes: "",
    example: false,
  });

  it("produces valid YAML with expected fields", () => {
    const parsed = YAML.parse(yaml);
    expect(parsed.schema_version).toBe(1);
    expect(parsed.slug).toBe("reading-list");
    expect(parsed.name).toBe('Reading "List"');
    expect(parsed.ai_assisted).toBe(true);
    expect(parsed.channel_requested).toBe("dev");
    expect(parsed.sha256).toBe("b".repeat(64));
    expect(parsed.package_url).toBe("https://store.example/packages/reading-list.zip");
    expect(parsed.notes).toBeUndefined();
  });
});
