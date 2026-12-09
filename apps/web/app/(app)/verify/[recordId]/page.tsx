import Link from "next/link";
import { notFound } from "next/navigation";
import { VerifyPanel } from "@/components/VerifyPanel";
import { api, ApiError } from "@/lib/api";
import { dateLabel, shortHash } from "@/lib/format";
import type { ProofLeaf } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function VerifyPage({ params }: { params: Promise<{ recordId: string }> }) {
  const { recordId } = await params;
  let leaf: ProofLeaf;
  try {
    const data = await api.proof(recordId);
    leaf = data.leaf;
  } catch (caught) {
    if (caught instanceof ApiError && caught.status !== 500) notFound();
    notFound();
  }

  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Proof of close · {leaf.closePeriod.periodId}</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 8,
              flexWrap: "wrap",
            }}
          >
            <div className="app-title">Verify a record</div>
            <span className="pill sage">
              <span className="dot" />
              Anchored
            </span>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
            {leaf.leafType} · {shortHash(leaf.recordId, 12, 8)} · {dateLabel(leaf.createdAt)}
          </div>
        </div>
        <Link href="/close" className="btn secondary sm">
          Back to the close
        </Link>
      </header>

      <div className="body-pad">
        <div className="split wide">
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
                <div style={{ fontSize: 14, fontWeight: 600 }}>Leaf</div>
                <span className="pill neutral" style={{ padding: "3px 8px", fontSize: 9 }}>
                  {leaf.leafType}
                </span>
              </div>
              <div className="kv">
                <span className="k">Record</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  {leaf.recordId}
                </span>
              </div>
              <div className="kv">
                <span className="k">Leaf hash</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  {leaf.leafHash}
                </span>
              </div>
              <div className="kv">
                <span className="k">Siblings</span>
                <span className="v">{leaf.proof.length}</span>
              </div>
              <div className="kv">
                <span className="k">Period</span>
                <span className="v">{leaf.closePeriod.periodId}</span>
              </div>
              <div className="kv">
                <span className="k">Anchored</span>
                <span className="v">{dateLabel(leaf.closePeriod.anchoredAt)}</span>
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Sibling path</div>
              {leaf.proof.map((hash, index) => (
                <div key={hash} className="kv" style={{ padding: "6px 0" }}>
                  <span className="k mono" style={{ fontSize: 10 }}>
                    {index.toString().padStart(2, "0")}
                  </span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {shortHash(hash, 12, 8)}
                  </span>
                </div>
              ))}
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
                <div style={{ fontSize: 14, fontWeight: 600 }}>Verify</div>
                <span className="pill sage" style={{ padding: "3px 8px", fontSize: 9 }}>
                  Live
                </span>
              </div>
              <VerifyPanel defaultRecordId={leaf.recordId} />
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div className="meta muted">Merkle root</div>
              <div
                className="mono"
                style={{ fontSize: 11, lineHeight: "17px", wordBreak: "break-all", marginTop: 6 }}
              >
                {leaf.closePeriod.root}
              </div>
              <div className="hair" style={{ margin: "12px 0" }} />
              <a
                className="btn secondary sm"
                style={{ width: "100%" }}
                href={`https://explorer-test.qday.info/tx/${leaf.closePeriod.anchorTx}`}
                target="_blank"
                rel="noreferrer"
              >
                Open the anchor ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
