import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BACKGROUNDS, FONT_BOLD } from "../../lib/theme";

/** Kad penutup skrin penuh: poster masuk (blur → tajam), terapung, + butang CTA berdenyut. */
export const Poster: React.FC<{ image: string; cta?: string; accent: string; durationInFrames: number }> = ({
  image,
  cta,
  accent,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const p = spring({ frame: frame - 3, fps, config: { damping: 14, stiffness: 120 } });
  const ctaIn = spring({ frame: frame - 18, fps, config: { damping: 10, stiffness: 180 } });
  const pulse = 1 + Math.max(0, Math.sin((frame - 18) / 5)) * 0.04;
  const float = Math.sin(frame / 14) * 8;
  const rays = frame * 0.4;

  return (
    <AbsoluteFill style={{ background: BACKGROUNDS.party, opacity: bg, alignItems: "center" }}>
      {/* Sinar cahaya berputar */}
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${rays}deg at 50% 40%, rgba(255,255,255,.07) 0deg 8deg, transparent 8deg 24deg)`,
        }}
      />
      <Img
        src={staticFile(image)}
        style={{
          position: "absolute",
          top: "43%",
          width: 980,
          borderRadius: 28,
          boxShadow: "0 40px 80px rgba(0,0,0,.6)",
          transform: `translateY(-50%) translateY(${interpolate(p, [0, 1], [300, 0]) + float}px) scale(${interpolate(p, [0, 1], [0.7, 1])}) rotate(${interpolate(p, [0, 1], [6, -1])}deg)`,
          filter: `blur(${interpolate(p, [0, 1], [20, 0])}px)`,
          opacity: p,
        }}
      />
      {cta ? (
        <div
          style={{
            position: "absolute",
            bottom: 150,
            padding: "28px 56px",
            borderRadius: 999,
            background: accent,
            color: "#1a0b33",
            fontFamily: FONT_BOLD,
            fontWeight: 900,
            fontSize: 56,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
            boxShadow: "0 12px 0 #000, 0 0 60px rgba(255,212,59,.6)",
            transform: `scale(${ctaIn * pulse}) rotate(-2deg)`,
          }}
        >
          {cta}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
