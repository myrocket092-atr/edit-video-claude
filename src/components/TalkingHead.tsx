import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import type { Mask, Segment } from "../types";
import { layoutSegments } from "../lib/segments";
import { BACKGROUNDS, BackgroundName, FONT_SANS } from "../lib/theme";

/** Orang placeholder bila belum ada rakaman — supaya template boleh di-preview terus. */
const Placeholder: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end" }}>
    <div
      style={{
        position: "absolute",
        bottom: 0,
        width: 820,
        height: 760,
        borderRadius: "410px 410px 0 0",
        background: "linear-gradient(180deg,#e9e9ee,#c9cad3)",
        boxShadow: "0 -30px 80px rgba(0,0,0,.35)",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 700,
        width: 360,
        height: 440,
        borderRadius: "50%",
        background: "linear-gradient(180deg,#d8b49a,#b98c70)",
        boxShadow: "0 30px 60px rgba(0,0,0,.3)",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 60,
        width: "80%",
        textAlign: "center",
        fontFamily: FONT_SANS,
        fontSize: 30,
        fontWeight: 500,
        color: "rgba(0,0,0,.45)",
      }}
    >
      Letak rakaman dalam public/footage/ → set `footage` dalam pelan edit
    </div>
  </AbsoluteFill>
);

/** Kotak kabur berbucu lembut untuk sorok teks lama dalam footage. */
const MaskBlur: React.FC<{ mask: Mask }> = ({ mask }) => (
  <div
    style={{
      position: "absolute",
      left: `${mask.x - mask.width / 2}%`,
      top: `${mask.y - mask.height / 2}%`,
      width: `${mask.width}%`,
      height: `${mask.height}%`,
      backdropFilter: "blur(22px) brightness(0.9)",
      WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 25%, #000 75%, transparent 100%)",
      WebkitMaskComposite: "source-in",
      maskImage: "linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 25%, #000 75%, transparent 100%)",
      maskComposite: "intersect",
    }}
  />
);

/** Main rakaman — penuh, atau ikut segmen (jump cut). */
const Footage: React.FC<{
  src: string;
  segments?: Segment[];
  style: React.CSSProperties;
  transparent?: boolean;
  muted?: boolean;
}> = ({ src, segments, style, transparent, muted }) => {
  const { fps } = useVideoConfig();
  if (!segments || segments.length === 0) {
    return <OffthreadVideo src={staticFile(src)} style={style} transparent={transparent} muted={muted} />;
  }
  return (
    <>
      {layoutSegments(segments).map((seg, i) => (
        <Sequence
          key={i}
          from={Math.round(seg.outStart * fps)}
          durationInFrames={Math.round((seg.end - seg.start) * fps)}
        >
          <OffthreadVideo
            src={staticFile(src)}
            trimBefore={Math.round(seg.start * fps)}
            style={style}
            transparent={transparent}
            muted={muted}
          />
        </Sequence>
      ))}
    </>
  );
};

export const TalkingHead: React.FC<{
  footage: string | null;
  cutout: string | null;
  segments?: Segment[];
  background: BackgroundName;
  scale: number;
  /** Anjakan ke bawah dalam % skrin (untuk `split`) */
  offsetY?: number;
  mask?: Mask;
  grade?: string;
}> = ({ footage, cutout, segments, background, scale, offsetY = 0, mask, grade }) => {
  const layer: React.CSSProperties = {
    transform: `translateY(${offsetY}%) scale(${scale})`,
    transformOrigin: "50% 40%",
  };
  const videoStyle: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", filter: grade };

  // Ada cutout → latar baru + orang lutsinar di atasnya. Audio dari footage asal.
  if (cutout) {
    return (
      <AbsoluteFill style={{ background: BACKGROUNDS[background] }}>
        {footage ? <Footage src={footage} segments={segments} style={{ display: "none" }} /> : null}
        <AbsoluteFill style={layer}>
          <Footage src={cutout} segments={segments} style={videoStyle} transparent muted={!!footage} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (footage) {
    return (
      <AbsoluteFill style={{ background: "black" }}>
        <AbsoluteFill style={layer}>
          <Footage src={footage} segments={segments} style={videoStyle} />
          {mask ? <MaskBlur mask={mask} /> : null}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: BACKGROUNDS[background] }}>
      <AbsoluteFill style={layer}>
        <Placeholder />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
