"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function BuildCloseButton({ periodId }: { periodId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function build() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/vawch/close", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ periodId }),
      });
      const data = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "The close could not be built.");
      }
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The close could not be built.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" className="btn primary sm" onClick={build} disabled={loading}>
        {loading ? "Building…" : `Build the ${periodId} close`}
      </button>
      {error ? (
        <div className="error-box" style={{ marginTop: 8 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
