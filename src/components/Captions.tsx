import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Word } from "../types";
import { FONT_BOLD, FONT_SANS, FONT_SERIF, STROKE } from "../lib/theme";

const MAX_GAP = 0.45; // saat — jeda lebih lama = mula baris baru

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Kumpul perkataan jadi "halaman" pendek. */
const toPages = (words: Word[], maxWords: number) => {
  const pages: Word[][] = [];
  for (const w of words) {
    const cur = pages[pages.length - 1];
    const prev = cur?.[cur.length - 1];
    const sentenceEnd = prev && /[.,!?]$/.test(prev.text);
    if (!cur || cur.length >= maxWords || sentenceEnd || (prev && w.start - prev.end > MAX_GAP)) {
      pages.push([w]);
    } else {
      cur.push(w);
    }
  }
  return pages;
};

type Props = {
  words: Word[];
  emphasis: string[];
  hidden: (t: number) => boolean;
  y?: number; // % dari atas
  variant?: "serif" | "karaoke";
  accent?: string;
};

/**
 * Caption kinetik.
 * - "serif": sans putih, perkataan emphasis jadi serif italic besar.
 * - "karaoke": HURUF BESAR tebal + outline hitam, perkataan semasa dapat kotak warna accent.
 */
export const Captions: React.FC<Props> = ({ words, emphasis, hidden, y = 60, variant = "serif", accent = "#ffd43b" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const karaoke = variant === "karaoke";
  const pages = useMemo(() => toPages(words, karaoke ? 3 : 3), [words, karaoke]);
  const emph = useMemo(() => new Set(emphasis.map(clean)), [emphasis]);

  if (hidden(t)) return null;

  const pageIndex = pages.findIndex((p, i) => {
    const next = pages[i + 1];
    const end = next ? Math.min(next[0].start, p[p.length - 1].end + 0.6) : p[p.length - 1].end + 0.6;
    return t >= p[0].start && t < end;
  });
  if (pageIndex < 0) return null;
  const page = pages[pageIndex];
  const pageFrame = frame - Math.round(page[0].start * fps);
  const pagePop = spring({ frame: pageFrame, fps, config: { damping: 12, stiffness: 260 } });

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: `${y}%`,
          transform: karaoke
            ? `translateY(-50%) scale(${interpolate(pagePop, [0, 1], [0.85, 1])})`
            : "translateY(-50%)",
          width: "90%",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: karaoke ? "6px 4px" : "0 18px",
          color: "white",
          textShadow: karaoke ? undefined : "0 4px 24px rgba(0,0,0,.45), 0 2px 4px rgba(0,0,0,.35)",
        }}
      >
        {page.map((w, i) => {
          const local = frame - Math.round(w.start * fps);
          const pop = spring({ frame: local, fps, config: { damping: 12, stiffness: 220 } });
          const spoken = t >= w.start;
          const isEmph = emph.has(clean(w.text));
          const text = w.text.replace(/[,.]$/, "");

          if (karaoke) {
            const active = spoken && (t < w.end + 0.05 || i === page.length - 1) && (page[i + 1] ? t < page[i + 1].start : true);
            return (
              <span
                key={i}
                style={{
                  fontFamily: FONT_BOLD,
                  fontWeight: 900,
                  fontSize: 84,
                  lineHeight: 1.15,
                  letterSpacing: "-0.01em",
                  textTransform: "uppercase",
                  padding: "0 16px",
                  borderRadius: 14,
                  display: "inline-block",
                  background: active ? accent : "transparent",
                  color: active ? "#1a0b33" : isEmph ? accent : "white",
                  ...(active ? {} : STROKE),
                  boxShadow: active ? "0 8px 0 rgba(0,0,0,.85)" : undefined,
                  transform: active ? `scale(${interpolate(pop, [0, 1], [0.9, 1.06])}) rotate(-2deg)` : "none",
                }}
              >
                {text}
              </span>
            );
          }

          return (
            <span
              key={i}
              style={{
                opacity: spoken ? pop : 0,
                transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px) scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
                filter: `blur(${interpolate(pop, [0, 1], [6, 0])}px)`,
                fontFamily: isEmph ? FONT_SERIF : FONT_SANS,
                fontStyle: isEmph ? "italic" : "normal",
                fontWeight: isEmph ? 400 : 700,
                fontSize: isEmph ? 92 : 64,
                letterSpacing: isEmph ? 0 : "-0.02em",
                lineHeight: 1.1,
                display: "inline-block",
              }}
            >
              {isEmph ? text.charAt(0).toUpperCase() + text.slice(1) : text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
