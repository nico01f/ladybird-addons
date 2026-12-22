import Link from "next/link";
import Catalog, { type CatalogEntry } from "@/components/Catalog";
import { formatBytes, GITHUB_URL } from "@/lib/constants";
import { latestVersion, loadRegistry } from "@/lib/registry";

export default function HomePage() {
  const extensions = loadRegistry();
  const entries: CatalogEntry[] = extensions.map((ext) => {
    const latest = latestVersion(ext);
    return {
      slug: ext.slug,
      name: ext.name,
      summary: ext.summary,
      categories: ext.categories,
      aiAssisted: ext.ai_assisted,
      example: ext.example === true,
      version: latest.version,
      signing: latest.signing,
      channel: latest.channel,
    };
  });

  const signedCount = extensions.filter((ext) => latestVersion(ext).signing === "moz_signed").length;
  const devCount = extensions.length - signedCount;
  const featuredExt = extensions[0];
  const featured = entries[0];
  const featuredVersion = featuredExt ? latestVersion(featuredExt) : null;
  const featuredPermissions = featuredExt ? featuredVersion?.permissions.api.length ?? 0 : 0;

  const steps = [
    {
      icon: "bi-git",
      title: "Open a pull request",
      href: "/policies/publishing",
      body: (
        <>
          Upload the package to external storage, then add <code>submissions/&lt;slug&gt;/submission.yml</code> with its
          https URL and SHA-256. Package bytes never enter git.
        </>
      ),
    },
    {
      icon: "bi-shield-check",
      title: "Security gates run",
      href: "/policies/security-gates",
      body: (
        <>
          The gates download the package, verify the hash and scan structure, manifest, permissions, code, hidden
          content and secrets. Reports ship as JSON, Markdown and SARIF.
        </>
      ),
    },
    {
      icon: "bi-person-check",
      title: "Moderator review",
      href: "/policies/review-process",
      body: (
        <>
          A moderator reads the report, installs the package in Ladybird and approves, requests changes or rejects. The
          decision stays on the pull request.
        </>
      ),
    },
    {
      icon: "bi-box-seam",
      title: "Merge and publish",
      href: "/policies/publishing",
      body: (
        <>
          Only an approved pull request reaches main. The registry entry pins the exact SHA-256 and the channel the
          version is allowed in.
        </>
      ),
    },
  ];

  return (
    <>
      <section className="lb-hero">
        <div className="container">
          <h1 className="lb-hero-title lb-rise">Extensions for Ladybird, checked before you install.</h1>
          <p className="lb-hero-desc lb-rise lb-rise-2">
            A community-run marketplace for extensions built for the Ladybird browser. Every package passes automated
            security gates and a human review before it is listed.
          </p>
          <div className="lb-hero-actions lb-rise lb-rise-3">
            <Link className="btn btn-primary btn-lg lb-cta" href="#catalog">
              <span className="lb-cta-icon" aria-hidden="true">
                <i className="bi bi-arrow-down" />
              </span>
              Browse catalog
            </Link>
            <Link className="btn btn-lg btn-outline-dark" href="/submit">
              Submit an extension
            </Link>
            <a className="lb-hero-more" href={`${GITHUB_URL}/pulls`} target="_blank" rel="noreferrer">
              Review the queue
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </a>
          </div>

          {featured && featuredVersion ? (
            <div className="lb-hero-shot lb-rise lb-rise-3" aria-label="Listing preview">
              <div className="lb-window">
                <div className="lb-window-bar">
                  <span className="lb-window-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="lb-window-url">ladybird-addons.vercel.app/extensions/{featured.slug}</span>
                </div>
                <div className="lb-window-body">
                  <div className="lb-window-main">
                    <div>
                      <div className="lb-window-head">
                        <span className="lb-tile" aria-hidden="true">
                          {featured.name
                            .split(" ")
                            .map((word) => word[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                        <h2 className="lb-window-title">{featured.name}</h2>
                        <span className="lb-window-version">v{featured.version}</span>
                        {featured.channel === "release" && featured.signing === "moz_signed" ? (
                          <span className="lb-pill lb-pill-safe">Signed release</span>
                        ) : (
                          <span className="lb-pill lb-pill-dev">Dev only</span>
                        )}
                        {featured.example ? <span className="lb-pill lb-pill-neutral">Example</span> : null}
                      </div>
                      <p className="lb-window-summary">{featured.summary}</p>
                      <div className="lb-meta-grid">
                        <div className="lb-meta-cell">
                          <span>Channel</span>
                          <strong>{featured.channel}</strong>
                        </div>
                        <div className="lb-meta-cell">
                          <span>Signature</span>
                          <strong>{featured.signing === "moz_signed" ? "Mozilla" : "unsigned"}</strong>
                        </div>
                        <div className="lb-meta-cell">
                          <span>Min Ladybird</span>
                          <strong>{featuredVersion.ladybird_min ?? "2026.51.0"}</strong>
                        </div>
                        <div className="lb-meta-cell">
                          <span>Permissions</span>
                          <strong>{featuredPermissions === 0 ? "none" : `${featuredPermissions} API`}</strong>
                        </div>
                      </div>
                      <div className="lb-hash-strip">
                        <span className="lb-pill lb-pill-safe">SAFE</span>
                        <span>gates passed</span>
                        <span aria-hidden="true">·</span>
                        <span>sha256</span>
                        <code>
                          {featuredVersion.sha256.slice(0, 12)}…{featuredVersion.sha256.slice(-6)}
                        </code>
                        <span>pinned in the registry</span>
                      </div>
                    </div>
                    <aside className="lb-window-aside">
                      <h4>Package</h4>
                      <div className="lb-aside-row">
                        <span>Version</span>
                        <strong>{featured.version}</strong>
                      </div>
                      <div className="lb-aside-row">
                        <span>Size</span>
                        <strong>{formatBytes(featuredVersion.size_bytes)}</strong>
                      </div>
                      <div className="lb-aside-row">
                        <span>License</span>
                        <strong>{featuredExt?.license}</strong>
                      </div>
                      <Link className="lb-window-link" href={`/extensions/${featured.slug}`}>
                        Open the listing
                        <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
                      </Link>
                    </aside>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="lb-band">
        <div className="container">
          <h2>What makes this marketplace different</h2>
          <p className="lb-band-lead">
            Extensions are treated like code under review: hashed, scanned, signed where possible, and published only
            after a person installs the package in Ladybird.
          </p>
          <ul className="lb-band-grid">
            <li className="lb-band-item">
              <h3>Scanned before review</h3>
              <p>
                Every pull request runs the security gates: zip safety, manifest compatibility, permissions, code
                patterns, hidden content, secrets and signature metadata.
              </p>
            </li>
            <li className="lb-band-item">
              <h3>Reviewed by a person</h3>
              <p>
                A moderator reads the report and installs the package in Ladybird before approving. Nothing merges to
                main without that approval.
              </p>
            </li>
            <li className="lb-band-item">
              <h3>Versioned in git</h3>
              <p>
                The registry is YAML in a public repository. Package bytes live in content-addressed storage and every
                version pins its SHA-256.
              </p>
            </li>
          </ul>
          <p className="lb-band-meta">
            {extensions.length} {extensions.length === 1 ? "listing" : "listings"} · {signedCount} signed · {devCount} dev
            only. Signed releases install with one file pick; everything else is labeled dev.
          </p>
        </div>
      </section>

      <section className="lb-section" id="catalog">
        <div className="container">
          <div className="lb-section-head">
            <h2 className="lb-h2">Published extensions</h2>
            <span className="lb-section-note">Registry is versioned in git</span>
          </div>
          <Catalog entries={entries} />
        </div>
      </section>

      <section className="lb-section lb-section-subtle">
        <div className="container">
          <div className="lb-section-head">
            <h2 className="lb-h2">From pull request to listing</h2>
          </div>
          <div className="lb-link-cards">
            {steps.map((step) => (
              <Link className="lb-link-card" href={step.href} key={step.title}>
                <i className={`bi ${step.icon} lb-link-icon`} aria-hidden="true" />
                <span>
                  <span className="lb-link-title">{step.title}</span>
                  <p>{step.body}</p>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="lb-section">
        <div className="container">
          <div className="row g-4 g-lg-5 align-items-start">
            <div className="col-lg-5">
              <h2 className="lb-h2 mb-3">Installing a package in Ladybird</h2>
              <p className="text-secondary mb-3">
                Ladybird 2026.51.0 added extension installs from local files. Since 2026.51.1 it verifies Mozilla
                signatures and blocks unsigned packages unless you opt in for each install.
              </p>
              <Link className="lb-tap" href="/policies/signing">Read the signing policy</Link>
            </div>
            <div className="col-lg-7">
              <div className="card">
                <div className="card-body">
                  <ol className="lb-steps mb-3">
                    <li>Download the package from the extension page.</li>
                    <li>
                      Open the <strong>Ladybird menu</strong> and choose <strong>Extensions</strong>.
                    </li>
                    <li>
                      Pick <strong>Install from file</strong> and select the <code>.zip</code> or <code>.xpi</code> file.
                    </li>
                    <li>
                      Read the permission prompt. Ladybird lists what the extension may do and which sites it can read
                      or change.
                    </li>
                    <li>
                      For a <span className="lb-pill lb-pill-dev">Dev only</span> package, enable{" "}
                      <em>Allow unsigned extensions</em> under Advanced settings first. Each install still asks for
                      confirmation.
                    </li>
                  </ol>
                  <div className="small text-secondary">
                    Manifest V3 extensions whose background is only a service worker do not run in Ladybird 2026.51.x.
                    Extensions do not run in private windows.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
