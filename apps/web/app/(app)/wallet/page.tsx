import Link from "next/link";
import { ChevronLeftIcon } from "@/components/Icons";
import { WalletPanel } from "@/components/WalletPanel";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function WalletPage() {
  const session = await getSession();
  const mode = session?.mode ?? "demo";
  const name = session?.name ?? "there";

  return (
    <>
      <header className="app-head" style={{ paddingBottom: 16 }}>
        <div>
          <div className="meta muted">Account · wallet</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
            <Link href="/desk" className="icon-btn" aria-label="Back to desk">
              <ChevronLeftIcon size={16} />
            </Link>
            <h1 className="app-title" style={{ margin: 0 }}>
              Wallet
            </h1>
          </div>
          <div className="soft" style={{ fontSize: 12, marginTop: 6 }}>
            {mode === "wallet"
              ? "Your wallet workspace is active."
              : "Connect a wallet to open a workspace of your own."}
          </div>
        </div>
        <Link href="/settings" className="btn secondary sm">
          Settings
        </Link>
      </header>

      <div className="body-pad">
        <div
          style={{
            maxWidth: 720,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <WalletPanel mode={mode} walletAddress={session?.walletAddress} name={name} />
          <div className="card" style={{ padding: "18px 20px" }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>What changes</div>
            <div className="kv">
              <span className="k">Demo mode</span>
              <span className="v">Shared example invoices and the 35-leaf close.</span>
            </div>
            <div className="kv">
              <span className="k">Wallet mode</span>
              <span className="v">A fresh workspace keyed to your address.</span>
            </div>
            <div className="kv">
              <span className="k">Approvals</span>
              <span className="v">Your wallet signs the EIP-712 intent.</span>
            </div>
            <div className="kv">
              <span className="k">Execution</span>
              <span className="v">You plus one demo approver complete the 2-of-2.</span>
            </div>
            <div style={{ fontSize: 11, lineHeight: "17px", color: "var(--muted)", marginTop: 10 }}>
              Testnet only. Connecting adds this address to the test vault approvers so the 2-of-2
              can execute. Disconnecting returns you to the demo.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
