import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { PROJECTS } from "./projects";
import { FPS, HEIGHT, WIDTH, s } from "./lib/time";

export const RemotionRoot: React.FC = () => (
  <>
    {PROJECTS.map((p) => (
      <Composition
        key={p.id}
        id={p.id}
        component={Video}
        durationInFrames={s(p.plan.durationInSeconds)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ plan: p.plan, words: p.words }}
      />
    ))}
  </>
);
