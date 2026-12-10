"use client";

import { useEffect, useState, type FormEvent } from "react";

type Agent = {
  registry: string;
  agentId: string;
  name: string;
  symbol: string;
  version: string;
  owner: string;
  wallet: string;
  uri: string;
  chainId: number;
};

type Vendor = {
  id: string;
  name: string;
  payoutAddress: string;
};

export function RegistryLookup({ vendors }: { vendors: Vendor[] }) {
  const [agentId, setAgentId] = useState("1878");
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(id: string) {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/vawch/registry/agents/${id}`);
      const data = (await response.json()) as Agent & { error?: { message?: string } };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "The agent was not found.");
      }
      setAgent(data);
    } catch (caught) {
      setAgent(null);
      setError(caught instanceof Error ? caught.message : "The agent was not found.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load("1878");
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!/^\d+$/.test(agentId.trim())) {
      setError("Use a numeric agent id.");
      return;
    }
    void load(agentId.trim());
  }

  const matchedVendor = agent
    ? vendors.find((vendor) => vendor.payoutAddress.toLowerCase() === agent.wallet.toLowerCase())
    : null;

  return (
    <div className="stack">
      <div className="card" style={{ padding: "20px 22px" }}>
        <div
          style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}
        >
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>
              Shared ERC-8004 IdentityRegistry
            </div>
            <div style={{ fontSize: 12, color: "var(--soft)", marginTop: 4 }}>
              Read an agent's owner, payout wallet and registration URI directly from QDay Aevum.
            </div>
          </div>
          <a
            className="btn secondary sm"
            href="https://explorer-test.qday.info/address/0xF45E7f39Caba1d2055f613970575a7e7069636Be"
            target="_blank"
            rel="noreferrer"
          >
            Open the registry ↗
          </a>
        </div>

        <form
          onSubmit={submit}
          style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap" }}
        >
          <input
            className="start-input"
            style={{ maxWidth: 180, height: 44 }}
            value={agentId}
            onChange={(event) => setAgentId(event.target.value)}
            aria-label="ERC-8004 agent id"
            inputMode="numeric"
            placeholder="Agent id"
          />
          <button type="submit" className="btn primary sm" disabled={loading}>
            {loading ? "Reading…" : "Read agent"}
          </button>
        </form>
        {error ? (
          <div className="error-box" style={{ marginTop: 10 }}>
            {error}
          </div>
        ) : null}
      </div>

      {agent ? (
        <div className="card" style={{ padding: "20px 22px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div className="meta muted">Agent #{agent.agentId}</div>
              <div
                style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 4 }}
              >
                {agent.name} · {agent.symbol}
              </div>
            </div>
            <span className="pill sage">Registry v{agent.version}</span>
          </div>
          <div className="hair" style={{ margin: "14px 0" }} />
          <div className="kv">
            <span className="k">Registry</span>
            <span className="v mono" style={{ fontSize: 10 }}>
              {agent.registry} · chain {agent.chainId}
            </span>
          </div>
          <div className="kv">
            <span className="k">Owner</span>
            <span className="v mono" style={{ fontSize: 10 }}>
              {agent.owner}
            </span>
          </div>
          <div className="kv">
            <span className="k">Agent wallet</span>
            <span className="v mono" style={{ fontSize: 10 }}>
              {agent.wallet}
            </span>
          </div>
          <div className="kv">
            <span className="k">Agent URI</span>
            <span className="v mono" style={{ fontSize: 10, wordBreak: "break-all" }}>
              {agent.uri}
            </span>
          </div>
          <div className="hair" style={{ margin: "14px 0" }} />
          {matchedVendor ? (
            <div className="approve-warning" style={{ borderColor: "rgba(169,196,154,.3)" }}>
              The agent wallet matches the payout address for {matchedVendor.name}. The registry and
              the vendor record agree.
            </div>
          ) : (
            <div style={{ fontSize: 11, lineHeight: "17px", color: "var(--muted)" }}>
              No vendor payout in this workspace matches this agent wallet. Vawch still checks the
              local vendor identity hash on every run.
            </div>
          )}
        </div>
      ) : null}

      <div className="card" style={{ padding: "18px 20px" }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Why this matters</div>
        <div style={{ fontSize: 12, lineHeight: "19px", color: "var(--soft)" }}>
          ERC-8004 gives an agent a portable on-chain identity: an NFT owner, a payout wallet and a
          registration URI. Vawch is registered as agent #1878 with a live registration file at{" "}
          <a href="/agent.json" target="_blank" rel="noreferrer" style={{ color: "var(--ink)" }}>
            /agent.json
          </a>
          . The page reads the shared registry so a vendor's agent identity can be checked before a
          payment. The vendor identity hash is a separate local check on the legal name, tax id and
          payout address.
        </div>
      </div>
    </div>
  );
}
