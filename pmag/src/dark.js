// PMAG "fight lab" style: dark spotlight stage, condensed type, health bars, marker annotations.
const W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, s, d) => clamp((t - s) / d);
const eOut = (x) => 1 - Math.pow(1 - x, 3);
const eIn = (x) => x * x * x;
const eIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eBack = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const RED = '#e3141c', SILVER = '#e6e8ec', GREY = '#9a9ca3', GREEN = '#3ddc84';

// visibility envelope: fade/slide in at s, out at e
function vis(t, s, e = Infinity, din = 0.35, dout = 0.25) {
  if (t < s || t > e + dout) return 0;
  return Math.min(eOut(prog(t, s, din)), t > e ? 1 - eIn(prog(t, e, dout)) : 1);
}

function stage(t, frame) {
  const cones = [[150, 520], [110, 400], [70, 290]].map(([top, bot]) =>
    `<path d="M${540 - top} -40 L${540 + top} -40 L${540 + bot * 1.5} 1560 L${540 - bot * 1.5} 1560 Z" fill="url(#cone)"/>`).join('');
  return `<defs>
    <radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#2a2a2e"/><stop offset="0.6" stop-color="#151517"/><stop offset="1" stop-color="#060607"/></radialGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.07"/><stop offset="1" stop-color="#fff" stop-opacity="0.015"/></linearGradient>
    <radialGradient id="pool" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="flr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121214"/><stop offset="1" stop-color="#050506"/></linearGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${frame % 97}"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  ${cones}
  <path d="M0 1040 Q540 1060 1080 1040" stroke="#0c0c0d" stroke-width="12" fill="none"/>
  <path d="M0 1036 Q540 1056 1080 1036" stroke="#3a3b40" stroke-width="4" fill="none"/>
  <path d="M0 1500 L1080 1500 L1080 1920 L0 1920 Z" fill="url(#flr)"/>
  <ellipse cx="540" cy="1500" rx="560" ry="70" fill="url(#pool)"/>`;
}
const grain = () => `<rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.07" style="mix-blend-mode:screen"/>`;

function txt(s, x, y, size, o = {}) {
  const fam = o.font ?? 'Anton', fill = o.fill ?? SILVER, anchor = o.anchor ?? 'start', ls = o.ls ?? 0, w = o.weight ?? 400;
  const shadow = o.shadow === false ? '' : `<text x="${x + 4}" y="${y + 6}" font-family="${fam}" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" letter-spacing="${ls}" fill="#000" opacity="0.55">${s}</text>`;
  return `${shadow}<text x="${x}" y="${y}" font-family="${fam}" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" letter-spacing="${ls}" fill="${fill}">${s}</text>`;
}
// slide-up reveal
function reveal(content, v, dy = 40) {
  if (v <= 0) return '';
  return `<g opacity="${v}" transform="translate(0 ${(1 - v) * dy})">${content}</g>`;
}
function scaleAt(content, cx, cy, s, rot = 0, op = 1) {
  if (s <= 0 || op <= 0) return '';
  return `<g opacity="${op}" transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s}) translate(${-cx} ${-cy})">${content}</g>`;
}
// hand-drawn brush underline drawn on over time
function brush(x1, x2, y, p, color = RED, w = 14) {
  if (p <= 0) return '';
  const len = x2 - x1;
  const d = `M${x1} ${y + 4} C${x1 + len * 0.3} ${y - 6} ${x1 + len * 0.7} ${y + 8} ${x2} ${y - 3}`;
  return `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - p}"/>`;
}
const marker = (s, x, y, size, o = {}) => txt(s, x, y, size, { font: 'Permanent Marker', fill: o.fill ?? RED, anchor: o.anchor ?? 'start', shadow: false, ls: 1 });

