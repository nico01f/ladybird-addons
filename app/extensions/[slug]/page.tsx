import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { describeInventory, permissionDiff } from "@/lib/permissions";
import { formatBytes, formatCategory, formatDate, GITHUB_URL } from "@/lib/constants";
import { loadRegistry, type ExtensionVersion } from "@/lib/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadRegistry().map((ext) => ({ slug: ext.slug }));
}

function sortedVersions(versions: ExtensionVersion[]): ExtensionVersion[] {
  return [...versions].sort((a, b) => b.published_at.localeCompare(a.published_at) || b.version.localeCompare(a.version));
}

export async function generateMetadata({ params }: PageProps<"/extensions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const ext = loadRegistry().find((item) => item.slug === slug);
  if (!ext) return { title: "Extension not found" };
  return { title: ext.name, description: ext.summary };
}

export default async function ExtensionPage({ params }: PageProps<"/extensions/[slug]">) {
  const { slug } = await params;
  const ext = loadRegistry().find((item) => item.slug === slug);
  if (!ext) notFound();

  const versions = sortedVersions(ext.versions);
  const latest = versions[0];
  const older = versions[1];
  const permissions = describeInventory(latest.permissions);
  const diff = older ? permissionDiff(older.permissions, latest.permissions) : { added: [], removed: [] };

  const reportUrl = `${GITHUB_URL}/issues/new?template=report-extension.yml&title=${encodeURIComponent(
    `Report: ${ext.name} (${ext.slug})`,
  )}`;

  return (
    <div className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb mb-0 small">
          <li className="breadcrumb-item">
            <Link href="/">Catalog</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {ext.name}
          </li>
        </ol>
      </nav>

      {ext.example ? (
        <div className="alert lb-notice mb-4" role="note">
          <strong>Example listing.</strong> This package is a reference fixture for the scanner and the registry
          format. It has not been reviewed as a marketplace release.
        </div>
      ) : null}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="d-flex flex-wrap gap-2 mb-2">
            {latest.channel === "release" && latest.signing === "moz_signed" ? (
              <span className="badge lb-badge-signed">Signed release</span>
            ) : (
              <span className="badge lb-badge-dev">Dev only</span>
            )}
            {ext.ai_assisted ? <span className="badge lb-badge-ai">AI-assisted</span> : null}
            {ext.categories.map((item) => (
              <span className="badge text-bg-light border" key={item}>
                {formatCategory(item)}
              </span>
            ))}
          </div>

          <h1 className="lb-section-title mb-2">{ext.name}</h1>
          <p className="lead text-secondary">{ext.summary}</p>

          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h2 className="h5 mb-3">About this extension</h2>
              <div className="mb-0" style={{ whiteSpace: "pre-line" }}>
                {ext.description}
              </div>
            </div>
          </div>

          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h2 className="h5 mb-1">What it can access</h2>
              <p className="small text-secondary mb-3">
                Written in plain words from the manifest of version {latest.version}. Ladybird shows a similar prompt
                before installing.
              </p>
              {permissions.api.length === 0 && permissions.hosts.length === 0 ? (
                <p className="mb-0 text-secondary">This extension requests no permissions.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {permissions.api.map((item) => (
                    <li className="list-group-item px-0" key={item.name}>
                      <div className="fw-semibold">{item.message}</div>
                      <code className="small text-secondary">{item.name}</code>
                    </li>
                  ))}
                  {permissions.hosts.map((item) => (
                    <li className="list-group-item px-0" key={item.pattern}>
                      <div className="fw-semibold">{item.message}</div>
                      <code className="small text-secondary">{item.pattern}</code>
                    </li>
                  ))}
                </ul>
              )}
              {diff.added.length > 0 && ext.versions.length > 1 ? (
                <div className="alert alert-warning mt-3 mb-0 small">
                  Version {latest.version} adds access compared with {older?.version}:{" "}
                  <code>{diff.added.join(", ")}</code>. A moderator reviews permission increases before publishing.
                </div>
              ) : null}
            </div>
          </div>

          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 mb-0">Versions</h2>
                <Link className="small" href={`/extensions/${ext.slug}/versions`}>
                  Version details
                </Link>
              </div>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th scope="col">Version</th>
                      <th scope="col">Channel</th>
                      <th scope="col">Signature</th>
                      <th scope="col">Permissions</th>
                      <th scope="col">Published</th>
                    </tr>
                  </thead>
                  <tbody>
                    {versions.map((version) => (
                      <tr key={version.version}>
                        <td className="fw-semibold">{version.version}</td>
                        <td>
                          {version.channel === "release" ? (
                            <span className="badge lb-badge-signed">release</span>
                          ) : (
                            <span className="badge lb-badge-dev">dev</span>
                          )}
                        </td>
                        <td>
                          <code className="small">{version.signing}</code>
                        </td>
                        <td className="small">
                          {version.permissions.api.length + version.permissions.hosts.length} requested
                        </td>
                        <td className="small">{formatDate(version.published_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Publisher confirmation</h2>
              {ext.attestation ? (
                <dl className="row mb-0">
                  <dt className="col-sm-4">Tested in Ladybird</dt>
                  <dd className="col-sm-8">{ext.attestation.tested_ladybird_version}</dd>
                  <dt className="col-sm-4">Policy version</dt>
                  <dd className="col-sm-8">{ext.attestation.policy_version}</dd>
                  <dt className="col-sm-4">Confirmed on</dt>
                  <dd className="col-sm-8">{formatDate(ext.attestation.confirmed_at)}</dd>
                  <dt className="col-sm-4">Submitted by</dt>
                  <dd className="col-sm-8">@{ext.submitted_by}</dd>
                </dl>
              ) : (
                <p className="text-secondary mb-0">
                  No publisher attestation is attached to this listing because it is an example fixture. Real listings
                  must carry the publisher confirmation recorded in the review pull request.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <a
                className="btn btn-danger w-100 mb-2"
                href={latest.package_url}
                download={`${ext.slug}-${latest.version}.${latest.package_url.endsWith(".xpi") ? "xpi" : "zip"}`}
              >
                <i className="bi bi-download me-1" aria-hidden="true" />
                Download {latest.version}
              </a>
              <div className="small text-secondary mb-3">
                Package hash is pinned below. Ladybird verifies signed packages against Mozilla before install.
              </div>
              <div className="mb-3">
                <div className="small fw-semibold mb-1">SHA-256</div>
                <code className="lb-hash">{latest.sha256}</code>
              </div>
              <dl className="row small mb-0">
                <dt className="col-5">Size</dt>
                <dd className="col-7">{formatBytes(latest.size_bytes)}</dd>
                <dt className="col-5">Channel</dt>
                <dd className="col-7">{latest.channel}</dd>
                <dt className="col-5">Min Ladybird</dt>
                <dd className="col-7">{latest.ladybird_min ?? "2026.51.0"}</dd>
                <dt className="col-5">License</dt>
                <dd className="col-7">{ext.license}</dd>
              </dl>
            </div>
          </div>

          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h2 className="h6">Links</h2>
              <ul className="list-unstyled small mb-0 d-grid gap-2">
                {ext.source ? (
                  <li>
                    <i className="bi bi-code-slash me-2" aria-hidden="true" />
                    <a href={ext.source} target="_blank" rel="noreferrer">
                      Source code
                    </a>
                  </li>
                ) : null}
                {ext.homepage ? (
                  <li>
                    <i className="bi bi-house me-2" aria-hidden="true" />
                    <a href={ext.homepage} target="_blank" rel="noreferrer">
                      Homepage
                    </a>
                  </li>
                ) : null}
                <li>
                  <i className="bi bi-flag me-2" aria-hidden="true" />
                  <a href={reportUrl} target="_blank" rel="noreferrer">
                    Report this extension
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h6">Install steps</h2>
              <ol className="small ps-3 mb-2">
                <li>Open the Ladybird menu and choose Extensions.</li>
                <li>Select Install from file.</li>
                <li>Pick the downloaded package and read the permission prompt.</li>
              </ol>
              {latest.channel !== "release" ? (
                <div className="small text-danger-emphasis">
                  Dev package: enable <em>Allow unsigned extensions</em> in Advanced settings first. Each install needs
                  confirmation.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
