import type { EditPlan } from "../../types";

/**
 * ✏️  PELAN EDIT — fail utama yang awak (atau Claude) ubah.
 *
 * Semua masa dalam SAAT, ikut timestamp dalam src/captions.json.
 * Gambar: letak PNG dalam public/assets/ dan tulis "assets/nama.png".
 * Emoji (cth. "💡") boleh guna sebagai pengganti sementara.
 *
 * Gaya teks:  *perkataan* = serif italic,  _perkataan_ = saiz kecil.
 */
export const PLAN: EditPlan = {
  footage: null, // cth. "footage/rakaman.mp4"
  cutout: null, // cth. "footage/cutout.webm" (background dah dibuang)
  durationInSeconds: 15,
  background: "blue",
  emphasis: ["perasan", "jawapan", "berbeza"],

  overlays: [
    // 1. Hook — tajuk besar + ikon terapung
    { type: "title", from: 0.2, to: 1.9, text: "*perasan?*", size: 190 },
    {
      type: "icons",
      from: 0.2,
      to: 1.9,
      icons: [
        { src: "📸", x: 12, y: 36, size: 230, rotate: -8 },
        { src: "🔍", x: 28, y: 43, size: 150 },
        { src: "🎓", x: 30, y: 30, size: 170, rotate: -10 },
        { src: "💬", x: 74, y: 31, size: 150 },
        { src: "🎵", x: 90, y: 34, size: 220, rotate: 8 },
        { src: "💡", x: 89, y: 50, size: 180 },
        { src: "🤖", x: 9, y: 50, size: 200, rotate: -6 },
        { src: "💬", x: 92, y: 62, size: 260, blur: 10 }, // "dekat kamera" — kabur
        { src: "🎵", x: 4, y: 66, size: 280, blur: 12, rotate: -12 },
      ],
    },

    // 2. Gen Z vs Millennial + punch-in zoom
    { type: "zoom", from: 1.9, to: 5.6, scale: 1.12 },
    {
      type: "versus",
      from: 1.9,
      to: 5.6,
      left: { label: "Gen Z", image: "🧑‍🎤" },
      right: { label: "Millennial", image: "🧑‍💼" },
    },

    // 3. Ilustrasi atas kepala
    {
      type: "imageTitle",
      from: 5.7,
      to: 7.3,
      text: "Millennial _buka_ *Google*",
      image: "🧑‍💻",
      stickers: [{ src: "🔍", x: 78, y: 26, size: 190, rotate: 10 }],
    },
    {
      type: "imageTitle",
      from: 7.3,
      to: 9.1,
      text: "Gen Z _buka_ *TikTok*",
      image: "🤳",
      stickers: [
        { src: "🎵", x: 22, y: 24, size: 170, rotate: -10 },
        { src: "📸", x: 80, y: 30, size: 160, rotate: 8 },
      ],
    },

    // 4. Kad skrin penuh bernombor (caption disembunyi automatik)
    {
      type: "numberCard",
      from: 9.2,
      to: 12.5,
      number: 1,
      kicker: "Yang pertama",
      title: "Cara cari *Jawapan*",
      step: 1,
      totalSteps: 3,
      stickers: [
        { src: "🎵", x: 22, y: 52, size: 170, rotate: -10 },
        { src: "📸", x: 13, y: 61, size: 140, rotate: -8 },
        { src: "🔍", x: 52, y: 52, size: 150 },
        { src: "💡", x: 84, y: 57, size: 160, rotate: 10 },
        { src: "🧑‍🎤", x: 30, y: 74, size: 360 },
        { src: "🧑‍💻", x: 68, y: 74, size: 360 },
      ],
    },

    // 5. Penutup
    { type: "zoom", from: 12.6, to: 15, scale: 1.08 },
  ],
};
