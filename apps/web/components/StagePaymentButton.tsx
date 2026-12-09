"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function StagePaymentButton({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function stage() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/vawch/payment-intents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });
      const data = (await response.json()) as {
        intent?: { id: string; executionMode?: string };
        queuedForAutopilot?: boolean;
        error?: { message?: string };
      };
      if (!response.ok || !data.intent) {
        throw new Error(data.error?.message ?? "Could not stage the payment.");
      }
      if (data.intent.executionMode === "AUTOPILOT" && data.queuedForAutopilot) {
        router.push("/desk?staged=autopilot");
      } else {
        router.push(`/approvals/${data.intent.id}`);
      }
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not stage the payment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" className="btn primary sm" onClick={stage} disabled={loading}>
        {loading ? "Staging…" : "Stage payment"}
      </button>
      {error ? (
        <div className="error-box" style={{ marginTop: 8, maxWidth: 280 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
