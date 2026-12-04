import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/** Nilai 0→1 masuk (spring) dan 1→0 keluar pada hujung Sequence. */
export const useInOut = (durationInFrames: number, delayFrames = 0, outFrames = 8) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - delayFrames, fps, config: { damping: 14, stiffness: 160 } });
  const exit = interpolate(frame, [durationInFrames - outFrames, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return Math.min(enter, exit);
};
