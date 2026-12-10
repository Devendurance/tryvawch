"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { InvoiceExplanation } from "@/lib/types";

export function InvoiceWhy({ invoiceId }: { invoiceId: string }) {
  const [data, setData] = useState<InvoiceExplanation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const response = await fetch(`/api/vawch/invoices/${invoiceId}/explain`);
        const body = (await response.json()) as InvoiceExplanation & {
          error?: { message?: string };
        };
        if (!alive) return;
        if (!response.ok) {
          throw new Error(body.error?.message ?? "The explanation could not be loaded.");
        }
        setData(body);
      } catch (caught) {
        if (alive) {
          setError(
            caught instanceof Error ? caught.message : "The explanation could not be loaded.",
          );
        }
      }
    }
    void load();
    return () => {
      alive = false;
    };
  }, [invoiceId]);

  return (
    <div className="card" style={{ padding: "16px 18px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div className="meta muted">Why</div>
        {data ? (
          <span className={`pill ${data.source === "llm" ? "blue" : "neutral"}`}>
            {data.source === "llm" ? "Agent" : "Rules"}
          </span>
        ) : null}
      </div>

      {error ? (
        <div className="error-box" style={{ marginTop: 10 }}>
          {error}
        </div>
      ) : !data ? (
        <div style={{ fontSize: 12, lineHeight: "19px", color: "var(--soft)", marginTop: 10 }}>
          Reading the policy, vendor history and duplicate record…
        </div>
      ) : (
        <>
          <div style={{ fontSize: 13, lineHeight: "20px", color: "var(--ink)", marginTop: 8 }}>
            {data.summary}
          </div>
          <div style={{ fontSize: 11, lineHeight: "17px", color: "var(--clay)", marginTop: 8 }}>
            {data.nextAction}
          </div>
          {data.history ? (
            <>
              <div className="hair" style={{ margin: "12px 0" }} />
              <div className="kv">
                <span className="k">Vendor history</span>
                <span className="v" style={{ fontSize: 11 }}>
                  {data.history.invoiceCount} invoices · {data.history.paidCount} paid ·{" "}
                  {data.history.addressChanges} address changes
                </span>
              </div>
            </>
          ) : null}
          {data.duplicate.existingInvoiceId ? (
            <Link
              href={`/invoices/${data.duplicate.existingInvoiceId}`}
              className="btn secondary sm"
              style={{ width: "100%", marginTop: 10 }}
            >
              Open the existing invoice
            </Link>
          ) : null}
        </>
      )}
    </div>
  );
}
