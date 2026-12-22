import { finding } from "./manifest.mjs";

const SECRET_FILENAME =
  /(^|\/)(\.env(\..+)?|id_(rsa|dsa|ecdsa|ed25519)|[^/]+\.(pem|key|p12|pfx|jks|keystore))$/i;

const SECRET_PATTERNS = [
  { name: "private key block", regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: "AWS access key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "GitHub personal access token", regex: /\bgh[pousr]_[A-Za-z0-9]{36}\b/ },
  { name: "OpenAI-style secret key", regex: /\bsk-[A-Za-z0-9]{32,}\b/ },
  { name: "Slack token", regex: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
];

export function inspectSecrets(files) {
  const findings = [];
  for (const [name, buffer] of files) {
    if (SECRET_FILENAME.test(name)) {
      findings.push(finding("SEC001", "high", "Package contains a file that usually holds credentials or keys", name));
      continue;
    }
    if (!/\.(js|mjs|html?|json|txt|md|properties)$/i.test(name)) continue;
    const text = buffer.toString("utf8");
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(text)) {
        findings.push(finding("SEC001", "high", `Possible secret in package: ${pattern.name}`, name));
      }
    }
  }
  return findings;
}
