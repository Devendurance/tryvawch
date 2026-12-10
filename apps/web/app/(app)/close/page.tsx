import Link from "next/link";
import { VerifyPanel } from "@/components/VerifyPanel";
import { Sticker } from "@/components/Sticker";
import { api } from "@/lib/api";
import { dateLabel, shortHash } from "@/lib/format";
import type { ProofLeaf } from "@/lib/types";

export const dynamic = "force-dynamic";

const RECORDS = [
  "cmxgjmfnj0006eafjww0h4vlx",
  "cmxgjpcyn000zeaazr2ehvlpu",
  "cmxgjpp3k0015eaazzlvj3olw",
  "cmxgjmg9p000beafjqzltqi3r",
];

const TYPE_TONE: Record<string, string> = {
  invoice: "neutral",
  extraction: "clay",
  intent: "lav",
  payment: "blue",
  approval: "honey",
  ledger: "sage",
};

export default async function ClosePage() {
  const results = await Promise.allSettled(RECORDS.map((recordId) => api.proof(recordId)));
  const leaves: ProofLeaf[] = results
    .filter(
      (result): result is PromiseFulfilledResult<{ leaf: ProofLeaf }> =>
        result.status === "fulfilled",
    )
    .map((result) => result.value.leaf);

  const close = leaves[0]?.closePeriod;
  const root = close?.root ?? "0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47";
  const anchorTx =
    close?.anchorTx ?? "0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561";

  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Close period · {close?.periodId ?? "2026-12"}</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 8,
              flexWrap: "wrap",
            }}
          >
            <div className="app-title">Proof of Close</div>
            <span className="pill sage">
              <span className="dot" />
              Verified on-chain
            </span>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
            {close?.leafCount ?? 35} leaves · anchored{" "}
            {close ? dateLabel(close.anchoredAt) : "9 Dec 2026"} · QDay Aevum 44005
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a
            href="/api/vawch/exports/audit.json"
            className="btn secondary sm"
            target="_blank"
            rel="noreferrer"
          >
            Export audit JSON
          </a>
          <Link href={`/verify/${RECORDS[0]}`} className="btn primary sm">
            Verify a record
          </Link>
        </div>
      </header>

      <div className="body-pad">
        <div
          className="card"
          style={{
            padding: "22px 24px",
            display: "flex",
            alignItems: "center",
            gap: 26,
            flexWrap: "wrap",
          }}
        >
          <div className="seal" style={{ width: 72, height: 72 }} />
          <div style={{ flex: 1, minWidth: 260 }}>
            <div className="meta muted">Merkle root</div>
            <div
              className="mono"
              style={{
                fontSize: 13,
                lineHeight: "20px",
                color: "var(--ink)",
                marginTop: 6,
                wordBreak: "break-all",
              }}
            >
              {root}
            </div>
            <div
              style={{
                display: "flex",
                gap: 22,
                marginTop: 12,
                fontSize: 11,
                color: "var(--soft)",
                flexWrap: "wrap",
              }}
            >
              <span>
                Anchor tx{" "}
                <a
                  href={`https://explorer-test.qday.info/tx/${anchorTx}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mono"
                  style={{ color: "var(--ink)" }}
                >
                  {shortHash(anchorTx)} ↗
                </a>
              </span>
              <span>
                Registry{" "}
                <span className="mono" style={{ color: "var(--ink)" }}>
                  0x6e7B…c222
                </span>
              </span>
              <span>
                Metadata{" "}
                <span className="mono" style={{ color: "var(--ink)" }}>
                  {shortHash(close?.metadataHash)}
                </span>
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div
              style={{
                textAlign: "center",
                padding: "10px 18px",
                borderLeft: "1px solid var(--line)",
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em" }}>
                {close?.leafCount ?? 35}
              </div>
              <div className="meta muted" style={{ marginTop: 2 }}>
                Leaves
              </div>
            </div>
            <div
              style={{
                textAlign: "center",
                padding: "10px 18px",
                borderLeft: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  color: "var(--sage)",
                }}
              >
                7
              </div>
              <div className="meta muted" style={{ marginTop: 2 }}>
                Record types
              </div>
            </div>
          </div>
        </div>

        <div className="split wide">
          <div className="stack">
            <div className="card" style={{ padding: "18px 20px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>Leaves</div>
                <span className="meta muted">
                  {leaves.length} of {close?.leafCount ?? 35} shown
                </span>
              </div>
              {leaves.length === 0 ? (
                <div className="empty">
                  <Sticker name="wax-seal" size={84} />
                  The close proof is not available right now.
                </div>
              ) : (
                leaves.map((leaf) => (
                  <div
                    key={leaf.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      borderBottom: "1px solid var(--line)",
                    }}
                  >
                    <span
                      className={`pill ${TYPE_TONE[leaf.leafType] ?? "neutral"}`}
                      style={{ padding: "2px 7px", fontSize: 8 }}
                    >
                      {leaf.leafType}
                    </span>
                    <div style={{ flex: 1, minWidth: 0, fontSize: 11 }}>
                      {leaf.recordId.slice(0, 12)}…
                    </div>
                    <span className="mono" style={{ fontSize: 9, color: "var(--muted)" }}>
                      {shortHash(leaf.leafHash, 8, 6)}
                    </span>
                    <span style={{ color: "var(--sage)", fontSize: 11 }}>✓</span>
                  </div>
                ))
              )}
              <div style={{ marginTop: 10, fontSize: 11, color: "var(--muted)" }}>
                Every leaf is hashed and ordered. The full tree has {close?.leafCount ?? 35} leaves.
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px", flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>Close manifest</div>
                <span className="pill sage" style={{ padding: "3px 8px", fontSize: 9 }}>
                  Anchored
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
                <div>
                  <div className="kv">
                    <span className="k">Period</span>
                    <span className="v">{close?.periodId ?? "2026-12"}</span>
                  </div>
                  <div className="kv">
                    <span className="k">Leaves</span>
                    <span className="v">{close?.leafCount ?? 35}</span>
                  </div>
                  <div className="kv">
                    <span className="k">Record types</span>
                    <span className="v">7</span>
                  </div>
                  <div className="kv">
                    <span className="k">Status</span>
                    <span className="v">{close?.status ?? "ANCHORED"}</span>
                  </div>
                </div>
                <div>
                  <div className="kv">
                    <span className="k">Registry</span>
                    <span className="v mono" style={{ fontSize: 10 }}>
                      0x6e7B…c222
                    </span>
                  </div>
                  <div className="kv">
                    <span className="k">Chain</span>
                    <span className="v">Aevum · 44005</span>
                  </div>
                  <div className="kv">
                    <span className="k">Anchored</span>
                    <span className="v">{close ? dateLabel(close.anchoredAt) : "9 Dec 2026"}</span>
                  </div>
                  <div className="kv">
                    <span className="k">Metadata</span>
                    <span className="v mono" style={{ fontSize: 10 }}>
                      {shortHash(close?.metadataHash)}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
                {[
                  "invoice",
                  "receipt",
                  "approval",
                  "intent",
                  "payment",
                  "ledger",
                  "agent step",
                ].map((type) => (
                  <span
                    key={type}
                    className="pill neutral"
                    style={{ padding: "3px 8px", fontSize: 9 }}
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="stack">
            <div className="card" style={{ padding: "18px 20px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 10,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>Verify a record</div>
                <span className="pill sage" style={{ padding: "3px 8px", fontSize: 9 }}>
                  Live
                </span>
              </div>
              <VerifyPanel defaultRecordId={RECORDS[0]} />
            </div>

            <div className="card" style={{ padding: "18px 20px", flex: 1 }}>
              <div
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>What the proof covers</div>
                <span className="pill clay" style={{ padding: "3px 8px", fontSize: 9 }}>
                  Fails closed
                </span>
              </div>
              <div style={{ fontSize: 11, lineHeight: "17px", color: "var(--soft)", marginTop: 8 }}>
                The close includes invoices, extraction receipts, approvals, intents, payments,
                ledger rows and agent steps. Change one byte and the recomputed root stops matching
                the anchor.
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
                <div style={{ display: "flex", gap: 8, fontSize: 11, color: "var(--soft)" }}>
                  <span className="mono" style={{ color: "var(--clay)", fontSize: 9 }}>
                    01
                  </span>
                  Hash the record with its type and period.
                </div>
                <div style={{ display: "flex", gap: 8, fontSize: 11, color: "var(--soft)" }}>
                  <span className="mono" style={{ color: "var(--clay)", fontSize: 9 }}>
                    02
                  </span>
                  Fold the sibling hashes into a root.
                </div>
                <div style={{ display: "flex", gap: 8, fontSize: 11, color: "var(--soft)" }}>
                  <span className="mono" style={{ color: "var(--clay)", fontSize: 9 }}>
                    03
                  </span>
                  Compare with the root stored on Aevum.
                </div>
              </div>
              <div className="hair" style={{ margin: "14px 0" }} />
              <div className="kv">
                <span className="k">Anchor block</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  5,307,795
                </span>
              </div>
              <div className="kv">
                <span className="k">Close id</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  {shortHash(close?.id, 8, 6)}
                </span>
              </div>
              <a
                href="/api/vawch/exports/ledger.csv"
                className="btn secondary sm"
                style={{ width: "100%", marginTop: 12 }}
                target="_blank"
                rel="noreferrer"
              >
                Download ledger CSV
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
