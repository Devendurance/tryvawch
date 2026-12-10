"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const SAMPLE = `Northwind Hosting
Northwind Hosting LLC
88 Market Street, San Francisco
Tax ID US-88-1234567

INVOICE INV-DEMO-2028
Issued: 2026-12-10
Due: 2026-12-31
Currency: tUSD8
Payout: 0x2222222222222222222222222222222222222222

Description: Managed hosting
Quantity: 1
Unit price: 1.50
Amount: 1.50

Subtotal: 1.50
Tax: 0.00
Total: 1.50
`;

export function InvoiceUploadForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [filename, setFilename] = useState("invoice.txt");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file && !text.trim()) {
      setError("Add a file or paste the invoice text first.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let response: Response;
      if (file) {
        const form = new FormData();
        form.append("file", file);
        response = await fetch("/api/vawch/invoices", {
          method: "POST",
          body: form,
        });
      } else {
        response = await fetch("/api/vawch/invoices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, filename }),
        });
      }
      const data = (await response.json()) as {
        invoice?: { id: string };
        error?: { message?: string };
      };
      if (!response.ok || !data.invoice) {
        throw new Error(data.error?.message ?? "The invoice was not ingested.");
      }
      router.push(`/workspace?invoiceId=${data.invoice.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The invoice was not ingested.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="card" style={{ padding: "20px 22px" }}>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>
          Upload an invoice
        </div>
        <div style={{ fontSize: 12, color: "var(--soft)", marginTop: 4 }}>
          PDF, image, CSV or plain text. Vawch extracts the fields and writes a receipt.
        </div>

        <label
          style={{
            display: "block",
            marginTop: 16,
            padding: "18px",
            borderRadius: 14,
            border: "1px dashed var(--line-2)",
            background: "var(--panel-2)",
            cursor: "pointer",
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.csv,.txt,text/plain,application/pdf,image/*"
            aria-label="Invoice file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setFilename(file.name);
            }}
            style={{ display: "block", fontSize: 12, color: "var(--soft)" }}
          />
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
            Choose a file, or paste the invoice below.
          </div>
        </label>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            margin: "16px 0 8px",
          }}
        >
          <span className="meta muted">Or paste the invoice text</span>
          <button
            type="button"
            className="btn ghost sm"
            style={{ padding: "4px 8px", fontSize: 11 }}
            onClick={() => {
              setText(SAMPLE);
              setFilename("invoice-demo-2028.txt");
            }}
          >
            Use a sample
          </button>
        </div>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={10}
          placeholder="Paste the invoice text here…"
          aria-label="Invoice text"
          className="invoice-textarea"
          style={{
            width: "100%",
            background: "var(--panel-2)",
            border: "1px solid var(--line)",
            borderRadius: 12,
            padding: "12px 14px",
            fontFamily: "var(--font-geist-mono), monospace",
            lineHeight: "17px",
            color: "var(--ink)",
            resize: "vertical",
          }}
        />

        {error ? (
          <div className="error-box" style={{ marginTop: 12 }}>
            {error}
          </div>
        ) : null}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
          <button type="button" className="btn secondary sm" onClick={() => router.push("/desk")}>
            Cancel
          </button>
          <button type="submit" className="btn primary sm" disabled={loading}>
            {loading ? "Reading the invoice…" : "Ingest invoice"}
          </button>
        </div>
      </div>
    </form>
  );
}
