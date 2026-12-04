// "KESILAPAN #1 BEGINNER: Jab, lepas tu tangan turun?" — 2 simulasi (salah vs betul)
const M = require('../mannequin');
const D = require('../dark');
const { txt, reveal, vis, marker, brush, prog, eOut, eIO, lerp, RED, SILVER, GREY, GREEN } = D;

const T = { hook: 0, sim1: 2.6, reset: 7.4, sim2: 7.7, summary: 12.6, cta: 15.6, end: 18.6 };
const DURATION = 21.2;
const HIT1 = 5.0, BLOCK2 = 9.85, CROSS2 = 10.62;

// --- choreography (each fighter in its own facing-right frame) ---
const pushBack = { ...M.POSES.guardHigh, hx: -26, head: 18 };
const kauKeys = [
  [0, 'guard'], [3.05, 'guard'], [3.2, 'jab', 'out'], [3.4, 'jab'], [3.8, 'drop'], [HIT1, 'drop'],
  [HIT1 + 0.12, 'hit', 'out'], [5.7, 'hit'], [6.5, 'guard'],
  [8.05, 'guard'], [8.2, 'jab', 'out'], [8.33, 'jab'], [8.5, 'guardHigh', 'out'], [BLOCK2, 'guardHigh'],
  [BLOCK2 + 0.1, pushBack, 'out'], [10.25, 'guard'], [10.36, 'jab', 'out'], [10.46, 'guard'],
  [CROSS2, 'cross', 'out'], [10.9, 'cross'], [11.4, 'guard'],
];
const lawKeys = [
  [0, 'guard'], [3.1, 'guard'], [3.22, 'guardHigh', 'out'], [3.5, 'guard'], [4.1, 'guard'], [4.35, 'load'],
  [HIT1, 'cross'], [5.45, 'cross'], [6.3, 'guard'],
  [8.1, 'guard'], [8.24, 'guardHigh', 'out'], [8.5, 'guard'], [8.9, 'guard'], [9.1, 'load'], [BLOCK2, 'cross'],
  [10.15, 'guard'], [10.36, 'guardHigh', 'out'], [10.5, 'guard'],
  [CROSS2, 'guard'], [CROSS2 + 0.12, 'hit', 'out'], [11.1, 'hit'], [11.9, 'guard'],
];
// aim weights (0..1) so gloves land exactly on target
function w(t, s, p, h, e) {
  if (t < s || t > e) return 0;
  if (t < p) return eOut((t - s) / (p - s));
  if (t < h) return 1;
  return 1 - eIO((t - h) / (e - h));
}

const kauHP = [{ t: HIT1, to: 0.4 }, { t: T.reset, to: 1 }];
const lawHP = [{ t: CROSS2, to: 0.65 }, { t: T.summary, to: 1 }];

