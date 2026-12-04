// PMAG cartoon toolkit: easing, comic text, characters, props, effects.
// Every function returns an SVG string for one frame (pure functions of time).
const W = 1080, H = 1920;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, s, d) => clamp((t - s) / d);
const ease = {
  out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x,
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  back: (x) => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  elastic: (x) => (x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};

const C = {
  red: '#e3141c', redDark: '#8f0a0f', black: '#0b0b0d', ink: '#111114', white: '#ffffff',
  silver: '#d9dde3', skin: '#f2c39d', skinShade: '#dea27b',
};

// ---------- Background: dark gym with ring ropes, halftone and red glow ----------
function background(t, opts = {}) {
  const glow = opts.glow ?? 1;
  const ropeY = [1060, 1170, 1280];
  const sway = Math.sin(t * 2) * 4;
  return `
  <defs>
    <radialGradient id="bgGlow" cx="50%" cy="42%" r="65%">
      <stop offset="0" stop-color="#5a0a0e" stop-opacity="${0.95 * glow}"/>
      <stop offset="0.55" stop-color="#1a0507" stop-opacity="1"/>
      <stop offset="1" stop-color="#050505"/>
    </radialGradient>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <circle cx="13" cy="13" r="3.2" fill="#ffffff" fill-opacity="0.06"/>
    </pattern>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a2a30"/><stop offset="1" stop-color="#0c0c0f"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bgGlow)"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <!-- ring posts -->
  <rect x="40" y="980" width="34" height="560" rx="8" fill="#1c1c22" stroke="${C.ink}" stroke-width="6"/>
  <rect x="1006" y="980" width="34" height="560" rx="8" fill="#1c1c22" stroke="${C.ink}" stroke-width="6"/>
  ${ropeY.map((y, i) => `<path d="M57 ${y} Q540 ${y + 18 + sway} 1023 ${y}" stroke="${C.ink}" stroke-width="22" fill="none"/>
     <path d="M57 ${y} Q540 ${y + 18 + sway} 1023 ${y}" stroke="${i % 2 ? C.silver : C.red}" stroke-width="12" fill="none"/>`).join('')}
  <!-- floor -->
  <path d="M0 1500 L1080 1500 L1080 1920 L0 1920 Z" fill="url(#floor)"/>
  <path d="M0 1500 L1080 1500" stroke="${C.red}" stroke-width="8"/>
  <ellipse cx="540" cy="1515" rx="470" ry="22" fill="#000" fill-opacity="0.35"/>`;
}

// ---------- Comic text ----------
function comicText(txt, x, y, size, opts = {}) {
  const fill = opts.fill ?? C.white, shadow = opts.shadow ?? C.red, sw = opts.stroke ?? Math.max(8, size * 0.14);
  const anchor = opts.anchor ?? 'middle', font = opts.font ?? 'Bangers', ls = opts.ls ?? 2;
  const common = `font-family="${font}" font-size="${size}" text-anchor="${anchor}" letter-spacing="${ls}"`;
  const off = size * 0.07;
  return `<g>
    <text x="${x + off}" y="${y + off}" ${common} fill="${shadow}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${txt}</text>
    <text x="${x}" y="${y}" ${common} fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${txt}</text>
  </g>`;
}

// Scale-pop wrapper around a point
function pop(content, cx, cy, s, rot = 0, opacity = 1) {
  if (s <= 0.001 || opacity <= 0.001) return '';
  return `<g opacity="${opacity}" transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s}) translate(${-cx} ${-cy})">${content}</g>`;
}
// standard pop-in scale curve: 0 -> overshoot -> 1, optional pop-out at end
function popScale(t, start, end = Infinity, inDur = 0.35, outDur = 0.2) {
  if (t < start) return 0;
  const i = ease.back(prog(t, start, inDur));
  const o = t > end ? 1 - ease.in(prog(t, end, outDur)) : 1;
  return Math.max(0, i * o);
}
// slam: big -> normal
function slamScale(t, start, end = Infinity) {
  if (t < start) return { s: 0, o: 0 };
  const p = prog(t, start, 0.18);
  const o = t > end ? 1 - prog(t, end, 0.18) : 1;
  return { s: lerp(2.6, 1, ease.out(p)) * (t > end ? lerp(1, 0.6, prog(t, end, 0.18)) : 1), o: Math.min(p * 2, 1) * o };
}

// ---------- Effects ----------
function starPath(cx, cy, rOut, rIn, n, rot = 0, jitter = 0, seed = 1) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n;
    const j = 1 + jitter * Math.sin(seed * 12.9898 + i * 78.233);
    const r = (i % 2 ? rIn : rOut) * j;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)} `;
  }
  return d + 'Z';
}
function powBurst(t, start, cx, cy, word = 'POW!', size = 1, seed = 1) {
  const dt = t - start;
  if (dt < 0 || dt > 0.42) return '';
  const s = ease.back(clamp(dt / 0.12)) * size * (dt > 0.3 ? lerp(1, 0.7, (dt - 0.3) / 0.12) : 1);
  const o = dt > 0.3 ? 1 - (dt - 0.3) / 0.12 : 1;
  const rot = (seed % 2 ? -1 : 1) * 12;
  const g = `<path d="${starPath(cx, cy, 150, 85, 12, seed, 0.18, seed)}" fill="#ffd21f" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="${starPath(cx, cy, 105, 62, 12, seed + 0.3, 0.15, seed + 3)}" fill="${C.red}"/>
    ${comicText(word, cx, cy + 22, 70, { shadow: C.ink, stroke: 10 })}`;
  return pop(g, cx, cy, s, rot, o);
}
function impactLines(t, start, cx, cy, n = 14, seed = 2) {
  const dt = t - start;
  if (dt < 0 || dt > 0.25) return '';
  const p = dt / 0.25;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed;
    const r1 = 120 + p * 120, r2 = r1 + 70 * (1 - p) + 20;
    s += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}" stroke="#fff" stroke-width="${10 * (1 - p) + 2}" stroke-linecap="round"/>`;
  }
  return s;
}
function speedLines(t, opacity = 0.5) {
  let s = '';
  for (let i = 0; i < 18; i++) {
    const y = (i * 113 + 37) % H;
    const len = 200 + ((i * 53) % 300);
    const x = ((t * 2600 + i * 431) % (W + len)) - len;
    s += `<rect x="${x}" y="${y}" width="${len}" height="${4 + (i % 3) * 2}" rx="3" fill="#fff" opacity="${opacity * (0.3 + (i % 4) * 0.15)}"/>`;
  }
  return s;
}
function flash(t, start, dur = 0.18, color = '#fff') {
  const dt = t - start;
  if (dt < 0 || dt > dur) return '';
  return `<rect width="${W}" height="${H}" fill="${color}" opacity="${(1 - dt / dur) * 0.85}"/>`;
}
function shake(t, hits, amp = 22) {
  let x = 0, y = 0;
  for (const h of hits) {
    const dt = t - h;
    if (dt >= 0 && dt < 0.25) {
      const k = (1 - dt / 0.25) * amp;
      x += Math.sin(dt * 90 + h) * k;
      y += Math.cos(dt * 70 + h * 2) * k * 0.6;
    }
  }
  return { x, y };
}

