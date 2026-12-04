import React from "react";
import {
  AbsoluteFill,
  Audio,
  Freeze,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCreep } from "@remotion/google-fonts/Creepster";
import { loadFont as loadMono } from "@remotion/google-fonts/VT323";
import { BACKGROUNDS, FONT_BOLD, STROKE } from "../../lib/theme";

/**
 * "Kantoi dalam CCTV" — seram komedi → promo YESTHM 2026 Year End Sale.
 *
 * Fail diperlukan (public/):
 *   footage/cctv.mp4   rakaman CCTV 1280×720 (src asal: 23.7s)
 *   footage/promo.mp4  video telefon menegak 1080×1920 (pegang flyer)
 *   assets/yesthm-flyer.jpg, sfx/*.wav (python scripts/make_sfx.py)
 *
 * Semua masa di bawah dalam SAAT. A = masa video akhir, src = masa rakaman asal.
 */

const CREEP = loadCreep().fontFamily;
const MONO = loadMono().fontFamily;
const RED = "#ff2a2a";
const YELLOW = "#ffd43b";

// ── Garis masa ─────────────────────────────────────────────────
// Setiap babak CCTV: mula (A), julat src, kelajuan, & kamera (fokus + zoom)
type Shot = {
  at: number;
  src: [number, number];
  rate?: number;
  focus?: [number, number]; // titik fokus dalam piksel src (1280×720)
  zoom?: [number, number]; // zoom mula → akhir
  freeze?: boolean; // beku pada src[0]
};

const PAPER: [number, number] = [690, 300];
const FACE: [number, number] = [497, 250];
const CENTER: [number, number] = [690, 360];

const SHOTS: Shot[] = [
  { at: 2.4, src: [0, 5] }, // pemandangan biasa + tag SUSPEK
  { at: 7.4, src: [5, 9], rate: 4 }, // ▶▶ x4
  { at: 8.4, src: [9, 11.6], focus: PAPER, zoom: [1, 2.5] }, // ZOOM dokumen
  { at: 11.0, src: [11.6, 17.2], rate: 4 }, // ▶▶ x4
  { at: 12.4, src: [17.2, 19.95], focus: FACE, zoom: [1, 1.6] }, // tension → dia dongak
  { at: 15.15, src: [19.95, 19.95], focus: FACE, zoom: [3.3, 3.3], freeze: true }, // JUMPSCARE
];
const JUMPSCARE = 15.15;
const COMEDY = 16.9;
const STATIC_AT = 18.0;
const REVEAL = 18.4;
const END_CARD = 25.4;
export const CCTV_DURATION = 31;

// Panel CCTV dalam bingkai menegak
const PANEL = { top: 470, height: 960, width: 1080 };
const BASE = 1080 / 820; // zoom 1 = tunjuk lebar 820px dari src

/** Sumber CCTV diletak supaya `focus` berada di tengah panel. */
const CamView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [z0, z1] = shot.zoom ?? [1, 1];
  const focus = shot.focus ?? CENTER;
  const p = spring({ frame, fps, durationInFrames: Math.max(1, dur * fps), config: { damping: 200 } });
  const z = interpolate(p, [0, 1], [z0, z1]);
  // fokus beralih perlahan dari tengah → sasaran
  const fx = interpolate(p, [0, 1], [z0 === 1 ? CENTER[0] : focus[0], focus[0]]);
  const fy = interpolate(p, [0, 1], [z0 === 1 ? CENTER[1] : focus[1], focus[1]]);
  const k = BASE * z;
  const style: React.CSSProperties = {
    position: "absolute",
    width: 1280 * k,
    height: 720 * k,
    left: PANEL.width / 2 - fx * k,
    top: PANEL.height / 2 - fy * k,
    maxWidth: "none",
    filter: "saturate(0.55) contrast(1.15) brightness(0.92) sepia(0.15) hue-rotate(60deg)",
  };
  const video = (
    <OffthreadVideo
      src={staticFile("footage/cctv.mp4")}
      trimBefore={Math.round(shot.src[0] * fps)}
      playbackRate={shot.rate ?? 1}
      volume={0.35}
      muted={shot.freeze}
      style={style}
    />
  );
  return shot.freeze ? <Freeze frame={0}>{video}</Freeze> : video;
};

