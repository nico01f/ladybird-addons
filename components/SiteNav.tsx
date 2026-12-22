import Link from "next/link";
import { GITHUB_REPO } from "@/lib/constants";

export default function SiteNav() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark lb-nav sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" href="/">
          <span className="lb-brand-dot" aria-hidden="true" />
          Ladybird Addons
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#lb-main-nav"
          aria-controls="lb-main-nav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="lb-main-nav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            <li className="nav-item">
              <Link className="nav-link" href="/">
                Catalog
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" href="/policies">
                Policies
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" href="/submit">
                Submit
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" href="/review">
                Moderation
              </Link>
            </li>
            <li className="nav-item ms-lg-2">
              <a
                className="btn btn-sm btn-outline-light"
                href={`https://github.com/${GITHUB_REPO}`}
                rel="noreferrer"
                target="_blank"
              >
                <i className="bi bi-github me-1" aria-hidden="true" />
                GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
