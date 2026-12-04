export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Tukar saat → frame. */
export const s = (seconds: number) => Math.round(seconds * FPS);
