import Link from "next/link";
import { BuildCloseButton } from "@/components/BuildCloseButton";
import { VerifyPanel } from "@/components/VerifyPanel";
import { Sticker } from "@/components/Sticker";
import { api } from "@/lib/api";
import { dateLabel, shortHash } from "@/lib/format";
import type { CloseLeaf, ClosePeriod } from "@/lib/types";

export const dynamic = "force-dynamic";

const TYPE_TONE: Record<string, string> = {
  invoice: "neutral",
  extraction: "clay",
  intent: "lav",
  payment: "blue",
  approval: "honey",
  ledger: "sage",
};

function monthId(): string {
  return new Date().toISOString().slice(0, 7);
}

export default async function ClosePage() {
  let close: ClosePeriod | null = null;
  let leaves: CloseLeaf[] = [];
  let error: string | null = null;

  try {
    const data = await api.closeLatest();
    close = data.close;
    leaves = data.leaves;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Could not load the close.";
  }

  const root = close?.root ?? null;
  const anchorTx = close?.anchorTx ?? null;
  const types = [...new Set(leaves.map((leaf) => leaf.leafType))];
  const period = close?.periodId ?? monthId();

  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Close period · {period}</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 8,
              flexWrap: "wrap",
            }}
          >
            <h1 className="app-title">Proof of Close</h1>
            <span className={`pill ${close ? "sage" : "neutral"}`}>
              <span className="dot" />
              {close ? "Anchored" : "Not built"}
            </span>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
            {close
              ? `${close.leafCount} leaves · anchored ${dateLabel(close.anchoredAt)} · QDay Aevum 44005`
              : "Build the close after the first payment. The proof covers the whole period."}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {close ? (
            <>
              <a
                href="/api/vawch/exports/audit.json"
                className="btn secondary sm"
                target="_blank"
                rel="noreferrer"
              >
                Export audit JSON
              </a>
              {leaves[0] ? (
                <Link href={`/verify/${leaves[0].recordId}`} className="btn primary sm">
                  Verify a record
                </Link>
              ) : null}
            </>
          ) : (
            <BuildCloseButton periodId={period} />
          )}
        </div>
      </header>

      <div className="body-pad">
        {error ? <div className="error-box">{error}</div> : null}

        {close && root ? (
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
                {anchorTx ? (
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
                ) : null}
                <span>
                  Registry{" "}
                  <span className="mono" style={{ color: "var(--ink)" }}>
                    0x6e7B…c222
                  </span>
                </span>
                <span>
                  Metadata{" "}
                  <span className="mono" style={{ color: "var(--ink)" }}>
                    {shortHash(close.metadataHash)}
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
                  {close.leafCount}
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
                  {types.length || 0}
                </div>
                <div className="meta muted" style={{ marginTop: 2 }}>
                  Record types
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="card"
            style={{
              padding: "26px 24px",
              display: "flex",
              gap: 20,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Sticker name="wax-seal" size={84} />
            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>No close yet.</div>
              <div style={{ fontSize: 12, lineHeight: "19px", color: "var(--soft)", marginTop: 6 }}>
                A close hashes every invoice, receipt, approval, intent, payment, ledger row and
                agent step in the period, then anchors the root. Build it after the first settled
                payment.
              </div>
            </div>
            <BuildCloseButton periodId={period} />
          </div>
        )}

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
                  {leaves.length} of {close?.leafCount ?? 0} shown
                </span>
              </div>
              {leaves.length === 0 ? (
                <div className="empty">
                  <Sticker name="wax-seal" size={84} />
                  {close ? "No leaves in this close." : "Build the close to see its leaves."}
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
                Every leaf is hashed and ordered. The full tree has {close?.leafCount ?? 0} leaves.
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
                <span
                  className={`pill ${close ? "sage" : "neutral"}`}
                  style={{ padding: "3px 8px", fontSize: 9 }}
                >
                  {close ? "Anchored" : "Not built"}
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
                <div>
                  <div className="kv">
                    <span className="k">Period</span>
                    <span className="v">{period}</span>
                  </div>
                  <div className="kv">
                    <span className="k">Leaves</span>
                    <span className="v">{close?.leafCount ?? 0}</span>
                  </div>
                  <div className="kv">
                    <span className="k">Record types</span>
                    <span className="v">{types.length || 0}</span>
                  </div>
                  <div className="kv">
                    <span className="k">Status</span>
                    <span className="v">{close?.status ?? "DRAFT"}</span>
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
                    <span className="v">{close ? dateLabel(close.anchoredAt) : "—"}</span>
                  </div>
                  <div className="kv">
                    <span className="k">Metadata</span>
                    <span className="v mono" style={{ fontSize: 10 }}>
                      {close ? shortHash(close.metadataHash) : "—"}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
                {(types.length
                  ? types
                  : ["invoice", "receipt", "approval", "intent", "payment", "ledger", "agent step"]
                ).map((type) => (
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
                <span
                  className={`pill ${leaves.length ? "sage" : "neutral"}`}
                  style={{ padding: "3px 8px", fontSize: 9 }}
                >
                  {leaves.length ? "Live" : "Build first"}
                </span>
              </div>
              {leaves[0] ? (
                <VerifyPanel defaultRecordId={leaves[0].recordId} />
              ) : (
                <div style={{ fontSize: 11, lineHeight: "17px", color: "var(--muted)" }}>
                  Verify opens after the close is built. It recomputes the leaf, folds the siblings
                  and checks the root locally and on-chain.
                </div>
              )}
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
                <span className="k">Close id</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  {close ? shortHash(close.id, 8, 6) : "—"}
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
