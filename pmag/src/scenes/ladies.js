// Video 1: "Perempuan bertudung boleh join boxing?" — 3 sebab + CTA + logo
const L = require('../lib');
const { C, comicText, pop, popScale, slamScale, ease, prog, lerp, clamp } = L;

const DURATION = 18.5;
const T = { hook: 0, boleh: 3.0, r1: 5.0, r2: 7.6, r3: 10.2, info: 12.8, cta: 14.6, logo: 16.0 };

// punch schedule (hand R = front/jab-cross, L = back)
const punches = [
  // "BOLEH!" combo
  { t: 3.15, hand: 'R' }, { t: 3.45, hand: 'L' }, { t: 3.75, hand: 'R' },
  // reason 1: fast combo (bakar kalori)
  { t: 5.35, hand: 'R' }, { t: 5.6, hand: 'L' }, { t: 5.85, hand: 'R' }, { t: 6.1, hand: 'L' }, { t: 6.6, hand: 'R' },
  // reason 2: jab-jab-cross
  { t: 8.0, hand: 'R' }, { t: 8.3, hand: 'R' }, { t: 8.65, hand: 'L' },
  // reason 3: big hits on STRESS bag
  { t: 10.6, hand: 'R' }, { t: 11.0, hand: 'L' }, { t: 11.5, hand: 'R' },
];
const hits = L.impacts(punches);
const bigHit = 11.5 + L.HIT;
const powWords = ['POW!', 'BAM!', 'POW!', 'WHAM!', 'BAM!', 'POW!', 'BOOM!', 'POW!', 'BAM!', 'KAPOW!', 'BAM!', 'POW!', 'WHAM!', 'KO!'];