/** Garis imbasan, hingar & vinyet untuk rasa CCTV. */
const CctvTexture: React.FC<{ dark?: number }> = ({ dark = 0 }) => {
  const frame = useCurrentFrame();
  const flicker = 0.92 + random(`f${frame}`) * 0.08;
  const bar = (frame * 7) % (PANEL.height + 200);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,.22) 0 2px, transparent 2px 5px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: bar - 200, height: 120, background: "linear-gradient(180deg, transparent, rgba(255,255,255,.06), transparent)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(75% 65% at 50% 50%, transparent 40%, rgba(0,0,0,${0.55 + dark}) 100%)` }} />
      <AbsoluteFill style={{ background: "black", opacity: 1 - flicker }} />
    </AbsoluteFill>
  );
};

/** HUD kamera keselamatan: REC, nama kamera, cap masa berjalan. */
const Hud: React.FC<{ srcTime: number; label?: string }> = ({ srcTime, label }) => {
  const frame = useCurrentFrame();
  const base = 15 * 3600 + 9 * 60 + 50; // 15:09:50 pada src 0
  const secs = Math.floor(base + srcTime);
  const hh = String(Math.floor(secs / 3600)).padStart(2, "0");
  const mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  const on = Math.floor(frame / 15) % 2 === 0;
  const txt: React.CSSProperties = { fontFamily: MONO, fontSize: 52, color: "#e9ffe9", textShadow: "0 0 8px rgba(120,255,120,.6)" };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 20, left: 28, display: "flex", alignItems: "center", gap: 14, ...txt }}>
        <div style={{ width: 26, height: 26, borderRadius: "50%", background: RED, opacity: on ? 1 : 0.2, boxShadow: `0 0 16px ${RED}` }} />
        REC
      </div>
      <div style={{ position: "absolute", top: 20, right: 28, ...txt }}>CAM 02 · KAUNTER</div>
      <div style={{ position: "absolute", bottom: 18, left: 28, ...txt }}>04-12-2026 {hh}:{mm}:{ss}</div>
      {label ? <div style={{ position: "absolute", bottom: 18, right: 28, ...txt, color: YELLOW }}>{label}</div> : null}
      {/* sudut bingkai */}
      {[
        { top: 90, left: 24, b: "borderTop borderLeft" },
        { top: 90, right: 24, b: "borderTop borderRight" },
        { bottom: 90, left: 24, b: "borderBottom borderLeft" },
        { bottom: 90, right: 24, b: "borderBottom borderRight" },
      ].map(({ b, ...pos }, i) => {
        const st: React.CSSProperties = { position: "absolute", width: 70, height: 70, ...pos };
        for (const side of b.split(" ")) (st as Record<string, string>)[side] = "5px solid rgba(233,255,233,.8)";
        return <div key={i} style={st} />;
      })}
    </AbsoluteFill>
  );
};

/** Kotak SUSPEK (koordinat src, ditukar ke panel pada zoom 1). */
const SuspectBox: React.FC<{ box: [number, number, number, number]; label: string; delay: number }> = ({ box, label, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay * fps, fps, config: { damping: 9, stiffness: 220 } });
  const [x0, y0, x1, y1] = box;
  const tx = (x: number) => PANEL.width / 2 + (x - CENTER[0]) * BASE;
  const ty = (y: number) => PANEL.height / 2 + (y - CENTER[1]) * BASE;
  const blink = Math.floor(frame / 8) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        left: tx(x0),
        top: ty(y0),
        width: tx(x1) - tx(x0),
        height: ty(y1) - ty(y0),
        border: `5px solid ${RED}`,
        boxShadow: `0 0 20px ${RED}`,
        transform: `scale(${interpolate(p, [0, 1], [1.6, 1])})`,
        opacity: p,
      }}
    >
      <div style={{ position: "absolute", top: -62, left: -5, padding: "2px 14px", background: RED, fontFamily: MONO, fontSize: 48, color: "white", opacity: blink ? 1 : 0.7 }}>
        {label}
      </div>
    </div>
  );
};

