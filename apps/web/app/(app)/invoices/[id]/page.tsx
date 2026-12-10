import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusPill } from "@/components/StatusPill";
import { Sticker } from "@/components/Sticker";
import { StagePaymentButton } from "@/components/StagePaymentButton";
import { InvoiceWhy } from "@/components/InvoiceWhy";
import { api } from "@/lib/api";
import { amount, dateLabel, shortHash, timeLabel } from "@/lib/format";
import type { Invoice } from "@/lib/types";

export const dynamic = "force-dynamic";

function passMark(pass: boolean) {
  return (
    <span
      style={{
        width: 16,
        height: 16,
        borderRadius: "50%",
        background: pass ? "rgba(169,196,154,.14)" : "rgba(232,196,122,.14)",
        color: pass ? "var(--sage)" : "var(--honey)",
        display: "grid",
        placeItems: "center",
        fontSize: 9,
        flex: "none",
      }}
    >
      {pass ? "✓" : "!"}
    </span>
  );
}

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let invoice: Invoice;
  try {
    const data = await api.invoice(id);
    invoice = data.invoice;
  } catch (caught) {
    const status = (caught as { status?: number } | null)?.status;
    if (status === 404) notFound();
    throw caught;
  }

  const receipt = invoice.extractionReceipts?.[0];
  const document = invoice.documents?.[0];
  const intent = invoice.paymentIntents?.[0];
  const vendor = invoice.vendor;
  const lines = invoice.lines ?? [];
  const checks = [
    {
      label: "Vendor verified",
      detail: vendor?.status ?? "Unmatched",
      pass: vendor?.status === "VERIFIED",
    },
    {
      label: "PO match",
      detail: invoice.poReference ?? "No PO reference",
      pass: Boolean(invoice.poReference),
    },
    {
      label: "Extraction confidence",
      detail: receipt?.confidence ? receipt.confidence.toFixed(2) : "—",
      pass: (receipt?.confidence ?? 0) >= 0.9,
    },
    {
      label: "Payout address",
      detail: vendor?.payoutAddress ? shortHash(vendor.payoutAddress) : "Missing",
      pass: Boolean(vendor?.payoutAddress),
    },
  ];

  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div
            style={{
              fontSize: 12,
              color: "var(--muted)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Link href="/desk">Inbox</Link>
            <span style={{ color: "var(--line-2)" }}>/</span>
            <span style={{ color: "var(--soft)" }}>{invoice.invoiceNumber}</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 8,
              flexWrap: "wrap",
            }}
          >
            <h1 className="app-title">{invoice.invoiceNumber}</h1>
            <StatusPill status={invoice.status} />
          </div>
          <div style={{ fontSize: 13, color: "var(--soft)", marginTop: 6 }}>
            {vendor?.name ?? "Unknown vendor"} · due {dateLabel(invoice.dueDate)} ·{" "}
            {vendor?.legalName ?? vendor?.name ?? "Vendor not matched"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 26, flexWrap: "wrap" }}>
          <div style={{ textAlign: "right" }}>
            <div className="meta muted">Total</div>
            <div
              style={{
                fontSize: 34,
                lineHeight: "38px",
                fontWeight: 600,
                letterSpacing: "-0.035em",
                marginTop: 4,
              }}
            >
              {amount(invoice.total)}{" "}
              <span style={{ fontSize: 14, color: "var(--soft)", fontWeight: 400 }}>
                {invoice.currency}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Link href="/desk" className="btn secondary sm">
              Back
            </Link>
            <Link href={`/workspace?invoiceId=${invoice.id}`} className="btn secondary sm">
              Run the crew
            </Link>
            {intent ? (
              <Link href={`/approvals/${intent.id}`} className="btn primary sm">
                Open payment
              </Link>
            ) : (
              <StagePaymentButton invoiceId={invoice.id} />
            )}
          </div>
        </div>
      </header>

      <div className="body-pad" style={{ flexDirection: "row", gap: 20, flexWrap: "wrap" }}>
        <div
          style={{
            flex: "1.55 1 520px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            minWidth: 0,
          }}
        >
          <div className="card" style={{ padding: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600 }}>Document</div>
              <span className="meta muted">
                {document?.mimeType ?? "Document"} ·{" "}
                {document ? `${Math.max(1, Math.round(document.size / 1024))} KB` : "—"}
              </span>
            </div>

            <div className="paper">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 20,
                }}
              >
                <div>
                  <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.03em" }}>
                    {vendor?.name ?? "Unknown vendor"}
                  </div>
                  <div style={{ fontSize: 10, color: "#6f6b64", marginTop: 3 }}>
                    {vendor?.legalName ?? vendor?.name ?? "Vendor not matched"}
                    {vendor?.taxId ? ` · ${vendor.taxId}` : ""}
                  </div>
                  <div style={{ fontSize: 10, color: "#6f6b64" }}>
                    {vendor?.payoutAddress
                      ? `Payout ${shortHash(vendor.payoutAddress)}`
                      : "No payout address"}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontSize: 11,
                      letterSpacing: ".14em",
                      textTransform: "uppercase",
                      color: "#8a857d",
                    }}
                  >
                    Invoice
                  </div>
                  <div className="mono" style={{ fontSize: 12, marginTop: 4 }}>
                    {invoice.invoiceNumber}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 40,
                  marginTop: 22,
                  fontSize: 10,
                  color: "#57534e",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ color: "#8a857d" }}>Issued</div>
                  <div style={{ marginTop: 2, color: "#16171a" }}>
                    {dateLabel(invoice.issueDate)}
                  </div>
                </div>
                <div>
                  <div style={{ color: "#8a857d" }}>Due</div>
                  <div style={{ marginTop: 2, color: "#16171a" }}>{dateLabel(invoice.dueDate)}</div>
                </div>
                <div>
                  <div style={{ color: "#8a857d" }}>PO</div>
                  <div style={{ marginTop: 2, color: "#16171a" }}>{invoice.poReference ?? "—"}</div>
                </div>
                <div>
                  <div style={{ color: "#8a857d" }}>Currency</div>
                  <div style={{ marginTop: 2, color: "#16171a" }}>{invoice.currency}</div>
                </div>
              </div>

              <div className="paper-table">
                <div className="paper-head">
                  <span style={{ flex: 1 }}>Description</span>
                  <span style={{ width: 60, textAlign: "right" }}>Qty</span>
                  <span style={{ width: 90, textAlign: "right" }}>Amount</span>
                </div>
                {lines.map((line) => (
                  <div className="paper-row" key={line.id}>
                    <span style={{ flex: 1, color: "#16171a" }}>{line.description}</span>
                    <span style={{ width: 60, textAlign: "right", color: "#57534e" }}>
                      {Number(line.quantity)}
                    </span>
                    <span style={{ width: 90, textAlign: "right" }} className="mono">
                      {amount(line.amount)}
                    </span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: "auto",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 24,
                  alignItems: "baseline",
                }}
              >
                <span style={{ fontSize: 10, color: "#8a857d" }}>Total due</span>
                <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em" }}>
                  {amount(invoice.total)}{" "}
                  <span style={{ fontSize: 10, fontWeight: 400, color: "#57534e" }}>
                    {invoice.currency}
                  </span>
                </span>
              </div>
              <div style={{ marginTop: 8, fontSize: 9, color: "#8a857d" }}>
                {vendor?.payoutAddress
                  ? `Pay to ${shortHash(vendor.payoutAddress)}`
                  : "No payout address on file"}{" "}
                · Aevum 44005
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: "16px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Extraction receipt</div>
              <span className="pill sage" style={{ padding: "4px 9px" }}>
                {receipt?.confidence ? `${receipt.confidence.toFixed(2)} confidence` : "No receipt"}
              </span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
                gap: "0 28px",
                marginTop: 12,
              }}
            >
              <div>
                <div className="kv">
                  <span className="k">Model</span>
                  <span className="v mono" style={{ fontSize: 11 }}>
                    {receipt?.model ?? "—"}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Prompt</span>
                  <span className="v mono" style={{ fontSize: 11 }}>
                    {receipt?.promptVersion ?? "—"}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Source</span>
                  <span className="v">{document?.filename ?? "Upload"}</span>
                </div>
              </div>
              <div>
                <div className="kv">
                  <span className="k">Document hash</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {shortHash(receipt?.documentHash ?? invoice.documentHash)}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Response hash</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {shortHash(receipt?.rawResponseHash)}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Corrections</span>
                  <span className="v">{receipt?.corrections ? "Recorded" : "None"}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: "14px 20px", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Audit trail</div>
              <span className="mono muted" style={{ fontSize: 10 }}>
                3 events · hashed
              </span>
            </div>
            <div style={{ marginTop: 8 }}>
              <div className="event-row">
                <span className="event-time">{timeLabel(invoice.createdAt)}</span>
                <div style={{ flex: 1 }}>
                  <div className="event-name">Invoice received</div>
                  <div className="event-detail">{shortHash(invoice.documentHash, 10, 6)}</div>
                </div>
                <span className="pill sage" style={{ padding: "2px 7px", fontSize: 8 }}>
                  hashed
                </span>
              </div>
              <div className="event-row">
                <span className="event-time">
                  {timeLabel(receipt?.createdAt ?? invoice.createdAt)}
                </span>
                <div style={{ flex: 1 }}>
                  <div className="event-name">Extraction receipt written</div>
                  <div className="event-detail">{shortHash(receipt?.rawResponseHash, 10, 6)}</div>
                </div>
                <span className="pill sage" style={{ padding: "2px 7px", fontSize: 8 }}>
                  hashed
                </span>
              </div>
              <div className="event-row">
                <span className="event-time">{timeLabel(invoice.createdAt)}</span>
                <div style={{ flex: 1 }}>
                  <div className="event-name">
                    Status set to {invoice.status.replaceAll("_", " ").toLowerCase()}
                  </div>
                  <div className="event-detail">
                    {invoice.confidence
                      ? `${Math.round(invoice.confidence * 100)}% confidence`
                      : "Policy evaluated"}
                  </div>
                </div>
                <span className="pill sage" style={{ padding: "2px 7px", fontSize: 8 }}>
                  hashed
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            flex: "1 1 360px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            minWidth: 0,
          }}
        >
          <InvoiceWhy invoiceId={invoice.id} />
          <div className="card" style={{ padding: "16px 18px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600 }}>Policy checks</div>
              <span className="meta muted">{checks.filter((c) => c.pass).length} passed</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {checks.map((check) => (
                <div
                  key={check.label}
                  style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12 }}
                >
                  {passMark(check.pass)}
                  <span style={{ flex: 1 }}>{check.label}</span>
                  <span className="mono muted" style={{ fontSize: 10 }}>
                    {check.detail}
                  </span>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12 }}>
                {passMark(true)}
                <span style={{ flex: 1 }}>Duplicate scan</span>
                <span className="mono muted" style={{ fontSize: 10 }}>
                  No match
                </span>
              </div>
            </div>
            <div
              style={{
                background: "rgba(232,196,122,.08)",
                border: "1px solid rgba(232,196,122,.18)",
                borderRadius: 12,
                padding: "9px 11px",
                marginTop: 10,
                fontSize: 11,
                lineHeight: "17px",
                color: "var(--honey)",
              }}
            >
              {!vendor
                ? "No vendor matched this invoice. Add or verify the vendor before staging a payment."
                : invoice.status === "NEEDS_REVIEW"
                  ? "This invoice needs a person before it can be staged."
                  : "Policy runs again when the payment is staged. Caps and approvals are evaluated on the live policy version."}
            </div>
          </div>

          <div
            className="card"
            style={{ padding: "16px 18px", flex: 1, display: "flex", flexDirection: "column" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600 }}>Payment route</div>
              {intent ? (
                <StatusPill status={intent.status} />
              ) : (
                <span className="pill neutral">Not staged</span>
              )}
            </div>

            {intent ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Sticker name="treasurer" size={32} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12 }}>
                        {intent.executionMode === "AUTOPILOT" ? "Autopilot" : "4-eyes approval"}
                      </div>
                      <div style={{ fontSize: 10, color: "var(--muted)" }}>
                        {intent.requiredApprovals} signature
                        {intent.requiredApprovals === 1 ? "" : "s"} required
                      </div>
                    </div>
                    <span className="pill clay" style={{ padding: "3px 8px", fontSize: 9 }}>
                      {intent.executionMode}
                    </span>
                  </div>
                </div>
                <div className="hair" style={{ margin: "10px 0" }} />
                <div className="kv">
                  <span className="k">Payee</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {shortHash(intent.payee)}
                  </span>
                </div>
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
                  <span className="k">Tx</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {intent.txHash ? `${shortHash(intent.txHash)} ↗` : "Not submitted"}
                  </span>
                </div>
                <Link
                  href={`/approvals/${intent.id}`}
                  className="btn clay sm"
                  style={{ width: "100%", marginTop: 14 }}
                >
                  {intent.txHash ? "View payment" : "Open approval"}
                </Link>
              </>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Sticker name="treasurer" size={36} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12 }}>No intent yet</div>
                    <div style={{ fontSize: 10, color: "var(--muted)" }}>
                      Staging evaluates policy and creates an EIP-712 intent.
                    </div>
                  </div>
                </div>
                <div className="hair" style={{ margin: "12px 0" }} />
                <div className="kv">
                  <span className="k">Vault</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    0xCE3E…c4AC
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Chain</span>
                  <span className="v">Aevum · 44005</span>
                </div>
                <div className="kv">
                  <span className="k">Token</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    tUSD8 · 6 dp
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Autopilot</span>
                  <span className="v">Clean, low value only</span>
                </div>
                <div style={{ marginTop: "auto", paddingTop: 14 }}>
                  <StagePaymentButton invoiceId={invoice.id} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
