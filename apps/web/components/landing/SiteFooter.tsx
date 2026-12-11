import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

const GITHUB = "https://github.com/Devendurance/tryvawch";
const DOCS = `${GITHUB}/blob/main/docs`;

export function SiteFooter() {
  return (
    <footer className="site-footer" id="footer">
      <div className="footer-top">
        <div className="footer-cta">
          <div className="meta eyebrow">Ready when you are</div>
          <h2>Make the next payment provable.</h2>
          <div className="footer-actions">
            <Link href="/demo" className="btn invert">
              Open the demo
            </Link>
            <Link href="/demo?next=/close" className="btn invert-ghost">
              See the proof
            </Link>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-col">
            <h3>Product</h3>
            <Link href="/desk">Desk</Link>
            <Link href="/workspace">Workspace</Link>
            <Link href="/approvals">Approvals</Link>
            <Link href="/close">Proof of Close</Link>
            <Link href="/judge">Judge guide</Link>
          </div>
          <div className="footer-col">
            <h3>Company</h3>
            <a href={GITHUB} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={`${DOCS}/security.md`} target="_blank" rel="noreferrer">
              Security ↗
            </a>
            <a href={`${DOCS}/COMPLETION_REPORT.md`} target="_blank" rel="noreferrer">
              Evidence ↗
            </a>
            <a href={`${DOCS}/SUBMISSION.md`} target="_blank" rel="noreferrer">
              Submission ↗
            </a>
          </div>
          <div className="footer-col">
            <h3>Status</h3>
            <span>Testnet only</span>
            <span>Aevum · 44005</span>
            <span>35 leaves anchored</span>
            <span>No wallet required</span>
          </div>
        </div>
      </div>

      <div className="footer-wordmark" aria-hidden="true">
        Vawch
      </div>

      <div className="footer-bottom">
        <span>Built on QDay Aevum</span>
        <span className="mono">© 2026 Vawch</span>
        <div className="footer-bottom-actions">
          <ThemeToggle />
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