/** Teks seram (Creepster) yang bergetar. */
const CreepText: React.FC<{ text: string; y: number; size?: number; color?: string; dur: number }> = ({ text, y, size = 92, color = "#f2f2f2", dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 20 } });
  const out = interpolate(frame, [dur * fps - 6, dur * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const jx = (random(`x${frame}`) - 0.5) * 4;
  const jy = (random(`y${frame}`) - 0.5) * 4;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        width: "100%",
        textAlign: "center",
        fontFamily: CREEP,
        fontSize: size,
        lineHeight: 1.05,
        color,
        textShadow: `0 0 30px ${color === "#f2f2f2" ? "rgba(255,0,0,.55)" : "rgba(255,0,0,.9)"}, 0 6px 0 #000`,
        transform: `translate(${jx}px, ${jy}px) scale(${interpolate(p, [0, 1], [1.3, 1])})`,
        opacity: Math.min(p, out),
        filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
        padding: "0 40px",
      }}
    >
      {text}
    </div>
  );
};

/** Teks komedi tebal (Montserrat + outline). */
const BoldText: React.FC<{ text: string; y: number; size?: number; color?: string; dur: number; rotate?: number }> = ({
  text,
  y,
  size = 84,
  color = "white",
  dur,
  rotate = -3,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 10, stiffness: 200 } });
  const out = interpolate(frame, [dur * fps - 6, dur * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        width: "100%",
        textAlign: "center",
        fontFamily: FONT_BOLD,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.05,
        textTransform: "uppercase",
        color,
        ...STROKE,
        WebkitTextStroke: `${Math.round(size / 8)}px #000`,
        filter: "drop-shadow(0 8px 0 rgba(0,0,0,.85))",
        transform: `scale(${interpolate(p, [0, 1], [0.4, 1])}) rotate(${rotate}deg)`,
        opacity: Math.min(1, p * 2) * out,
        padding: "0 30px",
      }}
    >
      {text}
    </div>
  );
};

/** Baris status di bawah panel CCTV — berubah ikut babak. */
const StatusLine: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 8) % 2 === 0;
  const [text, color] =
    t >= COMEDY
      ? ["SAMBUNGAN TERPUTUS...", "#9dff9d"]
      : t >= JUMPSCARE
        ? ["⚠ SUSPEK SEDAR DIRAKAM ⚠", RED]
        : t >= 12.4
          ? ["● PERGERAKAN DIKESAN", RED]
          : ["● LIVE · MERAKAM", "#9dff9d"];
  return (
    <div
      style={{
        position: "absolute",
        top: PANEL.top + PANEL.height + 50,
        width: "100%",
        textAlign: "center",
        fontFamily: MONO,
        fontSize: t >= JUMPSCARE && t < COMEDY ? 84 : 64,
        color,
        textShadow: `0 0 18px ${color}`,
        opacity: blink || t < 12.4 ? 1 : 0.35,
      }}
    >
      {text}
    </div>
  );
};

/** Intro: skrin hitam, teks "taip" satu-satu. */
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = ["▮ RAKAMAN CCTV", "TWINNIES HOME MUSIC", "04 DIS 2026 · 3:09 PTG", "⚠ AKTIVITI MENCURIGAKAN"];
  return (
    <AbsoluteFill style={{ background: "#050805", justifyContent: "center", alignItems: "flex-start", padding: "0 90px" }}>
      {lines.map((l, i) => {
        const start = i * 0.45 * fps;
        const chars = Math.max(0, Math.floor((frame - start) / 1.2));
        const last = i === lines.length - 1;
        const blink = Math.floor(frame / 5) % 2 === 0;
        return (
          <div
            key={i}
            style={{
              fontFamily: MONO,
              fontSize: last ? 78 : 70,
              color: last ? (blink ? RED : "#7a1111") : "#c8ffc8",
              textShadow: last ? `0 0 20px ${RED}` : "0 0 10px rgba(120,255,120,.6)",
              marginBottom: 18,
              whiteSpace: "pre",
            }}
          >
            {l.slice(0, chars)}
            {chars > 0 && chars < l.length ? "█" : ""}
          </div>
        );
      })}
      <CctvTexture />
    </AbsoluteFill>
  );
};

/** Skrin "salji" TV untuk transition. */
const Static: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#777" }}>
      <svg width="100%" height="100%">
        <filter id={`n${frame}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#n${frame})`} />
      </svg>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,.35) 0 3px, transparent 3px 6px)" }} />
    </AbsoluteFill>
  );
};

