import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useInOut } from "../../lib/anim";
import { RichText } from "../../lib/RichText";
import { FONT_BOLD, FONT_SANS, STROKE } from "../../lib/theme";

/** Tajuk besar di bahagian atas, masuk dengan blur + scale. */
export const Title: React.FC<{
  text: string;
  y?: number;
  size?: number;
  variant?: "serif" | "bold";
  accent?: string;
  durationInFrames: number;
}> = ({ text, y = 14, size = 150, variant = "serif", accent = "#ffd43b", durationInFrames }) => {
  const p = useInOut(durationInFrames);
  if (variant === "bold") {
    // *perkataan* → warna accent; HURUF BESAR + outline hitam
    const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
    return (
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div
          style={{
            position: "absolute",
            top: `${y}%`,
            width: "94%",
            textAlign: "center",
            fontFamily: FONT_BOLD,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.02,
            textTransform: "uppercase",
            color: "white",
            ...STROKE,
            WebkitTextStroke: `${Math.round(size / 9)}px #000`,
            filter: "drop-shadow(0 10px 0 rgba(0,0,0,.85))",
            opacity: p,
            transform: `scale(${interpolate(p, [0, 1], [1.6, 1])}) rotate(${interpolate(p, [0, 1], [-8, -3])}deg)`,
          }}
        >
          {parts.map((part, i) =>
            part.startsWith("*") ? (
              <span key={i} style={{ color: accent }}>
                {part.slice(1, -1)}
              </span>
            ) : (
              <span key={i}>{part}</span>
            ),
          )}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: `${y}%`,
          width: "92%",
          textAlign: "center",
          fontFamily: FONT_SANS,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: "-0.03em",
          color: "white",
          textShadow: "0 10px 40px rgba(0,0,0,.35)",
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
          filter: `blur(${interpolate(p, [0, 1], [12, 0])}px)`,
        }}
      >
        <RichText text={text} serifScale={1.2} />
      </div>
    </AbsoluteFill>
  );
};
