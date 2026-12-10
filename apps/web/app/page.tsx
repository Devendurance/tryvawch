import Link from "next/link";
import { Brand } from "@/components/Brand";
import { Sticker } from "@/components/Sticker";
import { HeroBots } from "@/components/landing/HeroBots";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { FailureSection } from "@/components/landing/FailureSection";
import { ProofSection } from "@/components/landing/ProofSection";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LandingPage() {
  return (
    <main className="landing" id="top">
      <nav className="nav">
        <Brand />
        <div className="nav-links">
          <a href="#problem">The problem</a>
          <a href="#failure">Failure cases</a>
          <a href="#proof">How it works</a>
          <Link href="/demo?next=/close">Proof</Link>
          <a href="https://github.com/Devendurance/tryvawch" target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </div>
        <div className="nav-actions">
          <ThemeToggle />
          <Link href="/demo" className="btn invert sm">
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
            <Link href="/demo" className="btn invert">
              Open the demo
            </Link>
            <Link href="/demo?next=/close" className="btn invert-ghost">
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
          <HeroBots />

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

      <ProblemSection />
      <FailureSection />
      <ProofSection />
      <SiteFooter />
    </main>
  );
}
