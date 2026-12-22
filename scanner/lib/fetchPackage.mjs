const MAX_PACKAGE_BYTES = 10 * 1024 * 1024;
const TIMEOUT_MS = 30000;
const MAX_REDIRECTS = 4;

export async function fetchPackage(url, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_PACKAGE_BYTES;
  const timeoutMs = options.timeoutMs ?? TIMEOUT_MS;
  const fetchImpl = options.fetchImpl ?? fetch;

  let current;
  try {
    current = new URL(url);
  } catch {
    throw new Error(`Invalid package URL: ${url}`);
  }

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (current.protocol !== "https:") {
      throw new Error(`Package URL must use https: ${current.href}`);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(current.href, {
        redirect: "manual",
        signal: controller.signal,
        headers: { "user-agent": "ladybird-addons-security-gates" },
      });

      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location) throw new Error(`Redirect without Location header from ${current.href}`);
        current = new URL(location, current);
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} when downloading ${current.href}`);
      }

      const declared = Number(response.headers.get("content-length") ?? "0");
      if (declared > maxBytes) {
        throw new Error(`Package is ${declared} bytes, over the ${maxBytes} byte limit`);
      }
      if (!response.body) {
        throw new Error(`Empty response body from ${current.href}`);
      }

      const reader = response.body.getReader();
      const chunks = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        if (total > maxBytes) {
          await reader.cancel();
          throw new Error(`Package exceeds the ${maxBytes} byte limit`);
        }
        chunks.push(Buffer.from(value));
      }
      if (total === 0) throw new Error(`Package at ${current.href} is empty`);
      return Buffer.concat(chunks);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`Too many redirects when downloading ${url}`);
}
