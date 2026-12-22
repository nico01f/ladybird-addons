import { execFileSync } from "node:child_process";
import { finding } from "./manifest.mjs";

const SIGNATURE_FILES = ["META-INF/mozilla.rsa", "META-INF/cose.sig", "META-INF/manifest.mf"];

export function describeSigner(rsaBuffer) {
  try {
    const output = execFileSync("openssl", ["pkcs7", "-inform", "DER", "-print_certs", "-noout"], {
      input: rsaBuffer,
      timeout: 5000,
      stdio: ["pipe", "pipe", "ignore"],
    }).toString("utf8");
    const subject = /subject=(.+)/.exec(output);
    return subject ? subject[1].trim() : "unknown signer";
  } catch {
    return null;
  }
}

export function inspectSignature(metadata) {
  const findings = [];
  const present = SIGNATURE_FILES.filter((name) => metadata.has(name));

  if (present.length === 0) {
    findings.push(
      finding(
        "SIGN02",
        "info",
        "No Mozilla signature files inside the package. Until a verified signature is present this package is limited to the dev channel",
      ),
    );
    return {
      status: "unsigned",
      allowedChannels: ["dev"],
      present,
      findings,
    };
  }

  if (!metadata.has("META-INF/mozilla.rsa") && !metadata.has("META-INF/cose.sig")) {
    findings.push(
      finding(
        "SIGN01",
        "high",
        "Signature metadata is incomplete: manifest.mf exists without a signature file",
      ),
    );
    return { status: "invalid", allowedChannels: [], present, findings };
  }

  const signer = metadata.has("META-INF/mozilla.rsa") ? describeSigner(metadata.get("META-INF/mozilla.rsa")) : null;
  findings.push(
    finding(
      "SIGN03",
      "medium",
      `Mozilla signature files are present${signer ? ` (signer: ${signer})` : ""}, but certificate chain and digest verification is not implemented in scanner v0.1. The package cannot be promoted to the release channel until a moderator verifies it with the signing spike`,
    ),
  );
  return {
    status: "signature_present_unverified",
    allowedChannels: ["dev"],
    present,
    signer,
    findings,
  };
}