// ---------- Punch timing ----------
// punches: [{t, hand:'L'|'R'}] -> extension 0..1 per hand; impact happens at t + HIT
const HIT = 0.09;
function punchExt(t, punches, hand) {
  let e = 0;
  for (const p of punches) {
    if (p.hand !== hand) continue;
    const dt = t - p.t;
    if (dt < 0 || dt > 0.3) continue;
    const v = dt < HIT ? ease.out(dt / HIT) : 1 - ease.inOut((dt - HIT) / 0.21);
    e = Math.max(e, v);
  }
  return e;
}
const impacts = (punches) => punches.map((p) => p.t + HIT);

// ---------- Characters ----------
// Arm drawn as a bent tube from shoulder to glove, sleeve color with ink outline.
function arm(sx, sy, gx, gy, ext, sleeve, bendDir = 1) {
  const mx = (sx + gx) / 2, my = (sy + gy) / 2;
  const dx = gx - sx, dy = gy - sy, len = Math.hypot(dx, dy) || 1;
  const bend = (1 - ext) * 55 * bendDir;
  const cx = mx + (-dy / len) * bend * -1, cy = my + (dx / len) * bend;
  const d = `M${sx} ${sy} Q${cx} ${cy + 30 * (1 - ext)} ${gx} ${gy}`;
  return `<path d="${d}" stroke="${C.ink}" stroke-width="56" fill="none" stroke-linecap="round"/>
          <path d="${d}" stroke="${sleeve}" stroke-width="40" fill="none" stroke-linecap="round"/>`;
}
function glove(x, y, r = 42, color = C.red, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="${-r * 1.45}" y="${-r * 0.55}" width="${r * 0.75}" height="${r * 1.1}" rx="8" fill="${C.ink}" stroke="${C.ink}" stroke-width="8"/>
    <rect x="${-r * 1.4}" y="${-r * 0.42}" width="${r * 0.6}" height="${r * 0.84}" rx="6" fill="#222"/>
    <ellipse cx="0" cy="0" rx="${r}" ry="${r * 0.92}" fill="${color}" stroke="${C.ink}" stroke-width="9"/>
    <ellipse cx="${r * 0.15}" cy="${-r * 0.75}" rx="${r * 0.45}" ry="${r * 0.3}" fill="${color}" stroke="${C.ink}" stroke-width="7"/>
    <ellipse cx="${-r * 0.25}" cy="${-r * 0.35}" rx="${r * 0.28}" ry="${r * 0.16}" fill="#fff" fill-opacity="0.55" transform="rotate(-25 ${-r * 0.25} ${-r * 0.35})"/>
  </g>`;
}
function eyes(x1, x2, y, blink, angry = 0.6, s = 1) {
  const ry = Math.max(1.5, 11 * s * (1 - blink));
  return `
    <ellipse cx="${x1}" cy="${y}" rx="${8 * s}" ry="${ry}" fill="${C.ink}"/>
    <ellipse cx="${x2}" cy="${y}" rx="${8 * s}" ry="${ry}" fill="${C.ink}"/>
    <circle cx="${x1 + 3 * s}" cy="${y - 4 * s}" r="${2.6 * s}" fill="#fff" opacity="${blink > 0.5 ? 0 : 1}"/>
    <circle cx="${x2 + 3 * s}" cy="${y - 4 * s}" r="${2.6 * s}" fill="#fff" opacity="${blink > 0.5 ? 0 : 1}"/>
    <path d="M${x1 - 12 * s} ${y - 20 * s - angry * 2} L${x1 + 10 * s} ${y - 17 * s + angry * 6}" stroke="${C.ink}" stroke-width="${6 * s}" stroke-linecap="round"/>
    <path d="M${x2 - 10 * s} ${y - 17 * s + angry * 6} L${x2 + 12 * s} ${y - 20 * s - angry * 2}" stroke="${C.ink}" stroke-width="${6 * s}" stroke-linecap="round"/>`;
}
function blinkAt(t, period = 3.1, offset = 0) {
  const p = (t + offset) % period;
  return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0;
}

/**
 * Hijab boxer girl (facing right). Origin at feet centre.
 * o: {x, y, s, t, extL, extR, hijab, top, pants, mood:'fierce'|'happy', wave}
 */
function hijabGirl(o) {
  const { x, y, s = 1, t = 0 } = o;
  const hijab = o.hijab ?? '#ff86ad', hijabDark = o.hijabDark ?? '#e0608c';
  const top = o.top ?? '#ffffff', pants = o.pants ?? '#283a70';
  const extL = o.extL ?? 0, extR = o.extR ?? 0;
  const bob = Math.sin(t * 9) * 7 * (o.bounce ?? 1);
  const lean = (extL + extR) * 9;
  const happy = o.mood === 'happy';
  // body anchor points (local)
  const shY = -415 + bob, hipY = -235 + bob * 0.5;
  // back (left in drawing) and front arms
  const bS = [-18 + lean, shY + 8], fS = [30 + lean, shY];
  const bG = [lerp(70, 300, extL), lerp(-470, -455, extL) + bob];
  const fG = [lerp(120, 310, extR), lerp(-440, -440, extR) + bob];
  let waveArm = '';
  let fGx = fG[0], fGy = fG[1];
  if (o.wave) { fGx = 165 + Math.sin(t * 12) * 22; fGy = -575 + bob; }
  const legs = `
    <path d="M${-20} ${hipY} L${-75} -8" stroke="${C.ink}" stroke-width="74" stroke-linecap="round"/>
    <path d="M${-20} ${hipY} L${-75} -8" stroke="${pants}" stroke-width="58" stroke-linecap="round"/>
    <path d="M${25} ${hipY} L${85} -8" stroke="${C.ink}" stroke-width="74" stroke-linecap="round"/>
    <path d="M${25} ${hipY} L${85} -8" stroke="${pants}" stroke-width="58" stroke-linecap="round"/>
    <path d="M-125 -2 Q-120 -40 -70 -36 L-40 -34 Q-30 -2 -40 8 L-120 8 Z" fill="#fff" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M45 -2 Q50 -40 95 -36 L128 -32 Q150 -10 140 8 L50 8 Z" fill="#fff" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M-118 -6 L-45 -6 M52 -6 L138 -6" stroke="${C.red}" stroke-width="8"/>`;
  // loose long tunic (modest), slight flare
  const tunic = `
    <path d="M${-60 + lean} ${shY - 10} Q${0 + lean} ${shY - 30} ${62 + lean} ${shY - 10}
             L${92} ${hipY + 70} Q${10} ${hipY + 95} ${-88} ${hipY + 70} Z"
          fill="${top}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M${-84} ${hipY + 50} Q${10} ${hipY + 72} ${88} ${hipY + 50}" stroke="${C.red}" stroke-width="12" fill="none"/>`;
  // hijab drape (covers neck, shoulders, chest)
  const hx = 8 + lean, hy = -505 + bob;
  const drape = `
    <path d="M${hx - 78} ${hy + 10} Q${hx - 100} ${hy + 120} ${hx - 70} ${hy + 160}
             Q${hx + 10} ${hy + 190} ${hx + 85} ${hy + 150} Q${hx + 100} ${hy + 90} ${hx + 75} ${hy + 10} Z"
          fill="${hijab}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M${hx - 40} ${hy + 140} Q${hx + 5} ${hy + 160} ${hx + 50} ${hy + 135}" stroke="${hijabDark}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const blink = blinkAt(t, 3.3, x * 0.001);
  const fx = hx + 18, fy = hy + 4;
  const head = `
    <ellipse cx="${hx}" cy="${hy}" rx="84" ry="88" fill="${hijab}" stroke="${C.ink}" stroke-width="10"/>
    <ellipse cx="${fx}" cy="${fy}" rx="55" ry="60" fill="${C.skin}" stroke="${C.ink}" stroke-width="7"/>
    <path d="M${fx - 56} ${fy - 20} Q${fx} ${fy - 78} ${fx + 56} ${fy - 20}" fill="${hijab}" stroke="${C.ink}" stroke-width="7"/>
    <path d="M${fx - 50} ${fy - 30} Q${fx} ${fy - 62} ${fx + 50} ${fy - 30}" stroke="${hijabDark}" stroke-width="6" fill="none"/>
    ${eyes(fx - 2, fx + 30, fy + 4, blink, happy ? -1 : o.mood === 'nervous' ? -2.5 : 0.8)}
    <ellipse cx="${fx - 22}" cy="${fy + 28}" rx="13" ry="8" fill="#ff8a8a" opacity="0.6"/>
    <ellipse cx="${fx + 46}" cy="${fy + 28}" rx="10" ry="7" fill="#ff8a8a" opacity="0.6"/>
    ${mouth(o.mood, fx + 2, fy + 34)}
    ${o.mood === 'nervous' ? sweat(fx - 48, fy - 30, t) : ''}`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="5" cy="4" rx="170" ry="22" fill="#000" opacity="0.45"/>
    ${arm(bS[0], bS[1], bG[0], bG[1], extL, top, -1)}
    ${glove(bG[0], bG[1], 40, C.redDark)}
    ${legs}${tunic}${drape}${head}
    ${arm(fS[0], fS[1], fGx, fGy, o.wave ? 0.1 : extR, top, o.wave ? -1 : 1)}
    ${glove(fGx, fGy, 44, C.red, o.wave ? -70 : 0)}
    ${o.swish ? airSwish(bG[0], bG[1], extL) + airSwish(fGx, fGy, o.wave ? 0 : extR) : ''}
  </g>`;
}