/** Progres "analisis" semasa zoom dokumen. */
const Analyse: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pct = Math.min(100, Math.floor(interpolate(frame, [0.4 * fps, (dur - 0.7) * fps], [0, 100], { extrapolateLeft: "clamp" })));
  const done = pct >= 100;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* grid hijau */}
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(80,255,120,.18) 2px, transparent 2px), linear-gradient(90deg, rgba(80,255,120,.18) 2px, transparent 2px)",
          backgroundSize: "90px 90px",
        }}
      />
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 120, fontFamily: MONO, fontSize: 54, color: done ? RED : "#9dff9d", textShadow: "0 0 10px currentColor" }}>
        {done ? "⚠ DOKUMEN SULIT DIKESAN" : `🔍 MENGANALISIS DOKUMEN... ${pct}%`}
        <div style={{ marginTop: 12, height: 22, border: "3px solid currentColor" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: "currentColor" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CctvVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (sec: number) => Math.round(sec * fps);

  // Shot semasa → masa src untuk HUD
  const shotIdx = SHOTS.findIndex((s, i) => t >= s.at && t < (SHOTS[i + 1]?.at ?? COMEDY + 1.1));
  const shot = SHOTS[shotIdx];
  const srcTime = shot ? shot.src[0] + (t - shot.at) * (shot.rate ?? 1) : 0;
  const inCctv = t >= SHOTS[0].at && t < STATIC_AT;

  // Gegaran kamera semasa jumpscare
  const scare = t >= JUMPSCARE && t < COMEDY;
  const shake = scare ? interpolate(t, [JUMPSCARE, COMEDY], [26, 4]) : t > 13.6 && t < JUMPSCARE ? 3 : 0;
  const sx = (random(`sx${frame}`) - 0.5) * shake;
  const sy = (random(`sy${frame}`) - 0.5) * shake;

  return (
    <AbsoluteFill style={{ background: "#070907" }}>
      {/* ── INTRO ──────────────────────────────────── */}
      <Sequence from={0} durationInFrames={f(SHOTS[0].at)}>
        <Intro />
      </Sequence>

      {/* ── BABAK CCTV ─────────────────────────────── */}
      {inCctv ? (
        <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
          <div
            style={{
              position: "absolute",
              top: PANEL.top,
              left: 0,
              width: PANEL.width,
              height: PANEL.height,
              overflow: "hidden",
              background: "black",
              filter: scare ? "drop-shadow(10px 0 0 rgba(255,0,0,.7)) drop-shadow(-10px 0 0 rgba(0,255,255,.6))" : undefined,
            }}
          >
            {SHOTS.map((s, i) => {
              const end = SHOTS[i + 1]?.at ?? STATIC_AT;
              return (
                <Sequence key={i} from={f(s.at)} durationInFrames={f(end - s.at)} layout="none">
                  <CamView shot={s} dur={end - s.at} />
                </Sequence>
              );
            })}
            <CctvTexture dark={t > 12.4 && t < JUMPSCARE ? interpolate(t, [12.4, JUMPSCARE], [0, 0.35]) : 0} />
            <Sequence from={f(2.4)} durationInFrames={f(5)} layout="none">
              <SuspectBox box={[330, 160, 600, 640]} label="SUSPEK #1" delay={0.8} />
              <SuspectBox box={[770, 200, 1090, 630]} label="SUSPEK #2" delay={1.2} />
            </Sequence>
            <Sequence from={f(8.4)} durationInFrames={f(2.6)} layout="none">
              <Analyse dur={2.6} />
            </Sequence>
            <Hud
              srcTime={srcTime}
              label={shot?.rate ? `▶▶ x${shot.rate}` : t >= 8.4 && t < 11 ? "ZOOM x2.5" : undefined}
            />
            {/* kilat merah jumpscare */}
            {scare ? (
              <AbsoluteFill
                style={{
                  background: RED,
                  mixBlendMode: "multiply",
                  opacity: 0.7 + 0.25 * Math.sin((t - JUMPSCARE) * 30),
                }}
              />
            ) : null}
          </div>
        </AbsoluteFill>
      ) : null}

      {/* status di bawah panel */}
      {inCctv ? <StatusLine t={t} /> : null}

      {/* kilat putih tepat masa jumpscare */}
      <Sequence from={f(JUMPSCARE)} durationInFrames={3}>
        <AbsoluteFill style={{ background: "white" }} />
      </Sequence>

      {/* ── TEKS CCTV ──────────────────────────────── */}
      <Sequence from={f(2.6)} durationInFrames={f(2.3)}>
        <CreepText text="Pekerja kedai ni..." y={250} size={112} dur={2.3} />
      </Sequence>
      <Sequence from={f(4.9)} durationInFrames={f(2.5)}>
        <CreepText text="buat apa senyap-senyap?! 🤨" y={160} size={104} dur={2.5} />
      </Sequence>
      <Sequence from={f(7.4)} durationInFrames={f(1.0)}>
        <CreepText text="..." y={200} size={180} dur={1} />
      </Sequence>
      <Sequence from={f(8.5)} durationInFrames={f(2.5)}>
        <CreepText text="Apa kertas tu?! 👀" y={250} size={112} dur={2.5} />
      </Sequence>
      <Sequence from={f(12.6)} durationInFrames={f(2.5)}>
        <CreepText text="Eh... kejap..." y={250} size={120} dur={2.5} />
      </Sequence>
      <Sequence from={f(JUMPSCARE)} durationInFrames={f(COMEDY - JUMPSCARE)}>
        <CreepText text="DIA NAMPAK KITA!! 😱" y={150} size={150} color={RED} dur={COMEDY - JUMPSCARE} />
      </Sequence>
      <Sequence from={f(COMEDY)} durationInFrames={f(STATIC_AT - COMEDY)}>
        <BoldText text="...okay okay, kami mengaku 😅" y={180} size={88} dur={STATIC_AT - COMEDY} />
      </Sequence>

      {/* ── STATIC ─────────────────────────────────── */}
      <Sequence from={f(STATIC_AT)} durationInFrames={f(REVEAL - STATIC_AT)}>
        <Static />
      </Sequence>

      {/* ── REVEAL: video promo ───────────────────── */}
      <Sequence from={f(REVEAL)} durationInFrames={f(END_CARD - REVEAL)}>
        <AbsoluteFill>
          <OffthreadVideo src={staticFile("footage/promo.mp4")} volume={0.5} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(1.12) contrast(1.05)" }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, transparent 25%, transparent 75%, rgba(0,0,0,.4) 100%)" }} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={f(REVEAL + 0.2)} durationInFrames={f(2.6)}>
        <BoldText text="Rupa-rupanya diorang tengah rancang..." y={70} size={66} dur={2.6} rotate={-2} />
      </Sequence>
      <Sequence from={f(REVEAL + 2.8)} durationInFrames={f(END_CARD - REVEAL - 2.8)}>
        <BoldText text="🔥 Year End Sale! 🔥" y={70} size={100} color={YELLOW} dur={END_CARD - REVEAL - 2.8} />
      </Sequence>
      <Sequence from={f(REVEAL + 3.8)} durationInFrames={f(END_CARD - REVEAL - 3.8)}>
        <BoldText text="25 Nov – 25 Dis 2026" y={1400} size={80} dur={END_CARD - REVEAL - 3.8} rotate={2} />
      </Sequence>

      {/* ── KAD PENUTUP ────────────────────────────── */}
      <Sequence from={f(END_CARD)}>
        <EndCard />
      </Sequence>

      {/* ── BUNYI ──────────────────────────────────── */}
      <Sequence from={0} durationInFrames={f(0.6)}>
        <Audio src={staticFile("sfx/static.wav")} volume={0.35} />
      </Sequence>
      {[0.1, 0.55, 1.0, 1.45].map((s, i) => (
        <Sequence key={`b${i}`} from={f(s)} durationInFrames={f(0.3)}>
          <Audio src={staticFile("sfx/beep.wav")} volume={i === 3 ? 0.5 : 0.25} />
        </Sequence>
      ))}
      <Sequence from={f(0.8)} durationInFrames={f(JUMPSCARE - 0.8)}>
        <Audio src={staticFile("sfx/drone.wav")} volume={0.7} />
      </Sequence>
      {[3.2, 3.6].map((s, i) => (
        <Sequence key={`sb${i}`} from={f(s)} durationInFrames={f(0.3)}>
          <Audio src={staticFile("sfx/beep.wav")} volume={0.4} />
        </Sequence>
      ))}
      {/* degupan jantung: perlahan → laju */}
      {[...Array.from({ length: 5 }, (_, i) => 2.6 + i * 1.15), ...Array.from({ length: 5 }, (_, i) => 8.6 + i * 0.75), ...Array.from({ length: 6 }, (_, i) => 12.4 + i * 0.46)].map((s, i) => (
        <Sequence key={`h${i}`} from={f(s)} durationInFrames={f(0.7)}>
          <Audio src={staticFile("sfx/heartbeat.wav")} volume={s > 12 ? 1 : 0.7} />
        </Sequence>
      ))}
      <Sequence from={f(10.9)} durationInFrames={f(0.3)}>
        <Audio src={staticFile("sfx/beep.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={f(JUMPSCARE)} durationInFrames={f(2.2)}>
        <Audio src={staticFile("sfx/stinger.wav")} volume={1} />
      </Sequence>
      <Sequence from={f(COMEDY)} durationInFrames={f(0.9)}>
        <Audio src={staticFile("sfx/whistle.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={f(STATIC_AT)} durationInFrames={f(0.6)}>
        <Audio src={staticFile("sfx/static.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={f(REVEAL)}>
        <Audio
          src={staticFile("sfx/happy.wav")}
          volume={(fr) => interpolate(fr, [0, 10, (CCTV_DURATION - REVEAL - 1) * fps, (CCTV_DURATION - REVEAL) * fps], [0, 0.55, 0.55, 0], { extrapolateRight: "clamp" })}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Penutup: flyer + punchline + CTA. */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 2, fps, config: { damping: 14, stiffness: 120 } });
  const l1 = spring({ frame: frame - 8, fps, config: { damping: 12 } });
  const l2 = spring({ frame: frame - 26, fps, config: { damping: 9, stiffness: 200 } });
  const cta = spring({ frame: frame - 40, fps, config: { damping: 10, stiffness: 180 } });
  const pulse = 1 + Math.max(0, Math.sin((frame - 40) / 5)) * 0.04;
  const float = Math.sin(frame / 14) * 8;
  return (
    <AbsoluteFill style={{ background: BACKGROUNDS.party, alignItems: "center" }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${frame * 0.4}deg at 50% 50%, rgba(255,255,255,.07) 0deg 8deg, transparent 8deg 24deg)` }} />
      <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontFamily: FONT_BOLD, fontWeight: 900, textTransform: "uppercase", ...STROKE }}>
        <div style={{ fontSize: 64, color: "white", opacity: l1, transform: `translateY(${interpolate(l1, [0, 1], [-40, 0])}px)` }}>Kami bukan buat jahat...</div>
        <div style={{ fontSize: 96, color: YELLOW, marginTop: 6, transform: `scale(${l2}) rotate(-3deg)` }}>...kami buat SALE! 😏</div>
      </div>
      <Img
        src={staticFile("assets/yesthm-flyer.jpg")}
        style={{
          position: "absolute",
          top: 380,
          width: 690,
          borderRadius: 20,
          border: "8px solid white",
          boxShadow: "0 40px 80px rgba(0,0,0,.6)",
          transform: `translateY(${interpolate(p, [0, 1], [400, 0]) + float}px) rotate(${interpolate(p, [0, 1], [10, -2])}deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`,
          opacity: p,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 110,
          padding: "26px 50px",
          borderRadius: 999,
          background: YELLOW,
          color: "#1a0b33",
          fontFamily: FONT_BOLD,
          fontWeight: 900,
          fontSize: 58,
          lineHeight: 1.1,
          textAlign: "center",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          boxShadow: "0 12px 0 #000, 0 0 60px rgba(255,212,59,.6)",
          transform: `scale(${cta * pulse}) rotate(-2deg)`,
        }}
      >
        🎸 Jom serbu sekarang!
        <div style={{ fontSize: 36, fontWeight: 800 }}>Twinnies Home Music</div>
      </div>
    </AbsoluteFill>
  );
};