function dashedCircle(cx, cy, r, p, t, color = RED) {
  if (p <= 0) return '';
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-dasharray="18 12" stroke-dashoffset="${-t * 60}" opacity="${p}" transform="rotate(${t * 40} ${cx} ${cy})"/>`;
}
function arrow(x1, y1, x2, y2, p, color = RED, w = 7) {
  if (p <= 0) return '';
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25, my = (y1 + y2) / 2 - (x2 - x1) * 0.25;
  const a = Math.atan2(y2 - my, x2 - mx);
  const head = p >= 0.98 ? `<path d="M${x2} ${y2} L${x2 - Math.cos(a - 0.5) * 34} ${y2 - Math.sin(a - 0.5) * 34} M${x2} ${y2} L${x2 - Math.cos(a + 0.5) * 34} ${y2 - Math.sin(a + 0.5) * 34}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>` : '';
  return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - p}"/>${head}`;
}

// health bar pair. hp/trail in 0..1
function bars(y, a, b, v) {
  if (v <= 0) return '';
  const one = (x, w, hp, trail, label, right) => {
    const shape = (ww, yy, hh) => right
      ? `M${x + w - ww} ${yy} L${x + w} ${yy} L${x + w - hh * 0.4} ${yy + hh} L${x + w - ww - hh * 0.4} ${yy + hh} Z`
      : `M${x} ${yy} L${x + ww} ${yy} L${x + ww + hh * 0.4} ${yy + hh} L${x + hh * 0.4} ${yy + hh} Z`;
    const col = hp < 0.5 ? RED : SILVER;
    const inner = (f) => right
      ? `<g transform="translate(-6 0)">${f}</g>` : `<g transform="translate(6 0)">${f}</g>`;
    return `<path d="${shape(w, y, 34)}" fill="#0b0b0c" stroke="#55575d" stroke-width="3"/>
      ${inner(`<path d="${shape(Math.max(0, (w - 14) * trail), y + 6, 22)}" fill="${RED}" opacity="0.7"/>`)}
      ${inner(`<path d="${shape(Math.max(0, (w - 14) * hp), y + 6, 22)}" fill="${col}"/>`)}
      ${txt(label, right ? x + w : x, y - 18, 30, { font: 'Oswald', weight: 500, anchor: right ? 'end' : 'start', ls: 5, fill: GREY })}
      ${txt(`${Math.round(hp * 100)}%`, right ? x + w - 130 : x + 120, y - 16, 48, { anchor: right ? 'end' : 'start', fill: hp < 0.5 ? RED : SILVER })}`;
  };
  return reveal(`${one(50, 420, a.hp, a.trail, 'KAU', false)}
    ${txt('VS', 540, y + 30, 40, { anchor: 'middle', fill: GREY })}
    ${one(610, 420, b.hp, b.trail, 'LAWAN', true)}`, v, 20);
}
// hp with lagging damage trail. events: [{t, to}] sorted
function hpAt(t, events, start = 1) {
  let hp = start, trail = start;
  for (const ev of events) {
    if (t < ev.t) break;
    const prev = hp;
    hp = ev.to;
    const k = eIO(prog(t, ev.t + 0.35, 0.5));
    trail = lerp(prev, ev.to, k);
  }
  return { hp, trail: Math.max(trail, hp) };
}

