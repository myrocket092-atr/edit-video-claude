import React from "react";
import { FONT_SANS, FONT_SERIF } from "./theme";

/**
 * Teks dengan gaya campuran:
 *   "Cara cari *Jawapan*"  → perkataan dalam *bintang* jadi serif italic
 *   "Gen Z _dan_ Millennial" → perkataan dalam _garis bawah_ jadi kecil
 */
export const RichText: React.FC<{
  text: string;
  serifScale?: number;
  smallScale?: number;
  serifColor?: string;
}> = ({ text, serifScale = 1.15, smallScale = 0.55, serifColor }) => {
  const parts = text.split(/(\*[^*]+\*|_[^_]+_)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("*") && p.endsWith("*")) {
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_SERIF,
                fontStyle: "italic",
                fontWeight: 400,
                fontSize: `${serifScale}em`,
                letterSpacing: "-0.01em",
                color: serifColor,
              }}
            >
              {p.slice(1, -1)}
            </span>
          );
        }
        if (p.startsWith("_") && p.endsWith("_")) {
          return (
            <span key={i} style={{ fontSize: `${smallScale}em`, fontWeight: 500 }}>
              {p.slice(1, -1)}
            </span>
          );
        }
        return (
          <span key={i} style={{ fontFamily: FONT_SANS }}>
            {p}
          </span>
        );
      })}
    </>
  );
};