function mouth(mood, x, y) {
  if (mood === 'happy') return `<path d="M${x - 2} ${y - 4} Q${x + 14} ${y + 18} ${x + 32} ${y - 4} Z" fill="#7a1a1a" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`;
  if (mood === 'nervous') return `<path d="M${x} ${y + 2} q5 -6 10 0 t10 0 t10 0" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return `<path d="M${x} ${y + 2} Q${x + 16} ${y - 4} ${x + 30} ${y + 4}" stroke="${C.ink}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
}
function sweat(x, y, t) {
  const k = (t * 1.3) % 1;
  return `<path transform="translate(${x} ${y + k * 40})" d="M0 -18 Q14 4 0 12 Q-14 4 0 -18Z" fill="#7fd3ff" stroke="${C.ink}" stroke-width="4" opacity="${1 - k * 0.6}"/>`;
}
function airSwish(gx, gy, ext) {
  if (ext < 0.55) return '';
  const o = (ext - 0.55) / 0.45;
  return [-26, 0, 26].map((d, i) => `<path d="M${gx - 70 - i * 10} ${gy + d} L${gx - 150 - i * 25} ${gy + d * 1.3}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${o * 0.8}"/>`).join('');
}

/** Male beginner boxer (facing right), short-sleeve PMAG tee + shorts. Origin at feet centre. */
function maleBoxer(o) {
  const { x, y, s = 1, t = 0 } = o;
  const tee = o.tee ?? '#30313a', shorts = o.shorts ?? '#111116';
  const extL = o.extL ?? 0, extR = o.extR ?? 0;
  const bob = Math.sin(t * 9 + 1.3) * 7 * (o.bounce ?? 1);
  const lean = (extL + extR) * 9;
  const shY = -425 + bob, hipY = -245 + bob * 0.5;
  const bS = [-22 + lean, shY + 8], fS = [32 + lean, shY];
  const bG = [lerp(100, 305, extL), lerp(-418, -462, extL) + bob];
  let fG = [lerp(125, 318, extR), -450 + bob];
  if (o.wave) fG = [175 + Math.sin(t * 12) * 22, -590 + bob];
  const leg = (hx, kx, fx) => `
    <path d="M${kx} ${-120} L${fx} -10" stroke="${C.ink}" stroke-width="56" stroke-linecap="round"/>
    <path d="M${kx} ${-120} L${fx} -10" stroke="${C.skin}" stroke-width="42" stroke-linecap="round"/>
    <path d="M${hx} ${hipY} L${kx} ${-125}" stroke="${C.ink}" stroke-width="86" stroke-linecap="round"/>
    <path d="M${hx} ${hipY} L${kx} ${-125}" stroke="${shorts}" stroke-width="72" stroke-linecap="round"/>
    <path d="M${kx - 34} ${-112} L${kx + 34} ${-112}" stroke="${C.red}" stroke-width="8" stroke-linecap="round"/>`;
  const shoes = `
    <path d="M-128 -2 Q-122 -40 -72 -36 L-40 -34 Q-30 -2 -40 8 L-122 8 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M-120 -4 Q-115 -32 -72 -30 L-46 -28 Q-40 -6 -46 0 Z" fill="${C.red}"/>
    <path d="M45 -2 Q50 -40 95 -36 L130 -32 Q152 -10 142 8 L50 8 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M52 -4 Q58 -32 95 -30 L126 -26 Q142 -10 136 0 Z" fill="${C.red}"/>`;
  const torso = `
    <path d="M${-66 + lean} ${shY - 12} Q${lean} ${shY - 28} ${66 + lean} ${shY - 12}
             L${70} ${hipY + 25} Q0 ${hipY + 38} ${-70} ${hipY + 25} Z" fill="${tee}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    ${comicText('PMAG', 8 + lean * 0.6, shY + 105, 46, { shadow: C.ink, fill: C.red, stroke: 7, ls: 1 })}
    <path d="M${-70} ${hipY + 18} Q0 ${hipY + 34} ${70} ${hipY + 18}" stroke="${shorts}" stroke-width="26" fill="none"/>`;
  const hx = 10 + lean, hy = -515 + bob;
  const blink = blinkAt(t, 2.9, 1.1);
  const head = `
    <rect x="${hx - 24}" y="${hy + 40}" width="48" height="50" fill="${C.skin}" stroke="${C.ink}" stroke-width="8"/>
    <ellipse cx="${hx}" cy="${hy}" rx="70" ry="76" fill="${C.skin}" stroke="${C.ink}" stroke-width="9"/>
    <ellipse cx="${hx - 58}" cy="${hy + 8}" rx="16" ry="22" fill="${C.skin}" stroke="${C.ink}" stroke-width="7"/>
    <path d="M${hx - 74} ${hy - 2} Q${hx - 84} ${hy - 92} ${hx + 2} ${hy - 86} Q${hx + 70} ${hy - 92} ${hx + 74} ${hy - 22}
             Q${hx + 40} ${hy - 50} ${hx - 10} ${hy - 44} Q${hx - 40} ${hy - 30} ${hx - 52} ${hy - 6} Z" fill="#17120f" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
    ${eyes(hx + 14, hx + 46, hy + 4, blink, o.mood === 'happy' ? -1 : o.mood === 'nervous' ? -2.5 : 0.8)}
    ${mouth(o.mood, hx + 16, hy + 40)}
    ${o.mood === 'nervous' ? sweat(hx - 30, hy - 40, t + 0.4) : ''}`;
  const sleeveCap = (sx, sy) => `<circle cx="${sx}" cy="${sy}" r="36" fill="${tee}" stroke="${C.ink}" stroke-width="9"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="5" cy="4" rx="170" ry="22" fill="#000" opacity="0.45"/>
    ${arm(bS[0], bS[1], bG[0], bG[1], extL, C.skin, -1)}${glove(bG[0], bG[1], 40, C.redDark)}
    ${airSwish(bG[0], bG[1], extL)}
    ${leg(-22, -48, -78)}${leg(26, 58, 88)}${shoes}${torso}${sleeveCap(bS[0], bS[1])}${head}
    ${arm(fS[0], fS[1], fG[0], fG[1], o.wave ? 0.1 : extR, C.skin, o.wave ? -1 : 1)}${sleeveCap(fS[0], fS[1])}
    ${glove(fG[0], fG[1], 44, C.red, o.wave ? -70 : 0)}${airSwish(fG[0], fG[1], extR)}
  </g>`;
}

