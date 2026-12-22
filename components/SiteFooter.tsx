import Link from "next/link";
import { GITHUB_REPO } from "@/lib/constants";

export default function SiteFooter() {
  return (
    <footer className="lb-footer py-4 mt-auto">
      <div className="container d-flex flex-column flex-md-row gap-3 justify-content-between align-items-md-center">
        <div>
          <div className="fw-semibold text-white mb-1">Ladybird Addons</div>
          <div>
            Independent community project. Not affiliated with the Ladybird project or Mozilla.
          </div>
        </div>
        <div className="d-flex flex-wrap gap-3">
          <Link href="/policies/security-gates">Security gates</Link>
          <Link href="/policies/review-process">Review process</Link>
          <Link href="/policies/acceptable-use">Acceptable use</Link>
          <a href={`https://github.com/${GITHUB_REPO}`} rel="noreferrer" target="_blank">
            Source
          </a>
        </div>
      </div>
    </footer>
  );
}
