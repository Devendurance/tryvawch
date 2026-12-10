"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LockIcon, PaperclipIcon, SendIcon, StopIcon } from "@/components/Icons";
import { Sticker, type StickerName } from "@/components/Sticker";
import { StatusPill } from "@/components/StatusPill";
import { amount, shortHash, statusLabel } from "@/lib/format";
import type { AgentRun, AgentStep } from "@/lib/types";

type InvoiceOption = {
  id: string;
  invoiceNumber: string;
  vendor: string;
  status: string;
  amount: string;
};

type Message = {
  role: "user" | "agent" | "system" | "error";
  text: string;
  tool?: string;
};

type BatchPlanEntry = {
  invoiceId: string;
  invoiceNumber: string;
  vendor: string | null;
  amount: string;
  intentId?: string;
  status?: string;
  requiredApprovals?: number;
  reason?: string;
};

type BatchPlan = {
  summary: string;
  reviewed: number;
  staged: BatchPlanEntry[];
  held: BatchPlanEntry[];
  alreadyStaged: BatchPlanEntry[];
  totalStaged: string;
};

const AGENTS: Array<{
  key: string;
  name: string;
  sticker: StickerName;
  role: string;
}> = [
  {
    key: "clerk",
    name: "Clerk",
    sticker: "clerk",
    role: "Extract the invoice and keep the receipt.",
  },
  {
    key: "scout",
    name: "Scout",
    sticker: "scout",
    role: "Vendor identity, address history and duplicates.",
  },
  {
    key: "auditor",
    name: "Auditor",
    sticker: "auditor",
    role: "Match the PO and receipt, then apply policy.",
  },
  {
    key: "treasurer",
    name: "Treasurer",
    sticker: "treasurer",
    role: "Prepare the EIP-712 intent and approval route.",
  },
  {
    key: "reconciler",
    name: "Reconciler",
    sticker: "reconciler",
    role: "Match the on-chain payment to the ledger.",
  },
  {
    key: "closer",
    name: "Closer",
    sticker: "closer",
    role: "Build the Merkle tree and anchor the close.",
  },
];

const QUICK = [
  "Review the inbox",
  "Explain INV-EMAIL-002",
  "What is waiting for approval?",
  "Reconcile the confirmed payments",
  "Record a goods receipt for PO-1043",
  "Prepare the 2026-12 close",
];

function stepFor(steps: AgentStep[], key: string) {
  return [...steps].reverse().find((step) => step.agent === key);
}

function latencyFor(steps: AgentStep[], step: AgentStep | undefined) {
  if (!step) return null;
  const index = steps.findIndex((entry) => entry.id === step.id);
  if (index <= 0) return null;
  return Math.max(
    0,
    new Date(step.createdAt).getTime() - new Date(steps[index - 1].createdAt).getTime(),
  );
}

function agentState(
  run: AgentRun | null,
  steps: AgentStep[],
  key: string,
): { label: string; tone: "sage" | "blue" | "honey" | "clay" | "neutral"; card: string } {
  const step = stepFor(steps, key);
  if (!step) {
    return { label: "Idle", tone: "neutral", card: "" };
  }
  if (run?.status === "WAITING_FOR_APPROVAL" && key === "treasurer") {
    return { label: "Waiting", tone: "honey", card: "waiting" };
  }
  if (step.status.includes("completed")) {
    return { label: "Done", tone: "sage", card: "" };
  }
  if (step.status.includes("waiting")) {
    return { label: "Waiting", tone: "honey", card: "waiting" };
  }
  if (step.status.includes("spawned")) {
    return {
      label: run?.status === "RUNNING" ? "Working" : "Done",
      tone: run?.status === "RUNNING" ? "blue" : "sage",
      card: run?.status === "RUNNING" ? "active" : "",
    };
  }
  return { label: statusLabel(step.status), tone: "neutral", card: "" };
}

