import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { GITHUB_REPO } from "@/lib/constants";

export default function SiteNav() {
  return (
    <header className="lb-header">
      <nav className="navbar navbar-expand-lg navbar-light p-0">
        <div className="container">
          <Link className="navbar-brand lb-wordmark" href="/">
            <BrandMark />
            <span>Ladybird Addons</span>
          </Link>
          <button
            className="navbar-toggler border-0 shadow-none"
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
                <Link className="nav-link lb-nav-link" href="/">
                  Catalog
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link lb-nav-link" href="/policies">
                  Policies
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link lb-nav-link" href="/submit">
                  Submit
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link lb-nav-link" href="/review">
                  Moderation
                </Link>
              </li>
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <a
                  className="btn btn-sm btn-outline-dark"
                  href={`https://github.com/${GITHUB_REPO}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  <i className="bi bi-github" aria-hidden="true" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
