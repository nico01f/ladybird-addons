const BROAD_HOST_PATTERNS = new Set(["<all_urls>", "*://*/*", "http://*/*", "https://*/*"]);

export function finding(rule, severity, message, file) {
  return { rule, severity, message, ...(file ? { file } : {}) };
}

export function locateManifest(files) {
  if (files.has("manifest.json")) return "manifest.json";
  const candidates = [...files.keys()].filter((name) => /^[^/]+\/manifest\.json$/.test(name));
  if (candidates.length === 1) return candidates[0];
  return null;
}

export function inspectManifest(files) {
  const findings = [];
  const manifestPath = locateManifest(files);
  if (!manifestPath) {
    findings.push(finding("MAN001", "high", "A single manifest.json at the package root (or in one top folder) is required"));
    return { findings, manifest: null, permissions: { api: [], hosts: [] } };
  }

  let manifest;
  try {
    manifest = JSON.parse(files.get(manifestPath).toString("utf8"));
  } catch (error) {
    findings.push(finding("MAN001", "high", `manifest.json is not valid JSON: ${error.message}`, manifestPath));
    return { findings, manifest: null, permissions: { api: [], hosts: [] } };
  }

  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    findings.push(finding("MAN001", "high", "manifest.json must contain a JSON object", manifestPath));
    return { findings, manifest: null, permissions: { api: [], hosts: [] } };
  }

  const versionNumber = manifest.manifest_version;
  if (versionNumber !== 2 && versionNumber !== 3) {
    findings.push(
      finding("MAN002", "high", "manifest_version must be 2 or 3 (Ladybird supports both)", manifestPath),
    );
  }

  if (typeof manifest.name !== "string" || manifest.name.trim().length === 0) {
    findings.push(finding("MAN003", "high", "manifest.name must be a non-empty string", manifestPath));
  } else if (manifest.name.length > 60) {
    findings.push(finding("MAN003", "medium", "manifest.name is longer than 60 characters", manifestPath));
  }

  if (typeof manifest.version !== "string" || !/^[0-9][0-9A-Za-z._-]{0,31}$/.test(manifest.version)) {
    findings.push(
      finding("MAN003", "high", "manifest.version must start with a digit and use only digits, letters, dot, underscore or hyphen", manifestPath),
    );
  }

  const background = manifest.background;
  if (versionNumber === 3 && background && typeof background === "object" && background.service_worker) {
    if (!background.scripts && !background.page) {
      findings.push(
        finding(
          "MAN004",
          "high",
          "Manifest V3 extension whose background is only a service worker does not run in Ladybird 2026.51.x (use background.scripts or add a background page)",
          manifestPath,
        ),
      );
    } else {
      findings.push(
        finding(
          "MAN005",
          "medium",
          "Manifest V3 background.service_worker is ignored by Ladybird 2026.51.x; background.scripts or background.page is used instead",
          manifestPath,
        ),
      );
    }
  }

  const csp = manifest.content_security_policy;
  const extensionCsp =
    versionNumber === 3 && csp && typeof csp === "object" ? String(csp.extension_pages ?? "") : String(csp ?? "");
  if (/\bunsafe-eval\b/i.test(extensionCsp)) {
    findings.push(finding("MAN007", "high", "Content security policy allows unsafe-eval", manifestPath));
  }
  if (/(script-src|default-src)[^;]*https?:\/\//i.test(extensionCsp)) {
    findings.push(finding("MAN007", "high", "Content security policy allows remote scripts", manifestPath));
  }

  const api = new Set();
  const hosts = new Set();
  const addApi = (list) => {
    if (Array.isArray(list)) {
      for (const item of list) if (typeof item === "string") api.add(item);
    }
  };
  const addHost = (list) => {
    if (Array.isArray(list)) {
      for (const item of list) if (typeof item === "string") hosts.add(item);
    }
  };

  addApi(manifest.permissions);
  addApi(manifest.optional_permissions);
  addHost(manifest.host_permissions);
  addHost(manifest.optional_host_permissions);
  if (Array.isArray(manifest.content_scripts)) {
    for (const script of manifest.content_scripts) {
      if (script && Array.isArray(script.matches)) addHost(script.matches);
    }
  }
  for (const item of [...api]) {
    if (BROAD_HOST_PATTERNS.has(item) || item.includes("://")) {
      api.delete(item);
      hosts.add(item);
    }
  }

  const permissions = { api: [...api].sort(), hosts: [...hosts].sort() };

  if (permissions.hosts.some((pattern) => BROAD_HOST_PATTERNS.has(pattern))) {
    findings.push(
      finding(
        "PERM01",
        "medium",
        "Requests broad host access (all websites). Reviewers must confirm the description and single purpose justify it",
        manifestPath,
      ),
    );
  }

  return { findings, manifest, manifestPath, permissions };
}
