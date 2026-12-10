import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatBox } from "@/components/ChatBox";
import { RunLive } from "@/components/RunLive";
import { Sticker, type StickerName } from "@/components/Sticker";
import { StatusPill } from "@/components/StatusPill";
import { api, ApiError } from "@/lib/api";
import { dateTimeLabel, shortHash } from "@/lib/format";
import type { AgentRun, AgentStep } from "@/lib/types";

export const dynamic = "force-dynamic";

type NodeDef = {
  key: string;
  name: string;
  color: "clay" | "cream" | "sage" | "blue" | "honey" | "lav";
  sticker: StickerName;
  role: string;
  top: number;
  width: number;
  left?: string | number;
  right?: number;
  transform?: string;
  muted?: boolean;
};

const NODES: NodeDef[] = [
  {
    key: "orchestrator",
    name: "Orchestrator",
    color: "clay",
    sticker: "orchestrator",
    role: "run.started",
    top: 44,
    left: "50%",
    width: 196,
    transform: "translateX(-50%)",
  },
  {
    key: "clerk",
    name: "Clerk",
    color: "cream",
    sticker: "clerk",
    role: "read the invoice",
    top: 232,
    left: 44,
    width: 214,
  },
  {
    key: "scout",
    name: "Scout",
    color: "sage",
    sticker: "scout",
    role: "verify vendor",
    top: 232,
    left: "50%",
    width: 204,
    transform: "translateX(-50%)",
  },
  {
    key: "auditor",
    name: "Auditor",
    color: "blue",
    sticker: "auditor",
    role: "check policy",
    top: 232,
    right: 44,
    width: 204,
  },
  {
    key: "treasurer",
    name: "Treasurer",
    color: "honey",
    sticker: "treasurer",
    role: "stage intent",
    top: 376,
    left: "50%",
    width: 238,
    transform: "translateX(-50%)",
  },
  {
    key: "closer",
    name: "Closer",
    color: "lav",
    sticker: "closer",
    role: "idle · close period only",
    top: 560,
    left: "50%",
    width: 214,
    transform: "translateX(-50%)",
    muted: true,
  },
];

function lastStep(steps: AgentStep[], agent: string) {
  return [...steps].reverse().find((step) => step.agent === agent);
}

function nodeLabel(step: AgentStep | undefined, fallback: string) {
  if (!step) return fallback;
  if (step.toolName) return step.toolName;
  return step.status.replaceAll("_", " ").replaceAll(".", " · ");
}

