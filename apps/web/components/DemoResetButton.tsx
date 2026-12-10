"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DemoResetButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reset() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/demo/reset", { method: "POST" });
      const data = (await response.json()) as {
        approvalUrl?: string;
        invoiceNumber?: string;
        error?: { message?: string };
      };
      if (!response.ok || !data.approvalUrl) {
        throw new Error(data.error?.message ?? "The demo cycle could not be staged.");
      }
      router.push(data.approvalUrl);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The demo cycle could not be staged.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginTop: 12 }}>
      <button
        type="button"
        className="btn primary sm"
        style={{ width: "100%" }}
        onClick={reset}
        disabled={loading}
      >
        {loading ? "Staging the next cycle…" : "Run the demo again"}
      </button>
      <div style={{ fontSize: 10, lineHeight: "15px", color: "var(--muted)", marginTop: 6 }}>
        Creates a new demo intent and runs the crew again. The treasury returns the payment to the
        vault after it settles.
      </div>
      {error ? (
        <div className="error-box" style={{ marginTop: 8 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
