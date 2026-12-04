import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { EDIT } from "./edit";
import { FPS, HEIGHT, WIDTH, s } from "./lib/time";
import captions from "./captions.json";
import type { Word } from "./types";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Video"
    component={Video}
    durationInFrames={s(EDIT.durationInSeconds)}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{ plan: EDIT, words: captions as Word[] }}
  />
);
