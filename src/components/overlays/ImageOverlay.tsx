import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useInOut } from "../../lib/anim";

/** Gambar/logo yang pop masuk dengan sedikit "bernafas". */
export const ImageOverlay: React.FC<{ src: string; x?: number; y?: number; width?: number; durationInFrames: number }> = ({
  src,
  x = 50,
  y = 18,
  width = 600,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const p = useInOut(durationInFrames);
  const breathe = 1 + Math.sin(frame / 9) * 0.015;
  return (
    <AbsoluteFill>
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width,
          transform: `translate(-50%, -50%) scale(${interpolate(p, [0, 1], [0.4, 1]) * breathe}) rotate(${interpolate(p, [0, 1], [-12, 0])}deg)`,
          opacity: p,
          filter: `drop-shadow(0 20px 40px rgba(0,0,0,.5)) blur(${interpolate(p, [0, 1], [10, 0])}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
