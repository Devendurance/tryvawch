import Link from "next/link";
import { Brand } from "@/components/Brand";
import { Mascot } from "@/components/Mascot";
import { Sticker } from "@/components/Sticker";
import { ThemeToggle } from "@/components/ThemeToggle";

const CREW = [
  { color: "cream", left: 14, width: 116, height: 140, rotate: -5 },
  { color: "sage", left: 140, width: 104, height: 118, rotate: 4 },
  { color: "blue", left: 256, width: 126, height: 164, rotate: -3 },
  { color: "honey", left: 394, width: 112, height: 132, rotate: 6 },
  { color: "lav", left: 516, width: 100, height: 150, rotate: -4 },
] as const;

export default function LandingPage() {
  return (
    <main className="landing" id="top">
      <nav className="nav">
        <Brand />
        <div className="nav-links">
          <a href="#how-it-works">How it works</a>
          <Link href="/demo?next=/close">Proof</Link>
          <Link href="/demo?next=/desk">Product</Link>
          <Link href="/demo?next=/desk">Docs</Link>
        </div>
        <div className="nav-actions">
          <ThemeToggle />
          <Link href="/demo" className="btn primary sm">
            Open the demo
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="meta eyebrow">
            <span className="dot" />
            Audit-grade AP · QDay Aevum
          </div>
          <h1>
            Small crew.
            <br />
            Big proof.
          </h1>
          <p className="hero-lede">
            Vawch reads every invoice, checks it against policy, and closes the month with proof you
            can verify on-chain. Finance that feels like a studio, not a spreadsheet.
          </p>
          <div className="hero-actions">
            <Link href="/demo" className="btn primary">
              Open the demo
            </Link>
            <Link href="/demo?next=/close" className="btn secondary">
              See the proof
            </Link>
          </div>
          <div className="hero-meta">
            <span>
              <span className="dot" />
              No wallet needed
            </span>
            <span className="sep" />
            <span>Live on testnet 44005</span>
            <span className="sep" />
            <span>35 leaves anchored</span>
          </div>
        </div>

        <div className="hero-stage" aria-hidden="true">
          <Sticker
            name="paper-plane"
            size={58}
            style={{
              position: "absolute",
              top: 28,
              right: 54,
              transform: "rotate(-12deg)",
              opacity: 0.9,
            }}
          />
          <div className="stage-floor" />
          <div className="stage-blobs">
            {CREW.map((m) => (
              <Mascot
                key={m.color}
                color={m.color}
                width={m.width}
                height={m.height}
                style={{
                  position: "absolute",
                  left: m.left,
                  bottom: 0,
                  transform: `rotate(${m.rotate}deg)`,
                }}
              />
            ))}
          </div>

          <div className="stage-invoice">
            <div className="meta muted">Invoice · INV-EMAIL-002</div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                marginTop: 10,
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em" }}>
                1.00{" "}
                <span style={{ fontSize: 13, color: "var(--soft)", fontWeight: 400 }}>tUSD8</span>
              </span>
              <span className="pill sage">
                <span className="dot" />
                Ready
              </span>
            </div>
            <div className="hair" style={{ margin: "12px 0" }} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11,
                color: "var(--soft)",
              }}
            >
              <span>Acme Cloud</span>
              <span>PO-1042</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11,
                color: "var(--soft)",
                marginTop: 6,
              }}
            >
              <span>Confidence</span>
              <span style={{ color: "var(--sage)" }}>0.97</span>
            </div>
          </div>

          <div className="stage-proof">
            <div className="seal" style={{ width: 26, height: 26 }} />
            <div style={{ fontSize: 11, lineHeight: "14px" }}>
              <span style={{ color: "var(--soft)" }}>Root anchored</span>
              <br />
              <span className="mono" style={{ fontSize: 10, color: "var(--muted)" }}>
                0x56ef…9f47
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="steps" id="how-it-works">
        <h2 className="sr-only">How it works</h2>
        <div className="step">
          <div className="no">01</div>
          <h3>Read</h3>
          <p>
            Forward a PDF or email. Vawch extracts the vendor, lines, totals and PO, then keeps a
            receipt for every field.
          </p>
        </div>
        <div className="step">
          <div className="no">02</div>
          <h3>Check</h3>
          <p>
            Vendor, address cool-off, duplicates and policy run before any money moves. Exceptions
            arrive with the reason.
          </p>
        </div>
        <div className="step">
          <div className="no">03</div>
          <h3>Prove</h3>
          <p>
            Clean invoices pay on autopilot. The rest need two people. Every close anchors to Aevum
            as a Merkle root.
          </p>
        </div>
      </section>

      <footer className="footer-strip">
        <span>Built for stablecoin treasuries</span>
        <div className="vendors">
          <span>Acme Cloud</span>
          <span>Northwind Hosting</span>
          <span>Suspicious Supply Co</span>
        </div>
        <span className="mono" style={{ fontSize: 10 }}>
          VAWCH / 2026
        </span>
      </footer>
    </main>
  );
}
