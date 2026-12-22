import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7 text-center">
          <div className="display-1 fw-bold text-danger">404</div>
          <h1 className="lb-section-title h3 mb-2">That page is not in the registry</h1>
          <p className="text-secondary">
            The extension may have been removed, or the link is wrong. The catalog only lists entries that exist in the
            versioned registry.
          </p>
          <Link className="btn btn-dark" href="/">
            Back to the catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
