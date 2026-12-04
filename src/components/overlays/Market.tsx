import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sticker } from "../../lib/Sticker";
import { FONT_BOLD, STROKE } from "../../lib/theme";

export type Stall = {
  label: string; // "Makanan"
  vendor: string; // emoji peniaga, cth. "🧑‍🍳"
  goods: string[]; // 2–3 emoji barang
  color: string; // warna kanopi
  at: number; // saat (masa video akhir) gerai muncul
};

const EMOJI = "Noto Color Emoji, Apple Color Emoji, Segoe UI Emoji, sans-serif";

/** Satu gerai: kanopi berjalur, peniaga melambai, barang melompat, papan nama. */
const StallView: React.FC<{ stall: Stall; local: number; exit: number; index: number }> = ({ stall, local, exit, index }) => {
  const { fps } = useVideoConfig();
  const p = spring({ frame: local, fps, config: { damping: 11, stiffness: 150 } }) * exit;
  const wave = Math.sin(local / 4) * 14;
  const stripes = `repeating-linear-gradient(90deg, ${stall.color} 0 44px, #fff 44px 88px)`;

  return (
    <div
      style={{
        width: 470,
        height: 380,
        position: "relative",
        zIndex: 10 - index, // papan nama baris atas kekal di depan kanopi baris bawah
        transform: `translateY(${interpolate(p, [0, 1], [260, 0])}px) scale(${interpolate(p, [0, 1], [0.5, 1])}) rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`,
        opacity: Math.min(1, p * 2),
      }}
    >
      {/* Kanopi */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 10,
          right: 10,
          height: 92,
          background: stripes,
          borderRadius: "22px 22px 8px 8px",
          border: "5px solid #1a0b33",
          boxShadow: "0 8px 0 rgba(0,0,0,.35)",
        }}
      />
      {/* Hujung kanopi beralun */}
      <div
        style={{
          position: "absolute",
          top: 84,
          left: 14,
          right: 14,
          height: 34,
          background: `radial-gradient(circle at 22px 0, ${stall.color} 21px, transparent 23px) 0 0 / 44px 34px repeat-x`,
        }}
      />
      {/* Tiang */}
      <div style={{ position: "absolute", top: 90, left: 24, width: 14, height: 250, background: "#5a3a22", borderRadius: 6 }} />
      <div style={{ position: "absolute", top: 90, right: 24, width: 14, height: 250, background: "#5a3a22", borderRadius: 6 }} />
      {/* Peniaga */}
      <div
        style={{
          position: "absolute",
          top: 112,
          left: "50%",
          fontSize: 120,
          lineHeight: 1,
          fontFamily: EMOJI,
          transform: `translateX(-50%) rotate(${wave * 0.3}deg) translateY(${Math.abs(Math.sin(local / 6)) * -8}px)`,
        }}
      >
        {stall.vendor}
      </div>
      {/* Kaunter */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 0,
          right: 0,
          height: 120,
          background: "linear-gradient(180deg,#ffe3b3,#f2b872)",
          border: "5px solid #1a0b33",
          borderRadius: 18,
          boxShadow: "0 10px 0 rgba(0,0,0,.4)",
        }}
      />
      {/* Barang melompat atas kaunter */}
      <div style={{ position: "absolute", bottom: 128, left: 0, right: 0, display: "flex", justifyContent: "space-evenly" }}>
        {stall.goods.map((g, i) => {
          const gp = spring({ frame: local - 6 - i * 4, fps, config: { damping: 8, stiffness: 220 } });
          const hop = Math.max(0, Math.sin((local + i * 9) / 5)) * 16;
          return (
            <div key={i} style={{ transform: `scale(${gp * exit}) translateY(${-hop}px)` }}>
              <Sticker src={g} size={92} />
            </div>
          );
        })}
      </div>
      {/* Papan nama */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%) rotate(-2deg)",
          padding: "8px 30px",
          borderRadius: 999,
          background: stall.color,
          border: "5px solid #1a0b33",
          fontFamily: FONT_BOLD,
          fontWeight: 900,
          fontSize: 46,
          textTransform: "uppercase",
          color: "white",
          ...STROKE,
          WebkitTextStroke: "7px #1a0b33",
          whiteSpace: "nowrap",
          boxShadow: "0 6px 0 rgba(0,0,0,.6)",
        }}
      >
        {stall.label}
      </div>
    </div>
  );
};

