import type { Metadata } from "next";
import Link from "next/link";
import SubmitHelper from "@/components/SubmitHelper";
import { GITHUB_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Submit an extension",
  description: "How to submit a Ladybird extension to the community registry.",
};

export default function SubmitPage() {
  return (
    <div className="container py-4 py-lg-5">
      <div className="row mb-4">
        <div className="col-lg-9">
          <div className="text-uppercase small fw-bold text-secondary" style={{ letterSpacing: "0.12em" }}>
            Submit
          </div>
          <h1 className="lb-section-title h2 mb-2">Publish an extension through a reviewed pull request</h1>
          <p className="text-secondary mb-0">
            Version 0.1 of the marketplace has no portal accounts yet. Submissions are pull requests from a GitHub
            account with a verified email. Only a moderator can approve and merge; nothing reaches main without that
            approval. Every pull request touching a package is scanned by the security gates before a human reads it.
          </p>
        </div>
      </div>

      <div className="alert alert-secondary border small">
        <strong>Before you start:</strong> package your extension as a <code>.zip</code> or <code>.xpi</code> with{" "}
        <code>manifest.json</code> at the root, keep it under 10 MB compressed and 50 MB uncompressed, and use a public
        source repository you can link. Packages live in external object storage, never in git: upload the file to a
        storage location and put the URL, SHA-256 and storage key in <code>submission.yml</code>. The gates reject any
        committed <code>.zip</code> or <code>.xpi</code>. Read the{" "}
        <Link href="/policies/publishing">publishing guide</Link>, the{" "}
        <Link href="/policies/acceptable-use">acceptable use policy</Link> and, if AI helped write the code, the{" "}
        <Link href="/policies/ai-generated">AI-generated extensions policy</Link>.
      </div>

      <SubmitHelper />

      <div className="row g-4 mt-4">
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h6">What the gates check</h2>
              <p className="small text-secondary mb-2">
                They block on high severity findings, request moderator review on medium ones, and report everything
                as JSON, Markdown and SARIF.
              </p>
              <Link className="small" href="/policies/security-gates">
                Full rule list
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h6">Signed packages</h2>
              <p className="small text-secondary mb-2">
                Ladybird 2026.51.1 verifies Mozilla signatures and blocks unsigned packages by default. To request the
                release channel, get your add-on signed as an unlisted version on addons.mozilla.org and include the
                signed file.
              </p>
              <Link className="small" href="/policies/signing">
                Signing policy
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h6">Open the pull request</h2>
              <p className="small text-secondary mb-2">
                Fork the repository, add your folder under <code>submissions/</code>, commit, push and open the pull
                request against main.
              </p>
              <a className="small" href={`${GITHUB_URL}/fork`} target="_blank" rel="noreferrer">
                Fork on GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
