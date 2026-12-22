import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPolicy, getPolicySlugs } from "@/lib/policies";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPolicySlugs().map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[doc]">): Promise<Metadata> {
  const { doc } = await params;
  const policy = await getPolicy(doc);
  return { title: policy ? policy.title : "Policy not found" };
}

export default async function PolicyPage({ params }: PageProps<"/policies/[doc]">) {
  const { doc } = await params;
  const policy = await getPolicy(doc);
  if (!policy) notFound();
  const slugs = getPolicySlugs();

  return (
    <div className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb mb-0 small">
          <li className="breadcrumb-item">
            <Link href="/">Catalog</Link>
          </li>
          <li className="breadcrumb-item">
            <Link href="/policies">Policies</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {policy.title}
          </li>
        </ol>
      </nav>

      <div className="row g-4">
        <aside className="col-lg-3">
          <div className="card shadow-sm sticky-lg-top" style={{ top: "5.5rem" }}>
            <div className="card-body">
              <div className="text-uppercase small fw-bold text-secondary mb-2" style={{ letterSpacing: "0.12em" }}>
                All policies
              </div>
              <ul className="list-unstyled mb-0 small d-grid gap-2">
                {slugs.map((slug) => (
                  <li key={slug}>
                    <Link className={slug === doc ? "fw-bold text-decoration-none" : "text-decoration-none"} href={`/policies/${slug}`}>
                      {slug
                        .split("-")
                        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                        .join(" ")}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
        <article className="col-lg-9">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="lb-policy-body" dangerouslySetInnerHTML={{ __html: policy.html }} />
              <hr />
              <div className="small text-secondary">
                Source: <code>{policy.source}</code>. Changes go through a pull request reviewed by a moderator.
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
