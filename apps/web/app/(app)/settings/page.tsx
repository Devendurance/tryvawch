import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Sticker } from "@/components/Sticker";
import { StatusPill } from "@/components/StatusPill";
import { api } from "@/lib/api";
import { amount, dateLabel, shortHash } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { ApprovalPolicy, PaymentIntent, Vendor, Workspace } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSession();
  const walletMode = session?.mode === "wallet";
  let workspace: Workspace | null = null;
  let policy: ApprovalPolicy | null = null;
  let vendors: Vendor[] = [];
  let intents: PaymentIntent[] = [];
  let error: string | null = null;

  try {
    const [me, vendorData, intentData, policyData] = await Promise.all([
      api.me(),
      api.vendors(),
      api.intents(),
      api.policy(),
    ]);
    workspace = me.workspace;
    vendors = vendorData.vendors;
    intents = intentData.intents;
    policy = policyData.policy;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Could not load settings.";
  }

  const policyVersion = policy?.versionHash ?? intents[0]?.policyVersion;

  return (
    <>
      <header className="app-head">
        <div>
          <div className="meta muted">Workspace · {walletMode ? "wallet" : "demo"}</div>
          <h1 className="app-title">Settings</h1>
          <div className="soft" style={{ fontSize: 12, marginTop: 4 }}>
            {workspace?.name ?? "Vawch Demo"} · {workspace?.slug ?? "demo"}
          </div>
        </div>
        <div className="app-actions">
          <ThemeToggle />
          <Link href="/desk" className="btn secondary sm">
            Back to desk
          </Link>
        </div>
      </header>

      <div className="body-pad">
        {error ? <div className="error-box">{error}</div> : null}

        <div className="split wide">
          <div className="stack">
            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Policy</div>
              <div className="kv">
                <span className="k">Autopilot</span>
                <span className="v" style={{ color: "var(--sage)" }}>
                  {workspace?.autopilotEnabled ? "On" : "Off"}
                </span>
              </div>
              <div className="kv">
                <span className="k">Autopilot cap</span>
                <span className="v">{amount(policy?.autopilotCap ?? "0")} tUSD8</span>
              </div>
              <div className="kv">
                <span className="k">Approvals above</span>
                <span className="v">
                  {amount(policy?.approvalThreshold1 ?? "0")} tUSD8 ·{" "}
                  {policy?.requiredApprovals ?? 2} signers
                </span>
              </div>
              <div className="kv">
                <span className="k">Vendor address cool-off</span>
                <span className="v">48 hours</span>
              </div>
              <div className="kv">
                <span className="k">Duplicate window</span>
                <span className="v">90 days</span>
              </div>
              <div className="kv">
                <span className="k">Policy version</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  {policyVersion ? shortHash(policyVersion, 10, 6) : "—"}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 10 }}>
                Policy is evaluated again at staging. Changing it invalidates old intents.
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 10,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>Vendors</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="meta muted">{vendors.length} vendors</span>
                  <Link href="/vendors/new" className="btn secondary sm">
                    Add
                  </Link>
                </div>
              </div>
              {vendors.length === 0 ? (
                <div className="empty">
                  <Sticker name="lockbox" size={84} />
                  No vendors yet.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Vendor</th>
                        <th className="col-vendor">Payout</th>
                        <th>Status</th>
                        <th>Verified</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vendors.map((vendor) => (
                        <tr key={vendor.id}>
                          <td className="inv">
                            {vendor.name}
                            <div className="sub">{vendor.legalName ?? "—"}</div>
                          </td>
                          <td className="col-vendor mono" style={{ fontSize: 10 }}>
                            {shortHash(vendor.payoutAddress)}
                          </td>
                          <td>
                            <StatusPill status={vendor.status} />
                          </td>
                          <td style={{ fontSize: 11 }}>
                            {vendor.verifiedAt ? dateLabel(vendor.verifiedAt) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="stack">
            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Contracts</div>
              <div className="kv">
                <span className="k">Chain</span>
                <span className="v">QDay Aevum · 44005</span>
              </div>
              <div className="kv">
                <span className="k">Vault</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC
                </span>
              </div>
              <div className="kv">
                <span className="k">Close registry</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  0x6e7B14707804f5EACf25050ED9beF5feE171c222
                </span>
              </div>
              <div className="kv">
                <span className="k">Vendor registry</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF
                </span>
              </div>
              <div className="kv">
                <span className="k">tUSD8</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  0x456569838f1d43009A91ebA4263147Afd7233483
                </span>
              </div>
              <a
                className="btn secondary sm"
                style={{ width: "100%", marginTop: 12 }}
                href="https://explorer-test.qday.info"
                target="_blank"
                rel="noreferrer"
              >
                Open the explorer ↗
              </a>
              <Link
                href="/registry"
                className="btn secondary sm"
                style={{ width: "100%", marginTop: 8 }}
              >
                Read the ERC-8004 registry
              </Link>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
                {walletMode ? "Wallet session" : "Demo session"}
              </div>
              <div style={{ fontSize: 11, lineHeight: "17px", color: "var(--soft)" }}>
                {walletMode
                  ? "This workspace is keyed to your connected wallet. Invoices, vendors, runs and payments are separate from the judge demo."
                  : "The judge path uses a signed demo cookie and a server-side API key. No wallet, no faucet, no network switch."}
              </div>
              <div className="hair" style={{ margin: "12px 0" }} />
              <div className="kv">
                <span className="k">Session</span>
                <span className="v">8 hours</span>
              </div>
              <div className="kv">
                <span className="k">Mode</span>
                <span className="v">{walletMode ? "Wallet workspace" : "Demo"}</span>
              </div>
              {walletMode ? (
                <div className="kv">
                  <span className="k">Wallet</span>
                  <span className="v mono" style={{ fontSize: 10 }}>
                    {shortHash(session?.walletAddress ?? "")}
                  </span>
                </div>
              ) : null}
              <div className="kv">
                <span className="k">Role</span>
                <span className="v">Controller</span>
              </div>
              <div className="kv">
                <span className="k">Inbound email</span>
                <span className="v mono" style={{ fontSize: 10 }}>
                  ap@vawch.endyos.xyz
                </span>
              </div>
              <div className="kv">
                <span className="k">Scheduled</span>
                <span className="v">
                  {intents.filter((i) => !i.txHash).length} intent
                  {intents.filter((i) => !i.txHash).length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="kv">
                <span className="k">Settled</span>
                <span className="v">
                  {intents.filter((i) => i.txHash).length} intent
                  {intents.filter((i) => i.txHash).length === 1 ? "" : "s"}
                </span>
              </div>
              <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 10 }}>
                Total settled{" "}
                {amount(
                  intents.filter((i) => i.txHash).reduce((sum, i) => sum + Number(i.amount), 0),
                )}{" "}
                tUSD8
              </div>
              <Link
                href="/wallet"
                className="btn secondary sm"
                style={{ width: "100%", marginTop: 12 }}
              >
                {walletMode ? "Manage wallet" : "Connect a wallet"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
