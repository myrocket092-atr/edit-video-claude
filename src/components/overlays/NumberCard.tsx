import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { FloatingIcon } from "../../types";
import { RichText } from "../../lib/RichText";
import { COLORS, FONT_SANS } from "../../lib/theme";
import { FloatingIcons } from "./FloatingIcons";

/** Kad skrin penuh: lencana nombor, kicker, tajuk, nombor besar pudar, ilustrasi, titik pagination. */
export const NumberCard: React.FC<{
  number: number;
  kicker: string;
  title: string;
  stickers?: FloatingIcon[];
  step?: number;
  totalSteps?: number;
  durationInFrames: number;
}> = ({ number, kicker, title, stickers, step, totalSteps, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wipe = spring({ frame, fps, config: { damping: 20, stiffness: 120 } });
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badge = spring({ frame: frame - 6, fps, config: { damping: 10, stiffness: 180 } });
  const text = spring({ frame: frame - 10, fps, config: { damping: 16 } });
  const ghost = spring({ frame: frame - 2, fps, config: { damping: 30 } });

  return (
    <AbsoluteFill
      style={{
        opacity: exit,
        clipPath: `circle(${interpolate(wipe, [0, 1], [0, 120])}% at 50% 50%)`,
        background: COLORS.paper,
        backgroundImage:
          "linear-gradient(rgba(0,0,0,.045) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,.045) 2px, transparent 2px)",
        backgroundSize: "64px 64px",
      }}
    >
      {/* Nombor besar pudar di belakang */}
      <div
        style={{
          position: "absolute",
          right: -60,
          top: 120,
          fontFamily: FONT_SANS,
          fontWeight: 800,
          fontSize: 1100,
          lineHeight: 1,
          color: "rgba(20,24,33,.06)",
          transform: `translateX(${interpolate(ghost, [0, 1], [200, 0])}px)`,
        }}
      >
        {number}
      </div>

      <AbsoluteFill style={{ alignItems: "center" }}>
        {/* Lencana bentuk berlian */}
        <div
          style={{
            position: "absolute",
            top: 330,
            width: 150,
            height: 150,
            borderRadius: 34,
            background: `linear-gradient(160deg, ${COLORS.blue}, ${COLORS.navy})`,
            border: "6px solid white",
            boxShadow: "0 20px 40px rgba(11,42,107,.35)",
            transform: `rotate(45deg) scale(${badge})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ transform: "rotate(-45deg)", color: "white", fontFamily: FONT_SANS, fontWeight: 800, fontSize: 76 }}>
            {number}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 545,
            width: "90%",
            textAlign: "center",
            opacity: text,
            transform: `translateY(${interpolate(text, [0, 1], [40, 0])}px)`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontWeight: 500, fontSize: 52, color: COLORS.muted, letterSpacing: "-0.02em" }}>
            {kicker}
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: FONT_SANS,
              fontWeight: 800,
              fontSize: 128,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
              color: COLORS.ink,
              whiteSpace: "pre-line",
            }}
          >
            <RichText text={title.replace(/\s\*/, "\n*")} serifScale={1.1} serifColor="#3c5a8a" />
          </div>
        </div>
      </AbsoluteFill>

      {stickers ? <FloatingIcons icons={stickers} durationInFrames={durationInFrames} /> : null}

      {totalSteps ? (
        <AbsoluteFill style={{ alignItems: "center" }}>
          <div style={{ position: "absolute", bottom: 130, display: "flex", gap: 30 }}>
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  transform: "rotate(45deg)",
                  background: i + 1 === step ? COLORS.navy : "#cfd5df",
                }}
              />
            ))}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
