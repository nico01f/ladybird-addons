import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { ExtensionSchema } from "../lib/registry";

const dir = path.join(process.cwd(), "registry", "extensions");
let count = 0;
let failed = 0;

if (fs.existsSync(dir)) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(dir, entry.name, "extension.yml");
    if (!fs.existsSync(file)) {
      console.error(`FAIL ${entry.name}: missing extension.yml`);
      failed += 1;
      continue;
    }
    let data: unknown;
    try {
      data = YAML.parse(fs.readFileSync(file, "utf8"));
    } catch (error) {
      console.error(`FAIL ${entry.name}: YAML parse error: ${(error as Error).message}`);
      failed += 1;
      continue;
    }
    const parsed = ExtensionSchema.safeParse(data);
    if (!parsed.success) {
      console.error(`FAIL ${entry.name}: ${parsed.error.message}`);
      failed += 1;
      continue;
    }
    if (parsed.data.slug !== entry.name) {
      console.error(`FAIL ${entry.name}: slug ${parsed.data.slug} does not match folder name`);
      failed += 1;
      continue;
    }
    for (const version of parsed.data.versions) {
      if (version.package_url.startsWith("/")) {
        const local = path.join(process.cwd(), "public", version.package_url.replace(/^\//, ""));
        if (!fs.existsSync(local)) {
          console.error(`FAIL ${entry.name}@${version.version}: package file ${local} not found`);
          failed += 1;
        }
      }
    }
    count += 1;
    console.log(`ok ${entry.name} (${parsed.data.versions.length} version(s))`);
  }
}

console.log(`Checked ${count} registry entries, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
