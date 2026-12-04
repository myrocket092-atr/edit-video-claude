import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { FloatingIcon } from "../../types";
import { Sticker } from "../../lib/Sticker";

/** Ikon 3D yang "pop" masuk, lepas tu terapung perlahan. */
export const FloatingIcons: React.FC<{ icons: FloatingIcon[]; durationInFrames: number }> = ({
  icons,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      {icons.map((icon, i) => {
        const size = icon.size ?? 200;
        const delay = Math.round((icon.delay ?? i * 0.06) * fps);
        const pop = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 170 } });
        const bob = Math.sin((frame + i * 17) / 22) * 12;
        const sway = Math.cos((frame + i * 11) / 30) * 4;
        const scale = pop * exit;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${icon.x}%`,
              top: `${icon.y}%`,
              transform: `translate(-50%, -50%) translateY(${bob}px) rotate(${(icon.rotate ?? 0) + sway}deg) scale(${scale})`,
              filter: `blur(${icon.blur ?? 0}px) drop-shadow(0 18px 28px rgba(0,0,0,.35))`,
              opacity: Math.min(1, scale * 1.5),
            }}
          >
            <Sticker src={icon.src} size={size} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
