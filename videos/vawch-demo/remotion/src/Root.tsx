import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { Act1SpecAd } from "./Act1SpecAd";
import { ACT2_FRAMES, Act2Overlay } from "./Act2Walkthrough";
import { Act3ProofEnd } from "./Act3ProofEnd";
import { COLORS, FPS, TOTAL_FRAMES } from "./tokens";
import "../public/fonts/fonts.css";

const VawchDemoNoVideo: React.FC = () => (
  <AbsoluteFill style={{ background: COLORS.ground }}>
    <Act1SpecAd />
    <Act3ProofEnd />
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VawchAct13"
        component={VawchDemoNoVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="VawchAct2Overlay"
        component={Act2Overlay}
        durationInFrames={ACT2_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);