export function Workspace({
  initialRunId,
  initialInvoiceId,
  invoices,
}: {
  initialRunId: string | null;
  initialInvoiceId?: string;
  invoices: InvoiceOption[];
}) {
  const router = useRouter();
  const [runId, setRunId] = useState<string | null>(initialRunId);
  const [run, setRun] = useState<AgentRun | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "agent",
      text: "I'm Vawch. I read invoices, check policy and keep the proof. Ask me to explain an invoice, reconcile the confirmed payments, or prepare the December close. The crew works on the right.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [starting, setStarting] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [attaching, setAttaching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"chat" | "agents">("chat");
  const [selectedInvoice, setSelectedInvoice] = useState(
    initialInvoiceId ??
      invoices.find((invoice) => invoice.invoiceNumber === "INV-EMAIL-002")?.id ??
      invoices[0]?.id ??
      "",
  );
  const startedRef = useRef(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const runIdRef = useRef(runId);
  const runIntentRef = useRef(0);
  runIdRef.current = runId;

  useEffect(() => {
    if (!runId) return;
    const requested = runId;
    let alive = true;
    let timer: number | undefined;

    const load = async () => {
      try {
        const response = await fetch(`/api/vawch/agent-runs/${requested}`);
        if (!alive || runIdRef.current !== requested) return;
        if (!response.ok) {
          setError("The run could not be loaded.");
          return;
        }
        const data = (await response.json()) as { run: AgentRun };
        if (!alive || runIdRef.current !== requested) return;
        setRun(data.run);
        if (["QUEUED", "RUNNING"].includes(data.run.status)) {
          timer = window.setTimeout(load, 1500);
        }
      } catch {
        if (alive && runIdRef.current === requested) setError("The run could not be loaded.");
      }
    };

    void load();
    return () => {
      alive = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [runId, refresh]);

  useEffect(() => {
    if (!initialRunId || initialInvoiceId) return;
    setMessages((current) =>
      current.length === 1
        ? [
            ...current,
            {
              role: "system",
              text: "Loaded the latest run. The crew is on the right.",
            },
          ]
        : current,
    );
  }, [initialRunId, initialInvoiceId]);

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function startRun(task: string, invoiceId?: string) {
    runIntentRef.current += 1;
    setStarting(true);
    setError(null);
    try {
      const response = await fetch("/api/vawch/agent-runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, invoiceId }),
      });
      const data = (await response.json()) as {
        runId?: string;
        error?: { message?: string };
      };
      if (!response.ok || !data.runId) {
        throw new Error(data.error?.message ?? "The run could not start.");
      }
      setRunId(data.runId);
      setRun({
        id: data.runId,
        task,
        status: "QUEUED",
        input: invoiceId ? { invoiceId } : {},
        output: null,
        error: null,
        startedAt: null,
        finishedAt: null,
        createdAt: new Date().toISOString(),
        steps: [],
      });
      setTab("agents");
      setMessages((current) => [
        ...current,
        {
          role: "system",
          text: `Started ${task.replaceAll("_", " ")}. The crew is working on the right.`,
          tool: task,
        },
      ]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The run could not start.");
    } finally {
      setStarting(false);
    }
  }

  async function attachInvoice(file: File) {
    setAttaching(true);
    setError(null);
    setMessages((current) => [...current, { role: "user", text: `Uploaded ${file.name}` }]);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/vawch/invoices", {
        method: "POST",
        body: form,
      });
      const data = (await response.json()) as {
        invoice?: { id: string; invoiceNumber: string };
        error?: { message?: string };
      };
      if (!response.ok || !data.invoice) {
        throw new Error(data.error?.message ?? "The invoice was not ingested.");
      }
      const invoice = data.invoice;
      setMessages((current) => [
        ...current,
        {
          role: "agent",
          text: `Ingested ${invoice.invoiceNumber}. The extraction receipt is written. I'm running the crew now.`,
          tool: "ingest_invoice",
        },
      ]);
      router.refresh();
      await startRun("full_loop", invoice.id);
    } catch (caught) {
      setMessages((current) => [
        ...current,
        {
          role: "error",
          text: caught instanceof Error ? caught.message : "The invoice was not ingested.",
        },
      ]);
    } finally {
      setAttaching(false);
    }
  }

  useEffect(() => {
    if (!initialInvoiceId || startedRef.current) return;
    startedRef.current = true;
    setMessages((current) => [
      ...current,
      {
        role: "system",
        text: "New invoice received. Reading it now. The crew is working on the right.",
      },
    ]);
    void startRun("full_loop", initialInvoiceId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialInvoiceId]);

  async function sendText(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    const intent = runIntentRef.current;
    setMessages((current) => [...current, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/vawch/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await response.json()) as {
        reply?: string;
        runId?: string;
        tool?: string;
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "The crew did not answer.");
      }
      setMessages((current) => [
        ...current,
        {
          role: "agent",
          text: data.reply ?? "I staged the next step. Check the run on the right.",
          tool: data.tool,
        },
      ]);
      if (data.runId && runIntentRef.current === intent) {
        setRunId(data.runId);
        setTab("agents");
      }
    } catch (caught) {
      setMessages((current) => [
        ...current,
        {
          role: "error",
          text: caught instanceof Error ? caught.message : "The crew did not answer.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function stopRun() {
    if (!runId) return;
    setStopping(true);
    setError(null);
    try {
      const response = await fetch(`/api/vawch/agent-runs/${runId}/cancel`, { method: "POST" });
      const data = (await response.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!response.ok) {
        throw new Error(data?.error?.message ?? "The run could not be stopped.");
      }
      setRun((current) =>
        current
          ? { ...current, status: "CANCELLED", finishedAt: new Date().toISOString() }
          : current,
      );
      setRefresh((value) => value + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The run could not be stopped.");
    } finally {
      setStopping(false);
    }
  }

  const steps = run?.steps ?? [];
  const batchPlan = run?.task === "review_inbox" ? (run.output as BatchPlan | null) : null;
  const batchRows = batchPlan
    ? [
        ...batchPlan.staged.map((item) => ({ ...item, kind: "staged" as const })),
        ...batchPlan.alreadyStaged.map((item) => ({ ...item, kind: "already" as const })),
        ...batchPlan.held.map((item) => ({ ...item, kind: "held" as const })),
      ].slice(0, 5)
    : [];
  const output = run?.output as {
    decision?: string;
    executionMode?: string;
    intentId?: string;
    waitingForApproval?: boolean;
  } | null;
  const intentId = output?.intentId;
  const runInvoiceId = (run?.input as { invoiceId?: string } | null)?.invoiceId;
  const runInvoice = invoices.find((invoice) => invoice.id === runInvoiceId);
  const waiting = run?.status === "WAITING_FOR_APPROVAL" || output?.waitingForApproval === true;
  const autopilot = output?.executionMode === "AUTOPILOT";
  const scoutStep = stepFor(steps, "scout");
  const auditorStep = stepFor(steps, "auditor");
  const duplicate = (
    scoutStep?.input as { duplicate?: { duplicate?: boolean; reason?: string } } | null | undefined
  )?.duplicate;
  const policy = auditorStep?.input as { decision?: string; reasons?: string[] } | null | undefined;
  const chaserStep = stepFor(steps, "chaser");
  const hasException =
    Boolean(chaserStep) || duplicate?.duplicate === true || policy?.decision === "block";
  const chaserLoop = (chaserStep?.input as { loop?: number } | null)?.loop ?? 1;
  const exceptionReason =
    (chaserStep?.input as { reason?: string } | null)?.reason ??
    duplicate?.reason ??
    policy?.reasons?.join(" ") ??
    "A person needs to review this.";
  const duration =
    run?.startedAt && run?.finishedAt
      ? `${(
          (new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime()) /
          1000
        ).toFixed(2)}s`
      : "—";

  const orchestratorState = run
    ? {
        label: run.status === "RUNNING" ? "Running" : statusLabel(run.status),
        tone:
          run.status === "FAILED" || run.status === "CANCELLED"
            ? ("clay" as const)
            : run.status === "WAITING_FOR_APPROVAL"
              ? ("honey" as const)
              : run.status === "RUNNING"
                ? ("blue" as const)
                : ("sage" as const),
        card: run.status === "RUNNING" ? "active" : "",
      }
    : { label: "Idle", tone: "neutral" as const, card: "" };

  const agentDetail = (key: string, step: AgentStep | undefined) => {
    const payload = step?.input as Record<string, unknown> | null | undefined;
    if (!payload) return null;
    if (step?.status.includes("waiting")) {
      return (payload.reason as string | undefined) ?? "Waiting";
    }
    if (key === "orchestrator") {
      if (run?.task === "review_inbox" && batchPlan?.summary) return batchPlan.summary;
      const summary = payload.summary as string | undefined;
      if (summary) return summary;
    }
    if (key === "scout") {
      const payability = payload.payability as
        | {
            identity?: {
              verified?: boolean;
              source?: string;
              reason?: string;
            };
          }
        | undefined;
      const history = payload.history as
        { invoiceCount?: number; paidCount?: number; addressChanges?: number } | undefined;
      const dup = payload.duplicate as { duplicate?: boolean } | undefined;
      let base = "Vendor and duplicate checked";
      if (payability?.identity) {
        base = payability.identity.verified
          ? `Identity ${payability.identity.source} · verified`
          : `Identity ${payability.identity.source} · ${payability.identity.reason}`;
      } else if (dup?.duplicate) {
        base = "Duplicate found";
      }
      if (history?.invoiceCount !== undefined) {
        return `${base} · ${history.invoiceCount} invoices · ${history.paidCount ?? 0} paid`;
      }
      return base;
    }
    if (key === "auditor") {
      const decision = payload.decision as string | undefined;
      const goodsReceipt = payload.goodsReceipt as { amount?: string } | null | undefined;
      const receiptAmount = payload.amount as string | undefined;
      const poNumber = payload.poNumber as string | undefined;
      if (receiptAmount && poNumber && !decision) {
        return `Goods receipt ${amount(receiptAmount)} · ${poNumber}`;
      }
      const base = decision ? `Policy: ${decision}` : null;
      if (goodsReceipt?.amount) {
        return `${base ?? "Policy"} · receipt ${amount(goodsReceipt.amount)}`;
      }
      return base;
    }
    if (key === "treasurer") {
      const status = payload.status as string | undefined;
      return status ? `Intent: ${status}` : null;
    }
    if (key === "chaser") {
      const reason = payload.reason as string | undefined;
      const held = payload.held as number | undefined;
      if (held !== undefined) return `${held} held for review`;
      return reason ?? "Exception queue";
    }
    if (key === "reconciler") {
      const matched = payload.matched as number | undefined;
      return matched !== undefined ? `${matched} matched` : null;
    }
    if (key === "closer") {
      const root = payload.root as string | undefined;
      return root ? `Root ${shortHash(root)}` : null;
    }
    return null;
  };

  const renderAgent = (agent: (typeof AGENTS)[number]) => {
    const step = stepFor(steps, agent.key);
    const state = agentState(run, steps, agent.key);
    const latency = latencyFor(steps, step);
    return (
      <div className="agent-row" key={agent.key}>
        <div className="agent-rail">
          <span className="agent-dot">
            <Sticker name={agent.sticker} size={28} />
          </span>
          <span className="agent-line" />
        </div>
        <div className={`agent-card ${state.card}`}>
          <div className="agent-card-head">
            <div>
              <div className="agent-name">{agent.name}</div>
              <div className="agent-role">{agent.role}</div>
            </div>
            <span className={`pill ${state.tone}`}>{state.label}</span>
          </div>
          <div className="agent-meta">
            <span>{step?.toolName ?? "No tool call yet"}</span>
            <span className="mono">{latency !== null ? `${latency}ms` : "—"}</span>
          </div>
          <div className="agent-trace">
            {step ? shortHash(step.hash, 10, 6) : "waiting for a step"}
          </div>
          {agentDetail(agent.key, step) ? (
            <div className="agent-detail">{agentDetail(agent.key, step)}</div>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <div className="workspace-shell">
      <header className="workspace-head">
        <div>
          <div className="meta muted">Ask Vawch · Mission Control</div>
          <h1 className="app-title">Workspace</h1>
          <div className="soft" style={{ fontSize: 12, marginTop: 4 }}>
            Ask on the left. The crew works on the right. Every step is hashed.
          </div>
        </div>
        <div className="app-actions">
          <Link href="/mission-control" className="btn secondary sm">
            All runs
          </Link>
          <Link href="/invoices/new" className="btn primary sm">
            New invoice
          </Link>
        </div>
      </header>

      <div className="workspace-tabs" role="tablist" aria-label="Workspace panes">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "chat"}
          className={tab === "chat" ? "on" : ""}
          onClick={() => setTab("chat")}
        >
          Ask Vawch
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "agents"}
          className={tab === "agents" ? "on" : ""}
          onClick={() => setTab("agents")}
        >
          Mission Control
        </button>
      </div>

      <div className="workspace-grid">
        <section
          className="card workspace-pane"
          data-mobile-hidden={tab !== "chat"}
          aria-label="Ask Vawch chat"
        >
          <div className="workspace-pane-head">
            <div>
              <div className="workspace-pane-title">Ask Vawch</div>
              <div className="workspace-pane-sub">The crew is on the right</div>
            </div>
            <span className="pill sage">
              <span className="dot" />
              Demo
            </span>
          </div>

          <div className="workspace-messages" ref={messagesRef} data-lenis-prevent>
            {messages.map((message, index) => (
              <div className={`workspace-message ${message.role}`} key={`${message.role}-${index}`}>
                <div>{message.text}</div>
                {message.tool ? (
                  <div className="workspace-message-tool">
                    Tool: {message.tool.replaceAll("_", " ")}
                  </div>
                ) : null}
              </div>
            ))}
            {sending ? <div className="workspace-message system">The crew is thinking…</div> : null}
          </div>

          <div className="workspace-quick">
            {QUICK.map((prompt) => (
              <button
                type="button"
                key={prompt}
                onClick={() => void sendText(prompt)}
                disabled={sending}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="workspace-compose">
            {error ? (
              <div className="error-box" style={{ marginBottom: 8 }}>
                {error}
              </div>
            ) : null}
            <div className="chat-bar">
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.csv,.txt,text/plain,application/pdf"
                aria-label="Attach an invoice"
                style={{ display: "none" }}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void attachInvoice(file);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                className="chat-attach"
                onClick={() => fileRef.current?.click()}
                disabled={attaching}
                aria-label="Attach an invoice"
                title="Attach an invoice"
              >
                <PaperclipIcon size={15} />
              </button>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void sendText(input);
                  }
                }}
                placeholder="Ask about an invoice, a payment or the close"
                aria-label="Ask Vawch"
              />
              <button
                type="button"
                className="btn primary sm"
                style={{ padding: "8px 14px" }}
                onClick={() => void sendText(input)}
                disabled={sending || !input.trim()}
              >
                <SendIcon size={14} />
                Send
              </button>
            </div>
            <div className="workspace-compose-note">
              The agent can query, explain, stage, ingest a file and record a goods receipt. It
              cannot execute a payment.
            </div>
          </div>
        </section>

        <section
          className="card workspace-pane"
          data-mobile-hidden={tab !== "agents"}
          aria-label="Mission Control agent graph"
        >
          <div className="workspace-run-head">
            <div>
              <div className="workspace-pane-title">Mission Control</div>
              <div className="workspace-pane-sub">
                {run
                  ? `${run.task}${runInvoice ? ` · ${runInvoice.invoiceNumber}` : ""} · ${steps.length} steps · ${duration}`
                  : "No run yet. Pick an invoice and run the crew."}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {run ? <StatusPill status={run.status} /> : null}
              {run &&
              ["QUEUED", "RUNNING", "WAITING_FOR_APPROVAL", "WAITING_FOR_REVIEW"].includes(
                run.status,
              ) ? (
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => void stopRun()}
                  disabled={stopping}
                >
                  <StopIcon size={13} />
                  {stopping ? "Stopping…" : "Stop"}
                </button>
              ) : null}
            </div>
          </div>

          {waiting && intentId ? (
            <div className="approval-banner">
              <LockIcon size={15} />
              <div>
                <strong>The graph is paused.</strong> A person needs to sign the EIP-712 intent.
              </div>
              <Link href={`/approvals/${intentId}`} className="btn clay sm">
                Review and approve
              </Link>
            </div>
          ) : null}

          <div className="workspace-controls">
            <span className="workspace-control-label">Run on</span>
            <select
              value={selectedInvoice}
              onChange={(event) => setSelectedInvoice(event.target.value)}
              aria-label="Invoice to run"
            >
              {invoices.length === 0 ? <option value="">No invoices</option> : null}
              {invoices.map((invoice) => (
                <option value={invoice.id} key={invoice.id}>
                  {invoice.invoiceNumber} · {invoice.vendor} · {amount(invoice.amount)} tUSD8
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn primary sm"
              onClick={() => void startRun("full_loop", selectedInvoice)}
              disabled={!selectedInvoice || starting}
            >
              {starting ? "Starting…" : "Run the crew"}
            </button>
          </div>

          {batchPlan ? (
            <div className="batch-plan">
              <div className="batch-plan-head">
                <div>
                  <div className="meta muted">Batch plan</div>
                  <div className="batch-plan-summary">{batchPlan.summary}</div>
                </div>
                <span className={`pill ${batchPlan.staged.length ? "sage" : "neutral"}`}>
                  {batchPlan.staged.length} staged
                </span>
              </div>
              <div className="batch-plan-list">
                {batchRows.map((row) => (
                  <div className="batch-plan-row" key={`${row.kind}-${row.invoiceId}`}>
                    <span
                      className={`pill ${
                        row.kind === "staged" ? "sage" : row.kind === "held" ? "honey" : "neutral"
                      }`}
                    >
                      {row.kind === "staged" ? "Staged" : row.kind === "held" ? "Held" : "Already"}
                    </span>
                    <span className="grow">
                      {row.invoiceNumber}
                      {row.vendor ? ` · ${row.vendor}` : ""}
                    </span>
                    <span className="mono">
                      {row.kind === "held" ? row.reason : amount(row.amount)}
                    </span>
                  </div>
                ))}
                {batchPlan.staged.length + batchPlan.held.length + batchPlan.alreadyStaged.length >
                batchRows.length ? (
                  <div className="batch-plan-row">
                    <span className="mono" style={{ color: "var(--muted)" }}>
                      +
                      {batchPlan.staged.length +
                        batchPlan.held.length +
                        batchPlan.alreadyStaged.length -
                        batchRows.length}{" "}
                      more
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="agent-timeline" data-lenis-prevent>
            <div className="agent-row">
              <div className="agent-rail">
                <span className="agent-dot">
                  <Sticker name="orchestrator" size={26} />
                </span>
                <span className="agent-line" />
              </div>
              <div className={`agent-card ${orchestratorState.card}`}>
                <div className="agent-card-head">
                  <div>
                    <div className="agent-name">Orchestrator</div>
                    <div className="agent-role">
                      Runs the bounded sequence and pauses for approval.
                    </div>
                  </div>
                  <span className={`pill ${orchestratorState.tone}`}>
                    {orchestratorState.label}
                  </span>
                </div>
                <div className="agent-meta">
                  <span>{run?.task ?? "waiting for a task"}</span>
                  <span className="mono">{run ? shortHash(run.id, 8, 6) : "—"}</span>
                </div>
              </div>
            </div>

            {AGENTS.slice(0, 3).map(renderAgent)}

            {hasException ? (
              <div className="agent-row">
                <div className="agent-rail">
                  <span className="agent-dot">
                    <Sticker name="chaser" size={28} />
                  </span>
                  <span className="agent-line" />
                </div>
                <div className="agent-card chaser-node blocked">
                  <div className="agent-card-head">
                    <div>
                      <div className="agent-name">Chaser</div>
                      <div className="agent-role">
                        Exception queue. The run loops back to a person.
                      </div>
                    </div>
                    <span className="pill clay">Loop {chaserLoop}</span>
                  </div>
                  <div className="agent-role" style={{ marginTop: 6 }}>
                    {exceptionReason}
                  </div>
                  <div className="agent-meta">
                    <span>Needs a person</span>
                    {run &&
                    ["QUEUED", "RUNNING", "WAITING_FOR_APPROVAL", "WAITING_FOR_REVIEW"].includes(
                      run.status,
                    ) ? (
                      <button
                        type="button"
                        className="agent-stop"
                        onClick={() => void stopRun()}
                        disabled={stopping}
                      >
                        Stop run
                      </button>
                    ) : runInvoiceId ? (
                      <Link href={`/invoices/${runInvoiceId}`} className="agent-stop">
                        Review the exception
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            {AGENTS.slice(3).map(renderAgent)}

            <div className="agent-row">
              <div className="agent-rail">
                <span className="agent-dot approval-dot">
                  <LockIcon size={15} />
                </span>
              </div>
              <div className={`agent-card approval-node ${waiting ? "waiting" : ""}`}>
                <div className="agent-card-head">
                  <div>
                    <div className="agent-name">Human approval</div>
                    <div className="agent-role">
                      {autopilot
                        ? "Autopilot executed inside policy. No human signature needed."
                        : waiting
                          ? "The graph is paused here. A person signs the EIP-712 intent."
                          : "The next stop for a payment above the autopilot cap."}
                    </div>
                  </div>
                  <span className="pill honey">{autopilot ? "Autopilot" : "2-of-2"}</span>
                </div>
                <div className="agent-meta">
                  <span className="mono">
                    {intentId ? shortHash(intentId, 10, 6) : "No intent yet"}
                  </span>
                  <span>{autopilot ? "Policy" : waiting ? "Paused" : "Idle"}</span>
                </div>
                {intentId && !autopilot ? (
                  <Link href={`/approvals/${intentId}`} className="btn clay sm">
                    Review and approve
                  </Link>
                ) : null}
              </div>
            </div>

            <details className="trace">
              <summary>Full trace · {steps.length} steps</summary>
              <div className="trace-list">
                {steps.length === 0 ? (
                  <div className="agent-role">No steps yet.</div>
                ) : (
                  steps.map((step) => (
                    <div className="trace-row" key={step.id}>
                      <span className="mono">{step.stepIndex.toString().padStart(2, "0")}</span>
                      <span style={{ flex: 1 }}>
                        {step.agent} · {step.status}
                        {step.toolName ? ` · ${step.toolName}` : ""}
                      </span>
                      <span className="mono">{shortHash(step.hash, 6, 4)}</span>
                    </div>
                  ))
                )}
              </div>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
