import type { Segment, Word } from "../types";

/** Kedudukan setiap segmen dalam video akhir. */
export const layoutSegments = (segments: Segment[]) => {
  let out = 0;
  return segments.map((seg) => {
    const item = { ...seg, outStart: out };
    out += seg.end - seg.start;
    return item;
  });
};

/** Tukar masa rakaman asal → masa video akhir. null jika bahagian tu dipotong. */
export const sourceToOutput = (segments: Segment[] | undefined, t: number): number | null => {
  if (!segments || segments.length === 0) return t;
  for (const seg of layoutSegments(segments)) {
    if (t >= seg.start && t < seg.end) return seg.outStart + (t - seg.start);
  }
  return null;
};

/** Petakan transkrip ke masa video akhir & buang perkataan yang dipotong. */
export const remapWords = (words: Word[], segments: Segment[] | undefined): Word[] =>
  words.flatMap((w) => {
    const start = sourceToOutput(segments, w.start + 0.01);
    if (start === null) return [];
    const end = sourceToOutput(segments, Math.max(w.start + 0.02, w.end - 0.01));
    return [{ ...w, start, end: end ?? start + (w.end - w.start) }];
  });

export const totalDuration = (segments: Segment[]) =>
  segments.reduce((sum, seg) => sum + (seg.end - seg.start), 0);
