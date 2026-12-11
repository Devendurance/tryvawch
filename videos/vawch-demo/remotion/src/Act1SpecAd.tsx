import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BOTS, VawchBot } from "./VawchBots";
import { COLORS, FONTS, TIMELINE, f } from "./tokens";

const CloudBackdrop: React.FC<{ opacity?: number }> = ({ opacity = 0.24 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img
      src={staticFile("images/clouds-dark.png")}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        opacity,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse at 50% 35%, rgba(109,134,255,0.08) 0%, rgba(13,14,17,0.82) 72%, #0d0e11 100%)",
      }}
    />
  </AbsoluteFill>
);

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alertF = f(6.45); // "Until a clean-looking PDF hits the inbox"

  const dropProgress = spring({
    fps,
    frame: Math.max(0, frame - alertF),
    config: { damping: 12, stiffness: 200 },
  });
  const showPdf = frame >= alertF;

  return (
    <AbsoluteFill style={{ background: COLORS.ground }}>
      <CloudBackdrop opacity={0.3} />

      {/* Quiet studio desk horizon line */}
      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          bottom: 245,
          height: 1,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)",
        }}
      />

      {/* Five clay bots on desk (hook immediately, no fade-in) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 250,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: 54,
        }}
      >
        {BOTS.map((bot, i) => (
          <VawchBot
            key={bot.id}
            bot={bot}
            scale={1.32}
            alertFrame={alertF + i * 2}
            bubble={
              frame >= alertF + 8 && i === 0
                ? "New PDF... checking vendor."
                : frame >= f(1.4) && frame < alertF && i === 2
                  ? "All quiet on the desk."
                  : undefined
            }
          />
        ))}
      </div>

      {/* Dropping PDF invoice card */}
      {showPdf ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: interpolate(dropProgress, [0, 1], [-180, 145]),
            transform: `translateX(-50%) rotate(${interpolate(dropProgress, [0, 1], [-8, -2])}deg)`,
            width: 390,
            background: "#f4f1ea",
            color: "#16171a",
            borderRadius: 20,
            padding: "20px 24px",
            boxShadow: "0 26px 60px rgba(0,0,0,0.6)",
            border: `2px solid ${COLORS.clay}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: "#6f6b64", letterSpacing: "0.08em" }}>
              INVOICE · PDF
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 600,
                color: "#fff",
                background: COLORS.clay,
                padding: "4px 10px",
                borderRadius: 999,
              }}
            >
              UNVERIFIED
            </span>
          </div>
          <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 600, marginTop: 10 }}>
            $1,250,000.00
          </div>
          <div style={{ fontFamily: FONTS.ui, fontSize: 13, color: "#57534e", marginTop: 4 }}>
            Vendor payout updated · urgent wire
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const PasScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Contract from full screen into left stage card over first 18 frames
  const shrink = spring({ fps, frame, config: { damping: 16, stiffness: 120 } });
  const cardLeft = interpolate(shrink, [0, 1], [0, 72]);
  const cardTop = interpolate(shrink, [0, 1], [0, 128]);
  const cardW = interpolate(shrink, [0, 1], [1920, 756]);
  const cardH = interpolate(shrink, [0, 1], [1080, 690]);
  const cardRad = interpolate(shrink, [0, 1], [0, 28]);

  const phase2Start = f(20.13 - TIMELINE.pas.start); // ~318
  const stampStart = f(29.8 - TIMELINE.pas.start); // ~608 ("Nobody could prove...")
  const isPhase2 = frame >= phase2Start;

  const stampSpring = spring({
    fps,
    frame: Math.max(0, frame - stampStart),
    config: { damping: 10, stiffness: 260, mass: 0.7 },
  });

  // Tabular dollar counter in Phase 1
  const p1Val = Math.round(interpolate(frame, [24, 155], [0, 120], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <AbsoluteFill style={{ background: COLORS.ground }}>
      <CloudBackdrop opacity={0.14} />

      {/* Left card stage (bot crew watching the incoming claim) */}
      <div
        style={{
          position: "absolute",
          left: cardLeft,
          top: cardTop,
          width: cardW,
          height: cardH,
          borderRadius: cardRad,
          background: COLORS.panel,
          border: `1px solid ${COLORS.lineStrong}`,
          overflow: "hidden",
          boxShadow: "0 24px 70px rgba(0,0,0,0.48)",
        }}
      >
        <CloudBackdrop opacity={0.22} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 34,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.clay, letterSpacing: "0.12em" }}>
              {isPhase2 ? "NOV 2026 · PUBLIC REPORTING" : "2013 – 2015 · DOJ CASE"}
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                color: COLORS.inkSoft,
                background: "rgba(255,255,255,0.06)",
                padding: "5px 12px",
                borderRadius: 999,
              }}
            >
              PDF LOOKED CLEAN
            </span>
          </div>

          {/* Reconstructed suspect invoice inside the stage card */}
          <div
            style={{
              position: "relative",
              background: "#f4f1ea",
              color: "#16171a",
              borderRadius: 20,
              padding: "24px 28px",
              margin: "0 16px",
              boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTS.mono, fontSize: 12, color: "#6f6b64" }}>
              <span>{isPhase2 ? "FIRST BRANDS RECEIVABLES" : "QUANTA COMPUTER (FORGED)"}</span>
              <span>STATUS: PAID?</span>
            </div>
            <div style={{ fontFamily: FONTS.display, fontSize: 44, fontWeight: 600, marginTop: 10 }}>
              {isPhase2 ? "$1,000,000,000" : "$120,000,000"}
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 14, fontFamily: FONTS.mono, fontSize: 12, color: "#57534e" }}>
              <span>PO MATCH: MISSING</span>
              <span>·</span>
              <span>APPROVAL PROOF: NONE</span>
            </div>

            {frame >= stampStart ? (
              <div
                style={{
                  position: "absolute",
                  right: 22,
                  top: 30,
                  border: `4px solid ${COLORS.clay}`,
                  color: COLORS.clay,
                  background: "rgba(244,241,234,0.92)",
                  fontFamily: FONTS.mono,
                  fontWeight: 600,
                  fontSize: 22,
                  letterSpacing: "0.08em",
                  padding: "8px 18px",
                  borderRadius: 10,
                  transform: `scale(${interpolate(stampSpring, [0, 1], [2.2, 1])}) rotate(-8deg)`,
                  opacity: interpolate(stampSpring, [0, 0.3, 1], [0, 1, 1]),
                }}
              >
                UNPROVEN CLAIM
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: 26, alignItems: "flex-end" }}>
            {BOTS.map((bot) => (
              <VawchBot key={bot.id} bot={bot} scale={0.76} calm />
            ))}
          </div>
        </div>
      </div>

      {/* Right editorial column */}
      <div
        style={{
          position: "absolute",
          left: 892,
          right: 88,
          top: 148,
          opacity: interpolate(frame, [10, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        {!isPhase2 ? (
          <>
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, letterSpacing: "0.14em", color: COLORS.clay }}>
              01 / THE RECURRING FAILURE · 2013 – 2015
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 96,
                fontWeight: 600,
                letterSpacing: "-0.04em",
                color: COLORS.ink,
                marginTop: 18,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              ${p1Val}M+
            </div>
            <div style={{ fontFamily: FONTS.display, fontSize: 40, fontWeight: 600, lineHeight: 1.15, color: COLORS.ink, marginTop: 14 }}>
              Google and Facebook wired over $120 million to a fake vendor.
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
              {["Forged invoices", "Fake corporate stamps", "No cryptographic proof"].map((tag, idx) => (
                <span
                  key={tag}
                  style={{
                    fontFamily: FONTS.ui,
                    fontSize: 16,
                    color: COLORS.inkSoft,
                    background: COLORS.panel2,
                    border: `1px solid ${COLORS.line}`,
                    padding: "10px 16px",
                    borderRadius: 999,
                    opacity: frame >= 180 + idx * 24 ? 1 : 0.25,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </>
        ) : (
          <>
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, letterSpacing: "0.14em", color: COLORS.clay }}>
              02 / THIS NOVEMBER · FINANCIAL TIMES REPORT
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 96,
                fontWeight: 600,
                letterSpacing: "-0.04em",
                color: COLORS.clay,
                marginTop: 18,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              $1.0B
            </div>
            <div style={{ fontFamily: FONTS.display, fontSize: 40, fontWeight: 600, lineHeight: 1.15, color: COLORS.ink, marginTop: 14 }}>
              Fake-invoice allegations hit a Jefferies-managed fund.
            </div>
            <p style={{ fontFamily: FONTS.ui, fontSize: 22, lineHeight: 1.5, color: COLORS.inkSoft, marginTop: 22 }}>
              Different decade, exact same gap. The PDFs looked spotless, and nobody could prove what was actually checked or approved.
            </p>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

const CREW_ROWS = [
  { name: "Clerk", sticker: "clerk.svg", role: "Extracts invoice + hashes document", pill: "EXTRACTED", color: COLORS.cream, at: 5.0 },
  { name: "Scout", sticker: "scout.svg", role: "Verifies vendor identity + 90d duplicates", pill: "VERIFIED", color: COLORS.sage, at: 6.5 },
  { name: "Auditor", sticker: "auditor.svg", role: "Matches PO + enforces on-chain policy", pill: "POLICY OK", color: COLORS.blue, at: 9.3 },
  { name: "Treasurer", sticker: "treasurer.svg", role: "Stages 2-of-2 EIP-712 intent", pill: "STAGED", color: COLORS.honey, at: 12.1 },
  { name: "Chaser", sticker: "chaser.svg", role: "Loops duplicates back to a human", pill: "LOOP READY", color: COLORS.clay, at: 15.3 },
];

const CrewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const marqueeOffset = (frame * 1.4) % 900;
  const pills = ["QDay Aevum 44005", "tUSD8", "EIP-712 2-of-2", "ERC-8004 #1878", "Merkle Proof of Close", "PO Match", "48h Cool-off"];

  return (
    <AbsoluteFill style={{ background: COLORS.ground }}>
      <CloudBackdrop opacity={0.14} />

      {/* Top & bottom subtle Vawch capability marquee (Ref 1 conveyor transfer) */}
      {[34, 996].map((topPos, idx) => (
        <div
          key={topPos}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: topPos,
            display: "flex",
            gap: 18,
            transform: `translateX(${idx === 0 ? -marqueeOffset : marqueeOffset - 600}px)`,
            opacity: 0.45,
          }}
        >
          {[...pills, ...pills, ...pills].map((p, k) => (
            <div
              key={`${p}-${k}`}
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                letterSpacing: "0.08em",
                color: COLORS.inkSoft,
                background: COLORS.panel,
                border: `1px solid ${COLORS.line}`,
                borderRadius: 12,
                padding: "8px 16px",
                whiteSpace: "nowrap",
              }}
            >
              {p}
            </div>
          ))}
        </div>
      ))}

      {/* Left thesis card */}
      <div
        style={{
          position: "absolute",
          left: 72,
          top: 136,
          width: 720,
          bottom: 136,
          background: COLORS.panel,
          border: `1px solid ${COLORS.lineStrong}`,
          borderRadius: 28,
          padding: 46,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={staticFile("brand/vawch-mark.svg")} style={{ width: 52, height: 52 }} />
          <div>
            <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 600, color: COLORS.ink }}>
              Vawch
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.inkMuted, letterSpacing: "0.1em" }}>
              AUDIT-GRADE ACCOUNTS PAYABLE
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontFamily: FONTS.display, fontSize: 56, fontWeight: 600, lineHeight: 1.08, color: COLORS.ink, letterSpacing: "-0.03em" }}>
            An invoice is a claim.
            <br />
            <span style={{ color: COLORS.clay }}>Vawch makes it proof.</span>
          </div>
          <p style={{ fontFamily: FONTS.ui, fontSize: 21, lineHeight: 1.5, color: COLORS.inkSoft, marginTop: 22 }}>
            Eight specialists with hand-painted roles carry every invoice from extraction to Merkle close.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {["reconciler.svg", "closer.svg", "orchestrator.svg"].map((s) => (
            <Img key={s} src={staticFile(`stickers/${s}`)} style={{ width: 52, height: 52 }} />
          ))}
          <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.inkMuted }}>
            + RECONCILER · CLOSER · ORCHESTRATOR
          </span>
        </div>
      </div>

      {/* Right specialist sticker stack */}
      <div
        style={{
          position: "absolute",
          left: 842,
          right: 72,
          top: 136,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {CREW_ROWS.map((row) => {
          const appearF = f(row.at);
          const s = spring({ fps, frame: Math.max(0, frame - appearF), config: { damping: 14, stiffness: 180 } });
          const done = frame >= appearF + 18;
          const barW = interpolate(frame, [appearF, appearF + 18], [18, 100], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={row.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                background: COLORS.panel,
                border: `1px solid ${done ? COLORS.lineStrong : COLORS.line}`,
                borderRadius: 22,
                padding: "18px 24px",
                opacity: frame >= appearF - 4 ? interpolate(s, [0, 1], [0.25, 1]) : 0.22,
                transform: `translateY(${frame >= appearF - 4 ? interpolate(s, [0, 1], [14, 0]) : 14}px)`,
              }}
            >
              <Img src={staticFile(`stickers/${row.sticker}`)} style={{ width: 56, height: 56, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <span style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 600, color: COLORS.ink }}>
                    {row.name}
                  </span>
                  <span style={{ fontFamily: FONTS.ui, fontSize: 16, color: COLORS.inkSoft }}>
                    {row.role}
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 10,
                    height: 6,
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.07)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${barW}%`,
                      height: "100%",
                      background: done ? row.color : COLORS.inkMuted,
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 500,
                  padding: "7px 14px",
                  borderRadius: 999,
                  background: done ? "rgba(169,196,154,0.14)" : "rgba(255,255,255,0.06)",
                  color: done ? row.color : COLORS.inkMuted,
                  minWidth: 112,
                  textAlign: "center",
                }}
              >
                {done ? row.pill : "RUNNING"}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const BoundaryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ fps, frame, config: { damping: 16, stiffness: 130 } });
  const keyAt = f(5.2); // "They never hold a key"
  const humanAt = f(7.0); // "Only two human signatures"

  const nodes = [
    { n: "01", title: "Invoice Input", sub: "Email · Upload · Chat", tag: "UNTRUSTED CLAIM", accent: COLORS.cream },
    { n: "02", title: "8-Agent Crew", sub: "Read · Verify · Stage", tag: "NO EXECUTION KEY", accent: COLORS.clay },
    { n: "03", title: "2-of-2 Policy Vault", sub: "0xCE3E…c4AC · Caps + Expiry", tag: "HUMAN APPROVAL", accent: COLORS.honey },
    { n: "04", title: "Merkle Close", sub: "Reconciled + Anchored Root", tag: "35 LEAVES VERIFIED", accent: COLORS.sage },
  ];

  return (
    <AbsoluteFill style={{ background: COLORS.ground }}>
      <CloudBackdrop opacity={0.14} />

      {/* Left editorial explanation (Ref 2 architecture grammar) */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 140,
          width: 680,
          opacity: enter,
        }}
      >
        <div style={{ fontFamily: FONTS.mono, fontSize: 12, letterSpacing: "0.14em", color: COLORS.clay }}>
          THE TRUST BOUNDARY
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 60,
            fontWeight: 600,
            lineHeight: 1.08,
            color: COLORS.ink,
            marginTop: 18,
            letterSpacing: "-0.03em",
          }}
        >
          The agents stage.
          <br />
          Humans sign.
        </div>
        <p style={{ fontFamily: FONTS.ui, fontSize: 22, lineHeight: 1.55, color: COLORS.inkSoft, marginTop: 22 }}>
          The model extracts, checks vendor history, and prepares an EIP-712 intent. It has no execute tool. Only human signatures inside on-chain policy move tUSD8.
        </p>

        <div style={{ marginTop: 48, borderTop: `1px solid ${COLORS.line}`, paddingTop: 22 }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: 11, letterSpacing: "0.12em", color: COLORS.inkMuted }}>
            WHAT GETS CHECKED BEFORE STAGING
          </div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: COLORS.ink, marginTop: 10 }}>
            vendor hash · 48h address cool-off · 90d duplicate · PO match · cap · 2-of-2
          </div>
        </div>
      </div>

      {/* Right 4-box flow diagram */}
      <div
        style={{
          position: "absolute",
          left: 830,
          right: 80,
          top: 150,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 26,
        }}
      >
        {nodes.map((node, idx) => {
          const highlight =
            (idx === 1 && frame >= keyAt && frame < humanAt) ||
            (idx === 2 && frame >= humanAt);
          return (
            <div
              key={node.n}
              style={{
                background: COLORS.panel,
                border: `1.5px solid ${highlight ? node.accent : COLORS.lineStrong}`,
                borderRadius: 24,
                padding: 28,
                boxShadow: highlight ? `0 0 0 3px rgba(217,138,99,0.16)` : "none",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.inkMuted }}>
                  STEP {node.n}
                </span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    color: node.accent,
                    background: "rgba(255,255,255,0.06)",
                    padding: "4px 10px",
                    borderRadius: 999,
                  }}
                >
                  {node.tag}
                </span>
              </div>
              <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 600, color: COLORS.ink, marginTop: 18 }}>
                {node.title}
              </div>
              <div style={{ fontFamily: FONTS.ui, fontSize: 16, color: COLORS.inkSoft, marginTop: 8 }}>
                {node.sub}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Act1SpecAd: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={f(TIMELINE.hook.end)}>
        <HookScene />
      </Sequence>
      <Sequence from={f(TIMELINE.pas.start)} durationInFrames={f(TIMELINE.pas.end - TIMELINE.pas.start)}>
        <PasScene />
      </Sequence>
      <Sequence from={f(TIMELINE.crew.start)} durationInFrames={f(TIMELINE.crew.end - TIMELINE.crew.start)}>
        <CrewScene />
      </Sequence>
      <Sequence from={f(TIMELINE.boundary.start)} durationInFrames={f(TIMELINE.boundary.end - TIMELINE.boundary.start)}>
        <BoundaryScene />
      </Sequence>
    </AbsoluteFill>
  );
};
