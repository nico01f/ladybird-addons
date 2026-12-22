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
      if (!version.package_url.startsWith("https://")) {
        console.error(`FAIL ${entry.name}@${version.version}: package_url must be https`);
        failed += 1;
      }
    }
    count += 1;
    console.log(`ok ${entry.name} (${parsed.data.versions.length} version(s))`);
  }
}

const forbiddenDirs = ["submissions", path.join("public", "packages")];
for (const relative of forbiddenDirs) {
  const target = path.join(process.cwd(), relative);
  if (!fs.existsSync(target)) continue;
  const stack = [target];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const item of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, item.name);
      if (item.isDirectory()) stack.push(full);
      else if (/\.(zip|xpi)$/i.test(item.name)) {
        console.error(`FAIL ${path.relative(process.cwd(), full)}: package bytes must not be committed to the repository`);
        failed += 1;
      }
    }
  }
}

console.log(`Checked ${count} registry entries, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
