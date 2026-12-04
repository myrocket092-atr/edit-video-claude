// "FIRST DAY KELAS BOXING?" — Pemakaian (outfit check) + Tips sebelum kelas. PMAG gym baru dibuka.
const P = require('../person');
const G = require('../gym');
const { tape, txt, vis, prog, eOut, eIO, lerp, RED, CHALK, STEEL } = G;

const T = { hook: 0, wear: 3.2, tips: 12.0, train: 20.0, warm: 20.3, tech: 21.7, pad: 23.1, cta: 28.2, end: 31.0 };
const DURATION = 33.6;
const COMBOS = [
  { at: 23.4, name: '1 - 2', hits: [['lead', 0.2], ['rear', 0.45]] },
  { at: 24.6, name: '1 - 1 - 2', hits: [['lead', 0.2], ['lead', 0.42], ['rear', 0.66]] },
  { at: 25.8, name: '1 - 2 - 3', hits: [['lead', 0.2], ['rear', 0.44], ['hook', 0.7]] },
  { at: 27.0, name: '1 - 2 - 3 - 2', hits: [['lead', 0.15], ['rear', 0.37], ['hook', 0.6], ['rear', 0.84]] },
];
const padHits = COMBOS.flatMap((c) => c.hits.map(([k, d]) => [c.at + d, k]));
const shadow = [[22.1, 'jab'], [22.45, 'jab'], [22.7, 'cross'], [23.0, 'jab']];
function trainPose(t) {
  if (t < T.tech) {
    const ph = (t - T.warm) * Math.PI * 2 * 2.3;
    const j = Math.max(0, -Math.cos(ph)) * 34, r = Math.sin(ph) * 16;
    return { ...P.POSES.skip, hy: -j, fly: j, rly: j, lg: [52 + r, 150 - Math.cos(ph) * 10], rg: [40 - r, 150 - Math.cos(ph) * 10] };
  }
  const list = t < T.pad ? shadow : padHits.map(([h, k]) => [h, k === 'lead' ? 'jab' : k === 'hook' ? 'hook' : 'cross']);
  const keys = [[T.tech, 'skip'], [T.tech + 0.3, 'guard']];
  for (const [h, k] of list) keys.push([h - 0.1, 'guard'], [h, k, 'out'], [h + 0.14, 'guard']);
  keys.push([T.cta, 'guard']);
  return P.poseAt(keys, t);
}
function coachPadPose(t) {
  const keys = [[T.pad, 'pads']];
  for (const [h] of padHits) keys.push([h - 0.02, 'pads'], [h + 0.05, 'padsCatch', 'out'], [h + 0.18, 'pads']);
  return P.poseAt(keys, t);
}

const trainee = { skin: '#c98d62', hair: '#15110e', profileFace: true };
const coach = { skin: '#c48b63', top: '#111113', topText: 'COACH', topTextCol: '#fff', bottom: 'pants', bottomCol: '#1c1c20',
  shoes: '#151517', shoeType: 'boxing', hair: '#141110', portrait: true, build: 1.32, hands: 'fist', s: 1.1 };

// ---- outfit check sequence ----
const W0 = T.wear + 0.7, WDT = 1.5;
const WEAR = [
  { part: 'chest', label: 'BAJU SUKAN SELESA', sub: 'Kain serap peluh, tak ketat' },
  { part: 'thigh', label: 'SELUAR SUKAN', sub: 'Senang gerak & bukak langkah' },
  { part: 'foot', label: 'KASUT BOXING', sub: 'Cengkam lantai, lindung buku lali' },
  { part: 'hand', label: 'HAND WRAP', sub: 'Lindung buku lima & pergelangan', tag: 'BAWA SENDIRI' },
  { part: 'hand', label: 'GLOVE BOXING', sub: 'Saiz ikut berat badan & tangan', tag: 'BAWA SENDIRI' },
].map((w, i) => ({ ...w, at: W0 + i * WDT }));
function outfit(t) {
  const on = (i) => t >= WEAR[i].at + 0.25;
  return {
    top: on(0) ? '#6d7079' : '#3e5d86', longSleeve: !on(0),
    bottom: on(1) ? 'shorts' : 'pants', bottomCol: on(1) ? '#17171a' : '#2c4363',
    shoeType: on(2) ? 'boxing' : 'slipper', shoes: '#f0f0f0',
    hands: on(4) ? 'gloves' : on(3) ? 'wraps' : 'fist',
  };
}

