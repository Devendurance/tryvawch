"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const SAMPLE = {
  name: "Northwind Hosting",
  legalName: "Northwind Hosting LLC",
  taxId: "US-88-1234567",
  payoutAddress: "0x2222222222222222222222222222222222222222",
};

export function VendorForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [payoutAddress, setPayoutAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function useSample() {
    setName(SAMPLE.name);
    setLegalName(SAMPLE.legalName);
    setTaxId(SAMPLE.taxId);
    setPayoutAddress(SAMPLE.payoutAddress);
    setError(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !/^0x[a-fA-F0-9]{40}$/.test(payoutAddress.trim())) {
      setError("Add a vendor name and a valid 0x payout address.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const created = await fetch("/api/vawch/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          legalName: legalName.trim() || null,
          taxId: taxId.trim() || null,
          payoutAddress: payoutAddress.trim(),
          identityHash: null,
        }),
      });
      const data = (await created.json()) as {
        vendor?: { id: string };
        error?: { message?: string };
      };
      if (!created.ok || !data.vendor) {
        throw new Error(data.error?.message ?? "The vendor was not created.");
      }
      const verified = await fetch(`/api/vawch/vendors/${data.vendor.id}/verify`, {
        method: "POST",
      });
      if (!verified.ok) {
        const body = (await verified.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(body?.error?.message ?? "The vendor was created but not verified.");
      }
      router.push("/desk");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The vendor was not created.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="card" style={{ padding: "22px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>
            Add a vendor
          </div>
          <div style={{ fontSize: 12, color: "var(--soft)", marginTop: 4 }}>
            The payout address and legal identity are hashed into the vendor identity.
          </div>
        </div>
        <button type="button" className="btn secondary sm" onClick={useSample}>
          Use the sample vendor
        </button>
      </div>

      <div className="vendor-form">
        <label className="start-label" htmlFor="vendor-name">
          Vendor name
        </label>
        <input
          id="vendor-name"
          className="start-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Northwind Hosting"
          maxLength={120}
        />

        <label className="start-label" htmlFor="vendor-legal">
          Legal name
        </label>
        <input
          id="vendor-legal"
          className="start-input"
          value={legalName}
          onChange={(event) => setLegalName(event.target.value)}
          placeholder="Northwind Hosting LLC"
          maxLength={160}
        />

        <label className="start-label" htmlFor="vendor-tax">
          Tax ID
        </label>
        <input
          id="vendor-tax"
          className="start-input"
          value={taxId}
          onChange={(event) => setTaxId(event.target.value)}
          placeholder="US-88-1234567"
          maxLength={64}
        />

        <label className="start-label" htmlFor="vendor-payout">
          Payout address
        </label>
        <input
          id="vendor-payout"
          className="start-input mono"
          value={payoutAddress}
          onChange={(event) => setPayoutAddress(event.target.value)}
          placeholder="0x2222…2222"
          maxLength={42}
          spellCheck={false}
        />

        <button type="submit" className="btn primary" style={{ marginTop: 8 }} disabled={loading}>
          {loading ? "Adding the vendor…" : "Add and verify the vendor"}
        </button>
        {error ? <div className="error-box">{error}</div> : null}
      </div>

      <div className="start-foot">
        <span className="start-dot" />
        The vendor is verified in this workspace. A payout address change would start a 48-hour
        cool-off.
      </div>
    </form>
  );
}