/**
 * B-roll animasi pasar di bahagian atas skrin (guna bersama `split` supaya video turun).
 * Gerai muncul satu-satu ikut masa `at`; pelanggan lalu-lalang; lampu berkelip.
 */
export const Market: React.FC<{
  heading?: string;
  stalls: Stall[];
  from: number;
  height?: number; // % skrin yang diguna panel (default 50)
  durationInFrames: number;
}> = ({ heading, stalls, from, height = 50, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panel = Math.min(enter, exit);
  const walkers = ["🚶‍♀️", "🧕", "🚶", "👨‍👩‍👧"];

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: `${height}%`,
          overflow: "hidden",
          background: "radial-gradient(120% 90% at 50% 0%, #7b2ff7 0%, #3a1170 55%, #1c0640 100%)",
          borderBottom: "10px solid #ffd43b",
          boxShadow: "0 20px 50px rgba(0,0,0,.5)",
          transform: `translateY(${interpolate(panel, [0, 1], [-110, 0])}%)`,
        }}
      >
        {/* Lampu hiasan berkelip */}
        <div style={{ position: "absolute", top: 150, left: -20, right: -20, display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 16 }).map((_, i) => {
            const on = (Math.floor(frame / 6) + i) % 3 !== 0;
            const c = ["#ffd43b", "#ff2e88", "#2ec5ff"][i % 3];
            return (
              <div
                key={i}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  marginTop: Math.sin((i / 15) * Math.PI) * 40,
                  background: on ? c : "#3b2a5a",
                  boxShadow: on ? `0 0 22px ${c}` : "none",
                }}
              />
            );
          })}
        </div>

        {heading ? (
          <div
            style={{
              position: "absolute",
              top: 40,
              width: "100%",
              textAlign: "center",
              fontFamily: FONT_BOLD,
              fontWeight: 900,
              fontSize: 72,
              textTransform: "uppercase",
              color: "white",
              ...STROKE,
            }}
          >
            {heading.split(/(\*[^*]+\*)/g).map((part, i) =>
              part.startsWith("*") ? (
                <span key={i} style={{ color: "#ffd43b" }}>
                  {part.slice(1, -1)}
                </span>
              ) : (
                <span key={i}>{part}</span>
              ),
            )}
          </div>
        ) : null}

        {/* Grid gerai 2×2 */}
        <div
          style={{
            position: "absolute",
            top: 180,
            left: 0,
            right: 0,
            display: "grid",
            gridTemplateColumns: "470px 470px",
            justifyContent: "center",
            columnGap: 40,
            rowGap: 60,
            transform: stalls.length > 2 ? "scale(0.78)" : "none",
            transformOrigin: "50% 0",
          }}
        >
          {stalls.map((stall, i) => (
            <StallView key={i} stall={stall} index={i} exit={exit} local={frame - Math.round((stall.at - from) * fps)} />
          ))}
        </div>

        {/* Pelanggan lalu-lalang di bawah */}
        {walkers.map((w, i) => {
          const speed = 5 + i * 1.3;
          const x = ((frame * speed + i * 420) % 1500) - 200;
          const dir = i % 2 === 0 ? 1 : -1;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                bottom: 8,
                left: dir === 1 ? x : 1080 - x,
                fontSize: 78,
                fontFamily: EMOJI,
                transform: `scaleX(${-dir}) translateY(${Math.abs(Math.sin(frame / 4 + i)) * -10}px)`,
                opacity: 0.95,
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