function frame(t, ctx) {
  const sh = L.shake(t, hits.filter((h) => h >= T.r1 || h < T.r1), 16);
  const big = L.shake(t, [bigHit], 40);
  let s = `<g transform="translate(${sh.x + big.x} ${sh.y + big.y})">`;
  s += L.background(t);

  // --- character + bag stay through hook..cta ---
  const inBag = t < T.info;
  const bagLabel = t >= T.r3 ? 'STRESS' : '';
  const bagIn = ease.back(prog(t, 0.15, 0.5));
  const bagOut = t > T.info - 0.3 ? ease.in(prog(t, T.info - 0.3, 0.35)) : 0;
  const ang = L.bagAngle(t, hits, 10) + L.bagAngle(t, [bigHit], 26);
  if (inBag) s += L.punchingBag({ x: 790, top: lerp(-700, 600, bagIn) - bagOut * 1400, angle: ang, label: bagLabel });

  const charIn = ease.back(prog(t, 0.05, 0.55));
  let cx = lerp(-300, 360, charIn), cs = 1.18;
  // info/cta: girl moves to centre and waves
  const mid = ease.inOut(prog(t, T.info - 0.2, 0.6));
  cx = lerp(cx, 540, mid);
  const wave = t > T.info + 0.4 && t < T.logo;
  s += L.hijabGirl({
    x: cx, y: 1530, s: lerp(cs, 1.05, mid), t,
    extL: L.punchExt(t, punches, 'L'), extR: L.punchExt(t, punches, 'R'),
    mood: t > T.info || (t > T.boleh && t < T.boleh + 0.25) ? 'happy' : 'fierce', wave,
  });

  // hit FX at glove/bag contact
  hits.forEach((h, i) => {
    const px = 700 + (i % 3) * 18, py = 960 + ((i * 37) % 80) - 40;
    s += L.impactLines(t, h, px, py, 14, i);
    s += L.powBurst(t, h, px - 10, py - 160 - (i % 2) * 40, powWords[i % powWords.length], h === bigHit ? 1.35 : 0.85, i + 1);
  });

  // ===== TEXT =====
  // HOOK
  {
    const end = T.boleh - 0.15;
    s += pop(comicText('PEREMPUAN BERTUDUNG', 540, 300, 112), 540, 270, popScale(t, 0.25, end), -3);
    s += pop(comicText('BOLEH JOIN BOXING?', 540, 445, 128, { fill: '#ffd21f' }), 540, 400, popScale(t, 0.75, end), 2);
    // question marks over head
    for (let i = 0; i < 3; i++) {
      const sc = popScale(t, 1.2 + i * 0.25, end);
      const y = 620 + Math.sin(t * 5 + i) * 12;
      s += pop(comicText('?', 300 + i * 90, y, 130 - i * 15, { fill: '#fff' }), 300 + i * 90, y - 40, sc, -12 + i * 12);
    }
  }
  // BOLEH!
  {
    const { s: sc, o } = slamScale(t, T.boleh, T.r1 - 0.2);
    s += pop(comicText('MESTILAH', 540, 300, 90, { fill: '#fff' }), 540, 270, sc, -4, o);
    s += pop(comicText('BOLEH!', 540, 470, 190, { fill: '#ffd21f' }), 540, 400, sc, -4, o);
  }
  // 3 SEBAB header (persistent during reasons)
  if (t >= T.r1 - 0.1 && t < T.info) {
    const sc = popScale(t, T.r1 - 0.1, T.info - 0.25);
    s += pop(comicText('3 SEBAB WANITA KENA BELAJAR BOXING', 540, 215, 64, { shadow: C.red }), 540, 200, sc);
  }
  const reasons = [
    { at: T.r1, n: '1', title: 'BAKAR KALORI', sub: 'PELUH HABIS, BADAN MAKIN FIT', icon: (x, y, k) => L.flameIcon(x, y, k * 0.9, t) },
    { at: T.r2, n: '2', title: 'PANDAI JAGA DIRI', sub: 'LEBIH YAKIN BILA KELUAR SORANG', icon: (x, y, k) => L.shieldIcon(x, y, k * 0.85) },
    { at: T.r3, n: '3', title: 'HILANG STRESS', sub: 'TUMBUK BEG... BUKAN SUAMI!', icon: (x, y, k) => L.steamIcon(x, y, k, t) },
  ];
  reasons.forEach((r, i) => {
    const end = (reasons[i + 1]?.at ?? T.info) - 0.2;
    if (t < r.at || t > end + 0.3) return;
    s += L.numberBadge(r.n, 150, 400, popScale(t, r.at, end));
    const { s: sc, o } = slamScale(t, r.at + 0.1, end);
    s += pop(comicText(r.title, 590, 435, r.title.length > 13 ? 96 : 112, { fill: '#ffd21f' }), 590, 400, sc, -2, o);
    s += pop(comicText(r.sub, 540, 550, 60, { shadow: C.ink }), 540, 530, popScale(t, r.at + 0.4, end));
    const ic = popScale(t, r.at + 0.25, end);
    if (ic > 0) s += r.icon(i === 2 ? 470 : 140, i === 2 ? 760 : 640, ic);
  });

  // INFO checklist
  {
    const end = T.cta - 0.15;
    s += pop(comicText('KELAS BOXING', 540, 260, 110), 540, 230, popScale(t, T.info, end), -3);
    s += pop(comicText('LADIES', 540, 400, 150, { fill: '#ff86ad' }), 540, 360, popScale(t, T.info + 0.15, end), 3);
    ['KHAS UNTUK WANITA', 'SESUAI UNTUK PEMULA', 'PAKAIAN TUTUP AURAT'].forEach((txt, i) => {
      const k = popScale(t, T.info + 0.45 + i * 0.3, end);
      const y = 520 + i * 95;
      s += pop(`${L.checkBadge(190, y - 18, 1)}${comicText(txt, 250, y, 68, { anchor: 'start', shadow: C.ink })}`, 540, y - 18, k);
    });
  }
  // CTA
  {
    const k = popScale(t, T.cta, T.logo - 0.1);
    const bounce = 1 + Math.sin(t * 10) * 0.03;
    s += pop(L.bubble(540, 420, 900, 330,
      `${comicText('KOMEN "NAK"', 540, 400, 130, { fill: '#fff', shadow: C.ink })}
       ${comicText('UNTUK INFO & HARGA!', 540, 520, 76, { fill: '#ffd21f', shadow: C.ink })}`), 540, 420, k * bounce, -2);
  }
  s += `</g>`;

  // white flash on the big KO hit
  s += L.flash(t, bigHit, 0.15);
  // END CARD
  s += L.logoCard(t, T.logo, ctx.logo, 'LADIES  •  KIDS  •  MEN  •  PERSONAL TRAINING');
  return s;
}

// sound cues
const sfx = [
  { t: 0.1, type: 'bell' },
  { t: 0.25, type: 'whoosh' }, { t: 0.75, type: 'whoosh' },
  { t: T.boleh, type: 'slam' },
  ...hits.map((h) => ({ t: h, type: h === bigHit ? 'bigpunch' : 'punch' })),
  { t: T.r1, type: 'slam' }, { t: T.r2, type: 'slam' }, { t: T.r3, type: 'slam' },
  { t: T.info, type: 'whoosh' }, { t: T.info + 0.45, type: 'pop' }, { t: T.info + 0.75, type: 'pop' }, { t: T.info + 1.05, type: 'pop' },
  { t: T.cta, type: 'slam' },
  { t: T.logo, type: 'whoosh' }, { t: T.logo + 0.45, type: 'bigpunch' }, { t: T.logo + 0.5, type: 'bell' },
];

module.exports = { DURATION, frame, sfx };
