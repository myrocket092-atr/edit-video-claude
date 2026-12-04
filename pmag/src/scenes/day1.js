// "FIRST DAY KELAS BOXING? Ni apa kau perlu ready" — PMAG gym baru dibuka
const P = require('../person');
const G = require('../gym');
const { tape, txt, vis, prog, eOut, eIO, lerp, RED, CHALK, STEEL } = G;

const T = { hook: 0, bag: 3.4, tips: 11.0, cls: 18.8, warm: 19.5, tech: 21.5, pad: 23.5, cool: 26.0, reassure: 27.8, cta: 30.4, end: 33.0 };
const DURATION = 35.6;
const SH = (t) => (t - 16.0); // shift helper: old class timings were authored from 16.0 pad start

const trainee = { skin: '#c98d62', top: '#6d7079', bottom: 'shorts', bottomCol: '#17171a', shoes: '#f0f0f0', shoeType: 'boxing', hair: '#15110e' };
const coach = { skin: '#a8714c', top: '#111113', topText: 'COACH', topTextCol: '#fff', bottom: 'pants', bottomCol: '#1c1c20', shoes: '#151517', shoeType: 'boxing', hair: '#0d0b0a', beard: 'long', glasses: true, hairStyle: 'short', build: 1.32, hands: 'pads', s: 1.1 };

const ITEMS = [
  { k: 'tee', label: 'BAJU SUKAN SELESA' },
  { k: 'shorts', label: 'SELUAR SUKAN' },
  { k: 'boxshoe', label: 'KASUT BOXING' },
  { k: 'glove', label: 'GLOVE BOXING', note: 'WAJIB BAWA SENDIRI' },
  { k: 'wraps', label: 'HAND WRAP', note: 'WAJIB BAWA SENDIRI' },
  { k: 'bottle', label: 'BOTOL AIR' },
  { k: 'towel', label: 'TUALA KECIL' },
];
const ITEM_DT = 0.8, ITEM0 = T.bag + 0.8;

const clock = (label) => (t) => `<circle r="120" fill="${CHALK}"/><circle r="104" fill="#1a1a1d"/>
  <path d="M0 0 L0 -104 A104 104 0 0 1 ${104 * Math.sin(Math.PI / 3)} ${-104 * Math.cos(Math.PI / 3)} Z" fill="${RED}"/>
  <line x1="0" y1="0" x2="${Math.cos(t * 3) * 80}" y2="${Math.sin(t * 3) * 80}" stroke="${CHALK}" stroke-width="10" stroke-linecap="round"/>
  <circle r="12" fill="${CHALK}"/>${txt(label, 0, 190, 56, { anchor: 'middle' })}`;
const TIPS = [
  { title: 'MAKAN DULU!', sub: ['MAKAN RINGAN 1-2 JAM SEBELUM KELAS', 'JANGAN DATANG PERUT KOSONG'], pose: 'eat', hold: 'banana',
    icon: clock('1-2 JAM') },
  { title: 'MINUM AIR CUKUP', sub: ['MINUM SEPANJANG HARI', 'ELAK PENING & KEJANG OTOT'], pose: 'eat', hold: 'bottle',
    icon: (t) => G.ICON.bottle },
  { title: 'DATANG 10 MINIT AWAL', sub: ['MASA NAK PAKAI HAND WRAP', '& GLOVE DENGAN BETUL'], pose: 'guard', hands: 'wraps',
    icon: clock('10 MINIT') },
  { title: 'CEDERA? BAGITAU COACH', sub: ['COACH BOLEH UBAH LATIHAN', 'IKUT KEADAAN KAU'], pose: 'raise', coach: true },
].map((x, i) => ({ ...x, at: T.tips + 0.5 + i * 1.85 }));

// pad-work combos: [time, hand]
const padHits = [[16.45, 'lead'], [16.75, 'lead'], [17.05, 'rear'], [17.6, 'lead'], [17.85, 'rear']].map(([h, k]) => [h + 7.5, k]);

