import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { finding } from "./manifest.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const SIGNATURES = JSON.parse(fs.readFileSync(path.join(here, "..", "rules", "signatures.json"), "utf8"));

const IGNORED_URL_PREFIXES = [
  "http://www.w3.org/",
  "https://www.w3.org/",
  "http://ns.adobe.com/",
  "https://json-schema.org/",
  "https://schema.org/",
  "http://schemas.",
];

const URL_REGEX = /https?:\/\/[^\s"'`)<>\]]+/gi;

function stripIgnoredUrls(urls) {
  const result = new Set();
  for (const raw of urls) {
    const url = raw.replace(/[.,;:]+$/, "");
    if (IGNORED_URL_PREFIXES.some((prefix) => url.startsWith(prefix))) continue;
    result.add(url);
  }
  return [...result].sort();
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function hostCovered(hostname, patterns) {
  if (!hostname) return true;
  for (const pattern of patterns) {
    if (pattern === "<all_urls>" || /^\*:\/\/\*\/\*\/?$/.test(pattern) || /^https?:\/\/\*\/\*\/?$/.test(pattern)) {
      return true;
    }
    const match = /^(?:(\*|https?):\/\/)?([^/]+)/.exec(pattern);
    if (!match) continue;
    const host = match[2].toLowerCase();
    if (host === hostname) return true;
    if (host.startsWith("*.") && (hostname === host.slice(2) || hostname.endsWith(host.slice(2)))) return true;
    if (host === "*") return true;
  }
  return false;
}

function lineNumberAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

export function inspectCode(files, manifestInfo) {
  const findings = [];
  const endpoints = new Set();
  const jsFiles = [];
  const htmlFiles = [];

  for (const [name, buffer] of files) {
    if (!/\.(js|mjs|html?|json|txt|md|properties)$/i.test(name)) continue;
    const text = buffer.toString("utf8");
    if (/\.(js|mjs)$/i.test(name)) jsFiles.push({ name, text });
    if (/\.html?$/i.test(name)) htmlFiles.push({ name, text });

    for (const match of text.matchAll(URL_REGEX)) endpoints.add(match[0]);
  }

  const add = (rule, severity, message, file, line) => {
    findings.push({ ...finding(rule, severity, message, file), ...(line ? { line } : {}) });
  };

  for (const { name, text } of [...jsFiles, ...htmlFiles]) {
    const isHtml = /\.html?$/i.test(name);

    const evalMatch = /\b(eval|new\s+Function)\s*\(/.exec(text);
    if (evalMatch) {
      add(
        "CODE01",
        "high",
        "Dynamic code execution (eval or new Function) is not allowed",
        name,
        lineNumberAt(text, evalMatch.index),
      );
    }

    const stringTimer = /\bset(?:Timeout|Interval)\s*\(\s*["'`]/.exec(text);
    if (stringTimer) {
      add(
        "CODE01",
        "high",
        "setTimeout or setInterval called with a string executes code and is not allowed",
        name,
        lineNumberAt(text, stringTimer.index),
      );
    }

    if (isHtml) {
      const remoteScript = /<script[^>]+\bsrc\s*=\s*["']https?:\/\//i.exec(text);
      if (remoteScript) {
        add(
          "CODE01",
          "high",
          "Extension page loads a script from a remote URL",
          name,
          lineNumberAt(text, remoteScript.index),
        );
      }
    }

    const dynamicRemoteLoad =
      /\b(importScripts|import)\s*\(\s*["'`]https?:\/\/|\.src\s*=\s*["'`]https?:\/\/|setAttribute\s*\(\s*["']src["']\s*,\s*["'`]https?:\/\//.exec(
        text,
      );
    if (dynamicRemoteLoad) {
      add(
        "CODE01",
        "high",
        "Code loads a script from a remote URL at runtime",
        name,
        lineNumberAt(text, dynamicRemoteLoad.index),
      );
    }

    const newFunctionFromString = /createElement\s*\(\s*["']script["']\s*\)/.exec(text);
    if (newFunctionFromString && /\.src\s*=/.test(text) && /https?:/.test(text)) {
      add("CODE01", "high", "Code injects a script element with a remote source", name);
    }

    const opaqueBlob = /[A-Za-z0-9+/]{1024,}={0,2}/.exec(text);
    if (opaqueBlob && !/^data:image\//.test(text.slice(Math.max(0, opaqueBlob.index - 20), opaqueBlob.index))) {
      add(
        "HIDDEN01",
        "medium",
        "File contains a long encoded blob (base64-like) that cannot be reviewed by reading",
        name,
        lineNumberAt(text, opaqueBlob.index),
      );
    }

    const zeroWidth = /[\u200B-\u200D\u2060\uFEFF]/.exec(text);
    if (zeroWidth) {
      add("HIDDEN01", "medium", "File contains zero-width characters that can hide text", name);
    }

    if (isHtml) {
      for (const comment of text.matchAll(/<!--([\s\S]*?)-->/g)) {
        if (/(ignore (all )?previous|system prompt|you are an? (ai|assistant)|instruction[s]?:)/i.test(comment[1])) {
          add(
            "HIDDEN01",
            "medium",
            "HTML comment contains instruction-like text aimed at AI or reviewers",
            name,
            lineNumberAt(text, comment.index),
          );
        }
      }
    }

    if (/\.(js|mjs)$/i.test(name)) {
      const lines = text.split("\n");
      const avg = text.length / Math.max(1, lines.length);
      const longLines = lines.filter((line) => line.length > 500).length;
      const hasSourceMap = /sourceMappingURL=/.test(text);
      if (text.length > 2000 && (avg > 400 || (lines.length <= 3 && longLines >= 1) || (!hasSourceMap && longLines > lines.length * 0.25))) {
        add(
          "OBF01",
          "medium",
          "JavaScript looks minified or obfuscated; link to readable source in the submission",
          name,
        );
      }
      const hexEscapes = (text.match(/\\x[0-9a-fA-F]{2}/g) || []).length;
      if (hexEscapes > 50) {
        add("OBF01", "medium", "JavaScript uses heavy hex escaping typical of obfuscation", name);
      }
    }
  }

  for (const sig of SIGNATURES.signatures) {
    const regex = new RegExp(sig.pattern, "i");
    for (const { name, text } of [...jsFiles, ...htmlFiles]) {
      const match = regex.exec(text);
      if (match) {
        add(`SIG:${sig.id}`, sig.severity, sig.message, name, lineNumberAt(text, match.index));
      }
    }
  }

  const permissions = manifestInfo?.permissions ?? { api: [], hosts: [] };
  const api = new Set(permissions.api);
  const riskyHostAccess = permissions.hosts.length > 0;

  if ((api.has("management") || api.has("nativeMessaging")) && riskyHostAccess) {
    add(
      "CODE03",
      "high",
      `Dangerous combination: ${api.has("management") ? "management" : "nativeMessaging"} permission with host access to websites`,
    );
  }
  if (api.has("management") && (api.has("downloads") || api.has("cookies") || api.has("scripting"))) {
    add("CODE03", "high", "Dangerous combination: management permission with downloads, cookies or scripting");
  }
  if (api.has("nativeMessaging") && (api.has("downloads") || api.has("cookies"))) {
    add("CODE03", "high", "Dangerous combination: nativeMessaging permission with downloads or cookies");
  }

  const endpointList = stripIgnoredUrls([...endpoints]);
  if (endpointList.length > 0) {
    add("CODE04", "info", `Network endpoints referenced in code: ${endpointList.slice(0, 30).join(", ")}`);
    const uncovered = endpointList
      .map(hostnameOf)
      .filter((host) => host && !hostCovered(host, permissions.hosts));
    if (uncovered.length > 0 && permissions.hosts.length < 2) {
      add(
        "CAP01",
        "medium",
        `Code contacts hosts not declared in host permissions: ${[...new Set(uncovered)].slice(0, 10).join(", ")}`,
      );
    }
  }

  return { findings, endpoints: endpointList };
}
