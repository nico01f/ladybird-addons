import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

const POLICIES_DIR = path.join(process.cwd(), "docs", "policies");

export type Policy = {
  slug: string;
  title: string;
  summary: string;
  html: string;
  source: string;
};

function titleFrom(markdown: string, fallback: string): string {
  const match = /^#\s+(.+)$/m.exec(markdown);
  return match ? match[1].trim() : fallback;
}

function summaryFrom(markdown: string): string {
  const body = markdown.replace(/^#\s+.+$/m, "");
  const paragraph = body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith("|") && !block.startsWith("#") && !block.startsWith("```"));
  if (!paragraph) return "";
  const normalized = paragraph.replace(/[*`_>]/g, "").replace(/\s+/g, " ");
  if (normalized.length <= 180) return normalized;
  const cut = normalized.slice(0, 180);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 120 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function getPolicySlugs(): string[] {
  if (!fs.existsSync(POLICIES_DIR)) return [];
  return fs
    .readdirSync(POLICIES_DIR)
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.replace(/\.md$/, ""))
    .sort();
}

export async function getPolicy(slug: string): Promise<Policy | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(POLICIES_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const markdown = fs.readFileSync(file, "utf8");
  const html = await marked.parse(markdown, { gfm: true });
  return {
    slug,
    title: titleFrom(markdown, slug),
    summary: summaryFrom(markdown),
    html,
    source: `docs/policies/${slug}.md`,
  };
}

export async function getAllPolicies(): Promise<Policy[]> {
  const policies: Policy[] = [];
  for (const slug of getPolicySlugs()) {
    const policy = await getPolicy(slug);
    if (policy) policies.push(policy);
  }
  return policies;
}