function stamp(s, cx, cy, size, t, start, end, o = {}) {
  const v = vis(t, start, end, 0.01, 0.25);
  if (v <= 0) return '';
  const sc = lerp(1.9, 1, eOut(prog(t, start, 0.14)));
  const fill = o.fill ?? RED;
  const box = o.box !== false;
  const w = s.length * size * 0.5 + 60;
  const c = `${box ? `<rect x="${cx - w / 2}" y="${cy - size * 0.82}" width="${w}" height="${size * 1.12}" fill="none" stroke="${fill}" stroke-width="8"/>` : ''}
    ${txt(s, cx, cy, size, { anchor: 'middle', fill, shadow: false, ls: 2 })}`;
  return scaleAt(c, cx, cy - size * 0.3, sc, o.rot ?? -6, v);
}
function impact(cx, cy, t, start, color = '#fff') {
  const dt = t - start;
  if (dt < 0 || dt > 0.3) return '';
  const p = dt / 0.3;
  let s = `<circle cx="${cx}" cy="${cy}" r="${30 + p * 120}" fill="none" stroke="${color}" stroke-width="${10 * (1 - p)}" opacity="${1 - p}"/>`;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const r1 = 40 + p * 90, r2 = r1 + 50 * (1 - p);
    s += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}" stroke="${color}" stroke-width="5" stroke-linecap="round" opacity="${1 - p}"/>`;
  }
  return s;
}
function flash(t, start, dur = 0.14, op = 0.7, color = '#fff') {
  const dt = t - start;
  if (dt < 0 || dt > dur) return '';
  return `<rect width="${W}" height="${H}" fill="${color}" opacity="${(1 - dt / dur) * op}"/>`;
}
function shake(t, hits, amp = 18) {
  let x = 0, y = 0;
  for (const h of hits) {
    const dt = t - h;
    if (dt >= 0 && dt < 0.22) { const k = (1 - dt / 0.22) * amp; x += Math.sin(dt * 95 + h) * k; y += Math.cos(dt * 80) * k * 0.5; }
  }
  return { x, y };
}
// black wipe transition centred at time tc
function wipe(t, tc, dur = 0.5) {
  const p = (t - (tc - dur / 2)) / dur;
  if (p < 0 || p > 1) return '';
  const x = lerp(-1300, 1300, eIO(p));
  return `<g transform="translate(${x} 0) skewX(-12)"><rect x="-100" y="-100" width="1250" height="2200" fill="#050505"/><rect x="1150" y="-100" width="26" height="2200" fill="${RED}"/></g>`;
}
function brandMark(v) {
  if (v <= 0) return '';
  return `<g opacity="${v}"><defs><radialGradient id="bmF"><stop offset="0.55" stop-color="#fff"/><stop offset="0.98" stop-color="#000"/></radialGradient><mask id="bmM"><rect width="230" height="230" fill="url(#bmF)"/></mask></defs>
    <g transform="translate(830 150)"><use href="#logoSym" width="230" height="230" mask="url(#bmM)" style="mix-blend-mode:screen"/></g></g>`;
}
function endCard(t, start, tagline) {
  const dt = t - start;
  if (dt < 0) return '';
  const fade = eOut(prog(t, start, 0.35));
  const ls = lerp(1.12, 1, eOut(prog(t, start, 1.4)));
  const sweep = lerp(-500, 1500, eIO(prog(t, start + 0.4, 1.1)));
  return `<g opacity="${fade}">
    <rect width="${W}" height="${H}" fill="#060607"/>
    <path d="M440 -40 L640 -40 L980 1560 L100 1560 Z" fill="url(#cone)"/>
    <defs><radialGradient id="ecF"><stop offset="0.6" stop-color="#fff"/><stop offset="0.98" stop-color="#000"/></radialGradient>
      <mask id="ecM"><rect width="940" height="940" fill="url(#ecF)"/></mask>
      <linearGradient id="swp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <g transform="translate(540 860) scale(${ls}) translate(-470 -470)"><use href="#logoSym" width="940" height="940" mask="url(#ecM)" style="mix-blend-mode:screen"/></g>
    <g transform="translate(${sweep} 0) skewX(-20)"><rect x="0" y="420" width="160" height="880" fill="url(#swp)" style="mix-blend-mode:screen"/></g>
    ${reveal(txt(tagline, 540, 1420, 40, { font: 'Oswald', weight: 500, anchor: 'middle', ls: 8, fill: SILVER }), vis(t, start + 0.7))}
    ${reveal(`<rect x="390" y="1460" width="300" height="5" fill="${RED}"/>`, vis(t, start + 0.9))}
  </g>`;
}

module.exports = { W, H, RED, SILVER, GREY, GREEN, clamp, lerp, prog, eOut, eIn, eIO, eBack, vis, stage, grain, txt, reveal, scaleAt,
  brush, marker, dashedCircle, arrow, bars, hpAt, stamp, impact, flash, shake, wipe, brandMark, endCard };
