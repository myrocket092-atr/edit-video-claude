import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import type { FloatingIcon } from "../../types";
import { useInOut } from "../../lib/anim";
import { RichText } from "../../lib/RichText";
import { Sticker } from "../../lib/Sticker";
import { FONT_SANS } from "../../lib/theme";
import { FloatingIcons } from "./FloatingIcons";

/** Tajuk + ilustrasi besar "duduk" atas kepala orang. */
export const ImageTitle: React.FC<{
  text: string;
  image: string;
  imageSize?: number;
  stickers?: FloatingIcon[];
  durationInFrames: number;
}> = ({ text, image, imageSize = 620, stickers, durationInFrames }) => {
  const title = useInOut(durationInFrames);
  const img = useInOut(durationInFrames, 4);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: "8%",
          fontFamily: FONT_SANS,
          fontWeight: 800,
          fontSize: 84,
          letterSpacing: "-0.03em",
          color: "white",
          whiteSpace: "nowrap",
          textShadow: "0 8px 30px rgba(0,0,0,.35)",
          opacity: title,
          transform: `translateY(${interpolate(title, [0, 1], [30, 0])}px)`,
        }}
      >
        <RichText text={text} smallScale={0.6} serifScale={1.15} />
      </div>
      <div
        style={{
          position: "absolute",
          top: "16%",
          filter: "drop-shadow(0 30px 40px rgba(0,0,0,.4))",
          opacity: img,
          transform: `translateY(${interpolate(img, [0, 1], [80, 0])}px) scale(${interpolate(img, [0, 1], [0.8, 1])})`,
        }}
      >
        <Sticker src={image} size={imageSize} />
      </div>
      {stickers ? <FloatingIcons icons={stickers} durationInFrames={durationInFrames} /> : null}
    </AbsoluteFill>
  );
};
