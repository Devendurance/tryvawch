"use client";

import { useState } from "react";
import { shortHash } from "@/lib/format";

type Verify = {
  valid: boolean;
  local: boolean;
  onChain: boolean;
  root: string;
  anchorTx: string;
  leafHash: string;
  proof: string[];
};

type Tamper = {
  recordId: string;
  leafType: string;
  anchoredRoot: string;
  originalRoot: string;
  tamperedRoot: string;
  originalMatches: boolean;
  tamperedMatches: boolean;
  proofLength: number;
};

export function VerifyPanel({ defaultRecordId }: { defaultRecordId: string }) {
  const [recordId, setRecordId] = useState(defaultRecordId);
  const [verify, setVerify] = useState<Verify | null>(null);
  const [tamper, setTamper] = useState<Tamper | null>(null);
  const [loading, setLoading] = useState<"verify" | "tamper" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runVerify() {
    setLoading("verify");
    setError(null);
    setTamper(null);
    try {
      const response = await fetch(`/api/vawch/verify/${encodeURIComponent(recordId.trim())}`);
      const data = (await response.json()) as Verify & {
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "That record is not in the close.");
      }
      setVerify(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Verification failed.");
      setVerify(null);
    } finally {
      setLoading(null);
    }
  }

  async function runTamper() {
    setLoading("tamper");
    setError(null);
    setVerify(null);
    try {
      const response = await fetch("/api/demo/tamper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recordId: recordId.trim() }),
      });
      const data = (await response.json()) as Tamper & {
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "That record is not in the close.");
      }
      setTamper(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Tamper test failed.");
      setTamper(null);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div>
      <div className="input-row">
        <input
          className="input"
          value={recordId}
          onChange={(event) => setRecordId(event.target.value)}
          aria-label="Record ID"
          spellCheck={false}
        />
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button
          type="button"
          className="btn secondary sm"
          style={{ flex: 1 }}
          onClick={() => void runVerify()}
          disabled={loading !== null || !recordId.trim()}
        >
          {loading === "verify" ? "Verifying…" : "Verify record"}
        </button>
        <button
          type="button"
          className="btn ghost sm"
          style={{ flex: 1 }}
          onClick={() => void runTamper()}
          disabled={loading !== null || !recordId.trim()}
        >
          {loading === "tamper" ? "Testing…" : "Tamper test"}
        </button>
      </div>

      {error ? (
        <div className="error-box" style={{ marginTop: 10 }}>
          {error}
        </div>
      ) : null}

      {verify ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span className="pill sage">
              <span className="dot" />
              {verify.valid ? "Valid" : "Invalid"}
            </span>
            <span className="mono muted" style={{ fontSize: 10 }}>
              {verify.proof.length} siblings
            </span>
          </div>
          <div className="kv" style={{ padding: "6px 0" }}>
            <span className="k">Local recompute</span>
            <span className="v" style={{ color: verify.local ? "var(--sage)" : "var(--clay)" }}>
              {verify.local ? "Match" : "Mismatch"}
            </span>
          </div>
          <div className="kv" style={{ padding: "6px 0" }}>
            <span className="k">On-chain</span>
            <span className="v" style={{ color: verify.onChain ? "var(--sage)" : "var(--clay)" }}>
              {verify.onChain ? "Match" : "Mismatch"}
            </span>
          </div>
          <div className="kv" style={{ padding: "6px 0" }}>
            <span className="k">Root</span>
            <span className="v mono" style={{ fontSize: 10 }}>
              {shortHash(verify.root, 10, 6)}
            </span>
          </div>
          <div className="kv" style={{ padding: "6px 0" }}>
            <span className="k">Leaf</span>
            <span className="v mono" style={{ fontSize: 10 }}>
              {shortHash(verify.leafHash, 10, 6)}
            </span>
          </div>
          <a
            className="btn secondary sm"
            style={{ width: "100%", marginTop: 10 }}
            href={`https://explorer-test.qday.info/tx/${verify.anchorTx}`}
            target="_blank"
            rel="noreferrer"
          >
            Open the anchor ↗
          </a>
        </div>
      ) : null}

      {tamper ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span className="pill clay">
              <span className="dot" />
              Tampered
            </span>
            <span className="mono muted" style={{ fontSize: 10 }}>
              {tamper.leafType} · {tamper.proofLength} siblings
            </span>
          </div>
          <div className="panel" style={{ padding: 12, marginTop: 10 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 10,
                color: "var(--muted)",
              }}
            >
              <span>Original root</span>
              <span className="mono">{shortHash(tamper.originalRoot, 10, 6)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 10,
                color: "var(--clay)",
                marginTop: 7,
              }}
            >
              <span>Tampered root</span>
              <span className="mono">{shortHash(tamper.tamperedRoot, 10, 6)}</span>
            </div>
            <div className="hair" style={{ margin: "10px 0" }} />
            <div style={{ fontSize: 10, color: "var(--muted)" }}>
              Original matches the anchor:{" "}
              <span style={{ color: tamper.originalMatches ? "var(--sage)" : "var(--clay)" }}>
                {tamper.originalMatches ? "yes" : "no"}
              </span>
            </div>
            <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 4 }}>
              Tampered matches the anchor:{" "}
              <span style={{ color: tamper.tamperedMatches ? "var(--sage)" : "var(--clay)" }}>
                {tamper.tamperedMatches ? "yes" : "no"}
              </span>
            </div>
          </div>
          <div style={{ fontSize: 10, color: "var(--clay)", marginTop: 8, lineHeight: "15px" }}>
            One flipped bit changes the recomputed root. The anchor rejects the altered record.
          </div>
        </div>
      ) : null}
    </div>
  );
}
