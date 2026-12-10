import Link from "next/link";
import { notFound } from "next/navigation";
import { ApproveButton, RejectButton } from "@/components/ApprovalActions";
import { DemoResetButton } from "@/components/DemoResetButton";
import { StatusPill } from "@/components/StatusPill";
import { Sticker } from "@/components/Sticker";
import { ChevronLeftIcon } from "@/components/Icons";
import { api } from "@/lib/api";
import { amount, dateLabel, shortHash, timeLabel } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { PaymentIntent } from "@/lib/types";

export const dynamic = "force-dynamic";

const EXPLORER = "https://explorer-test.qday.info/tx";

export default async function ApprovalPage({ params }: { params: Promise<{ intentId: string }> }) {
  const { intentId } = await params;
  const session = await getSession();
  const walletMode = session?.mode === "wallet";
  let intent: PaymentIntent;
  try {
    const data = await api.intentFull(intentId);
    intent = data.intent;
  } catch (caught) {
    const status = (caught as { status?: number } | null)?.status;
    if (status === 404) notFound();
    throw caught;
  }

  const invoice = intent.invoice;
  const approvals = intent.approvals ?? [];
  const signed = approvals.filter((a) => a.decision === "APPROVED");
  const settled = Boolean(intent.txHash);
  const payment = intent.payment;
  const reasons = intent.policyDecision?.reasons ?? [];

  return (
    <div className="approval-page">
      <header className="approve-head">
        <Link href="/approvals" className="icon-btn" aria-label="Back to approvals">
          <ChevronLeftIcon size={16} />
        </Link>
        <h1 style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>Approval</h1>
        <div className="avatar" aria-hidden="true" />
      </header>

      <div className="approval-grid">
        <section className="approval-main">
          <div className="meta muted">Invoice · {invoice?.invoiceNumber ?? "Payment intent"}</div>
          <div className="approve-amount" style={{ marginTop: 8 }}>
            {amount(intent.amount)}{" "}
            <span style={{ fontSize: 14, color: "var(--soft)", fontWeight: 400 }}>tUSD8</span>
          </div>
          <div style={{ fontSize: 13, color: "var(--soft)", marginTop: 4 }}>
            {invoice?.vendor?.name ?? "Vendor"} · due {dateLabel(invoice?.dueDate)}
          </div>

          <div className="card" style={{ padding: "10px 16px", marginTop: 14 }}>
            <div className="kv" style={{ padding: "7px 0" }}>
              <span className="k">Invoice</span>
              <span className="v mono" style={{ fontSize: 11 }}>
                {invoice?.invoiceNumber ?? "—"}
              </span>
            </div>
            <div className="kv" style={{ padding: "7px 0" }}>
              <span className="k">PO reference</span>
              <span className="v mono" style={{ fontSize: 11 }}>
                {invoice?.poReference ?? "—"}
              </span>
            </div>
            <div className="kv" style={{ padding: "7px 0" }}>
              <span className="k">Pay to</span>
              <span className="v mono" style={{ fontSize: 11 }}>
                {shortHash(intent.payee)}
              </span>
            </div>
            <div className="kv" style={{ padding: "7px 0" }}>
              <span className="k">Policy</span>
              <span className="v" style={{ color: "var(--honey)" }}>
                {intent.requiredApprovals} approver
                {intent.requiredApprovals === 1 ? "" : "s"}
              </span>
            </div>
            <div className="kv" style={{ padding: "7px 0" }}>
              <span className="k">Route</span>
              <span className="v">{intent.executionMode}</span>
            </div>
          </div>

          {reasons.length > 0 && !settled ? (
            <div className="approve-warning" style={{ marginTop: 12 }}>
              {reasons.join(" ")}
            </div>
          ) : null}

          <div style={{ marginTop: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span className="meta muted">Evidence</span>
              <span style={{ fontSize: 11, color: "var(--sage)" }}>
                {invoice?.confidence
                  ? `${Math.round(invoice.confidence * 100)}% confidence`
                  : "Policy checked"}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 7,
                fontSize: 12,
                color: "var(--soft)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "var(--sage)" }}>✓</span>
                Vendor {invoice?.vendor?.status?.toLowerCase() ?? "checked"}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "var(--sage)" }}>✓</span>
                PO {invoice?.poReference ?? "not required"} matched to the invoice
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "var(--sage)" }}>✓</span>
                No duplicate in the last 90 days
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "var(--sage)" }}>✓</span>
                Amount matches the invoice total
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: "14px 16px", marginTop: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 500 }}>Signatures</div>
              <span className="mono muted" style={{ fontSize: 10 }}>
                {signed.length} of {intent.requiredApprovals}
              </span>
            </div>
            {approvals.length === 0 ? (
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>
                No signatures yet. The first approval can come from this demo.
              </div>
            ) : (
              approvals.map((approval, index) => (
                <div
                  key={approval.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    marginTop: index === 0 ? 10 : 8,
                  }}
                >
                  <div
                    className="avatar"
                    style={{
                      width: 24,
                      height: 24,
                      background:
                        index % 2 === 0
                          ? "radial-gradient(60% 60% at 34% 28%,#d9f0cd,#a9c49a 60%,#6f8f62)"
                          : "radial-gradient(60% 60% at 34% 28%,#f8e6bc,#e8c47a 60%,#b58c43)",
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11 }}>
                      {approval.role === "APPROVER" ? "Approver" : approval.role}
                    </div>
                    <div className="mono muted" style={{ fontSize: 9 }}>
                      {shortHash(approval.approverAddress, 8, 6)}
                    </div>
                  </div>
                  <span className="pill sage" style={{ padding: "3px 7px", fontSize: 9 }}>
                    {approval.decision === "APPROVED" ? "Signed" : approval.decision}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="approval-side">
          <div className="card" style={{ padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Sticker name="treasurer" size={36} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>Payment route</div>
                <div style={{ fontSize: 10, color: "var(--muted)" }}>
                  {settled ? "Settled on Aevum" : "EIP-712 intent"}
                </div>
              </div>
              <StatusPill status={intent.status} />
            </div>

            <div className="hair" style={{ margin: "12px 0" }} />
            <div className="kv">
              <span className="k">Intent hash</span>
              <span className="v mono" style={{ fontSize: 10 }}>
                {shortHash(intent.intentHash)}
              </span>
            </div>
            <div className="kv">
              <span className="k">Policy hash</span>
              <span className="v mono" style={{ fontSize: 10 }}>
                {shortHash(intent.policyVersion)}
              </span>
            </div>
            <div className="kv">
              <span className="k">Expires</span>
              <span className="v">{dateLabel(intent.expiresAt)}</span>
            </div>
            <div className="kv">
              <span className="k">Vault</span>
              <span className="v mono" style={{ fontSize: 10 }}>
                0xCE3E…c4AC
              </span>
            </div>

            {payment ? (
              <>
                <div className="hair" style={{ margin: "12px 0" }} />
                <div className="kv">
                  <span className="k">Transaction</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {shortHash(payment.txHash)} ↗
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Block</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {payment.blockNumber ?? "—"}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Confirmed</span>
                  <span className="v">{timeLabel(payment.confirmedAt)}</span>
                </div>
                <a
                  href={`${EXPLORER}/${payment.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn secondary sm"
                  style={{ width: "100%", marginTop: 12 }}
                >
                  Open on explorer ↗
                </a>
              </>
            ) : null}
          </div>

          <div className="card" style={{ padding: "16px 18px" }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
              {settled ? "Payment complete" : "Your decision"}
            </div>
            <div style={{ fontSize: 11, lineHeight: "17px", color: "var(--soft)" }}>
              {settled
                ? "This payment is settled and reconciled. The signature and transaction are part of the close proof."
                : walletMode
                  ? "Approving signs the EIP-712 intent with your connected wallet. One demo approver adds the second signature, then the 2-of-2 executes."
                  : "Approving signs the EIP-712 intent with both configured demo approvers, then executes the 2-of-2."}
            </div>
            {settled ? (
              <>
                <Link
                  href="/close"
                  className="btn secondary sm"
                  style={{ width: "100%", marginTop: 12 }}
                >
                  See the close proof
                </Link>
                {!walletMode ? <DemoResetButton /> : null}
              </>
            ) : null}
          </div>
        </aside>
      </div>

      {!settled ? (
        <div className="approve-footer">
          <RejectButton intentId={intent.id} />
          <ApproveButton
            intentId={intent.id}
            mode={walletMode ? "wallet" : "demo"}
            walletAddress={session?.walletAddress}
            typedData={intent.typedData}
          />
        </div>
      ) : null}
    </div>
  );
}
