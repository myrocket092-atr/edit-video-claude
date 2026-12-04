import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useInOut } from "../../lib/anim";
import { Sticker } from "../../lib/Sticker";
import { COLORS, FONT_BOLD } from "../../lib/theme";

/** Kad info ringkas: ikon + label + nilai besar. `urgent` = merah & goyang. */
export const InfoCard: React.FC<{
  icon: string;
  label: string;
  value: string;
  y?: number;
  urgent?: boolean;
  accent: string;
  durationInFrames: number;
}> = ({ icon, label, value, y = 16, urgent, accent, durationInFrames }) => {
  const frame = useCurrentFrame();
  const p = useInOut(durationInFrames);
  const shake = urgent ? Math.sin(frame * 1.3) * Math.max(0, 1 - Math.abs(((frame % 45) - 10) / 10)) * 3 : 0;
  const color = urgent ? COLORS.danger : accent;

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: `${y}%`,
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "26px 44px 26px 30px",
          borderRadius: 40,
          background: "rgba(18,6,40,.88)",
          border: `6px solid ${color}`,
          boxShadow: `0 20px 50px rgba(0,0,0,.45), 0 0 50px ${color}66`,
          transform: `translateY(-50%) translateY(${interpolate(p, [0, 1], [-60, 0])}px) scale(${interpolate(p, [0, 1], [0.6, 1])}) rotate(${-2 + shake}deg)`,
          opacity: p,
        }}
      >
        <div
          style={{
            width: 130,
            height: 130,
            borderRadius: 32,
            background: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${interpolate(p, [0, 1], [-30, 0])}deg)`,
          }}
        >
          <Sticker src={icon} size={96} />
        </div>
        <div style={{ fontFamily: FONT_BOLD, textTransform: "uppercase", lineHeight: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: "0.08em", color }}>{label}</div>
          <div style={{ marginTop: 8, fontWeight: 900, fontSize: value.length > 12 ? 54 : 70, color: "white", whiteSpace: "nowrap" }}>{value}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
