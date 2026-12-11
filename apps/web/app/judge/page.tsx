import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { Sticker } from "@/components/Sticker";

const STEPS = [
  {
    n: "01",
    title: "Enter your name, skip the wallet",
    where: "/demo",
    cta: "Start demo",
    sticker: "clerk" as const,
    doThis:
      "Open the demo link and enter your name. The session signs itself with an httpOnly cookie and reads your browser timezone for the desk greeting.",
    why: "You test the real product loop with zero wallet friction, faucet hunting, or network switching.",
  },
  {
    n: "02",
    title: "Read the AP desk and open the current invoice",
    where: "/demo/invoice",
    cta: "Open invoice",
    sticker: "scout" as const,
    doThis:
      "Check the stat row, the invoice inbox, the Proof of Close card, and the eight-agent crew. Open the staged invoice to inspect the Why card, extraction receipt, policy checks, and EIP-712 route.",
    why: "The document is only a claim. The Why card combines policy, duplicate scan, and persistent vendor history so a reviewer sees why it is payable and why the payee never comes from invoice text.",
  },
  {
    n: "03",
    title: "Run the batch review and the eight-agent crew",
    where: "/workspace",
    cta: "Open workspace",
    sticker: "orchestrator" as const,
    doThis:
      "In Ask Vawch on the left, click Review the inbox. Watch Mission Control stage clean invoices and hold duplicates with reasons. Then click the paperclip to attach a PDF/CSV/TXT invoice, or click Record a goods receipt for PO-1043, or select an invoice and click Run the crew.",
    why: "Every chat reply shows the bounded tool it picked. Duplicates loop to the Chaser; payable invoices above the cap pause at the locked human approval node. The AI never holds an execution key.",
  },
  {
    n: "04",
    title: "Approve the 2-of-2 payment on QDay Aevum",
    where: "/demo/approval",
    cta: "Open approval",
    sticker: "treasurer" as const,
    doThis:
      "Click Review and approve from the paused graph (or open the approval link directly). Review the amount, vendor payout, policy hash, and signatures, then click Approve payment.",
    why: "The vault executes real testnet tUSD8 on chain 44005. After confirmation, the demo treasury automatically recycles the amount back to the vault and offers Run the demo again so the next judge can repeat it.",
  },
  {
    n: "05",
    title: "Verify the Proof of Close and fail-closed tamper test",
    where: "/close",
    cta: "Open close",
    sticker: "closer" as const,
    doThis:
      "Click Verify record to recompute the canonical JSON leaf and fold the six Merkle siblings against the on-chain CloseRegistry anchor. Then click Tamper test to flip one bit.",
    why: "Changing a single invoice, approval, payment, or ledger row changes the root and fails closed against the anchored contract.",
  },
  {
    n: "06",
    title: "Optional: check ERC-8004 agent #1878 or connect your own wallet",
    where: "/registry",
    cta: "Open registry",
    sticker: "auditor" as const,
    doThis:
      "Open the Agent registry to read Vawch's live ERC-8004 registration (#1878) directly from QDay Aevum, or open Wallet to connect MetaMask/Rabby and get an isolated workspace keyed to your address.",
    why: "Your connected wallet acts as an on-chain approver signing EIP-712 intents while the shared demo data stays untouched.",
  },
];

export default function JudgePage() {
  return (
    <main className="start-page" style={{ alignItems: "flex-start", paddingTop: 48, paddingBottom: 72 }}>
      <div className="start-cloud" aria-hidden="true" />
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 920, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 28,
            flexWrap: "wrap",
          }}
        >
          <Link href="/" className="start-brand" style={{ marginBottom: 0 }}>
            <BrandMark size={40} />
            <span>Vawch</span>
          </Link>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/demo" className="btn invert sm">
              Open the demo
            </Link>
            <Link href="/workspace" className="btn invert-ghost sm">
              Open workspace
            </Link>
          </div>
        </div>

        <div className="card" style={{ padding: "28px 28px 24px", marginBottom: 20 }}>
          <div className="meta eyebrow" style={{ marginBottom: 10 }}>
            <span className="dot" />
            Judge walkthrough · QDay Aevum Builder Challenge #1
          </div>
          <h1 className="start-title" style={{ marginBottom: 10 }}>
            Five minutes from invoice to Proof of Close.
          </h1>
          <p className="soft" style={{ fontSize: 15, lineHeight: 1.6, margin: 0, maxWidth: 720 }}>
            No wallet, faucet, or network switch is required for the core path. Every payment hash,
            Merkle close anchor, and ERC-8004 registry read is live on QDay Aevum testnet (chain
            44005).
          </p>
        </div>

        <div className="stack" style={{ gap: 14 }}>
          {STEPS.map((step) => (
            <section
              key={step.n}
              className="card"
              style={{
                padding: "20px 22px",
                display: "flex",
                flexWrap: "wrap",
                gap: 18,
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "none" }}>
                <span className="mono" style={{ fontSize: 12, color: "var(--clay)" }}>
                  {step.n}
                </span>
                <Sticker name={step.sticker} size={46} />
              </div>

              <div style={{ flex: "1 1 360px", minWidth: 0 }}>
                <h2 style={{ fontSize: 17, fontWeight: 600, margin: "0 0 6px" }}>{step.title}</h2>
                <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: "0 0 8px", color: "var(--ink-soft)" }}>
                  {step.doThis}
                </p>
                <div style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--muted)" }}>
                  <span style={{ color: "var(--sage)", fontWeight: 500 }}>Why it matters: </span>
                  {step.why}
                </div>
              </div>

              <div style={{ flex: "none" }}>
                <Link href={step.where} className="btn secondary sm">
                  {step.cta}
                </Link>
              </div>
            </section>
          ))}
        </div>

        <div
          className="card"
          style={{
            padding: "18px 22px",
            marginTop: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
            Testnet only · Vault{" "}
            <span className="mono" style={{ fontSize: 12 }}>
              0xCE3E…c4AC
            </span>{" "}
            · ERC-8004 agent{" "}
            <span className="mono" style={{ fontSize: 12 }}>
              #1878
            </span>{" "}
            · Full written guide in{" "}
            <span className="mono" style={{ fontSize: 12 }}>
              docs/JUDGE_GUIDE.md
            </span>
          </div>
          <Link href="/demo" className="btn primary sm">
            Start at Desk →
          </Link>
        </div>
      </div>
    </main>
  );
}
