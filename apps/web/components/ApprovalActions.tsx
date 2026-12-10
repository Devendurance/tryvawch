"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export function ApproveButton({
  intentId,
  mode = "demo",
  walletAddress,
  typedData,
}: {
  intentId: string;
  mode?: "demo" | "wallet";
  walletAddress?: string;
  typedData?: unknown;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function approve() {
    setLoading(true);
    setError(null);
    try {
      let walletSignature: string | undefined;
      let approver: string | undefined;

      if (mode === "wallet") {
        const provider = window.ethereum;
        if (!provider) {
          throw new Error(
            "No injected wallet found. Open this site in MetaMask, Rabby, or Coinbase Wallet.",
          );
        }
        if (!typedData) {
          throw new Error("This intent has no typed data to sign.");
        }
        const accounts = (await provider.request({ method: "eth_requestAccounts" })) as string[];
        const address = accounts?.[0] ?? walletAddress;
        if (!address) throw new Error("The wallet did not return an address.");
        walletSignature = (await provider.request({
          method: "eth_signTypedData_v4",
          params: [address, JSON.stringify(typedData)],
        })) as string;
        approver = address;
      }

      const response = await fetch("/api/demo/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intentId, walletSignature, approver }),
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
      const message =
        caught instanceof Error ? caught.message : "The approval could not be completed.";
      setError(
        /user rejected|denied/i.test(message) ? "The wallet request was cancelled." : message,
      );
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
        {loading ? "Signing…" : mode === "wallet" ? "Sign with wallet" : "Approve payment"}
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
