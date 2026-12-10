import Link from "next/link";
import { StatusPill } from "@/components/StatusPill";
import { Sticker } from "@/components/Sticker";
import { api } from "@/lib/api";
import { amount, dateLabel, shortHash } from "@/lib/format";
import type { PaymentIntent } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ApprovalsPage() {
  let intents: PaymentIntent[] = [];
  let error: string | null = null;

  try {
    const data = await api.intents();
    intents = data.intents;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Could not load approvals.";
  }

  const waiting = intents.filter((i) =>
    ["PENDING_APPROVAL", "APPROVED", "STAGED"].includes(i.status),
  );
  const settled = intents.filter((i) => i.txHash);

  return (
    <>
      <header className="app-head">
        <div>
          <div className="meta muted">Approvals · 4-eyes</div>
          <div className="app-title">Approve payments</div>
          <div className="soft" style={{ fontSize: 12, marginTop: 4 }}>
            {waiting.length} waiting · {settled.length} settled on Aevum
          </div>
        </div>
        <div className="app-actions">
          <Link href="/desk" className="btn secondary sm">
            Back to desk
          </Link>
        </div>
      </header>

      <div className="body-pad">
        {error ? <div className="error-box">{error}</div> : null}

        <div className="card" style={{ padding: "20px 22px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>
              Payment queue
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <span className="pill neutral">All</span>
              <span className="pill neutral">Waiting</span>
              <span className="pill neutral">Settled</span>
            </div>
          </div>

          {intents.length === 0 ? (
            <div className="empty">
              <Sticker name="magnifier" size={84} />
              No payment intents yet. Stage one from an invoice.
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th className="col-vendor">Route</th>
                    <th>Status</th>
                    <th>Approvals</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {intents.map((intent) => {
                    const approvals = intent.approvals ?? [];
                    const signed = approvals.filter((a) => a.decision === "APPROVED").length;
                    return (
                      <tr key={intent.id}>
                        <td className="inv">
                          <Link href={`/approvals/${intent.id}`}>
                            {intent.invoice?.invoiceNumber ?? shortHash(intent.invoiceId, 8, 6)}
                          </Link>
                          <div className="sub">
                            {intent.invoice?.vendor?.name ?? "Vendor"} ·{" "}
                            {dateLabel(intent.createdAt)}
                          </div>
                        </td>
                        <td className="col-vendor">
                          <span
                            className="pill neutral"
                            style={{ padding: "3px 8px", fontSize: 9 }}
                          >
                            {intent.executionMode}
                          </span>
                        </td>
                        <td>
                          <StatusPill status={intent.status} />
                        </td>
                        <td>
                          <span className="mono" style={{ fontSize: 11, color: "var(--soft)" }}>
                            {signed} of {intent.requiredApprovals}
                          </span>
                        </td>
                        <td className="amt">{amount(intent.amount)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="split wide">
          <div className="card" style={{ padding: "18px 20px" }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Policy reasons</div>
            {waiting.length === 0 ? (
              <div className="empty">
                <Sticker name="paper-plane" size={72} />
                Nothing waiting. The queue is clear.
              </div>
            ) : (
              waiting.map((intent) => (
                <div
                  key={intent.id}
                  style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <Link
                      href={`/approvals/${intent.id}`}
                      style={{ fontSize: 12, fontWeight: 500 }}
                    >
                      {intent.invoice?.invoiceNumber ?? intent.id}
                    </Link>
                    <span className="mono" style={{ fontSize: 10, color: "var(--muted)" }}>
                      {amount(intent.amount)} tUSD8
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--soft)", marginTop: 4 }}>
                    {intent.policyDecision?.reasons?.join(" ") ?? "Policy review required."}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card" style={{ padding: "18px 20px" }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Settled</div>
            {settled.length === 0 ? (
              <div className="empty">
                <Sticker name="coin-stack" size={72} />
                No settled payments yet.
              </div>
            ) : (
              settled.map((intent) => (
                <div key={intent.id} className="kv">
                  <span className="k">
                    {intent.invoice?.invoiceNumber ?? "Intent"} · {shortHash(intent.txHash)}
                  </span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {amount(intent.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
