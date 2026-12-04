// Video 2: "5 Tips Beginner Sebelum Kelas Boxing Pertama di PMAG"
const L = require('../lib');
const { C, comicText, pop, popScale, slamScale, ease, prog, lerp } = L;

const TIP = 2.9;
const T = { hook: 0, look: 2.6, tips: 3.6, cta: 3.6 + TIP * 5, logo: 3.6 + TIP * 5 + 2.8 };
const DURATION = T.logo + 2.6;

const tips = [
  { title: 'MAKAN RINGAN', sub: '1-2 JAM SEBELUM KELAS', size: 120 },
  { title: 'BAWA AIR & TUALA', sub: 'PELUH MEMANG BANYAK!', size: 104 },
  { title: 'PAKAI BAJU SELESA', sub: '+ KASUT SUKAN', size: 100 },
  { title: 'TAK PERLU FIT DULU', sub: 'FIT DATANG LEPAS JOIN, BUKAN SEBELUM!', size: 96 },
  { title: 'JANGAN MALU TANYA COACH', sub: 'SEMUA ORANG PERNAH JADI BEGINNER', size: 78 },
].map((x, i) => ({ ...x, at: T.tips + i * TIP }));

// shadow-boxing schedule for the two students (jab/cross in the air)
const girlP = [], guyP = [];
tips.forEach((tp, i) => {
  const b = tp.at + 0.5;
  girlP.push({ t: b, hand: 'R' }, { t: b + 0.3, hand: 'L' }, { t: b + 1.1, hand: 'R' });
  guyP.push({ t: b + 0.15, hand: 'R' }, { t: b + 0.45, hand: 'R' }, { t: b + 0.75, hand: 'L' }, { t: b + 1.5, hand: 'R' });
});
// "TENGOK NI DULU" combo
girlP.push({ t: T.look + 0.1, hand: 'R' }, { t: T.look + 0.4, hand: 'L' });
guyP.push({ t: T.look + 0.2, hand: 'R' }, { t: T.look + 0.5, hand: 'L' });

