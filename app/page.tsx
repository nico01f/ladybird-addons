import Link from "next/link";
import Catalog, { type CatalogEntry } from "@/components/Catalog";
import { GITHUB_URL } from "@/lib/constants";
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

  return (
    <>
      <section className="lb-hero py-5">
        <div className="container py-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <div className="lb-eyebrow mb-2">Community marketplace for Ladybird</div>
              <h1 className="display-4 fw-bold mb-3" style={{ letterSpacing: "-0.03em" }}>
                Extensions for Ladybird, checked before anyone installs them.
              </h1>
              <p className="lead mb-4">
                Every package passes automated security gates, then a human moderator reviews the report before it
                can merge. Signed releases install with one file pick in Ladybird. Everything else is labeled dev.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link className="btn btn-danger btn-lg" href="#catalog">
                  Browse catalog
                </Link>
                <Link className="btn btn-outline-light btn-lg" href="/submit">
                  Submit an extension
                </Link>
                <a className="btn btn-outline-light btn-lg" href={`${GITHUB_URL}/pulls`} target="_blank" rel="noreferrer">
                  <i className="bi bi-git me-1" aria-hidden="true" />
                  Review queue
                </a>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="card bg-dark text-light border-secondary shadow">
                <div className="card-body p-4">
                  <div className="text-uppercase small fw-bold mb-3" style={{ color: "#e6a091", letterSpacing: "0.12em" }}>
                    How labels work
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom border-secondary">
                    <span>
                      <span className="badge lb-badge-signed me-2">Signed</span>
                      Mozilla-signed package, release channel
                    </span>
                    <span className="fw-semibold">{signedCount}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom border-secondary">
                    <span>
                      <span className="badge lb-badge-dev me-2">Dev only</span>
                      Unsigned or unverified, dev channel
                    </span>
                    <span className="fw-semibold">{devCount}</span>
                  </div>
                  <p className="small text-secondary mt-3 mb-0">
                    Ladybird 2026.51.1 and later block unsigned packages by default. The dev channel explains the
                    Advanced setting that allows them, one install at a time.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mt-3">
        <div className="lb-notice alert d-flex gap-2 align-items-start mb-0" role="note">
          <i className="bi bi-info-circle mt-1" aria-hidden="true" />
          <div>
            Independent community project. Not affiliated with, sponsored by, or endorsed by the Ladybird project or
            Mozilla. Ladybird is a trademark of its respective owners.
          </div>
        </div>
      </div>

      <section className="container py-5" id="catalog">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <div>
            <div className="text-uppercase small fw-bold text-secondary" style={{ letterSpacing: "0.12em" }}>
              Catalog
            </div>
            <h2 className="lb-section-title h3 mb-0">Published extensions</h2>
          </div>
          <span className="text-muted small">Registry is versioned in git</span>
        </div>
        <Catalog entries={entries} />
      </section>

      <section className="container pb-5">
        <div className="text-uppercase small fw-bold text-secondary" style={{ letterSpacing: "0.12em" }}>
          Submission path
        </div>
        <h2 className="lb-section-title h3 mb-4">What happens between a pull request and a listing</h2>
        <div className="row g-3">
          {[
            {
              icon: "bi-git",
              title: "1. Open a pull request",
              body: "Upload the package to external storage, then add submissions/<slug>/submission.yml with its https URL and SHA-256. CI downloads those bytes, verifies the hash and scans them.",
            },
            {
              icon: "bi-shield-check",
              title: "2. Security gates run",
              body: "Package limits, path and symlink checks, manifest compatibility, permission inventory, code patterns, hidden content, signatures and an optional semantic pass.",
            },
            {
              icon: "bi-person-check",
              title: "3. Moderator review",
              body: "A moderator reads the report, installs the package in Ladybird, and approves, requests changes or rejects. Reviews are logged.",
            },
            {
              icon: "bi-box-seam",
              title: "4. Merge and publish",
              body: "Only an approved pull request reaches main. The registry entry pins the exact SHA-256 and the channel it is allowed in.",
            },
          ].map((step) => (
            <div className="col-md-6 col-xl-3" key={step.title}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <i className={`bi ${step.icon} fs-4 text-danger`} aria-hidden="true" />
                  <h3 className="h6 mt-2 mb-2">{step.title}</h3>
                  <p className="small text-secondary mb-0">{step.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 d-flex flex-wrap gap-3 small">
          <Link href="/policies/security-gates">Read the security gates</Link>
          <Link href="/policies/review-process">Read the review process</Link>
          <Link href="/policies/publishing">Publishing guide</Link>
          <a href={`${GITHUB_URL}/blob/main/docs/policies/acceptable-use.md`} target="_blank" rel="noreferrer">
            Acceptable use policy
          </a>
        </div>
      </section>

      <section className="container pb-5">
        <div className="row g-4 align-items-start">
          <div className="col-lg-5">
            <div className="text-uppercase small fw-bold text-secondary" style={{ letterSpacing: "0.12em" }}>
              Install
            </div>
            <h2 className="lb-section-title h3 mb-2">Installing a package in Ladybird</h2>
            <p className="text-secondary">
              Ladybird 2026.51.0 added extension installs from local files. Since 2026.51.1 it verifies Mozilla
              signatures and blocks unsigned packages unless you opt in for each install.
            </p>
          </div>
          <div className="col-lg-7">
            <div className="card shadow-sm">
              <div className="card-body">
                <ol className="mb-3">
                  <li className="mb-2">Download the package from the extension page.</li>
                  <li className="mb-2">
                    Open the <strong>Ladybird menu</strong> and choose <strong>Extensions</strong>.
                  </li>
                  <li className="mb-2">
                    Pick <strong>Install from file</strong> and select the <code>.zip</code> or <code>.xpi</code> file.
                  </li>
                  <li className="mb-2">
                    Read the permission prompt. Ladybird lists what the extension may do and which sites it can read
                    or change.
                  </li>
                  <li>
                    For a <span className="badge lb-badge-dev">Dev only</span> package, enable{" "}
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
      </section>
    </>
  );
}
