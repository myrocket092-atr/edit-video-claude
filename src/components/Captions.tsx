import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Word } from "../types";
import { FONT_SANS, FONT_SERIF } from "../lib/theme";

const MAX_WORDS = 3;
const MAX_GAP = 0.45; // saat — jeda lebih lama = mula baris baru

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Kumpul perkataan jadi "halaman" pendek (maks 3 perkataan). */
const toPages = (words: Word[]) => {
  const pages: Word[][] = [];
  for (const w of words) {
    const cur = pages[pages.length - 1];
    const prev = cur?.[cur.length - 1];
    if (!cur || cur.length >= MAX_WORDS || (prev && w.start - prev.end > MAX_GAP)) {
      pages.push([w]);
    } else {
      cur.push(w);
    }
  }
  return pages;
};

/**
 * Caption kinetik: sans putih, perkataan "emphasis" jadi serif italic yang lebih besar.
 * Perkataan muncul satu-satu ikut masa disebut.
 */
export const Captions: React.FC<{
  words: Word[];
  emphasis: string[];
  hidden: (t: number) => boolean;
  y?: number; // % dari atas
}> = ({ words, emphasis, hidden, y = 60 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pages = useMemo(() => toPages(words), [words]);
  const emph = useMemo(() => new Set(emphasis.map(clean)), [emphasis]);

  if (hidden(t)) return null;

  const page = pages.find((p, i) => {
    const next = pages[i + 1];
    const end = next ? Math.min(next[0].start, p[p.length - 1].end + 0.6) : p[p.length - 1].end + 0.6;
    return t >= p[0].start && t < end;
  });
  if (!page) return null;

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: `${y}%`,
          width: "86%",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "0 18px",
          color: "white",
          textShadow: "0 4px 24px rgba(0,0,0,.45), 0 2px 4px rgba(0,0,0,.35)",
        }}
      >
        {page.map((w, i) => {
          const local = frame - Math.round(w.start * fps);
          const pop = spring({ frame: local, fps, config: { damping: 12, stiffness: 220 } });
          const visible = t >= w.start;
          const isEmph = emph.has(clean(w.text));
          return (
            <span
              key={i}
              style={{
                opacity: visible ? interpolate(pop, [0, 1], [0, 1]) : 0,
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
              {isEmph ? w.text.charAt(0).toUpperCase() + w.text.slice(1) : w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