function traineePose(t) {
  // hook: walk in then look around
  if (t < T.bag) {
    const walkEnd = 1.5;
    if (t < walkEnd) {
      const ph = t * 9;
      const base = { ...P.POSES.strap };
      base.ff = 20 + Math.sin(ph) * 55; base.rf = -20 - Math.sin(ph) * 55;
      base.fly = Math.max(0, Math.cos(ph)) * 18; base.rly = Math.max(0, -Math.cos(ph)) * 18;
      base.hy = -Math.abs(Math.sin(ph)) * 6;
      return base;
    }
    return P.poseAt([[walkEnd, 'strap'], [2.0, 'look'], [2.5, 'look'], [2.9, 'strap']], t);
  }
  if (t < T.tech) { // skipping
    const ph = (t - T.warm) * Math.PI * 2 * 2.2;
    const j = Math.max(0, -Math.cos(ph)) * 34;
    const r = Math.sin(ph) * 16;
    return { ...P.POSES.skip, hy: -j, fly: j, rly: j, lg: [52 + r, 150 - Math.cos(ph) * 10], rg: [40 - r, 150 - Math.cos(ph) * 10] };
  }
  if (t < T.pad) { // stance + shadow jab/cross
    return P.poseAt([[T.tech, 'skip'], [T.tech + 0.35, 'guard'], [14.6, 'guard'], [14.72, 'jab', 'out'], [14.9, 'guard'],
      [15.15, 'jab', 'out'], [15.3, 'guard'], [15.42, 'cross', 'out'], [15.65, 'guard']].map(([a, b, c], i) => (i < 2 ? [a, b, c] : [a + 7.7, b, c])), t);
  }
  if (t < T.cool) {
    const keys = [[T.pad, 'guard'], [16.3, 'guard']];
    for (const [h, hand] of padHits) { keys.push([h - 0.12, 'guard'], [h, hand === 'lead' ? 'jab' : 'cross', 'out'], [h + 0.16, 'guard']); }
    keys.push([T.cool, 'guard']);
    return P.poseAt(keys, t);
  }
  return P.poseAt([[T.cool, 'guard'], [T.cool + 0.4, 'stretch'], [T.cool + 0.9, 'stretch'], [T.cool + 1.2, 'stretchUp'], [T.reassure + 0.4, 'stand']], t);
}
function coachPose(t) {
  if (t < T.cool) {
    const keys = [[T.pad, 'pads']];
    for (const [h] of padHits) keys.push([h - 0.02, 'pads'], [h + 0.06, 'padsCatch', 'out'], [h + 0.22, 'pads']);
    return P.poseAt(keys, t);
  }
  return P.poseAt([[T.cool, 'pads'], [T.cool + 0.5, { ...P.POSES.stand, lg: [40, 150], rg: [20, 160] }]], t);
}