// ---- tips ----
const clock = (label) => (t) => `<circle r="110" fill="${CHALK}"/><circle r="95" fill="#1a1a1d"/>
  <path d="M0 0 L0 -95 A95 95 0 0 1 ${95 * Math.sin(Math.PI / 3)} ${-95 * Math.cos(Math.PI / 3)} Z" fill="${RED}"/>
  <line x1="0" y1="0" x2="${Math.cos(t * 3) * 72}" y2="${Math.sin(t * 3) * 72}" stroke="${CHALK}" stroke-width="10" stroke-linecap="round"/>
  <circle r="12" fill="${CHALK}"/>${txt(label, 0, 170, 54, { anchor: 'middle' })}`;
const TIPS = [
  { title: 'DATANG DAH MAKAN!', sub: ['MAKAN RINGAN 1-2 JAM SEBELUM KELAS', 'JANGAN DATANG PERUT KOSONG'], tag: 'WAJIB', pose: 'eat', hold: 'banana', icon: clock('1-2 JAM') },
  { title: 'MINUM AIR CUKUP', sub: ['MINUM SEPANJANG HARI', 'ELAK PENING & KEJANG OTOT'], pose: 'eat', hold: 'bottle' },
  { title: 'DATANG 10 MINIT AWAL', sub: ['MASA NAK PAKAI HAND WRAP', '& GLOVE DENGAN BETUL'], pose: 'guard', icon: clock('10 MINIT') },
  { title: 'CEDERA? BAGITAU COACH', sub: ['COACH BOLEH UBAH LATIHAN', 'IKUT KEADAAN KAU'], pose: 'raise' },
].map((x, i) => ({ ...x, at: T.tips + 0.6 + (i === 0 ? 0 : 2.3 + (i - 1) * 1.7) }));

function walkPose(t, t0, t1) {
  const ph = t * 9;
  const b = { ...P.POSES.stand };
  if (t < t1) {
    b.ff = 20 + Math.sin(ph) * 55; b.rf = -20 - Math.sin(ph) * 55;
    b.fly = Math.max(0, Math.cos(ph)) * 18; b.rly = Math.max(0, -Math.cos(ph)) * 18;
    b.hy = -Math.abs(Math.sin(ph)) * 6;
    b.lg = [18 - Math.sin(ph) * 50, 200]; b.rg = [-8 + Math.sin(ph) * 50, 200];
  }
  return b;
}

