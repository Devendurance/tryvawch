import Link from "next/link";
import { Brand } from "@/components/Brand";
import { Sticker } from "@/components/Sticker";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-top">
        <Brand />
      </div>
      <div className="not-found-card">
        <Sticker name="magnifier" size={104} />
        <div className="meta muted">404 · Not found</div>
        <h1>That record isn't here.</h1>
        <p>
          The invoice, run or proof may have been removed, or the link belongs
          to another workspace. Nothing was paid.
        </p>
        <div className="not-found-actions">
          <Link href="/desk" className="btn primary">
            Back to the desk
          </Link>
          <Link href="/workspace" className="btn secondary">
            Open the workspace
          </Link>
        </div>
      </div>
    </main>
  );
}
