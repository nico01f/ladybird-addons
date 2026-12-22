"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatCategory } from "@/lib/constants";

export type CatalogEntry = {
  slug: string;
  name: string;
  summary: string;
  categories: string[];
  aiAssisted: boolean;
  example: boolean;
  version: string;
  signing: "moz_signed" | "unsigned" | "unverified";
  channel: "release" | "dev";
};

export default function Catalog({ entries }: { entries: CatalogEntry[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const categories = useMemo(
    () => [...new Set(entries.flatMap((entry) => entry.categories))].sort(),
    [entries],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (category && !entry.categories.includes(category)) return false;
      if (!needle) return true;
      return (
        entry.name.toLowerCase().includes(needle) ||
        entry.summary.toLowerCase().includes(needle) ||
        entry.categories.some((item) => item.includes(needle))
      );
    });
  }, [entries, query, category]);

  if (entries.length === 0) {
    return (
      <div className="alert alert-secondary border">
        <h2 className="h5 mb-1">No extensions published yet</h2>
        <p className="mb-0">
          The catalog fills through reviewed pull requests.{" "}
          <Link href="/submit">Read how to submit the first one</Link>.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="row g-2 align-items-center mb-4 lb-search">
        <div className="col-md-6">
          <label className="visually-hidden" htmlFor="catalog-search">
            Search extensions
          </label>
          <div className="input-group">
            <span className="input-group-text border-end-0">
              <i className="bi bi-search" aria-hidden="true" />
            </span>
            <input
              id="catalog-search"
              className="form-control border-start-0"
              type="search"
              placeholder="Search by name or purpose"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>
        <div className="col-md-4">
          <label className="visually-hidden" htmlFor="catalog-category">
            Category
          </label>
          <select
            id="catalog-category"
            className="form-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {formatCategory(item)}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-2 text-md-end text-muted small">
          {filtered.length} of {entries.length}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="alert alert-light border">No extension matches those filters.</div>
      ) : filtered.length === 1 ? (
        (() => {
          const entry = filtered[0];
          return (
            <article className="card lb-ext-card lb-ext-feature">
              <div className="card-body">
                <div className="lb-ext-feature-main">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <h3 className="h4 mb-0">
                      <Link className="lb-ext-link" href={`/extensions/${entry.slug}`}>
                        {entry.name}
                      </Link>
                    </h3>
                    {entry.example ? <span className="badge lb-badge-example">Example</span> : null}
                    {entry.channel === "release" && entry.signing === "moz_signed" ? (
                      <span className="badge lb-badge-signed">Signed</span>
                    ) : (
                      <span className="badge lb-badge-dev">Dev only</span>
                    )}
                    {entry.aiAssisted ? <span className="badge lb-badge-ai">AI-assisted</span> : null}
                  </div>
                  <p className="lb-ext-summary mb-0">{entry.summary}</p>
                </div>
                <div className="lb-ext-feature-meta">
                  <div className="lb-aside-row">
                    <span>Version</span>
                    <strong>v{entry.version}</strong>
                  </div>
                  <div className="d-flex flex-wrap gap-1">
                    {entry.categories.map((item) => (
                      <span className="badge text-bg-light" key={item}>
                        {formatCategory(item)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })()
      ) : (
        <div className="row g-3">
          {filtered.map((entry) => (
            <div className="col-md-6 col-xl-4" key={entry.slug}>
              <article className="card h-100 lb-ext-card">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h3 className="h5 mb-0">
                      <Link className="lb-ext-link" href={`/extensions/${entry.slug}`}>
                        {entry.name}
                      </Link>
                    </h3>
                    <div className="d-flex flex-wrap gap-1 justify-content-end">
                      {entry.example ? <span className="badge lb-badge-example">Example</span> : null}
                      {entry.channel === "release" && entry.signing === "moz_signed" ? (
                        <span className="badge lb-badge-signed">Signed</span>
                      ) : (
                        <span className="badge lb-badge-dev">Dev only</span>
                      )}
                      {entry.aiAssisted ? <span className="badge lb-badge-ai">AI-assisted</span> : null}
                    </div>
                  </div>
                  <p className="lb-ext-summary mb-3">{entry.summary}</p>
                  <div className="mt-auto d-flex justify-content-between align-items-center small text-muted">
                    <span>v{entry.version}</span>
                    <span className="d-flex flex-wrap gap-1 justify-content-end">
                      {entry.categories.map((item) => (
                        <span className="badge text-bg-light" key={item}>
                          {formatCategory(item)}
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
