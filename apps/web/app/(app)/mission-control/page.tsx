import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { Sticker } from "@/components/Sticker";
import { StatusPill } from "@/components/StatusPill";
import { api } from "@/lib/api";
import { dateTimeLabel, shortHash } from "@/lib/format";
import type { AgentRun } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MissionControlPage() {
  let runs: AgentRun[] = [];
  let error: string | null = null;

  try {
    const data = await api.runs();
    runs = data.runs;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Could not load agent runs.";
  }

  const latest = runs[0];

  return (
    <>
      <header className="app-head">
        <div>
          <div className="meta muted">Agent runs · ingest, reconcile, close</div>
          <div className="app-title">Mission Control</div>
          <div className="soft" style={{ fontSize: 12, marginTop: 4 }}>
            {runs.length} run{runs.length === 1 ? "" : "s"} · every step is hashed
          </div>
        </div>
        <div className="app-actions">
          {latest ? (
            <Link href={`/mission-control/${latest.id}`} className="btn primary sm">
              Open latest run
            </Link>
          ) : null}
        </div>
      </header>

      <div className="body-pad">
        {error ? <div className="error-box">{error}</div> : null}

        <div className="split wide">
          <div className="card" style={{ padding: "20px 22px" }}>
            <div
              style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em", marginBottom: 12 }}
            >
              Runs
            </div>
            {runs.length === 0 ? (
              <div className="empty">
                <Sticker name="paper-plane" size={84} />
                No runs yet. Ask the crew to explain an invoice or reconcile.
              </div>
            ) : (
              runs.map((run) => {
                const output = run.output as { decision?: string; executionMode?: string } | null;
                return (
                  <Link
                    key={run.id}
                    href={`/mission-control/${run.id}`}
                    style={{
                      display: "block",
                      padding: "14px 0",
                      borderBottom: "1px solid var(--line)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{run.task}</div>
                      <StatusPill status={run.status} />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: 16,
                        marginTop: 6,
                        fontSize: 11,
                        color: "var(--muted)",
                        flexWrap: "wrap",
                      }}
                    >
                      <span>{dateTimeLabel(run.createdAt)}</span>
                      <span>{run.steps?.length ?? 0} steps</span>
                      {output?.decision ? <span>decision {output.decision}</span> : null}
                      {output?.executionMode ? <span>{output.executionMode}</span> : null}
                    </div>
                  </Link>
                );
              })
            )}
          </div>

          <div className="stack">
            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <Mascot color="clay" width={34} height={40} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>The crew</div>
                  <div style={{ fontSize: 10, color: "var(--muted)" }}>
                    5 agents · 1 orchestrator
                  </div>
                </div>
              </div>
              <div className="kv">
                <span className="k">Clerk</span>
                <span className="v">reads the invoice</span>
              </div>
              <div className="kv">
                <span className="k">Scout</span>
                <span className="v">vendor and duplicate</span>
              </div>
              <div className="kv">
                <span className="k">Auditor</span>
                <span className="v">policy and PO</span>
              </div>
              <div className="kv">
                <span className="k">Treasurer</span>
                <span className="v">intent and approvals</span>
              </div>
              <div className="kv">
                <span className="k">Closer</span>
                <span className="v">Merkle tree and anchor</span>
              </div>
            </div>

            {latest ? (
              <div className="card" style={{ padding: "18px 20px" }}>
                <div className="meta muted">Latest run</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginTop: 6 }}>{latest.task}</div>
                <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginTop: 4 }}>
                  {shortHash(latest.id, 10, 6)}
                </div>
                <div className="hair" style={{ margin: "12px 0" }} />
                <div className="kv">
                  <span className="k">Status</span>
                  <span className="v">{latest.status}</span>
                </div>
                <div className="kv">
                  <span className="k">Started</span>
                  <span className="v">{dateTimeLabel(latest.startedAt)}</span>
                </div>
                <Link
                  href={`/mission-control/${latest.id}`}
                  className="btn secondary sm"
                  style={{ width: "100%", marginTop: 12 }}
                >
                  Open the graph
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