// ---------- Tip icons ----------
function bananaIcon(cx, cy, s) {
  return `<g transform="translate(${cx} ${cy}) scale(${s}) rotate(-20)">
    <path d="M-90 -30 Q-60 70 60 50 Q100 40 110 0 Q60 30 0 20 Q-50 10 -70 -40 Z" fill="#ffd21f" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M-50 -5 Q0 30 80 22" stroke="#e0a800" stroke-width="7" fill="none"/>
    <path d="M-90 -30 L-100 -48 L-82 -50 L-70 -40" fill="#6b4b1f" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
  </g>`;
}
function clockIcon(cx, cy, s, t) {
  const a = t * 4;
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <circle r="62" fill="#fff" stroke="${C.ink}" stroke-width="10"/>
    <circle r="50" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="6 20"/>
    <line x1="0" y1="0" x2="${Math.cos(a) * 38}" y2="${Math.sin(a) * 38}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>
    <line x1="0" y1="0" x2="0" y2="-26" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
    <circle r="8" fill="${C.red}"/>
  </g>`;
}
function bottleIcon(cx, cy, s, t) {
  const w = Math.sin(t * 6) * 6;
  return `<g transform="translate(${cx} ${cy}) scale(${s}) rotate(${w})">
    <rect x="-26" y="-118" width="52" height="30" rx="8" fill="${C.ink}"/>
    <path d="M-48 -80 Q-48 -96 -30 -96 L30 -96 Q48 -96 48 -80 L48 92 Q48 110 30 110 L-30 110 Q-48 110 -48 92 Z" fill="#8fd8ff" stroke="${C.ink}" stroke-width="10"/>
    <path d="M-44 0 Q0 ${-12 + w} 44 0 L44 92 Q44 106 30 106 L-30 106 Q-44 106 -44 92 Z" fill="#2fa8f0"/>
    <rect x="-30" y="-70" width="14" height="140" rx="7" fill="#fff" opacity="0.6"/>
  </g>`;
}
function towelIcon(cx, cy, s) {
  return `<g transform="translate(${cx} ${cy}) scale(${s}) rotate(8)">
    <rect x="-80" y="-60" width="160" height="120" rx="18" fill="#fff" stroke="${C.ink}" stroke-width="10"/>
    <rect x="-80" y="20" width="160" height="22" fill="${C.red}"/>
    <path d="M-80 -20 Q0 -5 80 -20" stroke="#c9ced6" stroke-width="7" fill="none"/>
  </g>`;
}
function shirtIcon(cx, cy, s) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M-40 -80 L-100 -55 L-125 0 L-80 15 L-70 -10 L-70 90 L70 90 L70 -10 L80 15 L125 0 L100 -55 L40 -80 Q0 -50 -40 -80 Z" fill="#30313a" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    ${comicText('PMAG', 0, 35, 50, { fill: C.red, shadow: C.ink, stroke: 7, ls: 1 })}
  </g>`;
}
function shoeIcon(cx, cy, s) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M-110 20 Q-110 -45 -60 -50 L-20 -50 Q0 -10 60 -5 Q110 0 115 30 L115 45 L-110 45 Z" fill="#fff" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="-110" y="30" width="225" height="18" rx="6" fill="${C.red}" stroke="${C.ink}" stroke-width="7"/>
    <path d="M-40 -30 L-10 -15 M-30 -42 L0 -25" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
  </g>`;
}
function levelBar(cx, cy, s, p, t) {
  const w = 620;
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    ${comicText('BEGINNER', -w / 2, -42, 44, { anchor: 'start', shadow: C.ink, stroke: 7 })}
    ${comicText('PRO', w / 2, -42, 44, { anchor: 'end', fill: '#ffd21f', shadow: C.ink, stroke: 7 })}
    <rect x="${-w / 2}" y="-24" width="${w}" height="56" rx="28" fill="#222" stroke="${C.ink}" stroke-width="10"/>
    <rect x="${-w / 2 + 8}" y="-16" width="${Math.max(0, (w - 16) * p)}" height="40" rx="20" fill="${C.red}"/>
    <rect x="${-w / 2 + 16}" y="-12" width="${Math.max(0, (w - 32) * p)}" height="10" rx="5" fill="#fff" opacity="0.35"/>
  </g>`;
}
function askBubble(cx, cy, s, txt) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M-330 -70 Q-330 -110 -290 -110 L290 -110 Q330 -110 330 -70 L330 50 Q330 90 290 90 L-160 90 L-220 150 L-210 90 L-290 90 Q-330 90 -330 50 Z" fill="#fff" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    ${comicText(txt, 0, 12, 54, { fill: C.ink, shadow: '#ffd21f', stroke: 0 })}
  </g>`;
}

// ---------- Props ----------
function punchingBag(o) {
  const { x, top = 560, angle = 0, label = '', color = C.red, scale = 1 } = o;
  const chain = 150, h = 430, w = 176;
  let links = '';
  for (let i = 0; i < 6; i++) links += `<ellipse cx="0" cy="${i * 25 + 12}" rx="${i % 2 ? 4 : 9}" ry="14" fill="none" stroke="#b9bec7" stroke-width="5"/>`;
  return `<g transform="translate(${x} ${top}) rotate(${angle}) scale(${scale})">
    <rect x="-60" y="-12" width="120" height="16" rx="6" fill="#444" stroke="${C.ink}" stroke-width="6"/>
    ${links}
    <path d="M0 ${chain} L${-w / 2 + 10} ${chain + 25} M0 ${chain} L${w / 2 - 10} ${chain + 25}" stroke="#b9bec7" stroke-width="5"/>
    <rect x="${-w / 2}" y="${chain + 20}" width="${w}" height="${h}" rx="40" fill="${color}" stroke="${C.ink}" stroke-width="11"/>
    <rect x="${-w / 2}" y="${chain + 20}" width="${w}" height="46" rx="20" fill="${C.ink}"/>
    <rect x="${-w / 2}" y="${chain + h - 26}" width="${w}" height="46" rx="20" fill="${C.ink}"/>
    <rect x="${-w / 2 + 22}" y="${chain + 80}" width="22" height="${h - 130}" rx="11" fill="#fff" opacity="0.25"/>
    ${label ? comicText(label, 0, chain + 20 + h / 2 + 16, 56, { shadow: C.ink, stroke: 9 }) : ''}
  </g>`;
}
function bagAngle(t, hits, power = 13) {
  let a = 0;
  for (const h of hits) {
    const dt = t - h;
    if (dt >= 0) a += power * Math.exp(-dt * 2.6) * Math.sin(dt * 7.5);
  }
  return a;
}

// ---------- Icons ----------
function flameIcon(cx, cy, s, t) {
  const f = 1 + Math.sin(t * 22) * 0.05;
  return `<g transform="translate(${cx} ${cy}) scale(${s} ${s * f})">
    <path d="M0 -90 C40 -50 70 -20 60 25 C52 65 20 80 0 80 C-25 80 -58 62 -60 25 C-62 -10 -35 -25 -30 -55 C-10 -40 -5 -20 0 -10 C10 -40 5 -65 0 -90Z" fill="#ff7a00" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M0 -20 C22 5 32 22 28 42 C24 62 10 68 0 68 C-14 68 -30 58 -30 40 C-30 22 -12 12 0 -20Z" fill="#ffd21f"/>
  </g>`;
}
function shieldIcon(cx, cy, s) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M0 -85 L70 -60 C70 10 50 55 0 85 C-50 55 -70 10 -70 -60 Z" fill="${C.silver}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M0 -60 L48 -43 C48 5 34 38 0 60 Z" fill="${C.red}"/>
    <path d="M-28 0 L-6 22 L32 -22" stroke="${C.ink}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}
function steamIcon(cx, cy, s, t) {
  let p = '';
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.6 + i / 3) % 1;
    p += `<circle cx="${(i - 1) * 40 + Math.sin(t * 6 + i) * 8}" cy="${-k * 90}" r="${18 + k * 22}" fill="#fff" opacity="${0.8 * (1 - k)}" stroke="${C.ink}" stroke-width="5"/>`;
  }
  return `<g transform="translate(${cx} ${cy}) scale(${s})">${p}</g>`;
}
function checkBadge(cx, cy, s) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <circle r="34" fill="${C.red}" stroke="${C.ink}" stroke-width="8"/>
    <path d="M-15 0 L-4 12 L17 -12" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}
function numberBadge(n, cx, cy, s) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="${starPath(0, 0, 82, 64, 14, 0)}" fill="${C.red}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
    ${comicText(n, 0, 30, 92, { shadow: C.ink, stroke: 10 })}
  </g>`;
}
function bubble(cx, cy, w, h, content, tail = 'down') {
  const tx = cx - w * 0.2;
  return `<g>
    <rect x="${cx - w / 2 + 10}" y="${cy - h / 2 + 12}" width="${w}" height="${h}" rx="40" fill="${C.ink}"/>
    <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="40" fill="${C.red}" stroke="${C.ink}" stroke-width="10"/>
    ${tail === 'down' ? `<path d="M${tx} ${cy + h / 2 - 6} L${tx - 10} ${cy + h / 2 + 60} L${tx + 55} ${cy + h / 2 - 6} Z" fill="${C.red}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="${tx - 6}" y="${cy + h / 2 - 16}" width="66" height="14" fill="${C.red}"/>` : ''}
    ${content}
  </g>`;
}

// Logo end card (logo has black bg -> screen blend removes it)
function logoCard(t, start, logoHref, tagline) {
  const dt = t - start;
  if (dt < 0) return '';
  let s = '';
  // glove flying at camera
  if (dt < 0.45) {
    const p = ease.in(dt / 0.45);
    const sc = lerp(0.4, 9, p);
    s += `<rect width="${W}" height="${H}" fill="#050505" opacity="${Math.min(1, dt * 4)}"/>`;
    s += speedLines(t, 0.7);
    s += `<g transform="translate(540 960) scale(${sc}) rotate(${-15 + p * 15})">${glove(0, 0, 60, C.red)}</g>`;
    return s;
  }
  const d2 = dt - 0.45;
  s += `<rect width="${W}" height="${H}" fill="#050505"/>`;
  s += `<rect width="${W}" height="${H}" fill="url(#bgGlow)" opacity="${0.6}"/>`;
  // rotating rays
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 360 + t * 12;
    rays += `<path d="M540 900 L${540 + Math.cos((a * Math.PI) / 180) * 1400} ${900 + Math.sin((a * Math.PI) / 180) * 1400} L${540 + Math.cos(((a + 9) * Math.PI) / 180) * 1400} ${900 + Math.sin(((a + 9) * Math.PI) / 180) * 1400} Z" fill="#ff1b24" opacity="0.07"/>`;
  }
  s += rays;
  const ls = lerp(1.35, 1, ease.elastic(clamp(d2 / 0.9)));
  s += `<g transform="translate(540 880) scale(${ls}) translate(-470 -470)">
          <defs><radialGradient id="lgFade"><stop offset="0.6" stop-color="#fff"/><stop offset="0.98" stop-color="#000"/></radialGradient>
          <mask id="lgMask"><rect width="940" height="940" fill="url(#lgFade)"/></mask></defs>
          <use href="#logoSym" width="940" height="940" mask="url(#lgMask)" style="mix-blend-mode:screen"/>
        </g>`;
  s += pop(comicText(tagline, 540, 1420, 60, { font: 'Bangers', ls: 3 }), 540, 1400, popScale(t, start + 0.8));
  s += flash(t, start + 0.45, 0.25);
  return s;
}

module.exports = {
  W, H, C, clamp, lerp, prog, ease, background, comicText, pop, popScale, slamScale,
  powBurst, impactLines, speedLines, flash, shake, punchExt, impacts, HIT, hijabGirl,
  punchingBag, bagAngle, flameIcon, shieldIcon, steamIcon, checkBadge, numberBadge,
  bubble, logoCard, glove, starPath, maleBoxer, airSwish, bananaIcon, clockIcon, bottleIcon,
  towelIcon, shirtIcon, shoeIcon, levelBar, askBubble,
};
