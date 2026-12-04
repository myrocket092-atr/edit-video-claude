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

type Timed = { from: number; to: number }; // saat (masa dalam video AKHIR)

export type Overlay = Timed &
  (
    | {
        /** Tajuk besar, cth. "*perasan?*" */
        type: "title";
        text: string;
        y?: number; // % dari atas, default 14
        size?: number; // px, default 150
        /** "serif" = gaya elegan (default), "bold" = huruf besar tebal + outline (gaya TikTok) */
        variant?: "serif" | "bold";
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
        y?: number;
      }
    | {
        /** Tajuk + gambar di atas kepala, cth. "Millennial _buka_ *Google*" */
        type: "imageTitle";
        text: string;
        image: string;
        imageSize?: number;
        stickers?: FloatingIcon[];
      }
    | {
        /** Kad skrin penuh bernombor: "1 · Yang pertama · Cara cari *Jawapan*" */
        type: "numberCard";
        number: number;
        kicker: string;
        title: string;
        stickers?: FloatingIcon[];
        step?: number;
        totalSteps?: number;
      }
    | {
        /** Gambar/logo yang pop masuk, cth. logo event */
        type: "image";
        src: string;
        x?: number; // % (default 50)
        y?: number; // % (default 18)
        width?: number; // px (default 600)
      }
    | {
        /** Kad info: ikon + label kecil + nilai besar, cth. 📅 TARIKH · 30 DIS 2026 */
        type: "infoCard";
        icon: string;
        label: string;
        value: string;
        y?: number; // % dari atas, default 16
        /** true = merah + goyang (untuk deadline) */
        urgent?: boolean;
      }
    | {
        /** Senarai yang muncul satu-satu ikut masa disebut */
        type: "list";
        heading?: string;
        items: { icon: string; label: string; at: number }[]; // at = saat (masa akhir)
        y?: number;
      }
    | {
        /** Kad penutup skrin penuh: poster + CTA */
        type: "poster";
        image: string;
        cta?: string;
      }
    | {
        /** B-roll animasi pasar/gerai di bahagian atas (guna bersama `split`) */
        type: "market";
        heading?: string;
        stalls: { label: string; vendor: string; goods: string[]; color: string; at: number }[];
        height?: number; // % skrin, default 50
      }
    | {
        /** Tolak talking head ke bawah supaya ada ruang untuk b-roll di atas */
        type: "split";
        shift?: number; // % skrin, default 30
      }
    | {
        /** Transition kilatan cahaya (light leak) */
        type: "flash";
      }
    | {
        /** Sound effect: "sfx/pop.wav", "sfx/whoosh.wav", "sfx/ding.wav" */
        type: "sfx";
        src: string;
        volume?: number;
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

/** Julat masa dalam rakaman ASAL (saat). */
export type Segment = { start: number; end: number };

/** Kotak kabur untuk sorok teks yang dah "terbakar" dalam video asal. Nilai dalam %. */
export type Mask = { x: number; y: number; width: number; height: number };

export type EditPlan = {
  /** Rakaman dalam public/, cth. "footage/rakaman.mp4". null = guna placeholder. */
  footage: string | null;
  /** Pilihan: rakaman tanpa background (WebM lutsinar), cth. "footage/cutout.webm". */
  cutout: string | null;
  /**
   * Pilihan: bahagian rakaman asal yang disimpan, ikut turutan (jump cut).
   * Tiada = guna rakaman penuh. Transkrip dipetakan semula secara automatik.
   */
  segments?: Segment[];
  durationInSeconds: number;
  background: BackgroundName;
  /** "serif" = caption elegan (default), "karaoke" = HURUF BESAR + kotak highlight */
  captionStyle?: "serif" | "karaoke";
  /** Kedudukan caption, % dari atas (default 60) */
  captionY?: number;
  /** Warna utama (highlight caption, kad) */
  accent?: string;
  /** Kotak kabur untuk sorok caption lama dalam footage */
  mask?: Mask;
  /** Penapis warna CSS untuk footage, cth. "saturate(1.15) contrast(1.06)" */
  grade?: string;
  /** Perkataan yang akan diserlahkan dalam caption (huruf kecil). */
  emphasis: string[];
  /** Senarai lapisan grafik & bunyi. Caption disembunyi automatik masa numberCard/poster. */
  overlays: Overlay[];
};

/** Satu projek video = satu Composition dalam Remotion Studio. */
export type Project = { id: string; plan: EditPlan; words: Word[] };
