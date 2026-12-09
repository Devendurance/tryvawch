import Link from "next/link";
import { InvoiceUploadForm } from "@/components/InvoiceUploadForm";

export default function NewInvoicePage() {
  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Inbox · new invoice</div>
          <div className="app-title">Add an invoice</div>
          <div className="soft" style={{ fontSize: 12, marginTop: 4 }}>
            Forward to ap@vawch.endyos.xyz, or add it here.
          </div>
        </div>
        <Link href="/desk" className="btn secondary sm">
          Back to desk
        </Link>
      </header>
      <div className="body-pad">
        <div style={{ maxWidth: 720, width: "100%" }}>
          <InvoiceUploadForm />
        </div>
      </div>
    </>
  );
}