function frame(t) {
  const fno = Math.round(t * 30);
  let s = G.room(t, fno, { dark: t >= T.reassure ? 0.55 * vis(t, T.reassure, 99) : 0 });

  // ================= HOOK =================
  if (t < T.bag) {
    const x = lerp(-180, 400, eOut(prog(t, 0, 1.5)));
    s += P.person({ ...trainee, x, y: 1560, s: 1.15, face: 1, pose: traineePose(t), hands: 'fist', bag: true }).svg;
    s += tape('FIRST DAY', 540, 380, 120, eOut(prog(t, 0.2, 0.35)), { rot: -3 });
    s += tape('KELAS BOXING?', 540, 560, 112, eOut(prog(t, 0.5, 0.35)), { bg: CHALK, fg: '#111', rot: 2 });
    s += tape('NI APA KAU PERLU READY', 540, 760, 60, eOut(prog(t, 1.6, 0.4)), { bg: '#111114', fg: CHALK, rot: -1.5, font: 'Oswald', weight: 700, ls: 4 });
    // "?" chalk marks near head when looking around
    const qv = G.vis(t, 1.9, 3.0, 0.2, 0.2);
    if (qv > 0) s += `<g opacity="${qv}">${txt('?', 640, 1010, 110, { fill: CHALK })}${txt('?', 700, 960, 80, { fill: RED })}</g>`;
  }

  // ================= 01 SIAPKAN BEG =================
  if (t >= T.bag && t < T.tips) {
    const bx = 540, by = 1450, bs = 0.95;
    s += tape('01  •  SIAPKAN BEG', 540, 300, 76, eOut(prog(t, T.bag + 0.1, 0.4)), { rot: -2 });
    s += G.slide(txt('SEBELUM DATANG KELAS PERTAMA', 540, 420, 36, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 4, fill: STEEL }), vis(t, T.bag + 0.3), 0);
    s += G.bagBack(bx, by, bs);
    let squash = 0;
    ITEMS.forEach((it, i) => {
      const t0 = ITEM0 + i * ITEM_DT;
      const land = t0 + 0.55;
      const done = eOut(prog(t, land, 0.25));
      s += G.checkRow(i + 1, it.label, 70, 520 + i * 96, done, vis(t, T.bag + 0.4 + i * 0.06), '', done > 0.5 ? it.note : '');
      if (t >= t0 && t < land + 0.05) {
        const p = prog(t, t0, 0.55);
        const x = bx + (i - 2.5) * 30 + Math.sin(p * 3) * 10;
        const pop = eOut(Math.min(1, p / 0.35));
        const fall = Math.max(0, (p - 0.35) / 0.65);
        const y = 1250 - pop * 30 + fall * fall * 260;
        const sc = lerp(0.3, 0.95, pop) * lerp(1, 0.7, fall);
        s += G.at(G.ICON[it.k], x, y, sc, lerp(-12, 18, fall));
      }
      squash += Math.max(0, 1 - Math.abs(t - land) / 0.12) * 1;
    });
    s += G.bagFront(bx, by, bs, squash);
    // all packed
    const sv = eOut(prog(t, ITEM0 + ITEMS.length * ITEM_DT + 0.3, 0.3));
    s += tape('BEG DAH READY ✓'.replace('✓', ''), 540, 1220, 70, sv * vis(t, ITEM0 + ITEMS.length * ITEM_DT + 0.3, T.tips - 0.25), { bg: CHALK, fg: '#111', rot: 3 });
  }

  // ================= 02 SEBELUM KELAS (tips) =================
  if (t >= T.tips && t < T.cls) {
    s += tape('02  •  SEBELUM KELAS', 540, 300, 76, eOut(prog(t, T.tips + 0.1, 0.4)), { rot: -2 });
    s += G.slide(txt('TIPS YANG MEMANG PERLU', 540, 420, 36, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 4, fill: STEEL }), vis(t, T.tips + 0.3, T.cls - 0.25), 0);
    let tp = TIPS[0];
    TIPS.forEach((x) => { if (t >= x.at - 0.05) tp = x; });
    const i = TIPS.indexOf(tp);
    const end = (TIPS[i + 1]?.at ?? T.cls) - 0.12;
    const v = vis(t, tp.at, end, 0.25, 0.12);
    s += tape(`TIP ${i + 1}`, 190, 540, 50, eOut(prog(t, tp.at, 0.25)) * v, { bg: '#111114', fg: CHALK, rot: -3, font: 'Oswald', weight: 700, ls: 4 });
    s += tape(tp.title, 540, 650, tp.title.length > 16 ? 84 : 100, eOut(prog(t, tp.at + 0.1, 0.3)) * v, { bg: i === 0 ? RED : CHALK, fg: i === 0 ? '#fff' : '#111', rot: 1.5 });
    tp.sub.forEach((ln, j) => { s += G.slide(txt(ln, 540, 790 + j * 54, 42, { font: 'Oswald', weight: 700, anchor: 'middle', ls: 2 }), vis(t, tp.at + 0.3 + j * 0.1, end, 0.25, 0.12), 0); });
    // trainee acts it out
    const tPose = tp.pose === 'eat' ? P.poseAt([[tp.at, 'stand'], [tp.at + 0.3, 'eat'], [tp.at + 0.6, { ...P.POSES.eat, lg: [40, 10] }], [tp.at + 0.9, 'eat'], [tp.at + 1.2, { ...P.POSES.eat, lg: [40, 10] }], [tp.at + 1.5, 'eat']], t)
      : P.POSES[tp.pose];
    s += P.person({ ...trainee, x: 330, y: 1560, s: 1.05, face: 1, pose: tPose, hands: tp.hands || 'fist', hold: tp.hold }).svg;
    if (tp.coach) {
      const cxp = lerp(1300, 790, eOut(prog(t, tp.at, 0.5)));
      s += P.person({ ...coach, hands: 'fist', hold: 'thumb', x: cxp, y: 1560, face: -1, pose: P.poseAt([[tp.at + 0.5, 'stand'], [tp.at + 0.9, 'thumbs']], t) }).svg;
      s += G.at(`<rect x="-70" y="-60" width="140" height="110" rx="24" fill="${CHALK}"/><path d="M-30 46 L-50 90 L0 46Z" fill="${CHALK}"/>${txt('!', 0, 34, 90, { anchor: 'middle', fill: RED })}`, 470, 980, eOut(prog(t, tp.at + 0.3, 0.3)) * v);
    } else if (tp.icon) {
      s += G.at(tp.icon(t), 790, 1180, eOut(prog(t, tp.at + 0.2, 0.3)) * v);
    }
  }

  // ================= 03 DALAM KELAS =================
  if (t >= T.cls && t < T.reassure + 3.2) {
    s += tape('03  •  DALAM KELAS PERTAMA', 540, 300, 70, eOut(prog(t, T.cls + 0.1, 0.4)) * vis(t, T.cls, T.reassure - 0.25), { rot: -2 });
    const phases = [
      { at: T.warm, name: 'WARM-UP', big: 'PANASKAN BADAN', sub: 'SKIPPING & GERAK SENDI' },
      { at: T.tech, name: 'TEKNIK ASAS', big: 'STANCE, JAB, CROSS', sub: 'COACH AJAR DARI KOSONG' },
      { at: T.pad, name: 'PAD WORK', big: 'PUKUL PAD', sub: 'PRAKTIK TERUS DENGAN COACH' },
      { at: T.cool, name: 'COOL DOWN', big: 'REGANGAN', sub: 'REHAT & STRETCH BADAN' },
    ];
    const hv = vis(t, T.cls + 0.3, T.reassure - 0.25);
    if (hv > 0) {
      let row = '';
      phases.forEach((ph, i) => {
        const on = t >= ph.at && (phases[i + 1] ? t < phases[i + 1].at : true);
        const past = t >= ph.at;
        const x = 70 + i * 240;
        row += `<rect x="${x}" y="400" width="220" height="64" rx="6" fill="${on ? RED : past ? '#2a2b30' : '#18181b'}" stroke="${on ? RED : '#4a4b51'}" stroke-width="3"/>
          <text x="${x + 110}" y="443" font-family="Oswald" font-weight="700" font-size="28" text-anchor="middle" letter-spacing="2" fill="${on ? '#fff' : past ? STEEL : '#77797f'}">${ph.name}</text>`;
        if (i < 3) row += `<path d="M${x + 222} 432 L${x + 238} 432" stroke="#4a4b51" stroke-width="4"/>`;
      });
      s += `<g opacity="${hv}">${row}</g>`;
    }
    phases.forEach((ph, i) => {
      const end = (phases[i + 1]?.at ?? T.reassure) - 0.15;
      const v = vis(t, ph.at + 0.1, end, 0.3, 0.15);
      s += G.slide(txt(ph.big, 540, 620, ph.big.length > 14 ? 104 : 124, { anchor: 'middle' }), v, 0);
      s += G.slide(txt(ph.sub, 540, 700, 38, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 4, fill: STEEL }), v, 0);
    });
    // people
    const inPad = t >= T.pad - 0.4;
    const tx = t < T.pad ? 540 - 40 : lerp(500, 380, eIO(prog(t, T.pad - 0.4, 0.5)));
    const hands = t >= T.tech ? 'gloves' : 'wraps';
    let cx = lerp(1350, 885, eOut(prog(t, T.pad - 0.5, 0.6)));
    let ppl = '';
    let tr = null;
    if (t >= T.cls - 0.3) {
      tr = P.person({ ...trainee, x: tx, y: 1560, s: 1.05, face: 1, pose: traineePose(t), hands });
      // skipping rope
      if (t >= T.warm - 0.2 && t < T.tech) {
        const ph = (t - T.warm) * Math.PI * 2 * 2.2;
        const hx = tx + 10, hy = 1560 - 346 * 1.05 - (Math.max(0, -Math.cos(ph)) * 34);
        const cxr = hx + Math.sin(ph) * 180, cyr = hy - Math.cos(ph) * 760;
        const rope = `<path d="M${tr.k.rear[0]} ${tr.k.rear[1]} Q${cxr} ${cyr} ${tr.k.lead[0]} ${tr.k.lead[1]}" stroke="#e8e8e8" stroke-width="5" fill="none"/>`;
        ppl += Math.cos(ph) > 0 || Math.sin(ph) < 0 ? rope + tr.svg : tr.svg + rope;
      } else ppl += tr.svg;
    }
    if (inPad) ppl = P.person({ ...coach, x: cx, y: 1560, face: -1, pose: coachPose(t) }).svg + ppl;
    s += ppl;
    // pad hit sparks
    for (const [h, hand] of padHits) {
      const dt = t - h;
      if (dt >= 0 && dt < 0.22 && tr) {
        const g = hand === 'lead' ? tr.k.lead : tr.k.rear, p = dt / 0.22;
        for (let i = 0; i < 7; i++) {
          const a = -1.2 + i * 0.4;
          s += `<line x1="${g[0] + 50 + Math.cos(a) * (20 + p * 60)}" y1="${g[1] + Math.sin(a) * (20 + p * 60)}" x2="${g[0] + 50 + Math.cos(a) * (40 + p * 90)}" y2="${g[1] + Math.sin(a) * (40 + p * 90)}" stroke="${CHALK}" stroke-width="6" stroke-linecap="round" opacity="${1 - p}"/>`;
        }
      }
    }
  }

  // ================= REASSURE =================
  {
    const e = T.cta - 0.2;
    s += tape('TAK PERLU FIT.', 540, 560, 96, eOut(prog(t, T.reassure + 0.2, 0.35)) * vis(t, T.reassure, e), { bg: CHALK, fg: '#111', rot: -2 });
    s += tape('TAK PERLU PENGALAMAN.', 540, 730, 80, eOut(prog(t, T.reassure + 0.7, 0.35)) * vis(t, T.reassure, e), { bg: CHALK, fg: '#111', rot: 1.5 });
    s += tape('DATANG JE.', 540, 920, 130, eOut(prog(t, T.reassure + 1.3, 0.35)) * vis(t, T.reassure, e), { rot: -3 });
  }
  // ================= CTA =================
  {
    const e = T.end - 0.15;
    const v = vis(t, T.cta, e);
    if (v > 0) s += `<rect width="1080" height="1920" fill="#0a0a0c" opacity="${0.5 * v}"/>`;
    s += tape('GYM BARU DIBUKA', 540, 520, 100, eOut(prog(t, T.cta + 0.1, 0.35)) * v, { rot: -2 });
    s += G.slide(txt('PERLIS MARTIAL ARTS GYM', 540, 660, 52, { font: 'Oswald', weight: 700, anchor: 'middle', ls: 5 }), vis(t, T.cta + 0.4, e), 0);
    s += G.slide(txt('LADIES  •  KIDS  •  MEN  •  PERSONAL TRAINING', 540, 730, 32, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 3, fill: STEEL }), vis(t, T.cta + 0.6, e), 0);
    s += tape('KOMEN "DAY 1" UNTUK INFO KELAS', 540, 900, 58, eOut(prog(t, T.cta + 0.9, 0.4)) * v, { bg: CHALK, fg: '#111', rot: 1.5 });
  }

  s += G.wipe(t, T.bag);
  s += G.wipe(t, T.tips);
  s += G.wipe(t, T.cls);
  s += G.endCard(t, T.end, [{ text: 'JUMPA KAT KELAS PERTAMA', size: 54 }]);
  s += G.grain();
  return s;
}

