import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/constants";
import { permissionDiff } from "@/lib/permissions";
import { loadRegistry } from "@/lib/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadRegistry().map((ext) => ({ slug: ext.slug }));
}

export async function generateMetadata({ params }: PageProps<"/extensions/[slug]/versions">): Promise<Metadata> {
  const { slug } = await params;
  const ext = loadRegistry().find((item) => item.slug === slug);
  return { title: ext ? `${ext.name} versions` : "Extension not found" };
}

export default async function VersionsPage({ params }: PageProps<"/extensions/[slug]/versions">) {
  const { slug } = await params;
  const ext = loadRegistry().find((item) => item.slug === slug);
  if (!ext) notFound();

  const ascending = [...ext.versions].sort((a, b) => a.published_at.localeCompare(b.published_at));

  return (
    <div className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb mb-0 small">
          <li className="breadcrumb-item">
            <Link href="/">Catalog</Link>
          </li>
          <li className="breadcrumb-item">
            <Link href={`/extensions/${ext.slug}`}>{ext.name}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Versions
          </li>
        </ol>
      </nav>

      <h1 className="lb-section-title h2 mb-1">{ext.name}: version history</h1>
      <p className="text-secondary">Each row shows what changed in permissions compared with the previous version.</p>

      <div className="d-grid gap-3">
        {[...ascending].reverse().map((version) => {
          const index = ascending.findIndex((item) => item.version === version.version);
          const previous = index > 0 ? ascending[index - 1] : undefined;
          const diff = permissionDiff(previous?.permissions, version.permissions);
          return (
            <article className="card shadow-sm" key={version.version}>
              <div className="card-body">
                <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                  <h2 className="h5 mb-0">
                    {version.version}{" "}
                    <span
                      className={`badge ${version.channel === "release" ? "lb-badge-signed" : "lb-badge-dev"} ms-1`}
                    >
                      {version.channel}
                    </span>
                  </h2>
                  <span className="small text-secondary">{formatDate(version.published_at)}</span>
                </div>
                <div className="row g-3 small">
                  <div className="col-md-4">
                    <div className="fw-semibold">Signature</div>
                    <code>{version.signing}</code>
                  </div>
                  <div className="col-md-4">
                    <div className="fw-semibold">SHA-256</div>
                    <code className="lb-hash">{version.sha256}</code>
                  </div>
                  <div className="col-md-4">
                    <div className="fw-semibold">Permissions</div>
                    {version.permissions.api.length + version.permissions.hosts.length === 0 ? (
                      <span className="text-secondary">none</span>
                    ) : (
                      <ul className="list-unstyled mb-0">
                        {[...version.permissions.api, ...version.permissions.hosts].map((item) => (
                          <li key={item}>
                            <code>{item}</code>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                {previous ? (
                  <div className="mt-3 small">
                    {diff.added.length === 0 && diff.removed.length === 0 ? (
                      <span className="text-secondary">No permission changes compared with {previous.version}.</span>
                    ) : (
                      <div className="d-flex flex-wrap gap-2">
                        {diff.added.map((item) => (
                          <span className="badge text-bg-warning" key={`add-${item}`}>
                            + {item}
                          </span>
                        ))}
                        {diff.removed.map((item) => (
                          <span className="badge text-bg-light border" key={`rm-${item}`}>
                            - {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 small text-secondary">First published version.</div>
                )}
                {version.release_notes ? <p className="mt-3 mb-0">{version.release_notes}</p> : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