function frame(t) {
  const fno = Math.round(t * 30);
  let s = G.room(t, fno);

  // ================= HOOK =================
  if (t < T.wear) {
    const x = lerp(-180, 330, eOut(prog(t, 0, 1.4)));
    const pose = t < 1.4 ? walkPose(t, 0, 1.4) : P.poseAt([[1.4, 'stand'], [1.8, 'look'], [2.4, 'look'], [2.8, 'stand']], t);
    s += P.person({ ...coach, x: 800, y: 1560, face: -1, pose: P.POSES.crossed }).svg;
    s += tape('COACH PMAG', 800, 1640, 44, eOut(prog(t, 1.0, 0.35)), { bg: '#111114', fg: CHALK, rot: 2, font: 'Oswald', weight: 700, ls: 4 });
    s += P.person({ ...trainee, ...outfit(0), x, y: 1560, s: 1.05, face: 1, pose }).svg;
    s += tape('FIRST DAY', 540, 380, 120, eOut(prog(t, 0.2, 0.35)), { rot: -3 });
    s += tape('KELAS BOXING?', 540, 560, 112, eOut(prog(t, 0.5, 0.35)), { bg: CHALK, fg: '#111', rot: 2 });
    s += tape('PAKAI APA & TIPS SEBELUM DATANG', 540, 750, 50, eOut(prog(t, 1.4, 0.4)), { bg: '#111114', fg: CHALK, rot: -1.5, font: 'Oswald', weight: 700, ls: 3 });
  }

  // ================= 01 PEMAKAIAN =================
  if (t >= T.wear && t < T.tips) {
    s += tape('01  •  PEMAKAIAN', 540, 300, 80, eOut(prog(t, T.wear + 0.1, 0.4)), { rot: -2 });
    s += G.slide(txt('OUTFIT CHECK UNTUK KELAS PERTAMA', 540, 420, 34, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 4, fill: STEEL }), vis(t, T.wear + 0.3, T.tips - 0.25), 0);
    const done = t >= WEAR[4].at + 1.0;
    const pose = done ? P.poseAt([[WEAR[4].at + 1.0, 'stand'], [WEAR[4].at + 1.3, 'guard']], t) : P.POSES.stand;
    const me = P.person({ ...trainee, ...outfit(t), x: 300, y: 1600, s: 1.25, face: 1, pose });
    s += me.svg;
    WEAR.forEach((w, i) => {
      const nxt = WEAR[i + 1];
      const keep = w.part !== 'hand' || i === 4 || !nxt;
      const end = i === 3 ? WEAR[4].at - 0.05 : T.tips - 0.25;
      const v = vis(t, w.at, end, 0.25, 0.15);
      if (v <= 0) return;
      const pt = w.part === 'hand' ? me.k.lead : me.k[w.part];
      const ly = [620, 820, 1360, 1060, 1060][i];
      const lx = 700;
      // equip flash
      const fp = (t - (w.at + 0.25)) / 0.3;
      if (fp >= 0 && fp <= 1) s += `<circle cx="${pt[0]}" cy="${pt[1]}" r="${40 + fp * 120}" fill="none" stroke="${CHALK}" stroke-width="${10 * (1 - fp)}" opacity="${1 - fp}"/>`;
      // leader line
      const lp = eOut(prog(t, w.at, 0.3));
      s += `<g opacity="${v}"><circle cx="${pt[0]}" cy="${pt[1]}" r="12" fill="${RED}" stroke="${CHALK}" stroke-width="4"/>
        <path d="M${pt[0]} ${pt[1]} L${lerp(pt[0], lx - 40, lp)} ${lerp(pt[1], ly, lp)}" stroke="${CHALK}" stroke-width="4"/></g>`;
      s += tape(w.label, lx + 140, ly, w.label.length > 13 ? 44 : 50, eOut(prog(t, w.at + 0.15, 0.3)) * v, { bg: i < 3 ? CHALK : RED, fg: i < 3 ? '#111' : '#fff', rot: i % 2 ? 1.5 : -1.5 });
      s += G.slide(txt(w.sub, lx + 140, ly + 72, 26, { font: 'Oswald', weight: 500, anchor: 'middle', fill: CHALK, ls: 1 }), vis(t, w.at + 0.3, end, 0.25, 0.15), 0);
      if (w.tag) s += tape(w.tag, lx + 140, ly - 70, 30, eOut(prog(t, w.at + 0.4, 0.25)) * v, { bg: '#111114', fg: RED, rot: -4, font: 'Oswald', weight: 700, ls: 3 });
    });
    s += tape('READY!', 540, 1780, 110, eOut(prog(t, WEAR[4].at + 1.1, 0.3)) * vis(t, WEAR[4].at + 1.1, T.tips - 0.2), { rot: -3 });
  }

  // ================= 02 TIPS =================
  if (t >= T.tips && t < T.train) {
    s += tape('02  •  TIPS SEBELUM KELAS', 540, 300, 72, eOut(prog(t, T.tips + 0.1, 0.4)), { rot: -2 });
    let tp = TIPS[0];
    TIPS.forEach((x) => { if (t >= x.at - 0.05) tp = x; });
    const i = TIPS.indexOf(tp);
    const end = (TIPS[i + 1]?.at ?? T.train) - 0.12;
    const v = vis(t, tp.at, end, 0.25, 0.12);
    s += tape(`TIP ${i + 1}`, 190, 450, 46, eOut(prog(t, tp.at, 0.25)) * v, { bg: '#111114', fg: CHALK, rot: -3, font: 'Oswald', weight: 700, ls: 4 });
    s += tape(tp.title, 540, 560, tp.title.length > 16 ? 82 : 100, eOut(prog(t, tp.at + 0.1, 0.3)) * v, { bg: i === 0 ? RED : CHALK, fg: i === 0 ? '#fff' : '#111', rot: 1.5 });
    if (tp.tag) {
      const tv = eOut(prog(t, tp.at + 0.45, 0.2)) * v;
      s += G.at(`<rect x="-90" y="-38" width="180" height="76" fill="none" stroke="${RED}" stroke-width="7"/>${txt(tp.tag, 0, 24, 64, { anchor: 'middle', fill: RED })}`, 900, 450, tv > 0 ? lerp(1.8, 1, tv) : 0, -8, tv);
    }
    tp.sub.forEach((ln, j) => { s += G.slide(txt(ln, 540, 700 + j * 52, 40, { font: 'Oswald', weight: 700, anchor: 'middle', ls: 2 }), vis(t, tp.at + 0.3 + j * 0.1, end, 0.25, 0.12), 0); });
    const tPose = tp.pose === 'eat'
      ? P.poseAt([[tp.at, 'stand'], [tp.at + 0.3, 'eat'], [tp.at + 0.6, { ...P.POSES.eat, lg: [40, 10] }], [tp.at + 0.9, 'eat'], [tp.at + 1.2, { ...P.POSES.eat, lg: [40, 10] }], [tp.at + 1.5, 'eat']], t)
      : P.POSES[tp.pose];
    // coach gives the tips
    const cIn = eOut(prog(t, T.tips, 0.5));
    const cPose = i === 3 ? P.poseAt([[tp.at + 0.3, 'point'], [tp.at + 0.6, 'thumbs']], t)
      : P.poseAt([[tp.at, 'crossed'], [tp.at + 0.3, 'point'], [end - 0.2, 'point'], [end, 'crossed']], t);
    s += P.person({ ...coach, hold: i === 3 && t > tp.at + 0.6 ? 'thumb' : undefined, x: lerp(1300, 810, cIn), y: 1580, face: -1, pose: cPose }).svg;
    s += P.person({ ...trainee, ...outfit(99), hands: i === 2 ? 'wraps' : 'fist', x: 290, y: 1580, s: 1.05, face: 1, pose: tPose, hold: tp.hold }).svg;
    if (i === 3) s += G.at(`<rect x="-60" y="-55" width="120" height="100" rx="22" fill="${CHALK}"/><path d="M-26 42 L-44 82 L0 42Z" fill="${CHALK}"/>${txt('!', 0, 30, 84, { anchor: 'middle', fill: RED })}`, 470, 1010, eOut(prog(t, tp.at + 0.3, 0.3)) * v);
    else if (tp.icon) s += G.at(tp.icon(t), 550, 1180, 0.7 * eOut(prog(t, tp.at + 0.2, 0.3)) * v);
  }

  // ================= 03 DALAM KELAS (training) =================
  if (t >= T.train && t < T.cta) {
    s += tape('03  •  DALAM KELAS', 540, 300, 80, eOut(prog(t, T.train + 0.1, 0.35)), { rot: -2 });
    const ph = [
      { at: T.warm, big: 'WARM-UP', sub: 'SKIPPING & PANASKAN BADAN' },
      { at: T.tech, big: 'TEKNIK ASAS', sub: 'STANCE • JAB • CROSS' },
      { at: T.pad, big: 'PAD WORK', sub: 'PUKUL PAD DENGAN COACH' },
    ];
    ph.forEach((p, i) => {
      const e = (ph[i + 1]?.at ?? T.cta) - 0.1;
      const v = vis(t, p.at, e, 0.2, 0.1);
      s += tape(p.big, 540, 500, 110, eOut(prog(t, p.at, 0.25)) * v, { bg: i === 2 ? RED : CHALK, fg: i === 2 ? '#fff' : '#111', rot: i % 2 ? 2 : -2 });
      s += G.slide(txt(p.sub, 540, 640, 40, { font: 'Oswald', weight: 700, anchor: 'middle', ls: 3 }), vis(t, p.at + 0.15, e, 0.2, 0.1), 0);
    });
    const tx = t < T.pad - 0.3 ? 470 : lerp(470, 380, eIO(prog(t, T.pad - 0.3, 0.4)));
    const tr = P.person({ ...trainee, ...outfit(99), hands: t < T.tech ? 'wraps' : 'gloves', x: tx, y: 1580, s: 1.05, face: 1, pose: trainPose(t) });
    let ppl = tr.svg;
    if (t < T.tech) {
      const a = (t - T.warm) * Math.PI * 2 * 2.3;
      const hy = 1580 - 346 * 1.05 - Math.max(0, -Math.cos(a)) * 34;
      const rope = `<path d="M${tr.k.rear[0]} ${tr.k.rear[1]} Q${tx + 10 + Math.sin(a) * 180} ${hy - Math.cos(a) * 760} ${tr.k.lead[0]} ${tr.k.lead[1]}" stroke="#e8e8e8" stroke-width="5" fill="none"/>`;
      ppl = Math.cos(a) > 0 || Math.sin(a) < 0 ? rope + tr.svg : tr.svg + rope;
    }
    if (t >= T.pad - 0.5) ppl = P.person({ ...coach, hands: 'pads', x: lerp(1350, 890, eOut(prog(t, T.pad - 0.5, 0.5))), y: 1580, face: -1, pose: coachPadPose(t) }).svg + ppl;
    s += ppl;
    if (t >= T.pad) {
      s += G.slide(txt('1 = JAB   2 = CROSS   3 = HOOK', 540, 720, 32, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 3, fill: STEEL }), vis(t, T.pad + 0.2, T.cta - 0.2), 0);
      COMBOS.forEach((c, i) => {
        const e = (COMBOS[i + 1]?.at ?? T.cta) - 0.08;
        const v = vis(t, c.at - 0.1, e, 0.15, 0.08);
        s += tape(`COMBO ${i + 1}:  ${c.name}`, 540, 830, 62, eOut(prog(t, c.at - 0.1, 0.2)) * v, { bg: '#111114', fg: CHALK, rot: i % 2 ? 1.5 : -1.5 });
      });
    }
    // speed lines on shadow punches + pad sparks
    for (const [h, k] of [...shadow.map(([a, b]) => [a, b === 'cross' ? 'rear' : 'lead']), ...padHits]) {
      const dt = t - h;
      if (dt < 0 || dt > 0.2) continue;
      const g = k === 'rear' ? tr.k.rear : tr.k.lead, p = dt / 0.2;
      for (let i = 0; i < 7; i++) {
        const a = -1.2 + i * 0.4;
        s += `<line x1="${g[0] + 50 + Math.cos(a) * (20 + p * 60)}" y1="${g[1] + Math.sin(a) * (20 + p * 60)}" x2="${g[0] + 50 + Math.cos(a) * (40 + p * 90)}" y2="${g[1] + Math.sin(a) * (40 + p * 90)}" stroke="${CHALK}" stroke-width="6" stroke-linecap="round" opacity="${1 - p}"/>`;
      }
    }
  }

  // ================= CTA =================
  {
    const e = T.end - 0.15;
    const v = vis(t, T.cta, e);
    if (v > 0) {
      s += `<rect width="1080" height="1920" fill="#0a0a0c" opacity="${0.35 * v}"/>`;
      s += P.person({ ...coach, x: 770, y: 1600, face: -1, pose: P.POSES.crossed }).svg;
      s += P.person({ ...trainee, ...outfit(99), x: 320, y: 1600, s: 1.05, face: 1, pose: P.POSES.guard }).svg;
    }
    s += tape('GYM BARU DIBUKA', 540, 420, 100, eOut(prog(t, T.cta + 0.1, 0.35)) * v, { rot: -2 });
    s += G.slide(txt('PERLIS MARTIAL ARTS GYM', 540, 560, 52, { font: 'Oswald', weight: 700, anchor: 'middle', ls: 5 }), vis(t, T.cta + 0.4, e), 0);
    s += G.slide(txt('LADIES  •  KIDS  •  MEN  •  PERSONAL TRAINING', 540, 625, 30, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 3, fill: STEEL }), vis(t, T.cta + 0.6, e), 0);
    s += tape('KOMEN "NAKBOXING" UNTUK INFO KELAS', 540, 760, 56, eOut(prog(t, T.cta + 0.9, 0.4)) * v, { bg: CHALK, fg: '#111', rot: 1.5 });
  }

  s += G.wipe(t, T.wear);
  s += G.wipe(t, T.tips);
  s += G.wipe(t, T.train);
  s += G.endCard(t, T.end, [{ text: 'JUMPA KAT KELAS PERTAMA', size: 54 }]);
  s += G.grain();
  return s;
}

