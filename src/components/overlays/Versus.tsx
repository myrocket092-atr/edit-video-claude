import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sticker } from "../../lib/Sticker";
import { COLORS, FONT_SANS, FONT_SERIF } from "../../lib/theme";

type Side = { label: string; image: string };

const Card: React.FC<{ side: Side; progress: number; dir: 1 | -1 }> = ({ side, progress, dir }) => (
  <div
    style={{
      width: 400,
      height: 470,
      borderRadius: 36,
      background: `linear-gradient(160deg, ${COLORS.blue}, ${COLORS.navyDeep})`,
      border: "5px solid rgba(255,255,255,.9)",
      boxShadow: "0 30px 60px rgba(0,0,0,.4)",
      overflow: "hidden",
      position: "relative",
      transform: `translateX(${interpolate(progress, [0, 1], [dir * 260, 0])}px) rotate(${interpolate(progress, [0, 1], [dir * 14, dir * 3])}deg)`,
      opacity: progress,
    }}
  >
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Sticker src={side.image} size={340} />
    </div>
    <div
      style={{
        position: "absolute",
        left: 28,
        bottom: 22,
        fontFamily: FONT_SANS,
        fontWeight: 700,
        fontSize: 48,
        letterSpacing: "-0.02em",
        color: "white",
        textShadow: "0 3px 12px rgba(0,0,0,.6)",
      }}
    >
      {side.label}
    </div>
  </div>
);

/** Dua kad "A vs B" yang masuk dari kiri & kanan. */
export const Versus: React.FC<{ left: Side; right: Side; y?: number; durationInFrames: number }> = ({
  left,
  right,
  y = 30,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const a = spring({ frame, fps, config: { damping: 15 } }) * exit;
  const b = spring({ frame: frame - 5, fps, config: { damping: 15 } }) * exit;
  const vs = spring({ frame: frame - 12, fps, config: { damping: 9, stiffness: 200 } }) * exit;

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: `${y}%`,
          transform: "translateY(-50%)",
          display: "flex",
          gap: 40,
          alignItems: "center",
        }}
      >
        <Card side={left} progress={a} dir={-1} />
        <Card side={right} progress={b} dir={1} />
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "30%",
            width: 120,
            height: 120,
            marginLeft: -60,
            borderRadius: "50%",
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontSize: 64,
            color: COLORS.navy,
            boxShadow: "0 14px 30px rgba(0,0,0,.35)",
            transform: `scale(${vs})`,
          }}
        >
          vs
        </div>
      </div>
    </AbsoluteFill>
  );
};
