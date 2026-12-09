"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ApproveButton({ intentId }: { intentId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function approve() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/demo/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intentId }),
      });
      const data = (await response.json()) as {
        error?: { message?: string };
        execution?: { error?: string };
      };
      if (!response.ok) {
        throw new Error(
          data.error?.message ?? data.execution?.error ?? "The approval could not be completed.",
        );
      }
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The approval could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ flex: 1.6 }}>
      <button
        type="button"
        className="btn clay"
        style={{ width: "100%" }}
        onClick={approve}
        disabled={loading}
      >
        {loading ? "Signing…" : "Approve payment"}
      </button>
      {error ? (
        <div className="error-box" style={{ marginTop: 8 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}

export function RejectButton({ intentId }: { intentId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reject() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/vawch/payment-intents/${intentId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Rejected in the demo review." }),
      });
      const data = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "The intent was not rejected.");
      }
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The intent was not rejected.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ flex: 0.7 }}>
      <button
        type="button"
        className="btn secondary"
        style={{ width: "100%" }}
        onClick={reject}
        disabled={loading}
      >
        {loading ? "Rejecting…" : "Reject"}
      </button>
      {error ? (
        <div className="error-box" style={{ marginTop: 8 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
