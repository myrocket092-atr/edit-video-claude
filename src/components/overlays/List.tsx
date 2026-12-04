import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useInOut } from "../../lib/anim";
import { Sticker } from "../../lib/Sticker";
import { FONT_BOLD, STROKE } from "../../lib/theme";

/** Senarai yang muncul satu-satu (masa `at` relatif kepada video akhir). */
export const List: React.FC<{
  heading?: string;
  items: { icon: string; label: string; at: number }[];
  y?: number;
  from: number; // saat mula overlay (untuk kira masa item)
  accent: string;
  durationInFrames: number;
}> = ({ heading, items, y = 8, from, accent, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = useInOut(durationInFrames);
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: `${y}%`, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        {heading ? (
          <div
            style={{
              fontFamily: FONT_BOLD,
              fontWeight: 900,
              fontSize: 62,
              textTransform: "uppercase",
              color: "white",
              ...STROKE,
              opacity: head,
              transform: `scale(${interpolate(head, [0, 1], [0.7, 1])})`,
            }}
          >
            {heading}
          </div>
        ) : null}
        {items.map((item, i) => {
          const p = spring({ frame: frame - Math.round((item.at - from) * fps), fps, config: { damping: 12, stiffness: 200 } }) * exit;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "14px 40px 14px 18px",
                borderRadius: 999,
                background: i % 2 === 0 ? accent : "white",
                boxShadow: "0 10px 0 rgba(0,0,0,.8), 0 20px 40px rgba(0,0,0,.35)",
                transform: `translateX(${interpolate(p, [0, 1], [i % 2 === 0 ? -700 : 700, 0])}px) rotate(${i % 2 === 0 ? -2 : 2}deg)`,
                opacity: Math.min(1, p * 2),
              }}
            >
              <Sticker src={item.icon} size={88} />
              <div style={{ fontFamily: FONT_BOLD, fontWeight: 900, fontSize: 60, textTransform: "uppercase", color: "#1a0b33" }}>
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