const sfx = [
  { t: 0.2, type: 'slam' }, { t: 0.5, type: 'slam' }, { t: 1.6, type: 'whoosh' },
  { t: T.bag, type: 'whoosh' }, { t: T.bag + 0.1, type: 'pop' },
  ...ITEMS.flatMap((_, i) => [{ t: ITEM0 + i * ITEM_DT, type: 'swish' }, { t: ITEM0 + i * ITEM_DT + 0.55, type: 'block' }]),
  { t: ITEM0 + ITEMS.length * ITEM_DT + 0.3, type: 'slam' },
  { t: T.tips, type: 'whoosh' }, ...TIPS.flatMap((tp) => [{ t: tp.at, type: 'slam' }, { t: tp.at + 0.3, type: 'pop' }]),
  { t: T.cls, type: 'whoosh' }, { t: T.cls + 0.1, type: 'pop' },
  { t: T.warm, type: 'bell' },
  ...[22.42, 22.85, 23.12].map((x) => ({ t: x - 0.1, type: 'swish' })),
  ...padHits.map(([h]) => ({ t: h, type: 'block' })),
  { t: T.reassure + 0.2, type: 'slam' }, { t: T.reassure + 0.7, type: 'slam' }, { t: T.reassure + 1.3, type: 'bigpunch' },
  { t: T.cta + 0.1, type: 'slam' }, { t: T.cta + 0.9, type: 'pop' },
  { t: T.end, type: 'whoosh' }, { t: T.end + 0.2, type: 'bigpunch' }, { t: T.end + 0.3, type: 'bell' },
];

module.exports = { DURATION, frame, sfx };