function frame(t) {
  const fno = Math.round(t * 30);
  const sh = D.shake(t, [HIT1, CROSS2], 22);
  const shSmall = D.shake(t, [3.2, 8.2, BLOCK2], 8);
  let s = D.stage(t, fno);
  s += `<g transform="translate(${sh.x + shSmall.x} ${sh.y + shSmall.y})">`;

  // ---- fighters ----
  const idle = (ph) => Math.sin(t * 7 + ph) * 6;
  const slow = t > 3.8 && t < HIT1 ? 0.2 : t > 8.5 && t < BLOCK2 ? 0.2 : 1;
  const KX = 300, LX = 790, FY = 1500, SC = 1.05;
  const kPose = M.poseAt(kauKeys, t), lPose = M.poseAt(lawKeys, t);
  // first pass without aim to get positions
  const k0 = M.fighter({ x: KX, y: FY, s: SC, face: 1, pose: kPose, skin: 'chrome', id: 'K', bob: idle(0) * slow });
  const l0 = M.fighter({ x: LX, y: FY, s: SC, face: -1, pose: lPose, skin: 'graphite', id: 'L', bob: idle(1.7) * slow });
  const kAim = [
    { hand: 'lead', at: [l0.k.lead[0] - 30, l0.k.lead[1]], amt: w(t, 3.05, 3.2, 3.4, 3.8) },
    { hand: 'lead', at: [l0.k.lead[0] - 30, l0.k.lead[1]], amt: w(t, 8.05, 8.2, 8.33, 8.5) },
    { hand: 'rear', at: [l0.k.head[0] - 20, l0.k.head[1] + 5], amt: w(t, 10.46, CROSS2, CROSS2 + 0.05, 10.95) },
  ];
  const lAim = [
    { hand: 'rear', at: [k0.k.head[0] + 34, k0.k.head[1] + 8], amt: w(t, 4.35, HIT1, HIT1 + 0.02, 5.6) },
    { hand: 'rear', at: [k0.k.lead[0] + 38, k0.k.lead[1] + 4], amt: w(t, 9.1, BLOCK2, BLOCK2 + 0.03, 10.15) },
  ];
  const K = M.fighter({ x: KX, y: FY, s: SC, face: 1, pose: kPose, skin: 'chrome', id: 'K', bob: idle(0) * slow, aim: kAim });
  const Lw = M.fighter({ x: LX, y: FY, s: SC, face: -1, pose: lPose, skin: 'graphite', id: 'L', bob: idle(1.7) * slow, aim: lAim });
  // whoever is attacking is drawn on top
  const lawOnTop = (t > 4.2 && t < 5.8) || (t > 9.0 && t < 10.2);
  s += lawOnTop ? K.svg + Lw.svg : Lw.svg + K.svg;

  // ---- annotations: SIM 1 ----
  {
    const v = vis(t, 3.85, HIT1 - 0.05, 0.3, 0.15);
    const g = K.k.lead;
    s += D.dashedCircle(g[0], g[1], 78, v, t);
    s += reveal(marker('TANGAN', 40, 1700, 64) + marker('TURUN!', 40, 1780, 64), v, 15);
    s += D.arrow(200, 1640, g[0] - 50, g[1] + 60, eOut(prog(t, 3.95, 0.35)) * (v > 0 ? 1 : 0));
    // slow-mo tag
    const sv = vis(t, 4.1, HIT1 - 0.05, 0.2, 0.1);
    s += reveal(`<g transform="translate(760 960)"><path d="M0 -26 L22 0 L0 26 Z M26 -26 L48 0 L26 26 Z" fill="${SILVER}"/>
      ${txt('SLOW-MO', 62, 18, 46, { font: 'Oswald', weight: 700, ls: 4 })}</g>`, sv, 10);
    s += D.impact(K.k.head[0] + 20, K.k.head[1], t, HIT1);
    s += D.stamp('KENA COUNTER!', 540, 1700, 92, t, HIT1 + 0.05, 7.1);
    s += D.stamp('-60%', 150, 830, 64, t, HIT1 + 0.1, 7.1, { box: false, rot: -4 });
  }
  // ---- annotations: SIM 2 ----
  {
    const v = vis(t, 8.45, BLOCK2 - 0.05, 0.25, 0.15);
    const g = K.k.lead;
    // dotted return path: from jab extension back to chin
    const ext = [KX + 300 * 1.05, 1005];
    const pv = eOut(prog(t, 8.45, 0.4));
    s += v > 0 ? `<path d="M${ext[0]} ${ext[1]} Q${(ext[0] + g[0]) / 2} ${ext[1] - 90} ${g[0] + 20} ${g[1] - 10}" stroke="${GREEN}" stroke-width="7" fill="none"
      stroke-dasharray="4 16" stroke-linecap="round" opacity="${v * pv}"/>` : '';
    s += D.dashedCircle(g[0], g[1], 74, v, t, GREEN);
    s += reveal(marker('TERUS BALIK', 40, 1700, 64, { fill: GREEN }) + marker('KE DAGU!', 40, 1780, 64, { fill: GREEN }), v, 15);
    s += D.arrow(250, 1640, g[0] - 40, g[1] + 70, eOut(prog(t, 8.6, 0.4)) * (v > 0 ? 1 : 0), GREEN);
    const sv = vis(t, 9.0, BLOCK2 - 0.05, 0.2, 0.1);
    s += reveal(`<g transform="translate(760 960)"><path d="M0 -26 L22 0 L0 26 Z M26 -26 L48 0 L26 26 Z" fill="${SILVER}"/>
      ${txt('SLOW-MO', 62, 18, 46, { font: 'Oswald', weight: 700, ls: 4 })}</g>`, sv, 10);
    s += D.impact(K.k.lead[0] + 30, K.k.lead[1], t, BLOCK2, SILVER);
    s += D.stamp('BLOCK!', 540, 1700, 100, t, BLOCK2 + 0.05, 10.25, { fill: SILVER });
    s += D.stamp('0 DMG', 150, 830, 52, t, BLOCK2 + 0.1, 10.5, { box: false, rot: -4, fill: SILVER });
    s += D.impact(Lw.k.head[0] - 10, Lw.k.head[1], t, CROSS2);
    s += D.stamp('COUNTER BALIK!', 540, 1700, 92, t, CROSS2 + 0.05, 12.3);
    s += D.stamp('-35%', 930, 830, 64, t, CROSS2 + 0.1, 12.3, { box: false, rot: 4 });
  }
  s += `</g>`;

  // ---- HUD: label, title, brand, bars ----
  const hudV = vis(t, 0.1, T.summary - 0.3, 0.4, 0.3);
  s += D.brandMark(hudV);
  s += reveal(txt('KESILAPAN #1  •  BEGINNER', 52, 260, 34, { font: 'Oswald', weight: 500, ls: 6, fill: GREY }), vis(t, 0.1, T.summary - 0.3));
  s += reveal(txt('JAB, LEPAS TU', 48, 400, 132), vis(t, 0.2, T.summary - 0.3));
  s += reveal(txt('TANGAN TURUN?', 48, 540, 132), vis(t, 0.45, T.summary - 0.3));
  s += D.brush(470, 880, 570, eOut(prog(t, 0.9, 0.45)) * hudV);
  const kh = D.hpAt(t, kauHP), lh = D.hpAt(t, lawHP);
  s += D.bars(690, kh, lh, vis(t, 1.0, T.summary - 0.3));
  // sim label
  const lab = (n, ok, start, end) => {
    const v = vis(t, start, end, 0.3, 0.2);
    const icon = ok
      ? `<path d="M-14 0 L-3 12 L16 -12" stroke="${GREEN}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="${RED}" stroke-width="7" stroke-linecap="round"/>`;
    return reveal(`${txt(`SIMULASI ${n}`, 470, 815, 38, { font: 'Oswald', weight: 700, anchor: 'end', ls: 4, fill: SILVER })}
      ${txt(ok ? 'BETUL' : 'SALAH', 500, 815, 38, { font: 'Oswald', weight: 700, ls: 4, fill: ok ? GREEN : RED })}
      <g transform="translate(${ok ? 650 : 645} 802)">${icon}</g>`, v, 15);
  };
  s += lab(1, false, T.sim1, T.reset - 0.2);
  s += lab(2, true, T.sim2, T.summary - 0.3);

  // ---- SUMMARY ----
  {
    const dim = vis(t, T.summary - 0.2, T.end, 0.4, 0.1);
    if (dim > 0) s += `<rect width="1080" height="1920" fill="#060607" opacity="${dim * 0.82}"/>`;
    const e = T.cta - 0.25;
    s += reveal(txt('INGAT NI', 540, 560, 46, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 10, fill: GREY }), vis(t, T.summary, e));
    s += reveal(txt('LEPAS JAB,', 540, 760, 150, { anchor: 'middle' }), vis(t, T.summary + 0.15, e));
    s += reveal(txt('TERUS BALIK', 540, 920, 150, { anchor: 'middle' }), vis(t, T.summary + 0.35, e));
    s += reveal(txt('KE DAGU.', 540, 1080, 150, { anchor: 'middle', fill: RED }), vis(t, T.summary + 0.55, e));
    s += D.brush(330, 750, 1110, eOut(prog(t, T.summary + 0.9, 0.4)) * vis(t, T.summary, e));
    s += reveal(txt('TANGAN KAU = PERISAI KAU', 540, 1260, 58, { font: 'Oswald', weight: 700, anchor: 'middle', ls: 3, fill: SILVER }), vis(t, T.summary + 1.2, e));
  }
  // ---- CTA ----
  {
    const e = T.end - 0.2;
    s += reveal(txt('NAK BELAJAR ASAS', 540, 700, 112, { anchor: 'middle' }), vis(t, T.cta, e));
    s += reveal(txt('YANG BETUL?', 540, 840, 112, { anchor: 'middle' }), vis(t, T.cta + 0.15, e));
    const v = vis(t, T.cta + 0.45, e);
    s += reveal(`<path d="M120 930 L980 930 L960 1060 L100 1060 Z" fill="${RED}"/>
      ${txt('JOIN KELAS BOXING PMAG', 540, 1025, 76, { anchor: 'middle', fill: '#fff' })}`, v);
    s += reveal(txt('KOMEN "NAK" UNTUK INFO', 540, 1180, 52, { font: 'Oswald', weight: 700, anchor: 'middle', ls: 4, fill: SILVER }), vis(t, T.cta + 0.8, e));
    s += reveal(txt('Perlis Martial Arts Gym', 540, 1250, 36, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 4, fill: GREY }), vis(t, T.cta + 1.0, e));
  }

  s += D.flash(t, HIT1, 0.16, 0.75);
  s += D.flash(t, CROSS2, 0.14, 0.55);
  s += D.flash(t, BLOCK2, 0.1, 0.3);
  s += D.wipe(t, T.reset);
  s += D.endCard(t, T.end, 'LADIES  •  KIDS  •  MEN  •  PERSONAL TRAINING');
  s += D.grain();
  return s;
}

const sfx = [
  { t: 0.15, type: 'bigpunch' }, { t: 0.45, type: 'whoosh' }, { t: 1.0, type: 'pop' },
  { t: T.sim1, type: 'swish' },
  { t: 3.05, type: 'swish' }, { t: 3.2, type: 'block' },
  { t: 4.1, type: 'slowmo' }, { t: HIT1, type: 'bigpunch' },
  { t: T.reset - 0.2, type: 'whoosh' }, { t: T.sim2, type: 'swish' },
  { t: 8.05, type: 'swish' }, { t: 8.2, type: 'block' },
  { t: 9.0, type: 'slowmo' }, { t: BLOCK2, type: 'block' },
  { t: 10.25, type: 'swish' }, { t: 10.36, type: 'punch' }, { t: CROSS2, type: 'bigpunch' },
  { t: T.summary, type: 'whoosh' }, { t: T.summary + 0.55, type: 'slam' },
  { t: T.cta, type: 'whoosh' }, { t: T.cta + 0.45, type: 'slam' },
  { t: T.end, type: 'whoosh' }, { t: T.end + 0.3, type: 'bigpunch' }, { t: T.end + 0.4, type: 'bell' },
];

module.exports = { DURATION, frame, sfx };
