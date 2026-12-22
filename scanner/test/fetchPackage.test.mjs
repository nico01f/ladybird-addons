import { describe, expect, it } from "vitest";
import { fetchPackage } from "../lib/fetchPackage.mjs";

describe("fetchPackage", () => {
  it("rejects plain http URLs before any request", async () => {
    await expect(fetchPackage("http://example.com/pkg.zip")).rejects.toThrow(/https/);
  });

  it("returns the downloaded bytes", async () => {
    const fetchImpl = async () =>
      new Response(new Uint8Array([1, 2, 3, 4]), { status: 200, headers: { "content-length": "4" } });
    const buffer = await fetchPackage("https://cdn.example/pkg.zip", { fetchImpl });
    expect(buffer.equals(Buffer.from([1, 2, 3, 4]))).toBe(true);
  });

  it("follows https redirects", async () => {
    let calls = 0;
    const fetchImpl = async () => {
      calls += 1;
      if (calls === 1) {
        return new Response(null, { status: 302, headers: { location: "https://cdn.example/final.zip" } });
      }
      return new Response(new Uint8Array([9, 9]), { status: 200, headers: { "content-length": "2" } });
    };
    const buffer = await fetchPackage("https://cdn.example/start.zip", { fetchImpl });
    expect(buffer.length).toBe(2);
    expect(calls).toBe(2);
  });

  it("rejects a package over the byte limit", async () => {
    const fetchImpl = async () =>
      new Response(new Uint8Array(64), { status: 200, headers: { "content-length": "64" } });
    await expect(
      fetchPackage("https://cdn.example/big.zip", { fetchImpl, maxBytes: 32 }),
    ).rejects.toThrow(/limit/);
  });

  it("rejects a redirect to plain http", async () => {
    const fetchImpl = async () =>
      new Response(null, { status: 302, headers: { location: "http://cdn.example/final.zip" } });
    await expect(fetchPackage("https://cdn.example/start.zip", { fetchImpl })).rejects.toThrow(/https/);
  });
});
