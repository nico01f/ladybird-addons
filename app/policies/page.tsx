import type { Metadata } from "next";
import Link from "next/link";
import { getAllPolicies } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Policies",
  description: "Rules, gates and review process for the Ladybird Addons marketplace.",
};

export default async function PoliciesPage() {
  const policies = await getAllPolicies();
  return (
    <div className="container py-4 py-lg-5">
      <div className="text-uppercase small fw-bold text-secondary" style={{ letterSpacing: "0.12em" }}>
        Policies
      </div>
      <h1 className="lb-section-title h2 mb-2">Rules of the marketplace</h1>
      <p className="text-secondary col-lg-9">
        These documents live in <code>docs/policies/</code> and change through pull requests. Each one is part of the
        contract between publishers, moderators and users.
      </p>

      <div className="row g-3">
        {policies.map((policy) => (
          <div className="col-md-6" key={policy.slug}>
            <article className="card h-100 shadow-sm">
              <div className="card-body">
                <h2 className="h5">
                  <Link className="text-decoration-none" href={`/policies/${policy.slug}`}>
                    {policy.title}
                  </Link>
                </h2>
                <p className="small text-secondary mb-2">{policy.summary}</p>
                <div className="small d-flex justify-content-between">
                  <Link href={`/policies/${policy.slug}`}>Read</Link>
                  <span className="text-muted mono">{policy.source}</span>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </div>
  );
}
