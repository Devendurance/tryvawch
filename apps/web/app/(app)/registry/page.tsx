import Link from "next/link";
import { ChevronLeftIcon } from "@/components/Icons";
import { RegistryLookup } from "@/components/RegistryLookup";
import { api } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function RegistryPage() {
  let vendors: Array<{ id: string; name: string; payoutAddress: string }> = [];
  try {
    const data = await api.vendors();
    vendors = data.vendors.map((vendor) => ({
      id: vendor.id,
      name: vendor.name,
      payoutAddress: vendor.payoutAddress,
    }));
  } catch {
    // The registry read still works without vendor matches.
  }

  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Identity · ERC-8004</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
            <Link href="/settings" className="icon-btn" aria-label="Back to settings">
              <ChevronLeftIcon size={16} />
            </Link>
            <h1 className="app-title" style={{ margin: 0 }}>
              Agent registry
            </h1>
          </div>
          <div className="soft" style={{ fontSize: 12, marginTop: 6 }}>
            Vawch is agent #1878. Read the shared IdentityRegistry at 0xF45E…636Be on QDay Aevum.
          </div>
        </div>
        <Link href="/settings" className="btn secondary sm">
          Settings
        </Link>
      </header>
      <div className="body-pad">
        <div style={{ maxWidth: 760, width: "100%" }}>
          <RegistryLookup vendors={vendors} />
        </div>
      </div>
    </>
  );
}
