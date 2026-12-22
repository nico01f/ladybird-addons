"use client";

import { useMemo, useState } from "react";

type FormState = {
  slug: string;
  name: string;
  version: string;
  description: string;
  sourceUrl: string;
  license: string;
  aiAssisted: boolean;
  channel: "dev" | "release";
  sha256: string;
  packageUrl: string;
  testedVersion: string;
  notes: string;
  example: boolean;
};

const INITIAL: FormState = {
  slug: "",
  name: "",
  version: "1.0.0",
  description: "",
  sourceUrl: "",
  license: "MIT",
  aiAssisted: false,
  channel: "dev",
  sha256: "",
  packageUrl: "",
  testedVersion: "2026.51.2",
  notes: "",
  example: false,
};

function quote(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ")}"`;
}

export function buildSubmissionYml(state: FormState): string {
  const lines = [
    "schema_version: 1",
    `slug: ${state.slug || "my-extension"}`,
    `name: ${quote(state.name || "My Extension")}`,
    `version: ${quote(state.version || "1.0.0")}`,
    `description: ${quote(state.description || "Describe what the extension does and why it needs each permission.")}`,
    `source_url: ${state.sourceUrl || "https://github.com/you/your-extension"}`,
    `license: ${quote(state.license || "MIT")}`,
    `ai_assisted: ${state.aiAssisted}`,
    `channel_requested: ${state.channel}`,
    `sha256: ${state.sha256 || "<sha256 of your package.zip, lowercase hex>"}`,
    `package_url: ${state.packageUrl || "https://<storage>/packages/<sha256>.zip"}`,
    `tested_ladybird_version: ${quote(state.testedVersion || "2026.51.2")}`,
  ];
  if (state.notes.trim()) lines.push(`notes: ${quote(state.notes.trim())}`);
  if (state.example) lines.push("example: true");
  return lines.join("\n") + "\n";
}

export default function SubmitHelper() {
  const [state, setState] = useState<FormState>(INITIAL);
  const [copied, setCopied] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setState((current) => ({ ...current, [key]: value }));
    setCopied(false);
  };

  const yaml = useMemo(() => buildSubmissionYml(state), [state]);

  const shaLooksValid = /^[a-f0-9]{64}$/.test(state.sha256);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(yaml);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-7">
        <div className="card shadow-sm">
          <div className="card-body">
            <h2 className="h5 mb-3">Build your submission.yml</h2>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="sub-slug">
                  Slug
                </label>
                <input
                  id="sub-slug"
                  className="form-control"
                  placeholder="my-extension"
                  value={state.slug}
                  onChange={(event) => update("slug", event.target.value.toLowerCase())}
                />
                <div className="form-text">Lowercase words separated by hyphens. It becomes the folder name.</div>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="sub-name">
                  Name
                </label>
                <input
                  id="sub-name"
                  className="form-control"
                  value={state.name}
                  onChange={(event) => update("name", event.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="sub-version">
                  Version
                </label>
                <input
                  id="sub-version"
                  className="form-control"
                  value={state.version}
                  onChange={(event) => update("version", event.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="sub-license">
                  License
                </label>
                <input
                  id="sub-license"
                  className="form-control"
                  value={state.license}
                  onChange={(event) => update("license", event.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="sub-tested">
                  Tested in Ladybird
                </label>
                <input
                  id="sub-tested"
                  className="form-control"
                  value={state.testedVersion}
                  onChange={(event) => update("testedVersion", event.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="sub-description">
                  Description and purpose
                </label>
                <textarea
                  id="sub-description"
                  className="form-control"
                  rows={3}
                  placeholder="What it does, which sites it needs, why it needs each permission."
                  value={state.description}
                  onChange={(event) => update("description", event.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="sub-source">
                  Source code URL
                </label>
                <input
                  id="sub-source"
                  className="form-control"
                  placeholder="https://github.com/you/your-extension"
                  value={state.sourceUrl}
                  onChange={(event) => update("sourceUrl", event.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="sub-sha">
                  SHA-256 of the package file
                </label>
                <input
                  id="sub-sha"
                  className={`form-control mono ${state.sha256 && !shaLooksValid ? "is-invalid" : ""}`}
                  placeholder="64 lowercase hex characters"
                  value={state.sha256}
                  onChange={(event) => update("sha256", event.target.value.trim().toLowerCase())}
                />
                <div className="form-text">
                  On macOS or Linux: <code>shasum -a 256 package.zip</code>
                </div>
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="sub-package-url">
                  Package URL (https, external storage)
                </label>
                <input
                  id="sub-package-url"
                  className="form-control mono"
                  placeholder="https://<store>.public.blob.vercel-storage.com/packages/<sha256>.zip"
                  value={state.packageUrl}
                  onChange={(event) => update("packageUrl", event.target.value.trim())}
                />
                <div className="form-text">
                  Upload the package to storage first. Never commit <code>.zip</code> or <code>.xpi</code> files to the
                  repository; the gates reject them.
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="sub-channel">
                  Channel requested
                </label>
                <select
                  id="sub-channel"
                  className="form-select"
                  value={state.channel}
                  onChange={(event) => update("channel", event.target.value as FormState["channel"])}
                >
                  <option value="dev">dev: unsigned or unverified packages</option>
                  <option value="release">release: requires a Mozilla-signed package</option>
                </select>
              </div>
              <div className="col-md-6 d-flex flex-column justify-content-center">
                <div className="form-check">
                  <input
                    id="sub-ai"
                    className="form-check-input"
                    type="checkbox"
                    checked={state.aiAssisted}
                    onChange={(event) => update("aiAssisted", event.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="sub-ai">
                    AI-assisted code (disclosure is mandatory)
                  </label>
                </div>
                <div className="form-check">
                  <input
                    id="sub-example"
                    className="form-check-input"
                    type="checkbox"
                    checked={state.example}
                    onChange={(event) => update("example", event.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="sub-example">
                    This is a test fixture, not a real listing
                  </label>
                </div>
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="sub-notes">
                  Notes for the moderator (optional)
                </label>
                <textarea
                  id="sub-notes"
                  className="form-control"
                  rows={2}
                  value={state.notes}
                  onChange={(event) => update("notes", event.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-lg-5">
        <div className="card shadow-sm sticky-lg-top" style={{ top: "5.5rem" }}>
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="h5 mb-0">submission.yml</h2>
              <button className="btn btn-sm btn-dark" type="button" onClick={copy}>
                <i className="bi bi-clipboard me-1" aria-hidden="true" />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="bg-dark text-light p-3 rounded small mb-3" style={{ whiteSpace: "pre-wrap" }}>
              {yaml}
            </pre>
            <ol className="small mb-0 ps-3">
              <li>
                Upload the package to storage. A moderator can do it with{" "}
                <code>npm run upload-package path/to/package.zip</code> (Vercel Blob, content-addressed URL), or use any
                HTTPS URL that serves the exact bytes.
              </li>
              <li>
                Fork <code>nico01f/ladybird-addons</code> on GitHub and create{" "}
                <code>submissions/&lt;slug&gt;/submission.yml</code> with the YAML above. The folder carries only the YAML;
                never commit the package file.
              </li>
              <li>Open a pull request. The extension gates download the package, verify the SHA-256 and scan it.</li>
              <li>
                A moderator reviews the scan report and the package. Until then, nothing is merged to main.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