const sfx = [
  { t: 0.2, type: 'slam' }, { t: 0.5, type: 'slam' }, { t: 1.4, type: 'whoosh' },
  { t: T.wear, type: 'whoosh' }, { t: T.wear + 0.1, type: 'pop' },
  ...WEAR.flatMap((w) => [{ t: w.at + 0.15, type: 'swish' }, { t: w.at + 0.25, type: 'block' }]),
  { t: WEAR[4].at + 1.1, type: 'bigpunch' },
  { t: T.tips, type: 'whoosh' }, ...TIPS.flatMap((tp) => [{ t: tp.at + 0.1, type: 'slam' }, { t: tp.at + 0.3, type: 'pop' }]), { t: TIPS[0].at + 0.45, type: 'bigpunch' },
  { t: T.train, type: 'whoosh' }, { t: T.warm, type: 'bell' }, { t: T.tech, type: 'slam' }, { t: T.pad, type: 'slam' },
  ...shadow.map(([h]) => ({ t: h - 0.08, type: 'swish' })), ...padHits.map(([h]) => ({ t: h, type: 'block' })),
  { t: T.cta + 0.1, type: 'slam' }, { t: T.cta + 0.9, type: 'pop' },
  { t: T.end, type: 'whoosh' }, { t: T.end + 0.2, type: 'bigpunch' }, { t: T.end + 0.3, type: 'bell' },
];

module.exports = { DURATION, frame, sfx };
