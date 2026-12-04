import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { EditPlan, Overlay, Word } from "./types";
import { s } from "./lib/time";
import { TalkingHead } from "./components/TalkingHead";
import { Captions } from "./components/Captions";
import { Title } from "./components/overlays/Title";
import { FloatingIcons } from "./components/overlays/FloatingIcons";
import { Versus } from "./components/overlays/Versus";
import { ImageTitle } from "./components/overlays/ImageTitle";
import { NumberCard } from "./components/overlays/NumberCard";

const active = (o: Overlay, t: number) => t >= o.from && t < o.to;

/** Skala zoom semasa — naik perlahan dalam setiap overlay "zoom". */
const useZoom = (overlays: Overlay[]) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const z = overlays.find((o) => o.type === "zoom" && active(o, t));
  if (!z || z.type !== "zoom") return 1;
  const target = z.scale ?? 1.15;
  return interpolate(t, [z.from, z.from + 0.35, z.to - 0.25, z.to], [1, target, target * 1.02, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

const OverlayView: React.FC<{ o: Overlay; durationInFrames: number }> = ({ o, durationInFrames }) => {
  switch (o.type) {
    case "title":
      return <Title text={o.text} y={o.y} size={o.size} durationInFrames={durationInFrames} />;
    case "icons":
      return <FloatingIcons icons={o.icons} durationInFrames={durationInFrames} />;
    case "versus":
      return <Versus left={o.left} right={o.right} y={o.y} durationInFrames={durationInFrames} />;
    case "imageTitle":
      return (
        <ImageTitle
          text={o.text}
          image={o.image}
          imageSize={o.imageSize}
          stickers={o.stickers}
          durationInFrames={durationInFrames}
        />
      );
    case "numberCard":
      return (
        <NumberCard
          number={o.number}
          kicker={o.kicker}
          title={o.title}
          stickers={o.stickers}
          step={o.step}
          totalSteps={o.totalSteps}
          durationInFrames={durationInFrames}
        />
      );
    default:
      return null; // zoom & background diurus oleh TalkingHead
  }
};

export const Video: React.FC<{ plan: EditPlan; words: Word[] }> = ({ plan, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scale = useZoom(plan.overlays);
  const bg = plan.overlays.find((o) => o.type === "background" && active(o, t));
  const background = bg && bg.type === "background" ? bg.background : plan.background;

  const fullCards = plan.overlays.filter((o) => o.type === "numberCard");
  const captionsHidden = (time: number) => fullCards.some((o) => active(o, time));

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <TalkingHead footage={plan.footage} cutout={plan.cutout} background={background} scale={scale} />

      {/* Gelapkan sedikit bahagian atas supaya tajuk putih jelas */}
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,.25) 100%)" }}
      />

      {plan.overlays
        .filter((o) => o.type !== "numberCard" && o.type !== "zoom" && o.type !== "background")
        .map((o, i) => (
          <Sequence key={i} from={s(o.from)} durationInFrames={s(o.to - o.from)} layout="none">
            <OverlayView o={o} durationInFrames={s(o.to - o.from)} />
          </Sequence>
        ))}

      <Captions words={words} emphasis={plan.emphasis} hidden={captionsHidden} />

      {/* Kad skrin penuh sentiasa paling atas */}
      {fullCards.map((o, i) => (
        <Sequence key={`card-${i}`} from={s(o.from)} durationInFrames={s(o.to - o.from)}>
          <OverlayView o={o} durationInFrames={s(o.to - o.from)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
