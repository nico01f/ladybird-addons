import { describe, expect, it } from "vitest";
import { describeApiPermission, describeHostPattern, permissionDiff } from "@/lib/permissions";

describe("plain language permissions", () => {
  it("describes known API permissions", () => {
    expect(describeApiPermission("storage")).toMatch(/Store its own settings/);
    expect(describeApiPermission("tabs")).toMatch(/titles and addresses/);
  });

  it("falls back for unknown permissions", () => {
    expect(describeApiPermission("experimentalThing")).toContain("experimentalThing");
  });

  it("describes broad and scoped host patterns", () => {
    expect(describeHostPattern("<all_urls>")).toMatch(/all websites/);
    expect(describeHostPattern("*://*/*")).toMatch(/all websites/);
    expect(describeHostPattern("https://example.com/*")).toContain("example.com");
    expect(describeHostPattern("http://example.com/*")).toContain("HTTP");
    expect(describeHostPattern("*://*.example.com/*")).toMatch(/subdomains/);
  });

  it("computes permission diffs", () => {
    const diff = permissionDiff(
      { api: ["storage"], hosts: [] },
      { api: ["storage", "tabs"], hosts: ["https://example.com/*"] },
    );
    expect(diff.added.sort()).toEqual(["https://example.com/*", "tabs"]);
    expect(diff.removed).toEqual([]);
  });
});
