import type { BackgroundName } from "./lib/theme";

/** Satu perkataan dari transkrip (masa dalam saat). */
export type Word = { text: string; start: number; end: number };

/** Ikon/sticker terapung. x,y = kedudukan tengah dalam % skrin (0–100). */
export type FloatingIcon = {
  src: string; // "assets/tiktok.png" atau emoji "🎵"
  x: number;
  y: number;
  size?: number; // px, default 200
  blur?: number; // px — kesan "depth of field", cth. 8 untuk ikon "dekat kamera"
  rotate?: number; // darjah
  delay?: number; // saat selepas overlay bermula
};

type Timed = { from: number; to: number }; // saat

export type Overlay = Timed &
  (
    | {
        /** Tajuk besar di atas kepala, cth. "*perasan?*" */
        type: "title";
        text: string;
        y?: number; // % dari atas, default 14
        size?: number; // px, default 150
      }
    | {
        /** Ikon-ikon terapung di sekeliling orang */
        type: "icons";
        icons: FloatingIcon[];
      }
    | {
        /** Dua kad "A vs B" */
        type: "versus";
        left: { label: string; image: string };
        right: { label: string; image: string };
        y?: number; // % dari atas, default 30
      }
    | {
        /** Tajuk + gambar di atas kepala, cth. "Millennial buka *Google*" */
        type: "imageTitle";
        text: string;
        image: string;
        imageSize?: number; // default 620
        stickers?: FloatingIcon[];
      }
    | {
        /** Kad skrin penuh bernombor: "1 · Yang pertama · Cara cari *Jawapan*" */
        type: "numberCard";
        number: number;
        kicker: string;
        title: string;
        stickers?: FloatingIcon[];
        step?: number; // titik pagination aktif (1-based)
        totalSteps?: number;
      }
    | {
        /** Zoom masuk perlahan pada talking head (punch-in) */
        type: "zoom";
        scale?: number; // default 1.15
      }
    | {
        /** Tukar latar belakang (hanya jika ada video cutout) */
        type: "background";
        background: BackgroundName;
      }
  );

export type EditPlan = {
  /** Rakaman asal dalam public/, cth. "footage/rakaman.mp4". null = guna placeholder. */
  footage: string | null;
  /**
   * Pilihan: versi rakaman yang background dah dibuang (WebM lutsinar / ProRes 4444),
   * cth. "footage/cutout.webm". Bila ada, latar asal diganti dengan `background`.
   */
  cutout: string | null;
  durationInSeconds: number;
  background: BackgroundName;
  /** Perkataan yang akan jadi serif italic dalam caption (huruf kecil). */
  emphasis: string[];
  /** Senarai lapisan grafik. Caption disembunyi automatik masa numberCard. */
  overlays: Overlay[];
};
