import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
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
      Letak rakaman dalam public/footage/ → set `footage` dalam src/edit.ts
    </div>
  </AbsoluteFill>
);

export const TalkingHead: React.FC<{
  footage: string | null;
  cutout: string | null;
  background: BackgroundName;
  scale: number;
}> = ({ footage, cutout, background, scale }) => {
  const transform = `scale(${scale})`;
  const videoStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform,
    transformOrigin: "50% 40%",
  };

  // Ada cutout → latar baru + orang lutsinar di atasnya. Audio dari footage asal.
  if (cutout) {
    return (
      <AbsoluteFill style={{ background: BACKGROUNDS[background] }}>
        {footage ? <OffthreadVideo src={staticFile(footage)} style={{ display: "none" }} /> : null}
        <OffthreadVideo src={staticFile(cutout)} transparent muted={!!footage} style={videoStyle} />
      </AbsoluteFill>
    );
  }

  if (footage) {
    return (
      <AbsoluteFill style={{ background: "black" }}>
        <OffthreadVideo src={staticFile(footage)} style={videoStyle} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: BACKGROUNDS[background] }}>
      <AbsoluteFill style={{ transform, transformOrigin: "50% 40%" }}>
        <Placeholder />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