export default async function RunPage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  let run: AgentRun;
  try {
    const data = await api.run(runId);
    run = data.run;
  } catch (caught) {
    if (caught instanceof ApiError && caught.status === 404) notFound();
    throw caught;
  }

  const steps = run.steps ?? [];
  const duration =
    run.startedAt && run.finishedAt
      ? `${(
          (new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime()) /
          1000
        ).toFixed(2)}s`
      : "—";
  const output = run.output as {
    decision?: string;
    executionMode?: string;
    intentId?: string;
  } | null;
  const waiting = run.status === "WAITING_FOR_APPROVAL";

  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Agent run · {run.task}</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 8,
              flexWrap: "wrap",
            }}
          >
            <h1 className="app-title">Mission Control</h1>
            <RunLive runId={run.id} initialStatus={run.status} />
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
            {dateTimeLabel(run.createdAt)} · {duration} · {steps.length} steps · 5 agents
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href="/mission-control" className="btn secondary sm">
            All runs
          </Link>
          <Link href="/desk" className="btn primary sm">
            Back to desk
          </Link>
        </div>
      </header>

      <div className="body-pad" style={{ flexDirection: "row", gap: 16, flexWrap: "wrap" }}>
        <div className="card graph" style={{ flex: "1.7 1 560px", minWidth: 0 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(70% 60% at 50% 34%, rgba(109,134,255,.05), transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <div
            className="graph-line solid"
            style={{ left: "50%", top: 104, height: 76, width: 1 }}
          />
          <div className="graph-line" style={{ left: 151, right: 146, top: 180, height: 1 }} />
          <div className="graph-line" style={{ left: 151, top: 180, height: 52, width: 1 }} />
          <div className="graph-line" style={{ left: "50%", top: 180, height: 52, width: 1 }} />
          <div className="graph-line" style={{ right: 146, top: 180, height: 52, width: 1 }} />
          <div
            className="graph-line warn"
            style={{ left: "50%", top: 318, height: 58, width: 1 }}
          />
          <div className="graph-line dashed" style={{ left: "50%", top: 464, height: 96 }} />

          {NODES.map((node) => {
            const step = lastStep(steps, node.key);
            const isWaiting = waiting && node.key === "treasurer";
            const style: CSSProperties = {
              position: "absolute",
              top: node.top,
              width: node.width,
              ...(node.left !== undefined ? { left: node.left } : {}),
              ...(node.right !== undefined ? { right: node.right } : {}),
              ...(node.transform ? { transform: node.transform } : {}),
              ...(node.muted ? { opacity: 0.72, borderStyle: "dashed" } : {}),
              ...(isWaiting ? { borderColor: "rgba(232,196,122,.32)" } : {}),
            };
            return (
              <div className="graph-node" style={style} key={node.key}>
                <div className="head">
                  <Sticker name={node.sticker} size={40} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="name">{node.name}</div>
                    <div className="role">{node.role}</div>
                  </div>
                  {isWaiting ? (
                    <span className="pill honey" style={{ padding: "2px 7px", fontSize: 8 }}>
                      2-of-2
                    </span>
                  ) : null}
                </div>
                <div className="foot">
                  <span style={{ color: step ? "var(--sage)" : "var(--muted)" }}>
                    {nodeLabel(step, node.muted ? "idle" : "waiting")}
                  </span>
                  <span className="mono muted">
                    {step?.latencyMs ? `${step.latencyMs}ms` : step ? "hashed" : "—"}
                  </span>
                </div>
              </div>
            );
          })}

          <div className="graph-summary">
            <div className="panel" style={{ padding: "10px 14px" }}>
              <div className="meta muted" style={{ fontSize: 9 }}>
                Decision
              </div>
              <div style={{ fontSize: 13, color: "var(--sage)", marginTop: 3 }}>
                {output?.decision ?? "—"}
              </div>
            </div>
            <div className="panel" style={{ padding: "10px 14px" }}>
              <div className="meta muted" style={{ fontSize: 9 }}>
                Steps
              </div>
              <div style={{ fontSize: 13, marginTop: 3 }}>{steps.length} · hashed</div>
            </div>
            <div className="panel" style={{ padding: "10px 14px" }}>
              <div className="meta muted" style={{ fontSize: 9 }}>
                Latency
              </div>
              <div style={{ fontSize: 13, marginTop: 3 }}>{duration}</div>
            </div>
            <div
              className="panel"
              style={{
                padding: "10px 14px",
                background: "rgba(232,196,122,.08)",
                borderColor: "rgba(232,196,122,.22)",
              }}
            >
              <div className="meta" style={{ fontSize: 9, color: "var(--honey)" }}>
                Route
              </div>
              <div style={{ fontSize: 13, color: "var(--honey)", marginTop: 3 }}>
                {output?.executionMode ?? (waiting ? "human" : "—")}
              </div>
            </div>
          </div>

          <div className="graph-chat">
            <ChatBox />
          </div>
        </div>

        <div
          className="card"
          style={{
            flex: "1 1 360px",
            width: 392,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 18px",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600 }}>Event log</div>
            <span className="mono muted" style={{ fontSize: 10 }}>
              {steps.length} steps · hashed
            </span>
          </div>

          <div style={{ padding: "6px 18px 14px", flex: 1, overflow: "auto", maxHeight: 640 }}>
            {steps.length === 0 ? (
              <div className="empty">No steps recorded yet.</div>
            ) : (
              steps.map((step) => (
                <div className="event-row" key={step.id}>
                  <span className="event-time">{step.stepIndex.toString().padStart(2, "0")}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="event-name">
                      {step.agent} · {step.status}
                    </div>
                    <div className="event-detail">
                      {step.toolName ? `${step.toolName} · ` : ""}
                      {shortHash(step.hash, 8, 6)}
                    </div>
                  </div>
                  {step.latencyMs ? (
                    <span className="mono muted" style={{ fontSize: 9 }}>
                      {step.latencyMs}ms
                    </span>
                  ) : null}
                </div>
              ))
            )}
          </div>

          <div style={{ padding: "14px 18px", borderTop: "1px solid var(--line)" }}>
            <div className="meta muted" style={{ fontSize: 9, marginBottom: 4 }}>
              Run output
            </div>
            <div className="kv" style={{ padding: "6px 0" }}>
              <span className="k">Status</span>
              <span className="v">
                <StatusPill status={run.status} />
              </span>
            </div>
            <div className="kv" style={{ padding: "6px 0" }}>
              <span className="k">Decision</span>
              <span className="v" style={{ color: "var(--sage)" }}>
                {output?.decision ?? "—"}
              </span>
            </div>
            <div className="kv" style={{ padding: "6px 0" }}>
              <span className="k">Intent</span>
              <span className="v mono" style={{ fontSize: 10 }}>
                {output?.intentId ? shortHash(output.intentId, 8, 6) : "—"}
              </span>
            </div>
            <div className="kv" style={{ padding: "6px 0" }}>
              <span className="k">Run</span>
              <span className="v mono" style={{ fontSize: 10 }}>
                {shortHash(run.id, 8, 6)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
