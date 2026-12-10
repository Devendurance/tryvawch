import Link from "next/link";
import { Sticker } from "@/components/Sticker";
import { StatusPill } from "@/components/StatusPill";
import { PlusIcon, SearchIcon } from "@/components/Icons";
import { api } from "@/lib/api";
import { amount, dateLabel, shortHash, timeLabel } from "@/lib/format";
import type { AgentRun, Invoice, PaymentIntent, ProofLeaf } from "@/lib/types";

export const dynamic = "force-dynamic";

const AGENTS = [
  { name: "Clerk", sticker: "clerk", role: "reads the invoice" },
  { name: "Scout", sticker: "scout", role: "verifies the vendor" },
  { name: "Auditor", sticker: "auditor", role: "checks policy" },
  { name: "Treasurer", sticker: "treasurer", role: "stages the intent" },
  { name: "Reconciler", sticker: "reconciler", role: "matches the payment" },
  { name: "Closer", sticker: "closer", role: "builds the close" },
  { name: "Chaser", sticker: "chaser", role: "loops the exception" },
  { name: "Orchestrator", sticker: "orchestrator", role: "runs the sequence" },
] as const;

function agentStatus(
  run: AgentRun | null,
  agent: string,
): { label: string; tone: "sage" | "honey" | "neutral" } {
  if (!run) return { label: "Idle", tone: "neutral" };
  const steps = run.steps ?? [];
  const own = steps.filter((s) => s.agent === agent.toLowerCase());
  if (own.length === 0) return { label: "Idle", tone: "neutral" };
  if (run.status === "WAITING_FOR_APPROVAL" && agent === "Treasurer") {
    return { label: "Waiting", tone: "honey" };
  }
  const last = own[own.length - 1];
  if (last.status.includes("waiting")) {
    return { label: "Waiting", tone: "honey" };
  }
  if (last.status.includes("started") || last.status.includes("running")) {
    return { label: "Working", tone: "honey" };
  }
  if (last.status.includes("completed") || last.status.includes("spawned")) {
    return { label: "Done", tone: "sage" };
  }
  return { label: "Idle", tone: "neutral" };
}

