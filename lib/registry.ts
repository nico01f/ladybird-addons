import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import YAML from "yaml";

export const REGISTRY_DIR = path.join(process.cwd(), "registry", "extensions");

const Identifier = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be lowercase words separated by hyphens");

const VersionSchema = z.object({
  version: z.string().regex(/^\d+(\.\d+){0,3}$/, "must be a dotted numeric version"),
  sha256: z.string().regex(/^[a-f0-9]{64}$/, "must be 64 lowercase hex characters"),
  size_bytes: z.number().int().positive(),
  package_url: z
    .string()
    .min(1)
    .refine(
      (value) => /^https:\/\//.test(value),
      "must be an https URL to external storage (packages are not stored in the repository)",
    ),
  signing: z.enum(["moz_signed", "unsigned", "unverified"]),
  channel: z.enum(["release", "dev"]),
  ladybird_min: z.string().optional(),
  published_at: z.string().datetime(),
  release_notes: z.string().optional(),
  permissions: z
    .object({
      api: z.array(z.string()),
      hosts: z.array(z.string()),
    })
    .default({ api: [], hosts: [] }),
});

export const CATEGORIES = [
  "accessibility",
  "appearance",
  "developer-tools",
  "privacy",
  "productivity",
  "search",
  "security",
] as const;

export const ExtensionSchema = z
  .object({
    schema_version: z.literal(1),
    slug: Identifier,
    name: z.string().min(1).max(60),
    summary: z.string().min(10).max(160),
    description: z.string().min(10),
    categories: z.array(z.enum(CATEGORIES)).min(1),
    license: z.string().min(1),
    homepage: z.string().url().optional(),
    source: z.string().url().optional(),
    ai_assisted: z.boolean(),
    example: z.boolean().optional(),
    submitted_by: z.string().min(1),
    attestation: z
      .object({
        tested_ladybird_version: z.string().min(1),
        policy_version: z.string().min(1),
        confirmed_at: z.string().datetime(),
      })
      .optional(),
    versions: z.array(VersionSchema).min(1),
  })
  .superRefine((ext, ctx) => {
    const isExample = ext.example === true;
    if (!isExample && !ext.attestation) {
      ctx.addIssue({
        code: "custom",
        path: ["attestation"],
        message: "attestation is required unless example is true",
      });
    }
    const versions = new Set<string>();
    for (const version of ext.versions) {
      if (versions.has(version.version)) {
        ctx.addIssue({
          code: "custom",
          path: ["versions"],
          message: `duplicate version ${version.version}`,
        });
      }
      versions.add(version.version);
      if (version.channel === "release" && version.signing !== "moz_signed") {
        ctx.addIssue({
          code: "custom",
          path: ["versions"],
          message: `version ${version.version} requests release channel without a verified Mozilla signature`,
        });
      }
    }
  });

export type ExtensionVersion = z.infer<typeof VersionSchema>;
export type Extension = z.infer<typeof ExtensionSchema>;

export function loadRegistry(dir: string = REGISTRY_DIR): Extension[] {
  if (!fs.existsSync(dir)) return [];
  const extensions: Extension[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(dir, entry.name, "extension.yml");
    if (!fs.existsSync(file)) continue;
    const parsed = ExtensionSchema.safeParse(YAML.parse(fs.readFileSync(file, "utf8")));
    if (!parsed.success) {
      throw new Error(`Invalid registry entry ${file}: ${parsed.error.message}`);
    }
    if (parsed.data.slug !== entry.name) {
      throw new Error(`Registry folder ${entry.name} does not match slug ${parsed.data.slug}`);
    }
    extensions.push(parsed.data);
  }
  return extensions.sort((a, b) => a.name.localeCompare(b.name));
}

export function latestVersion(ext: Extension): ExtensionVersion {
  return [...ext.versions].sort((a, b) => b.published_at.localeCompare(a.published_at))[0];
}
