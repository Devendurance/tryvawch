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

const METRICS = [
  { val: "33", label: "API & SHARED TESTS PASS", sub: "Vitest suite", at: 0.0 },
  { val: "21", label: "FOUNDRY TESTS PASS", sub: "Vault + CloseRegistry", at: 1.15 },
  { val: "7 / 7", label: "PLAYWRIGHT E2E PASS", sub: "Desktop + mobile", at: 2.6 },
  { val: "0x1141", label: "REAL OVER-CAP REVERT", sub: "Rejected on-chain pre-sig", at: 5.5 },
  { val: "35", label: "ANCHORED CLOSE LEAVES", sub: "Root 0x56ef…9f47", at: 6.7 },
  { val: "#1878", label: "ERC-8004 AGENT ON AEVUM", sub: "IdentityRegistry 0xF45E…636Be", at: 7.8 },
];

const ProofGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: COLORS.ground, padding: "84px 96px" }}>
      <div>
        <div style={{ fontFamily: FONTS.mono, fontSize: 12, letterSpacing: "0.14em", color: COLORS.sage }}>
          06 / PROOF, NOT PROMISES
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 58,
            fontWeight: 600,
            color: COLORS.ink,
            letterSpacing: "-0.03em",
            marginTop: 10,
          }}
        >
          Every claim is checkable.
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 24,
          marginTop: 46,
        }}
      >
        {METRICS.map((m) => {
          const s = spring({ fps, frame: Math.max(0, frame - f(m.at)), config: { damping: 15, stiffness: 170 } });
          return (
            <div
              key={m.label}
              style={{
                background: COLORS.panel,
                border: `1px solid ${COLORS.lineStrong}`,
                borderRadius: 24,
                padding: "30px 30px 26px",
                opacity: interpolate(s, [0, 1], [0.15, 1]),
                transform: `translateY(${interpolate(s, [0, 1], [16, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 64,
                  fontWeight: 600,
                  color: COLORS.ink,
                  letterSpacing: "-0.03em",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {m.val}
              </div>
              <div style={{ height: 1, background: COLORS.line, margin: "18px 0 14px" }} />
              <div style={{ fontFamily: FONTS.mono, fontSize: 12, letterSpacing: "0.1em", color: COLORS.clay }}>
                {m.label}
              </div>
              <div style={{ fontFamily: FONTS.ui, fontSize: 15, color: COLORS.inkSoft, marginTop: 6 }}>
                {m.sub}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const CalmEndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ fps, frame, config: { damping: 18, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ background: COLORS.ground }}>
      <Img
        src={staticFile("images/clouds-dark.png")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.28 }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(13,14,17,0.88) 0%, rgba(13,14,17,0.55) 65%, rgba(13,14,17,0.92) 100%)",
        }}
      />

      {/* Centered Vawch lockup + thesis + honest scope */}
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: 108,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Img src={staticFile("brand/vawch-mark.svg")} style={{ width: 64, height: 64 }} />
          <Img src={staticFile("brand/vawch-wordmark-cream.svg")} style={{ height: 48 }} />
        </div>

        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 64,
            fontWeight: 600,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: COLORS.ink,
            marginTop: 34,
          }}
        >
          An invoice is a claim.
          <br />
          <span style={{ color: COLORS.clay }}>Vawch makes it proof.</span>
        </div>

        <div style={{ height: 1, background: COLORS.lineStrong, margin: "34px 0 24px", maxWidth: 880 }} />

        <div style={{ display: "flex", gap: 36, fontFamily: FONTS.mono, fontSize: 16, color: COLORS.inkSoft }}>
          <span>tryvawch.vercel.app/demo</span>
          <span>tryvawch.vercel.app/judge</span>
          <span>github.com/Devendurance/tryvawch</span>
        </div>

        <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.inkMuted, letterSpacing: "0.08em", marginTop: 18 }}>
          QDAY AEVUM TESTNET (44005) · DEMO COOKIE AUTH · IMAGE OCR & FULL ERC-4337 ON ROADMAP
        </div>
      </div>

      {/* Five Vawch bots resting calmly along the horizon */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 138,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: 48,
        }}
      >
        {BOTS.map((bot) => (
          <VawchBot key={bot.id} bot={bot} scale={0.95} calm />
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Act3ProofEnd: React.FC = () => {
  const start = f(TIMELINE.proofEnd.start);
  const splitAt = f(174.66 - TIMELINE.proofEnd.start); // "Vawch is live on QDay Aevum testnet today"
  const total = f(TIMELINE.proofEnd.end - TIMELINE.proofEnd.start);

  return (
    <Sequence from={start} durationInFrames={total}>
      <Sequence from={0} durationInFrames={splitAt}>
        <ProofGrid />
      </Sequence>
      <Sequence from={splitAt} durationInFrames={total - splitAt}>
        <CalmEndCard />
      </Sequence>
    </Sequence>
  );
};
