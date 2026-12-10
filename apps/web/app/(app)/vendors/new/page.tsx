import Link from "next/link";
import { ChevronLeftIcon } from "@/components/Icons";
import { VendorForm } from "@/components/VendorForm";

export const dynamic = "force-dynamic";

export default function NewVendorPage() {
  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Vendors · new</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
            <Link href="/desk" className="icon-btn" aria-label="Back to desk">
              <ChevronLeftIcon size={16} />
            </Link>
            <h1 className="app-title" style={{ margin: 0 }}>
              Add a vendor
            </h1>
          </div>
          <div className="soft" style={{ fontSize: 12, marginTop: 6 }}>
            A vendor needs a legal identity and a payout address before an invoice can be paid.
          </div>
        </div>
      </header>
      <div className="body-pad">
        <div style={{ maxWidth: 640, width: "100%" }}>
          <VendorForm />
        </div>
      </div>
    </>
  );
}
