import React, { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { EditPlan, Overlay, Word } from "./types";
import { s } from "./lib/time";
import { remapWords } from "./lib/segments";
import { TalkingHead } from "./components/TalkingHead";
import { Captions } from "./components/Captions";
import { Title } from "./components/overlays/Title";
import { FloatingIcons } from "./components/overlays/FloatingIcons";
import { Versus } from "./components/overlays/Versus";
import { ImageTitle } from "./components/overlays/ImageTitle";
import { NumberCard } from "./components/overlays/NumberCard";
import { ImageOverlay } from "./components/overlays/ImageOverlay";
import { InfoCard } from "./components/overlays/InfoCard";
import { List } from "./components/overlays/List";
import { Poster } from "./components/overlays/Poster";
import { Flash } from "./components/overlays/Flash";
import { Market } from "./components/overlays/Market";

const DEFAULT_ACCENT = "#ffd43b";
const active = (o: Overlay, t: number) => t >= o.from && t < o.to;
/** Overlay skrin penuh: dilukis paling atas & caption disembunyi. */
const isFullScreen = (o: Overlay) => o.type === "numberCard" || o.type === "poster";
/** Bukan grafik — diurus berasingan. */
const isNonVisual = (o: Overlay) =>
  o.type === "zoom" || o.type === "background" || o.type === "sfx" || o.type === "split";

/** Anjakan talking head ke bawah semasa overlay "split" (masuk & keluar dengan lancar). */
const useSplit = (overlays: Overlay[]) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const o = overlays.find((x) => x.type === "split" && active(x, t));
  if (!o || o.type !== "split") return 0;
  const shift = o.shift ?? 30;
  const inP = spring({ frame: frame - Math.round(o.from * fps), fps, config: { damping: 18, stiffness: 120 } });
  const outP = interpolate(t, [o.to - 0.35, o.to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return shift * Math.min(inP, outP);
};

/** Skala zoom semasa — naik perlahan dalam setiap overlay "zoom". */
const useZoom = (overlays: Overlay[]) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const z = overlays.find((o) => o.type === "zoom" && active(o, t));
  if (!z || z.type !== "zoom") return 1;
  const target = z.scale ?? 1.15;
  return interpolate(t, [z.from, z.from + 0.3, z.to - 0.2, z.to], [1, target, target * 1.02, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

const OverlayView: React.FC<{ o: Overlay; accent: string; durationInFrames: number }> = ({ o, accent, durationInFrames }) => {
  switch (o.type) {
    case "title":
      return <Title text={o.text} y={o.y} size={o.size} variant={o.variant} accent={accent} durationInFrames={durationInFrames} />;
    case "icons":
      return <FloatingIcons icons={o.icons} durationInFrames={durationInFrames} />;
    case "versus":
      return <Versus left={o.left} right={o.right} y={o.y} durationInFrames={durationInFrames} />;
    case "imageTitle":
      return <ImageTitle text={o.text} image={o.image} imageSize={o.imageSize} stickers={o.stickers} durationInFrames={durationInFrames} />;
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
    case "image":
      return <ImageOverlay src={o.src} x={o.x} y={o.y} width={o.width} durationInFrames={durationInFrames} />;
    case "infoCard":
      return (
        <InfoCard icon={o.icon} label={o.label} value={o.value} y={o.y} urgent={o.urgent} accent={accent} durationInFrames={durationInFrames} />
      );
    case "list":
      return <List heading={o.heading} items={o.items} y={o.y} from={o.from} accent={accent} durationInFrames={durationInFrames} />;
    case "poster":
      return <Poster image={o.image} cta={o.cta} accent={accent} durationInFrames={durationInFrames} />;
    case "flash":
      return <Flash durationInFrames={durationInFrames} />;
    case "market":
      return <Market heading={o.heading} stalls={o.stalls} from={o.from} height={o.height} durationInFrames={durationInFrames} />;
    default:
      return null;
  }
};

export const Video: React.FC<{ plan: EditPlan; words: Word[] }> = ({ plan, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scale = useZoom(plan.overlays);
  const offsetY = useSplit(plan.overlays);
  const accent = plan.accent ?? DEFAULT_ACCENT;
  const bg = plan.overlays.find((o) => o.type === "background" && active(o, t));
  const background = bg && bg.type === "background" ? bg.background : plan.background;
  const outWords = useMemo(() => remapWords(words, plan.segments), [words, plan.segments]);

  // Caption disembunyi masa skrin penuh & senarai (senarai dah "cakap" benda sama)
  const captionsHidden = (time: number) =>
    plan.overlays.some((o) => (isFullScreen(o) || o.type === "list" || o.type === "market") && active(o, time));
  const seq = (o: Overlay) => ({ from: s(o.from), durationInFrames: Math.max(1, s(o.to - o.from)) });

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <TalkingHead
        footage={plan.footage}
        cutout={plan.cutout}
        segments={plan.segments}
        background={background}
        scale={scale}
        offsetY={offsetY}
        mask={plan.mask}
        grade={plan.grade}
      />

      {/* Gelapkan sedikit atas & bawah supaya teks putih jelas */}
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,.25) 100%)" }}
      />

      {plan.overlays
        .filter((o) => !isFullScreen(o) && !isNonVisual(o) && o.type !== "flash")
        .map((o, i) => (
          <Sequence key={i} {...seq(o)} layout="none">
            <OverlayView o={o} accent={accent} durationInFrames={seq(o).durationInFrames} />
          </Sequence>
        ))}

      <Captions
        words={outWords}
        emphasis={plan.emphasis}
        hidden={captionsHidden}
        y={plan.captionY}
        variant={plan.captionStyle}
        accent={accent}
      />

      {/* Skrin penuh & transition sentiasa paling atas */}
      {plan.overlays
        .filter((o) => isFullScreen(o) || o.type === "flash")
        .map((o, i) => (
          <Sequence key={`top-${i}`} {...seq(o)}>
            <OverlayView o={o} accent={accent} durationInFrames={seq(o).durationInFrames} />
          </Sequence>
        ))}

      {plan.overlays.map((o, i) =>
        o.type === "sfx" ? (
          <Sequence key={`sfx-${i}`} {...seq(o)}>
            <Audio src={staticFile(o.src)} volume={o.volume ?? 0.6} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
