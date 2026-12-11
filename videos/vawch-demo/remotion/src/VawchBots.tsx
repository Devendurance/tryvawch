import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "./tokens";

export type BotSpec = {
  id: string;
  name: string;
  color: string;
  shade: string;
  width: number;
  height: number;
  lean: number;
  phase: number;
};

export const BOTS: BotSpec[] = [
  { id: "clerk", name: "Clerk", color: COLORS.cream, shade: "#bdb3a4", width: 112, height: 148, lean: -4, phase: 0.0 },
  { id: "scout", name: "Scout", color: COLORS.sage, shade: "#6f8f62", width: 108, height: 120, lean: 3, phase: 1.2 },
  { id: "auditor", name: "Auditor", color: COLORS.blue, shade: "#394ab8", width: 122, height: 170, lean: -2, phase: 2.1 },
  { id: "treasurer", name: "Treasurer", color: COLORS.honey, shade: "#b58c43", width: 124, height: 128, lean: 4, phase: 3.3 },
  { id: "closer", name: "Closer", color: COLORS.lavender, shade: "#7c68b8", width: 102, height: 156, lean: -3, phase: 4.4 },
];

export const VawchBot: React.FC<{
  bot: BotSpec;
  alertFrame?: number;
  calm?: boolean;
  bubble?: string;
  scale?: number;
}> = ({ bot, alertFrame, calm = false, bubble, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bobSpeed = calm ? 0.06 : 0.09;
  const bobAmp = calm ? 3.5 : 5.5;
  const bob = Math.sin(frame * bobSpeed + bot.phase) * bobAmp;

  let jumpY = 0;
  let extraRot = 0;
  if (alertFrame !== undefined && frame >= alertFrame) {
    const dt = frame - alertFrame;
    const hop = spring({
      fps,
      frame: dt,
      config: { damping: 9, stiffness: 220, mass: 0.6 },
    });
    const settle = dt < 18 ? Math.sin((dt / 18) * Math.PI) * -28 : 0;
    jumpY = settle * (1 - hop * 0.1);
    extraRot = dt < 18 ? Math.sin(dt * 0.7) * 5 : 0;
  }

  // Blink occasionally
  const blinkCycle = (frame + Math.round(bot.phase * 17)) % 115;
  const eyeScaleY = blinkCycle >= 109 && blinkCycle <= 113 ? 0.15 : 1;

  const w = bot.width * scale;
  const h = bot.height * scale;

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${bob + jumpY}px) rotate(${bot.lean + extraRot}deg)`,
      }}
    >
      {bubble ? (
        <div
          style={{
            marginBottom: 12 * scale,
            background: "rgba(244, 241, 234, 0.96)",
            color: "#16171a",
            fontFamily: FONTS.ui,
            fontWeight: 500,
            fontSize: 15 * scale,
            lineHeight: 1.25,
            padding: `${8 * scale}px ${14 * scale}px`,
            borderRadius: 16 * scale,
            boxShadow: "0 10px 26px rgba(0,0,0,0.38)",
            whiteSpace: "nowrap",
            position: "relative",
          }}
        >
          {bubble}
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: -6 * scale,
              width: 12 * scale,
              height: 12 * scale,
              background: "rgba(244, 241, 234, 0.96)",
              transform: "translateX(-50%) rotate(45deg)",
            }}
          />
        </div>
      ) : null}

      {/* Soft clay blob body matching DESIGN.md & HeroBots */}
      <div
        style={{
          width: w,
          height: h,
          borderRadius: `${w * 0.48}px ${w * 0.48}px ${w * 0.36}px ${w * 0.36}px`,
          background: `radial-gradient(circle at 28% 22%, rgba(255,255,255,0.42), transparent 52%), linear-gradient(165deg, ${bot.color} 0%, ${bot.color} 68%, ${bot.shade} 100%)`,
          boxShadow: "inset 0 2px 10px rgba(255,255,255,0.28), 0 18px 34px rgba(0,0,0,0.45)",
          position: "relative",
          display: "flex",
          justifyContent: "center",
        }}
      >
        {/* Wide low dot eyes */}
        <div
          style={{
            position: "absolute",
            top: h * 0.44,
            display: "flex",
            gap: w * 0.24,
            alignItems: "center",
          }}
        >
          {[0, 1].map((eye) => (
            <div
              key={eye}
              style={{
                width: Math.max(7, w * 0.095),
                height: Math.max(9, w * 0.115),
                borderRadius: 999,
                background: "#16171a",
                transform: `scaleY(${eyeScaleY})`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Little feet */}
      <div
        style={{
          display: "flex",
          gap: w * 0.22,
          marginTop: -6 * scale,
        }}
      >
        {[0, 1].map((foot) => (
          <div
            key={foot}
            style={{
              width: w * 0.18,
              height: 10 * scale,
              borderRadius: 999,
              background: bot.shade,
            }}
          />
        ))}
      </div>
    </div>
  );
};
