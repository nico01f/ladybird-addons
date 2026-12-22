import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { GITHUB_URL } from "@/lib/constants";

export default function SiteFooter() {
  return (
    <footer className="lb-footer">
      <div className="container">
        <div className="lb-footer-top">
          <div className="lb-footer-brand">
            <Link className="lb-wordmark" href="/">
              <BrandMark />
              <span>Ladybird Addons</span>
            </Link>
            <p>
              Community-run marketplace for extensions built for the Ladybird browser. Reviewed in the open, scanned
              before review.
            </p>
          </div>
          <div className="lb-footer-cols">
            <div className="lb-footer-col">
              <h2>Marketplace</h2>
              <Link href="/">Catalog</Link>
              <Link href="/submit">Submit an extension</Link>
              <Link href="/review">Moderation queue</Link>
            </div>
            <div className="lb-footer-col">
              <h2>Policies</h2>
              <Link href="/policies/security-gates">Security gates</Link>
              <Link href="/policies/review-process">Review process</Link>
              <Link href="/policies/acceptable-use">Acceptable use</Link>
              <Link href="/policies/ai-generated">AI-generated extensions</Link>
            </div>
            <div className="lb-footer-col">
              <h2>Project</h2>
              <a href={GITHUB_URL} rel="noreferrer" target="_blank">
                Source code
              </a>
              <a href={`${GITHUB_URL}/tree/main/registry`} rel="noreferrer" target="_blank">
                Registry
              </a>
              <a href={`${GITHUB_URL}/blob/main/LICENSE`} rel="noreferrer" target="_blank">
                License
              </a>
            </div>
          </div>
        </div>
        <div className="lb-footer-bottom">
          <span>Code MIT, registry metadata CC0-1.0.</span>
          <span>
            Independent community project. Not affiliated with the Ladybird project or Mozilla. Ladybird is a trademark
            of its respective owners.
          </span>
        </div>
      </div>
    </footer>
  );
}
