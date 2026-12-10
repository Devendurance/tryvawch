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

const CHAIN_ID = 44005;
const CHAIN_HEX = "0xabe5";
const RPC_URL = "https://rpc-test.qday.info";
const EXPLORER = "https://explorer-test.qday.info";

function short(address?: string): string {
  if (!address) return "";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function toHex(value: string): string {
  const bytes = new TextEncoder().encode(value);
  return `0x${Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}

async function switchChain(provider: EthereumProvider) {
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: CHAIN_HEX }],
    });
  } catch (caught) {
    const code = (caught as { code?: number })?.code;
    if (code !== 4902) throw caught;
    await provider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: CHAIN_HEX,
          chainName: "QDay Aevum Testnet",
          nativeCurrency: { name: "tQDAY", symbol: "tQDAY", decimals: 18 },
          rpcUrls: [RPC_URL],
          blockExplorerUrls: [EXPLORER],
        },
      ],
    });
  }
}

export function WalletPanel({
  mode,
  walletAddress,
  name,
}: {
  mode: "demo" | "wallet";
  walletAddress?: string;
  name: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function connect() {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const provider = window.ethereum;
      if (!provider) {
        throw new Error(
          "No injected wallet found. Open this site in MetaMask, Rabby, or Coinbase Wallet.",
        );
      }
      const accounts = (await provider.request({ method: "eth_requestAccounts" })) as string[];
      const address = accounts?.[0];
      if (!address) throw new Error("The wallet did not return an address.");

      await switchChain(provider);

      const message = [
        "Vawch wallet login",
        `Address: ${address}`,
        `Chain: ${CHAIN_ID}`,
        `Issued At: ${new Date().toISOString()}`,
        `Nonce: ${crypto.randomUUID()}`,
      ].join("\n");
      const signature = (await provider.request({
        method: "personal_sign",
        params: [toHex(message), address],
      })) as string;

      const response = await fetch("/api/auth/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, message, signature }),
      });
      const data = (await response.json()) as {
        error?: { message?: string };
        approver?: { ok?: boolean; error?: string };
      };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "The wallet could not be connected.");
      }
      if (data.approver && data.approver.ok === false) {
        setNotice(
          "The workspace is ready, but the vault approver could not be added. Payments may not execute.",
        );
      }
      router.push("/desk");
      router.refresh();
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "The wallet could not be connected.";
      setError(
        /user rejected|denied/i.test(message) ? "The wallet request was cancelled." : message,
      );
    } finally {
      setLoading(false);
    }
  }

  async function disconnect() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/disconnect", { method: "POST" });
      if (!response.ok) throw new Error("Could not leave the wallet workspace.");
      router.push("/desk");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not leave the wallet workspace.");
    } finally {
      setLoading(false);
    }
  }

  if (mode === "wallet") {
    return (
      <div className="card wallet-panel">
        <div className="wallet-status">
          <span className="wallet-dot" />
          <div>
            <div className="wallet-kicker">Wallet workspace</div>
            <div className="wallet-address mono">{short(walletAddress)}</div>
          </div>
          <span className="pill sage">Connected</span>
        </div>
        <div className="wallet-body">
          <p>
            You are in a workspace tied to this wallet. Invoices, vendors, runs, and payments here
            are separate from the judge demo.
          </p>
          <p style={{ marginTop: 8 }}>
            Your wallet is registered as a vault approver on testnet, so a 2-of-2 payment can use
            your signature plus one demo approver.
          </p>
        </div>
        <div className="wallet-actions">
          <button type="button" className="btn secondary sm" onClick={connect} disabled={loading}>
            {loading ? "Checking…" : "Reconnect wallet"}
          </button>
          <button type="button" className="btn ghost sm" onClick={disconnect} disabled={loading}>
            Leave wallet workspace
          </button>
        </div>
        {error ? <div className="error-box">{error}</div> : null}
      </div>
    );
  }

  return (
    <div className="card wallet-panel">
      <div className="wallet-status">
        <span className="wallet-dot offline" />
        <div>
          <div className="wallet-kicker">Demo session</div>
          <div className="wallet-address">{name}</div>
        </div>
        <span className="pill neutral">No wallet</span>
      </div>
      <div className="wallet-body">
        <p>
          Judges can use the demo without a wallet. Connect one to get a fresh workspace with your
          own vendors, invoices, runs, and payments.
        </p>
        <p style={{ marginTop: 8 }}>
          Connecting switches the workspace. The demo data stays in the demo workspace.
        </p>
      </div>
      <div className="wallet-actions">
        <button type="button" className="btn primary sm" onClick={connect} disabled={loading}>
          {loading ? "Connecting…" : "Connect wallet"}
        </button>
      </div>
      {error ? <div className="error-box">{error}</div> : null}
      {notice ? <div className="approve-warning">{notice}</div> : null}
    </div>
  );
}