function frame(t) {
  const shk = L.shake(t, [T.look, ...tips.map((x) => x.at + 0.1), T.cta], 12);
  let s = `<g transform="translate(${shk.x} ${shk.y})">${L.background(t)}`;

  // students
  const nervous = t < T.look;
  const happyEnd = t >= T.cta;
  const inP = ease.back(prog(t, 0.05, 0.5));
  const shiver = nervous ? Math.sin(t * 60) * 3 : 0;
  const tip5 = t >= tips[4].at && t < T.cta;
  const common = { t, swish: true, s: 0.95 };
  s += L.hijabGirl({ ...common, x: lerp(-260, 220, inP) + shiver, y: 1535,
    extL: L.punchExt(t, girlP, 'L'), extR: L.punchExt(t, girlP, 'R'),
    mood: nervous ? 'nervous' : happyEnd ? 'happy' : 'fierce', wave: happyEnd && t < T.logo });
  s += L.maleBoxer({ ...common, x: lerp(1340, 695, inP) - shiver, y: 1535,
    extL: tip5 ? 0 : L.punchExt(t, guyP, 'L'), extR: tip5 ? 0 : L.punchExt(t, guyP, 'R'),
    mood: nervous ? 'nervous' : happyEnd ? 'happy' : 'fierce', wave: (happyEnd && t < T.logo) || tip5 });

  // ===== HOOK =====
  {
    const end = T.look - 0.1;
    s += pop(comicText('KALI PERTAMA', 540, 290, 120), 540, 250, popScale(t, 0.2, end), -3);
    s += pop(comicText('NAK MASUK KELAS', 540, 420, 104, { fill: '#ffd21f' }), 540, 380, popScale(t, 0.55, end), 2);
    s += pop(comicText('BOXING?', 540, 570, 150, { fill: '#ffd21f' }), 540, 520, popScale(t, 0.9, end), -2);
    s += pop(comicText('*NERVOUS*', 540, 760, 64, { fill: '#7fd3ff', shadow: C.ink }), 540, 740, popScale(t, 1.5, end), 4);
  }
  {
    const { s: sc, o } = slamScale(t, T.look, T.tips - 0.1);
    s += pop(comicText('TENGOK NI', 540, 360, 150), 540, 320, sc, -4, o);
    s += pop(comicText('DULU!', 540, 540, 190, { fill: '#ffd21f' }), 540, 480, sc, -4, o);
    s += L.flash(t, T.look, 0.12);
  }

  // ===== TIPS =====
  if (t >= T.tips - 0.1 && t < T.cta) {
    s += pop(comicText('5 TIPS BEGINNER  •  KELAS BOXING', 540, 190, 54, { shadow: C.red }), 540, 175, popScale(t, T.tips - 0.1, T.cta - 0.2));
    // progress dots
    for (let i = 0; i < 5; i++) {
      const on = t >= tips[i].at;
      s += `<circle cx="${380 + i * 80}" cy="240" r="${on ? 17 : 12}" fill="${on ? C.red : '#444'}" stroke="${C.ink}" stroke-width="6"/>`;
    }
  }
  tips.forEach((tp, i) => {
    const end = tp.at + TIP - 0.2;
    if (t < tp.at || t > end + 0.3) return;
    s += L.numberBadge(String(i + 1), 150, 380, popScale(t, tp.at, end) * 0.9);
    const { s: sc, o } = slamScale(t, tp.at + 0.08, end);
    const two = tp.title.length > 16;
    if (two) {
      const words = tp.title.split(' ');
      const half = Math.ceil(words.length / 2);
      s += pop(comicText(words.slice(0, half).join(' '), 590, 385, tp.size + 18, { fill: '#ffd21f' }), 590, 350, sc, -2, o);
      s += pop(comicText(words.slice(half).join(' '), 540, 500, tp.size + 18, { fill: '#ffd21f' }), 540, 470, sc, -2, o);
    } else {
      s += pop(comicText(tp.title, 590, 420, tp.size, { fill: '#ffd21f' }), 590, 380, sc, -2, o);
    }
    const subY = two ? 590 : 525;
    s += pop(comicText(tp.sub, 540, subY, tp.sub.length > 28 ? 46 : 58, { shadow: C.ink }), 540, subY - 15, popScale(t, tp.at + 0.4, end));
    // illustration
    const k = popScale(t, tp.at + 0.25, end);
    const iy = 800;
    if (k > 0) {
      if (i === 0) s += L.bananaIcon(400, iy, k * 1.5) + L.clockIcon(700, iy, k * 1.35, t);
      if (i === 1) s += L.bottleIcon(410, iy, k * 1.2, t) + L.towelIcon(690, iy + 20, k * 1.35);
      if (i === 2) s += L.shirtIcon(390, iy, k * 1.25) + L.shoeIcon(710, iy + 30, k * 1.2);
      if (i === 3) {
        const p = ease.inOut(prog(t, tp.at + 0.6, 1.6));
        s += L.levelBar(540, iy, k, p, t);
        if (p >= 1) s += pop(comicText('LEVEL UP!', 540, iy + 130, 80, { fill: '#ffd21f' }), 540, iy + 100, popScale(t, tp.at + 2.2, end), -4);
      }
      if (i === 4) s += L.askBubble(560, iy - 20, k, 'COACH, MACAM MANA NAK...?');
    }
  });

  // ===== CTA =====
  {
    const end = T.logo - 0.1;
    const bounce = 1 + Math.sin(t * 10) * 0.03;
    s += pop(L.bubble(540, 430, 920, 400,
      `${comicText('SAVE VIDEO NI', 540, 375, 110, { shadow: C.ink })}
       ${comicText('& TAG KAWAN', 540, 480, 90, { fill: '#ffd21f', shadow: C.ink })}
       ${comicText('YANG NAK JOIN SEKALI!', 540, 565, 64, { shadow: C.ink })}`), 540, 430, popScale(t, T.cta, end) * bounce, -2);
    s += pop(comicText('KOMEN "NAK" UNTUK INFO KELAS', 540, 790, 62, { fill: '#fff' }), 540, 770, popScale(t, T.cta + 0.9, end), 2);
  }
  s += `</g>`;
  s += L.logoCard(t, T.logo, null, 'LADIES  •  KIDS  •  MEN  •  PERSONAL TRAINING');
  return s;
}

const swishT = [...girlP, ...guyP].map((p) => ({ t: p.t, type: 'swish' }));
const sfx = [
  { t: 0.1, type: 'bell' }, { t: 0.2, type: 'pop' }, { t: 0.55, type: 'pop' }, { t: 0.9, type: 'pop' }, { t: 1.5, type: 'pop' },
  { t: T.look, type: 'bigpunch' },
  ...tips.flatMap((tp) => [{ t: tp.at + 0.08, type: 'slam' }, { t: tp.at + 0.25, type: 'pop' }]),
  { t: tips[3].at + 2.2, type: 'pop' },
  ...swishT,
  { t: T.cta, type: 'slam' }, { t: T.cta + 0.9, type: 'pop' },
  { t: T.logo, type: 'whoosh' }, { t: T.logo + 0.45, type: 'bigpunch' }, { t: T.logo + 0.5, type: 'bell' },
];

module.exports = { DURATION, frame, sfx };
