import React from "react";
import { Img, staticFile } from "remotion";

/**
 * Satu "sticker": sama ada fail gambar dalam public/assets (cth. "assets/google.png")
 * atau emoji (cth. "💡") sebagai pengganti sementara.
 */
export const Sticker: React.FC<{ src: string; size: number; style?: React.CSSProperties }> = ({
  src,
  size,
  style,
}) => {
  const isFile = /\.(png|jpe?g|webp|gif|svg)$/i.test(src);
  if (isFile) {
    return (
      <Img
        src={staticFile(src)}
        style={{ width: size, height: size, objectFit: "contain", ...style }}
      />
    );
  }
  return (
    <div
      style={{
        fontSize: size * 0.82,
        lineHeight: 1,
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Noto Color Emoji, Apple Color Emoji, Segoe UI Emoji, sans-serif",
        ...style,
      }}
    >
      {src}
    </div>
  );
};
