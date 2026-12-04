import type { EditPlan, Segment } from "../../types";
import { totalDuration } from "../../lib/segments";

/**
 * THM Pop-Up Live 2026 — Call for Vendors (versi baru).
 *
 * Sumber: public/footage/thm.mp4 (video asal 43.6s, caption lama dah "terbakar").
 * Potong jadi ~34s: buang ulangan "THM Pop-Up Live 2026", jeda, dan pendekkan poster.
 * Semua masa overlay di bawah = masa dalam video AKHIR.
 */
const SEGMENTS: Segment[] = [
  { start: 0.3, end: 4.85 }, // "Calling for vendor untuk THM Pop-Up Live 2026"  → 0.00–4.55
  { start: 7.72, end: 29.95 }, // "akan berlangsung … 22 Disember 2026"           → 4.55–26.78
  { start: 30.05, end: 37.55 }, // "Jadi hampa tunggu apa lagi … di sana" + poster → 26.78–34.28
];

export const PLAN: EditPlan = {
  footage: "footage/thm.mp4",
  cutout: null,
  segments: SEGMENTS,
  durationInSeconds: totalDuration(SEGMENTS),
  background: "party",
  captionStyle: "karaoke",
  captionY: 73.8,
  accent: "#ffd43b", // kuning poster
  // Sorok caption lama dalam footage (kedudukan sama dengan caption baru)
  mask: { x: 50, y: 73.8, width: 92, height: 7.5 },
  grade: "saturate(1.15) contrast(1.06) brightness(1.02)",
  emphasis: ["vendor", "dm", "deadline"],

  overlays: [
    // ── HOOK (0–4.5s) ─────────────────────────────────────────
    { type: "sfx", from: 0, to: 0.6, src: "sfx/whoosh.wav", volume: 0.5 },
    { type: "title", from: 0, to: 2.0, variant: "bold", text: "Calling for *vendors!* 📣", y: 7, size: 118 },
    { type: "sfx", from: 1.95, to: 2.3, src: "sfx/pop.wav" },
    { type: "image", from: 1.95, to: 4.55, src: "assets/thm-logo.png", y: 13, width: 470 },

    // ── INFO EVENT ───────────────────────────────────────────
    { type: "zoom", from: 4.55, to: 7.5, scale: 1.1 },
    { type: "sfx", from: 5.5, to: 5.9, src: "sfx/pop.wav" },
    { type: "infoCard", from: 5.5, to: 7.55, icon: "🎉", label: "Tarikh", value: "30 Dis 2026" },
    { type: "sfx", from: 7.55, to: 7.9, src: "sfx/pop.wav" },
    { type: "infoCard", from: 7.55, to: 9.9, icon: "📍", label: "Atrium", value: "Kangar Jaya Mall" },

    // ── JENIS VENDOR (caption disorok, senarai yang "bercakap") ──
    {
      type: "list",
      from: 9.9,
      to: 15.0,
      y: 44,
      heading: "Kami cari vendor:",
      items: [
        { icon: "🍔", label: "Makanan", at: 11.8 },
        { icon: "🎨", label: "Kraftangan", at: 13.0 },
        { icon: "🎸", label: "Muzik", at: 14.35 },
      ],
    },
    { type: "sfx", from: 11.8, to: 12.1, src: "sfx/pop.wav" },
    { type: "sfx", from: 13.0, to: 13.3, src: "sfx/pop.wav" },
    { type: "sfx", from: 14.35, to: 14.65, src: "sfx/pop.wav" },

    // ── "Jom join kami sekarang" + transition ────────────────
    { type: "zoom", from: 15.0, to: 16.1, scale: 1.18 },
    { type: "sfx", from: 15.75, to: 16.4, src: "sfx/whoosh.wav", volume: 0.6 },
    { type: "flash", from: 15.85, to: 16.6 },

    // ── CTA DM ───────────────────────────────────────────────
    { type: "sfx", from: 18.6, to: 18.9, src: "sfx/pop.wav" },
    { type: "infoCard", from: 18.6, to: 20.4, icon: "💬", label: "DM kami", value: "@twinnieshomemusic" },
    { type: "zoom", from: 20.2, to: 22.8, scale: 1.1 },

    // ── DEADLINE (urgent) ────────────────────────────────────
    { type: "sfx", from: 22.9, to: 24.0, src: "sfx/ding.wav", volume: 0.5 },
    { type: "infoCard", from: 22.9, to: 26.78, icon: "⏰", label: "Deadline daftar", value: "22 Dis 2026", urgent: true },

    // ── PENUTUP ──────────────────────────────────────────────
    { type: "zoom", from: 26.78, to: 30.4, scale: 1.1 },
    { type: "title", from: 27.2, to: 29.3, variant: "bold", text: "Tunggu apa *lagi?*", y: 8, size: 120 },
    { type: "sfx", from: 30.35, to: 31.0, src: "sfx/whoosh.wav", volume: 0.5 },
    { type: "poster", from: 30.45, to: 34.28, image: "assets/thm-poster.jpg", cta: "📲 019-467 9690" },
    { type: "sfx", from: 31.1, to: 31.4, src: "sfx/pop.wav" },
  ],
};
