import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useInOut } from "../../lib/anim";
import { RichText } from "../../lib/RichText";
import { FONT_SANS } from "../../lib/theme";

/** Tajuk besar di bahagian atas, masuk dengan blur + scale. */
export const Title: React.FC<{ text: string; y?: number; size?: number; durationInFrames: number }> = ({
  text,
  y = 14,
  size = 150,
  durationInFrames,
}) => {
  const p = useInOut(durationInFrames);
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
