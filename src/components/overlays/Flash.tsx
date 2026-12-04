import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

/** Transition light leak: kilatan oren → putih → hilang. Letak ~0.6s di atas titik potong. */
export const Flash: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const mid = durationInFrames / 2;
  const o = interpolate(frame, [0, mid, durationInFrames], [0, 1, 0], { extrapolateRight: "clamp" });
  const x = interpolate(frame, [0, durationInFrames], [-20, 120]);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          opacity: o,
          background: `radial-gradient(60% 50% at ${x}% 45%, #fff 0%, #ffd27a 30%, #ff7a2a 55%, rgba(255,60,0,0) 80%)`,
        }}
      />
      <AbsoluteFill style={{ opacity: o * 0.6, background: "linear-gradient(90deg, rgba(255,120,40,.0), rgba(255,170,80,.9), rgba(255,120,40,0))" }} />
    </AbsoluteFill>
  );
};
