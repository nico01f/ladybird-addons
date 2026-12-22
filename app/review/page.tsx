import type { Metadata } from "next";
import { GITHUB_REPO, GITHUB_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Moderation",
  description: "Open submission pull requests and the approval rules for the Ladybird Addons registry.",
};

export const revalidate = 120;

type PullFile = { filename: string };
type PullRequest = {
  number: number;
  title: string;
  html_url: string;
  created_at: string;
  user: { login: string };
  draft: boolean;
};
type QueueItem = {
  number: number;
  title: string;
  url: string;
  author: string;
  createdAt: string;
  draft: boolean;
  files: string[];
};

async function loadQueue(): Promise<{ items: QueueItem[]; error: string | null }> {
  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "ladybird-addons-portal",
    };
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/pulls?state=open&per_page=30`, {
      headers,
      next: { revalidate: 120 },
    });
    if (!response.ok) return { items: [], error: `GitHub API returned HTTP ${response.status}` };
    const pulls = (await response.json()) as PullRequest[];
    const items: QueueItem[] = [];
    for (const pull of pulls.slice(0, 12)) {
      const filesResponse = await fetch(
        `https://api.github.com/repos/${GITHUB_REPO}/pulls/${pull.number}/files?per_page=100`,
        { headers, next: { revalidate: 120 } },
      );
      if (!filesResponse.ok) continue;
      const files = (await filesResponse.json()) as PullFile[];
      const relevant = files
        .map((file) => file.filename)
        .filter((name) => name.startsWith("submissions/") || name.startsWith("registry/"));
      if (relevant.length === 0) continue;
      items.push({
        number: pull.number,
        title: pull.title,
        url: pull.html_url,
        author: pull.user.login,
        createdAt: pull.created_at,
        draft: pull.draft,
        files: relevant,
      });
    }
    return { items, error: null };
  } catch (error) {
    return { items: [], error: error instanceof Error ? error.message : "Unknown GitHub API error" };
  }
}

export default async function ReviewPage() {
  const { items, error } = await loadQueue();

  return (
    <div className="container py-4 py-lg-5">
      <div className="text-uppercase small fw-bold text-secondary" style={{ letterSpacing: "0.12em" }}>
        Moderation
      </div>
      <h1 className="lb-section-title h2 mb-2">Review queue</h1>
      <p className="text-secondary col-lg-9">
        Open pull requests that add a package under <code>submissions/</code> or change the registry. Each one must pass
        the <code>ci</code> and <code>extension-gates</code> checks and receive an approval from the moderator before it
        can merge. The repository ruleset blocks direct pushes and rejects merges without that approval.
      </p>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h6">Who approves</h2>
              <p className="small text-secondary mb-0">
                For now the moderator is <a href="https://github.com/nico01f">@nico01f</a>. CODEOWNERS makes that
                approval mandatory on every pull request.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h6">What moderators check</h2>
              <p className="small text-secondary mb-0">
                Scan verdict, permission justification, readable source, install test in Ladybird, disclosure of AI
                assistance, and the confirmation that the package is the one the author tested.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h6">Where decisions live</h2>
              <p className="small text-secondary mb-0">
                Review notes stay on the pull request, which becomes the public record of why the version was accepted or
                rejected.
              </p>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="alert alert-warning">
          Could not load the queue from the GitHub API ({error}).{" "}
          <a href={`${GITHUB_URL}/pulls`} target="_blank" rel="noreferrer">
            Open the pull request list on GitHub
          </a>
          .
        </div>
      ) : items.length === 0 ? (
        <div className="alert alert-light border">
          No open submission or registry pull requests right now.{" "}
          <a href={`${GITHUB_URL}/pulls`} target="_blank" rel="noreferrer">
            See all pull requests on GitHub
          </a>
          .
        </div>
      ) : (
        <div className="table-responsive card shadow-sm">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Pull request</th>
                <th scope="col">Author</th>
                <th scope="col">Touches</th>
                <th scope="col">Opened</th>
                <th scope="col">Checks</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.number}>
                  <td>
                    <a href={item.url} target="_blank" rel="noreferrer" className="fw-semibold text-decoration-none">
                      #{item.number} {item.title}
                    </a>
                    {item.draft ? <span className="badge text-bg-light border ms-2">draft</span> : null}
                  </td>
                  <td className="small">@{item.author}</td>
                  <td className="small">
                    {item.files.slice(0, 4).map((file) => (
                      <code className="d-block text-truncate" key={file} style={{ maxWidth: "18rem" }}>
                        {file}
                      </code>
                    ))}
                    {item.files.length > 4 ? <span className="text-secondary">+{item.files.length - 4} more</span> : null}
                  </td>
                  <td className="small">{new Date(item.createdAt).toISOString().slice(0, 10)}</td>
                  <td className="small">
                    <a href={`${item.url}/checks`} target="_blank" rel="noreferrer">
                      View runs
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