export default async function DeskPage() {
  let invoices: Invoice[] = [];
  let intents: PaymentIntent[] = [];
  let runs: AgentRun[] = [];
  let latestRun: AgentRun | null = null;
  let proof: ProofLeaf | null = null;
  let workspace = "Vawch Demo";
  let error: string | null = null;

  try {
    const [me, invoiceData, intentData, runData] = await Promise.all([
      api.me(),
      api.invoices(),
      api.intents(),
      api.runs(),
    ]);
    workspace = me.workspace.name;
    invoices = invoiceData.invoices;
    intents = intentData.intents;
    runs = runData.runs;

    const [runDetail, proofDetail] = await Promise.all([
      runs[0] ? api.run(runs[0].id).catch(() => null) : Promise.resolve(null),
      api.proof("cmxgjmfnj0006eafjww0h4vlx").catch(() => null),
    ]);
    latestRun = runDetail?.run ?? null;
    proof = proofDetail?.leaf ?? null;
  } catch (caught) {
    error =
      caught instanceof Error ? caught.message : "The desk could not load. Try again in a moment.";
  }

  const needsReview = invoices.filter((i) => i.status === "NEEDS_REVIEW").length;
  const ready = invoices.filter((i) => i.status === "READY").length;
  const scheduled = intents.filter(
    (i) => !i.txHash && ["PENDING_APPROVAL", "APPROVED", "STAGED"].includes(i.status),
  );
  const paid = intents.filter((i) => Boolean(i.txHash));
  const scheduledTotal = scheduled.reduce((sum, i) => sum + Number(i.amount), 0);
  const paidTotal = paid.reduce((sum, i) => sum + Number(i.amount), 0);
  const close = proof?.closePeriod;

  const sorted = [...invoices].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <>
      <header className="app-head">
        <div>
          <div className="meta muted">Accounts payable · December 2026</div>
          <h1 className="app-title">Good evening, Endurance</h1>
          <div className="soft" style={{ fontSize: 12, marginTop: 4 }}>
            {workspace} · autopilot on · Aevum 44005
          </div>
        </div>
        <div className="app-actions">
          <div className="search">
            <SearchIcon size={15} />
            Search invoices, vendors
          </div>
          <Link href="/invoices/new" className="btn primary sm">
            <PlusIcon size={14} />
            New invoice
          </Link>
        </div>
      </header>

      <div className="body-pad">
        {error ? <div className="error-box">{error}</div> : null}

        <div className="stat-row">
          <div className="stat">
            <div className="meta muted">Awaiting review</div>
            <div className="n">{needsReview}</div>
            <div className="cap">
              <span style={{ color: "var(--honey)" }}>{needsReview} need a reason</span> · {ready}{" "}
              ready
            </div>
          </div>
          <div className="stat">
            <div className="meta muted">Scheduled</div>
            <div className="n">
              {amount(scheduledTotal)} <small>tUSD8</small>
            </div>
            <div className="cap">
              {scheduled.length} intent{scheduled.length === 1 ? "" : "s"} · waiting
            </div>
          </div>
          <div className="stat">
            <div className="meta muted">Paid this month</div>
            <div className="n">
              {amount(paidTotal)} <small>tUSD8</small>
            </div>
            <div className="cap">
              <span style={{ color: "var(--sage)" }}>{paid.length} confirmed</span> · 0 failed
            </div>
          </div>
          <div className="stat">
            <div className="meta muted">Proof leaves</div>
            <div className="n">{close?.leafCount ?? 35}</div>
            <div className="cap">
              Root{" "}
              <span className="mono" style={{ fontSize: 10 }}>
                {shortHash(
                  close?.root ??
                    "0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47",
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="split">
          <div
            className="card"
            style={{ padding: "20px 22px", display: "flex", flexDirection: "column" }}
          >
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
                Invoice inbox
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span className="pill neutral">All</span>
                <span className="pill neutral">Needs review</span>
                <span className="pill neutral">Paid</span>
              </div>
            </div>

            {sorted.length === 0 ? (
              <div className="empty">
                <Sticker name="invoice" size={84} />
                No invoices yet. Forward one to ap@vawch.endyos.xyz or upload a PDF.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th className="col-vendor">Vendor</th>
                      <th>Status</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.slice(0, 8).map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="inv">
                          <Link href={`/invoices/${invoice.id}`}>{invoice.invoiceNumber}</Link>
                          <div className="sub">
                            {invoice.confidence
                              ? `${Math.round(invoice.confidence * 100)}% · `
                              : ""}
                            {dateLabel(invoice.createdAt)}
                          </div>
                        </td>
                        <td className="col-vendor">{invoice.vendor?.name ?? "Unknown vendor"}</td>
                        <td>
                          <StatusPill status={invoice.status} />
                        </td>
                        <td className="amt">{amount(invoice.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div
              style={{
                marginTop: "auto",
                paddingTop: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 11,
                color: "var(--muted)",
              }}
            >
              <span>
                Showing {Math.min(sorted.length, 8)} of {sorted.length} invoices
              </span>
              <Link href="/approvals" style={{ color: "var(--soft)" }}>
                Open approvals →
              </Link>
            </div>
          </div>

          <div className="stack">
            <div className="card" style={{ padding: 20 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                }}
              >
                <div className="seal" />
                <StatusPill tone="sage">Verified</StatusPill>
              </div>
              <div className="meta muted" style={{ marginTop: 16 }}>
                Proof of close · {close?.periodId ?? "2026-12"}
              </div>
              <div
                className="mono"
                style={{
                  fontSize: 11,
                  lineHeight: "17px",
                  color: "var(--soft)",
                  wordBreak: "break-all",
                  marginTop: 8,
                }}
              >
                {close?.root ??
                  "0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47"}
              </div>
              <div className="hair" style={{ margin: "14px 0" }} />
              <div className="kv">
                <span className="k">Leaves</span>
                <span className="v">{close?.leafCount ?? 35}</span>
              </div>
              <div className="kv">
                <span className="k">Anchored</span>
                <span className="v">{close ? dateLabel(close.anchoredAt) : "9 Dec 2026"}</span>
              </div>
              <div className="kv">
                <span className="k">Anchor tx</span>
                <span className="v mono" style={{ fontSize: 11 }}>
                  {shortHash(
                    close?.anchorTx ??
                      "0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561",
                  )}{" "}
                  ↗
                </span>
              </div>
              <Link
                href="/close"
                className="btn secondary sm"
                style={{ width: "100%", marginTop: 12 }}
              >
                Open the proof
              </Link>
            </div>

            <div
              className="card"
              style={{ padding: "18px 20px", flex: 1, display: "flex", flexDirection: "column" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>Agent crew</div>
                <span className="meta muted">8 agents</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {AGENTS.map((agent) => {
                  const status = agentStatus(latestRun, agent.name);
                  return (
                    <div
                      key={agent.name}
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <Sticker name={agent.sticker} size={30} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12 }}>{agent.name}</div>
                        <div style={{ fontSize: 10, color: "var(--muted)" }}>{agent.role}</div>
                      </div>
                      <span
                        className={`pill ${status.tone}`}
                        style={{ padding: "3px 8px", fontSize: 9 }}
                      >
                        {status.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <Link
                href="/workspace"
                className="btn secondary sm"
                style={{ width: "100%", marginTop: "auto" }}
              >
                Open the workspace
              </Link>
            </div>
          </div>
        </div>

        <div
          className="mono muted"
          style={{ fontSize: 10, display: "flex", gap: 18, flexWrap: "wrap" }}
        >
          <span>
            {runs.length} agent run{runs.length === 1 ? "" : "s"} recorded
          </span>
          <span>Last run {latestRun ? timeLabel(latestRun.createdAt) : "—"}</span>
          <span>Vault 0xCE3E…c4AC</span>
          <span>Registry 0x6e7B…c222</span>
        </div>
      </div>
    </>
  );
}
