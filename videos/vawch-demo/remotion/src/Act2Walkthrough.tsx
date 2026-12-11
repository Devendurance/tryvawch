import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONTS, TIMELINE, f } from "./tokens";

type ScrimProps = {
  eyebrow: string;
  headline: string;
  body: string;
  stat: string;
  statLabel: string;
  accent?: string;
  enterAt?: number;
  exitAt?: number;
};

const SlidingLeftScrim: React.FC<ScrimProps> = ({
  eyebrow,
  headline,
  body,
  stat,
  statLabel,
  accent = COLORS.clay,
  enterAt = 0,
  exitAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    fps,
    frame: Math.max(0, frame - enterAt),
    config: { damping: 18, stiffness: 150 },
  });
  const exit =
    exitAt !== undefined && frame >= exitAt
      ? spring({
          fps,
          frame: frame - exitAt,
          config: { damping: 18, stiffness: 160 },
        })
      : 0;

  const progress = enter * (1 - exit);
  if (frame < enterAt || progress <= 0.01) return null;

  const tx = interpolate(progress, [0, 1], [-860, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 920,
        transform: `translateX(${tx}px)`,
        background:
          "linear-gradient(90deg, rgba(13,14,17,0.96) 0%, rgba(13,14,17,0.92) 72%, rgba(13,14,17,0.0) 100%)",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 72,
          top: 96,
          width: 600,
          bottom: 145,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 12, letterSpacing: "0.14em", color: accent }}>
            {eyebrow}
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 50,
              fontWeight: 600,
              lineHeight: 1.08,
              color: COLORS.ink,
              letterSpacing: "-0.03em",
              marginTop: 16,
            }}
          >
            {headline}
          </div>
          <p
            style={{
              fontFamily: FONTS.ui,
              fontSize: 19,
              lineHeight: 1.5,
              color: COLORS.inkSoft,
              marginTop: 16,
            }}
          >
            {body}
          </p>
        </div>

        <div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 78,
              fontWeight: 600,
              color: COLORS.ink,
              letterSpacing: "-0.04em",
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
            }}
          >
            {stat}
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              letterSpacing: "0.12em",
              color: accent,
              marginTop: 10,
            }}
          >
            {statLabel}
          </div>
        </div>
      </div>
    </div>
  );
};

const FloatingBeatLabel: React.FC<{ eyebrow: string; title: string; accent?: string }> = ({
  eyebrow,
  title,
  accent = COLORS.clay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ fps, frame, config: { damping: 16, stiffness: 170 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        bottom: 132,
        background: "rgba(13, 14, 17, 0.88)",
        border: `1px solid ${COLORS.lineStrong}`,
        borderRadius: 16,
        padding: "12px 18px",
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [10, 0])}px)`,
        maxWidth: 460,
      }}
    >
      <div style={{ fontFamily: FONTS.mono, fontSize: 11, letterSpacing: "0.12em", color: accent }}>
        {eyebrow}
      </div>
      <div style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 600, color: COLORS.ink, marginTop: 4 }}>
        {title}
      </div>
    </div>
  );
};

export const Act2Overlay: React.FC = () => {
  const base = f(TIMELINE.desk.start); // 1951
  const deskFrom = 0;
  const deskDur = f(TIMELINE.desk.end) - base; // 414

  const invFrom = f(TIMELINE.invoiceWhy.start) - base; // 414
  const invDur = f(TIMELINE.invoiceWhy.end) - f(TIMELINE.invoiceWhy.start); // 597

  const wsFrom = f(TIMELINE.workspace.start) - base; // 1011
  const wsDur = f(TIMELINE.workspace.end) - f(TIMELINE.workspace.start); // 676

  const appFrom = f(TIMELINE.approve.start) - base; // 1687
  const appDur = f(TIMELINE.approve.end) - f(TIMELINE.approve.start); // 539

  const closeFrom = f(TIMELINE.close8004.start) - base; // 2226
  const closeDur = f(TIMELINE.close8004.end) - f(TIMELINE.close8004.start); // 767

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <Sequence from={deskFrom} durationInFrames={deskDur}>
        <FloatingBeatLabel
          eyebrow="01 / THE DESK · NO WALLET"
          title="Timezone greeting, inbox & 35-leaf close."
          accent={COLORS.sage}
        />
      </Sequence>

      <Sequence from={invFrom} durationInFrames={invDur}>
        <SlidingLeftScrim
          eyebrow="02 / EXTRACTION & WHY CARD"
          headline="Payee comes from the vendor record."
          body="The extraction receipt hashes the document and model prompt. The Why card merges policy, duplicate checks, and vendor history into one plain-language call."
          stat="0.98"
          statLabel="EXTRACTION CONFIDENCE · DEEPSEEK-CHAT"
          accent={COLORS.sage}
          enterAt={f(5.5)}
        />
      </Sequence>

      <Sequence from={wsFrom} durationInFrames={wsDur}>
        <SlidingLeftScrim
          eyebrow="03 / HUMAN APPROVAL BOUNDARY"
          headline="Mission Control pauses at the lock."
          body="Ask Vawch stages clean invoices and holds duplicates. Above the autopilot cap, the graph locks until two human signatures approve."
          stat="PAUSE"
          statLabel="AGENT STAGES · HUMAN APPROVES"
          accent={COLORS.honey}
          enterAt={f(14.5)}
        />
      </Sequence>

      <Sequence from={appFrom} durationInFrames={appDur}>
        <FloatingBeatLabel
          eyebrow="04 / 2-OF-2 ON QDAY AEVUM"
          title="Real tUSD8 payment & automatic treasury recycle."
          accent={COLORS.sage}
        />
      </Sequence>

      <Sequence from={closeFrom} durationInFrames={closeDur}>
        <SlidingLeftScrim
          eyebrow="05 / PROOF OF CLOSE"
          headline="One flipped bit fails closed."
          body="Verify record recomputes the canonical leaf and six siblings against Aevum. Tamper test flips one bit and proves the anchored root rejects it."
          stat="35"
          statLabel="ANCHORED CLOSE LEAVES · 0x56ef…9f47"
          accent={COLORS.lavender}
          enterAt={f(1.2)}
          exitAt={f(16.6)}
        />
        <Sequence from={f(17.2)} durationInFrames={closeDur - f(17.2)}>
          <div
            style={{
              position: "absolute",
              right: 72,
              top: 160,
              width: 500,
              background: "rgba(21, 22, 26, 0.92)",
              border: `1px solid ${COLORS.lineStrong}`,
              borderRadius: 24,
              padding: 28,
            }}
          >
            <div style={{ fontFamily: FONTS.mono, fontSize: 11, letterSpacing: "0.14em", color: COLORS.blue }}>
              PORTABLE AGENT IDENTITY
            </div>
            <div style={{ fontFamily: FONTS.display, fontSize: 40, fontWeight: 600, color: COLORS.ink, marginTop: 10 }}>
              Agent #1878
            </div>
            <div style={{ fontFamily: FONTS.ui, fontSize: 16, color: COLORS.inkSoft, marginTop: 10, lineHeight: 1.5 }}>
              Registered on QDay Aevum's shared ERC-8004 IdentityRegistry at 0xF45E…636Be.
            </div>
          </div>
        </Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};

export const ACT2_FRAMES = 2993;
