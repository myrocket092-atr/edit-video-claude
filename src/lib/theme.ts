import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });
const serif = loadSerif("italic", { weights: ["400"], subsets: ["latin"] });

export const FONT_SANS = sans.fontFamily;
export const FONT_SERIF = serif.fontFamily;

export const COLORS = {
  navy: "#0b2a6b",
  navyDeep: "#061a45",
  blue: "#1f4fb8",
  paper: "#f4f3ef",
  ink: "#141821",
  muted: "#6b6f78",
  white: "#ffffff",
};

/** Latar belakang siap pakai. Tambah sendiri di sini. */
export const BACKGROUNDS = {
  blue: `radial-gradient(120% 70% at 50% 25%, ${COLORS.blue} 0%, ${COLORS.navy} 45%, ${COLORS.navyDeep} 100%)`,
  paper: COLORS.paper,
  dark: "radial-gradient(120% 80% at 50% 30%, #2a2d35 0%, #0d0f14 100%)",
} as const;

export type BackgroundName = keyof typeof BACKGROUNDS;
