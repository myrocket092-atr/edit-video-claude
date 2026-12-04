// PMAG "gym tape" style: concrete gym interior, tape labels, gym bag + flat item icons.
const W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, s, d) => clamp((t - s) / d);
const eOut = (x) => 1 - Math.pow(1 - x, 3);
const eIn = (x) => x * x * x;
const eIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eBack = (x) => { const c1 = 1.8, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const RED = '#d3141b', INK = '#0e0e10', CHALK = '#f1f1ee', STEEL = '#b9bdc4';

function vis(t, s, e = Infinity, din = 0.3, dout = 0.22) {
  if (t < s || t > e + dout) return 0;
  return Math.min(eOut(prog(t, s, din)), t > e ? 1 - eIn(prog(t, e, dout)) : 1);
}

function room(t, frame, o = {}) {
  const dark = o.dark ?? 0;
  const bag = (x, top, len, sw) => {
    const a = Math.sin(t * 1.3 + x) * sw;
    return `<g transform="translate(${x} 0) rotate(${a} 0 0)">
      <line x1="0" y1="0" x2="0" y2="${top}" stroke="#1d1e21" stroke-width="6"/>
      <rect x="-72" y="${top}" width="144" height="${len}" rx="34" fill="#1f2023"/>
      <rect x="-72" y="${top}" width="144" height="34" rx="16" fill="#18181b"/>
      <rect x="-72" y="${top + len - 34}" width="144" height="34" rx="16" fill="#18181b"/>
      <rect x="-50" y="${top + 50}" width="14" height="${len - 110}" rx="7" fill="#fff" opacity="0.04"/></g>`;
  };
  let seams = '';
  for (let x = 0; x <= W; x += 270) seams += `<line x1="${x}" y1="0" x2="${x}" y2="1500" stroke="#000" stroke-opacity="0.18" stroke-width="3"/>`;
  for (let y = 380; y < 1500; y += 380) seams += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#000" stroke-opacity="0.12" stroke-width="3"/>`;
  let floorLines = '';
  for (let i = 1; i < 7; i++) { const y = 1500 + Math.pow(i / 7, 1.6) * 420; floorLines += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#000" stroke-opacity="0.35" stroke-width="3"/>`; }
  for (let i = -6; i <= 6; i++) floorLines += `<line x1="${540 + i * 90}" y1="1500" x2="${540 + i * 260}" y2="1920" stroke="#000" stroke-opacity="0.25" stroke-width="3"/>`;
  return `<defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2c30"/><stop offset="0.45" stop-color="#4a4c51"/><stop offset="1" stop-color="#34363a"/></linearGradient>
    <radialGradient id="lamp" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#fff6e5" stop-opacity="0.16"/><stop offset="1" stop-color="#fff6e5" stop-opacity="0"/></radialGradient>
    <linearGradient id="rub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#202125"/><stop offset="1" stop-color="#0c0c0e"/></linearGradient>
    <filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="3"/><feColorMatrix type="saturate" values="0"/></filter>
    <filter id="grainF" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="1" seed="${frame % 89}"/><feColorMatrix type="saturate" values="0"/></filter>
    <radialGradient id="vg" cx="50%" cy="50%" r="72%"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.65"/></radialGradient>
  </defs>
  <rect width="${W}" height="1500" fill="url(#wall)"/>
  <rect width="${W}" height="1500" filter="url(#noise)" opacity="0.10"/>
  ${seams}
  <text x="540" y="1160" font-family="Anton" font-size="400" text-anchor="middle" fill="#000" opacity="0.16" letter-spacing="10">PMAG</text>
  <rect x="0" y="1210" width="${W}" height="22" fill="${RED}" opacity="0.9"/>
  <rect x="0" y="1240" width="${W}" height="8" fill="${RED}" opacity="0.6"/>
  ${bag(110, 260, 470, 1.2)}${bag(985, 220, 500, -1)}
  <rect x="0" y="1440" width="${W}" height="60" fill="#151518"/>
  <rect y="1500" width="${W}" height="420" fill="url(#rub)"/>${floorLines}
  <rect width="${W}" height="${H}" fill="url(#lamp)"/>
  <rect width="${W}" height="${H}" fill="url(#vg)"/>
  ${dark ? `<rect width="${W}" height="${H}" fill="#08080a" opacity="${dark}"/>` : ''}`;
}
const grain = () => `<rect width="${W}" height="${H}" filter="url(#grainF)" opacity="0.06" style="mix-blend-mode:screen"/>`;

// torn-edge tape strip with text; p = 0..1 unroll progress
function tape(text, cx, cy, size, p, o = {}) {
  if (p <= 0) return '';
  const bg = o.bg ?? RED, fg = o.fg ?? '#fff', rot = o.rot ?? -2, font = o.font ?? 'Anton', ls = o.ls ?? 2;
  const w = o.w ?? text.length * size * (font === 'Anton' ? 0.5 : 0.52) + size * 1.1, h = size * 1.32;
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  const right = lerp(x0 + 10, x1, eOut(p));
  const clip = `tc${Math.round(cx)}_${Math.round(cy)}_${text.length}`;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})">
    <defs><clipPath id="${clip}"><rect x="${x0 - 20}" y="${y0 - 20}" width="${right - x0 + 20}" height="${h + 40}"/></clipPath></defs>
    <path d="M${x0 + 8} ${y0 + 10} L${right + 8} ${y0 + 10} L${right + 8} ${y1 + 10} L${x0 + 8} ${y1 + 10} Z" fill="#000" opacity="0.35"/>
    <path d="M${x0} ${y0} L${right} ${y0} L${right + 8} ${y0 + h * 0.25} L${right} ${y0 + h * 0.5} L${right + 8} ${y0 + h * 0.75} L${right} ${y1} L${x0} ${y1} L${x0 - 8} ${y0 + h * 0.66} L${x0} ${y0 + h * 0.33} Z" fill="${bg}"/>
    <rect x="${x0}" y="${y0}" width="${right - x0}" height="${h * 0.18}" fill="#fff" opacity="0.07"/>
    <g clip-path="url(#${clip})"><text x="0" y="${size * 0.36}" font-family="${font}" font-weight="${o.weight ?? 400}" font-size="${size}" text-anchor="middle" letter-spacing="${ls}" fill="${fg}">${text}</text></g>
  </g>`;
}
function txt(s, x, y, size, o = {}) {
  const fam = o.font ?? 'Anton', anchor = o.anchor ?? 'start';
  return `<text x="${x + 3}" y="${y + 5}" font-family="${fam}" font-weight="${o.weight ?? 400}" font-size="${size}" text-anchor="${anchor}" letter-spacing="${o.ls ?? 0}" fill="#000" opacity="0.5">${s}</text>
    <text x="${x}" y="${y}" font-family="${fam}" font-weight="${o.weight ?? 400}" font-size="${size}" text-anchor="${anchor}" letter-spacing="${o.ls ?? 0}" fill="${o.fill ?? CHALK}">${s}</text>`;
}
const slide = (c, v, dx = -40) => (v <= 0 ? '' : `<g opacity="${v}" transform="translate(${(1 - v) * dx} 0)">${c}</g>`);
const at = (c, x, y, s = 1, r = 0, op = 1) => (s <= 0 || op <= 0 ? '' : `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${c}</g>`);

// ---- flat item icons (centered at 0,0, ~200px) ----
const ICON = {
  tee: `<path d="M-46 -84 L-116 -56 L-140 4 L-92 20 L-80 -8 L-80 96 L80 96 L80 -8 L92 20 L140 4 L116 -56 L46 -84 Q0 -52 -46 -84 Z" fill="#6d7079"/>
        <path d="M-80 -8 L-80 96 L-40 96 L-40 -40 Z" fill="#5a5d65"/><path d="M-46 -84 Q0 -52 46 -84 Q0 -64 -46 -84Z" fill="#4c4f56"/>
        <text x="30" y="-10" font-family="Anton" font-size="26" text-anchor="middle" fill="${RED}">PMAG</text>`,
  shorts: `<path d="M-90 -70 L90 -70 L104 70 L18 78 L0 0 L-18 78 L-104 70 Z" fill="#1b1b1f"/>
        <rect x="-92" y="-82" width="184" height="26" rx="6" fill="#111"/><path d="M-100 50 L-20 58 M100 50 L20 58" stroke="${RED}" stroke-width="10"/>`,
  shoe: `<path d="M-120 30 Q-122 -46 -64 -52 L-24 -52 Q-4 -8 64 -2 Q118 4 124 36 L124 50 L-120 50 Z" fill="#ececec"/>
        <path d="M-120 30 Q-122 -46 -64 -52 L-40 -52 Q-70 -10 -60 50 L-120 50Z" fill="#d6d6d6"/>
        <rect x="-122" y="38" width="248" height="20" rx="8" fill="${RED}"/><path d="M-40 -34 L-6 -18 M-30 -46 L4 -28" stroke="#888" stroke-width="7" stroke-linecap="round"/>`,
  bottle: `<rect x="-28" y="-128" width="56" height="30" rx="8" fill="#111"/>
        <path d="M-52 -84 Q-52 -102 -32 -102 L32 -102 Q52 -102 52 -84 L52 100 Q52 120 32 120 L-32 120 Q-52 120 -52 100 Z" fill="#2b2c31"/>
        <rect x="-52" y="-20" width="104" height="60" fill="${RED}"/><text x="0" y="22" font-family="Anton" font-size="34" text-anchor="middle" fill="#fff">PMAG</text>
        <rect x="-38" y="-80" width="12" height="170" rx="6" fill="#fff" opacity="0.12"/>`,
  towel: `<rect x="-110" y="-70" width="220" height="140" rx="14" fill="#e9e9e6"/>
        <rect x="-110" y="20" width="220" height="24" fill="${RED}"/><path d="M-110 -30 Q0 -12 110 -30 L110 -10 Q0 8 -110 -10Z" fill="#d1d1cc"/>`,
  glove: `<g transform="rotate(-10)"><rect x="-70" y="40" width="110" height="70" rx="14" fill="#111"/><rect x="-66" y="52" width="102" height="18" fill="${RED}"/>
        <path d="M-80 40 Q-100 -40 -40 -90 Q20 -120 70 -80 Q110 -40 90 20 Q80 50 40 50 L-80 50 Z" fill="${RED}"/>
        <path d="M-80 40 Q-100 -40 -40 -90 Q-60 -30 -40 50 L-80 50 Z" fill="#a50f15"/>
        <path d="M60 -10 Q100 -10 96 30 Q90 56 56 50 Z" fill="#b30f16"/>
        <ellipse cx="0" cy="-70" rx="40" ry="12" fill="#fff" opacity="0.25"/>
        <text x="-14" y="90" font-family="Anton" font-size="26" text-anchor="middle" fill="#fff">PMAG</text></g>`,
  boxshoe: `<path d="M-90 40 L-92 -90 Q-90 -110 -66 -110 L-10 -110 Q4 -100 2 -40 Q60 -24 100 0 Q122 14 120 40 L120 56 L-92 56 Z" fill="#f0f0f0"/>
        <path d="M-80 -90 L-6 -90 M-80 -64 L-2 -64 M-80 -38 L0 -38" stroke="${RED}" stroke-width="10"/>
        <path d="M-92 -110 L-92 56 L-60 56 L-60 -110 Z" fill="#d6d6d6"/>
        <rect x="-94" y="44" width="216" height="20" rx="8" fill="#141414"/>`,
  wraps: `<ellipse cx="-40" cy="0" rx="64" ry="64" fill="${RED}"/><ellipse cx="-40" cy="0" rx="40" ry="40" fill="#a50f15"/><ellipse cx="-40" cy="0" rx="14" ry="14" fill="#5d0609"/>
        <path d="M-40 64 L110 64 L110 34 L20 34 Z" fill="${RED}"/><rect x="86" y="34" width="30" height="30" fill="#111"/>`,
};

// open gym bag: back part, then (items), then front part
function bagBack(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="150" rx="330" ry="30" fill="#000" opacity="0.45"/>
    <path d="M-300 -20 Q-300 -90 -230 -90 L230 -90 Q300 -90 300 -20 Z" fill="#0b0b0d"/>
    <path d="M-160 -90 Q-150 -230 0 -230 Q150 -230 160 -90" stroke="#141417" stroke-width="30" fill="none"/>
  </g>`;
}
function bagFront(x, y, s, squash = 0) {
  return `<g transform="translate(${x} ${y}) scale(${s * (1 + squash * 0.06)} ${s * (1 - squash * 0.06)})">
    <path d="M-310 -40 L310 -40 Q330 -40 330 -10 L330 100 Q330 150 280 150 L-280 150 Q-330 150 -330 100 L-330 -10 Q-330 -40 -310 -40 Z" fill="#17171a"/>
    <path d="M-330 -10 L330 -10 L330 10 L-330 10 Z" fill="#232327"/>
    <rect x="-330" y="40" width="660" height="26" fill="${RED}"/>
    <rect x="-120" y="76" width="240" height="56" rx="8" fill="#0e0e10"/>
    <text x="0" y="118" font-family="Anton" font-size="44" text-anchor="middle" fill="${STEEL}" letter-spacing="4">PMAG</text>
    <path d="M-300 -40 L300 -40" stroke="#3a3a40" stroke-width="6" stroke-dasharray="10 8"/>
  </g>`;
}
function checkRow(n, label, x, y, done, v, note, tag) {
  if (v <= 0) return '';
  const tick = done > 0 ? `<path d="M${x + 14} ${y} L${x + 28} ${y + 14} L${x + 52} ${y - 14}" stroke="${CHALK}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - done}"/>` : '';
  return slide(`<rect x="${x}" y="${y - 32}" width="66" height="64" rx="6" fill="${done > 0.5 ? RED : '#1a1a1d'}" stroke="${done > 0.5 ? RED : '#55565c'}" stroke-width="4"/>${tick}
    ${txt(String(n).padStart(2, '0'), x + 92, y + 18, 44, { fill: STEEL })}
    ${txt(label, x + 160, y + 18, 48, { fill: done > 0.5 ? CHALK : '#c9cbd0' })}
    ${note ? txt(note, x + 160, y + 58, 28, { font: 'Oswald', weight: 500, fill: STEEL, ls: 1 }) : ''}
    ${tag ? `<g transform="translate(${x + 180 + label.length * 24.5} ${y + 2}) rotate(-3)"><rect x="0" y="-26" width="${tag.length * 15 + 30}" height="44" fill="${RED}"/><text x="${(tag.length * 15 + 30) / 2}" y="6" font-family="Oswald" font-weight="700" font-size="24" text-anchor="middle" fill="#fff" letter-spacing="2">${tag}</text></g>` : ''}`, v);
}
function wipe(t, tc, dur = 0.55) {
  const p = (t - (tc - dur / 2)) / dur;
  if (p < 0 || p > 1) return '';
  const x = lerp(-1700, 1700, eIO(p));
  return `<g transform="translate(${x} 960) rotate(-14)"><rect x="-800" y="-1500" width="1600" height="3000" fill="#0b0b0d"/>
    <rect x="780" y="-1500" width="70" height="3000" fill="${RED}"/><rect x="870" y="-1500" width="16" height="3000" fill="${CHALK}"/></g>`;
}
function endCard(t, start, lines) {
  if (t < start) return '';
  const f = eOut(prog(t, start, 0.3));
  const ls = lerp(1.1, 1, eOut(prog(t, start, 1.2)));
  return `<g opacity="${f}"><rect width="${W}" height="${H}" fill="#0b0b0d"/>
    <rect width="${W}" height="${H}" filter="url(#noise)" opacity="0.07"/>
    <defs><radialGradient id="eF"><stop offset="0.6" stop-color="#fff"/><stop offset="0.98" stop-color="#000"/></radialGradient><mask id="eM"><rect width="900" height="900" fill="url(#eF)"/></mask></defs>
    <g transform="translate(540 820) scale(${ls}) translate(-450 -450)"><use href="#logoSym" width="900" height="900" mask="url(#eM)" style="mix-blend-mode:screen"/></g>
    ${lines.map((l, i) => tape(l.text, 540, 1360 + i * 120, l.size ?? 56, eOut(prog(t, start + 0.5 + i * 0.25, 0.4)), { bg: l.bg ?? RED, fg: l.fg ?? '#fff', rot: i % 2 ? 1.5 : -1.5, font: l.font, ls: l.ls })).join('')}
  </g>`;
}

module.exports = { W, H, RED, INK, CHALK, STEEL, clamp, lerp, prog, eOut, eIn, eIO, eBack, vis, room, grain, tape, txt, slide, at, ICON,
  bagBack, bagFront, checkRow, wipe, endCard };
