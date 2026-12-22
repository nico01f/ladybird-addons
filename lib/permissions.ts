import messages from "@/shared/permissions.json";

export type PermissionInventory = {
  api: string[];
  hosts: string[];
};

const API_MESSAGES = messages as Record<string, string>;

export function describeApiPermission(name: string): string {
  return API_MESSAGES[name] ?? `Use the "${name}" browser API`;
}

export function describeHostPattern(pattern: string): string {
  if (pattern === "<all_urls>") {
    return "Read and change all your data on all websites";
  }
  if (/^(\*|https?):\/\/\*\/\*\/?$/.test(pattern)) {
    return "Read and change all your data on all websites";
  }
  const match = /^(?:(\*|https?):\/\/)?([^/]+)(\/.*)?$/.exec(pattern);
  if (!match) {
    return `Read and change data on ${pattern}`;
  }
  const scheme = match[1];
  const host = match[2];
  const scope =
    scheme === "http"
      ? " insecure HTTP pages"
      : scheme === "https"
        ? " HTTPS pages"
        : " pages";
  if (host === "*") {
    return `Read and change data on all websites over${scope}`;
  }
  const scopeSuffix = scheme === "http" ? " (HTTP only)" : scheme === "https" ? " (HTTPS only)" : "";
  if (host.startsWith("*.")) {
    return `Read and change data on ${host.slice(2)} and its subdomains${scopeSuffix}`;
  }
  return `Read and change data on ${host}${scopeSuffix}`;
}

export function describeInventory(inventory: PermissionInventory): {
  api: { name: string; message: string }[];
  hosts: { pattern: string; message: string }[];
} {
  return {
    api: inventory.api.map((name) => ({ name, message: describeApiPermission(name) })),
    hosts: inventory.hosts.map((pattern) => ({
      pattern,
      message: describeHostPattern(pattern),
    })),
  };
}

export function permissionDiff(
  previous: PermissionInventory | undefined,
  current: PermissionInventory,
): { added: string[]; removed: string[] } {
  if (!previous) {
    return { added: [...current.api, ...current.hosts], removed: [] };
  }
  const prev = new Set([...previous.api, ...previous.hosts]);
  const curr = new Set([...current.api, ...current.hosts]);
  return {
    added: [...curr].filter((item) => !prev.has(item)),
    removed: [...prev].filter((item) => !curr.has(item)),
  };
}
