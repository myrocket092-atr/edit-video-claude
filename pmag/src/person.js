// Flat-illustration clothed people (side view, faceless modern style) with 2-bone IK.
// Pose: { hx, hy, lean, head, lg:[x,y], rg:[x,y], ff, rf, fly, rly }  (facing right, y down)
const D2R = Math.PI / 180;
const LEN = { torso: 205, neck: 26, ua: 116, fa: 108, th: 172, sh: 166 };
const HIP_Y = -346;
const lerp = (a, b, t) => a + (b - a) * t;
const eIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eOut = (x) => 1 - Math.pow(1 - x, 3);

const POSES = {
  stand: { hx: 0, hy: 0, lean: 2, head: 0, lg: [18, 205], rg: [-8, 205], ff: 28, rf: -24, fly: 0, rly: 0 },
  strap: { hx: 0, hy: 0, lean: 3, head: -4, lg: [20, 205], rg: [36, 30], ff: 28, rf: -24, fly: 0, rly: 0 },
  look: { hx: 0, hy: 0, lean: 1, head: -14, lg: [16, 205], rg: [36, 30], ff: 28, rf: -24, fly: 0, rly: 0 },
  guard: { hx: 0, hy: 40, lean: 9, head: 8, lg: [100, -46], rg: [62, -56], ff: 95, rf: -118, fly: 0, rly: 0 },
  jab: { hx: 22, hy: 42, lean: 16, head: 8, lg: [226, -38], rg: [62, -58], ff: 110, rf: -112, fly: 0, rly: 0 },
  cross: { hx: 38, hy: 44, lean: 22, head: 12, lg: [84, -24], rg: [230, -44], ff: 112, rf: -98, fly: 0, rly: 0 },
  skip: { hx: 0, hy: 0, lean: 2, head: 0, lg: [52, 150], rg: [40, 150], ff: 18, rf: -16, fly: 0, rly: 0 },
  stretch: { hx: 0, hy: 0, lean: 0, head: -6, lg: [-60, 40], rg: [60, 20], ff: 40, rf: -40, fly: 0, rly: 0 },
  stretchUp: { hx: 0, hy: -6, lean: -4, head: -16, lg: [40, -205], rg: [20, -205], ff: 40, rf: -40, fly: 0, rly: 0 },
  eat: { hx: 0, hy: 0, lean: 2, head: 4, lg: [62, -62], rg: [-8, 205], ff: 28, rf: -24, fly: 0, rly: 0 },
  raise: { hx: 0, hy: 0, lean: 0, head: -6, lg: [80, -165], rg: [-8, 205], ff: 28, rf: -24, fly: 0, rly: 0 },
  thumbs: { hx: 0, hy: 0, lean: 2, head: 0, lg: [120, -40], rg: [-8, 205], ff: 32, rf: -30, fly: 0, rly: 0 },
  crossed: { hx: 0, hy: 0, lean: 1, head: 0, lg: [60, 90], rg: [90, 84], ff: 34, rf: -32, fly: 0, rly: 0 },
  point: { hx: 0, hy: 0, lean: 3, head: 2, lg: [200, -60], rg: [-6, 205], ff: 34, rf: -32, fly: 0, rly: 0 },
  hook: { hx: 24, hy: 44, lean: 12, head: 6, lg: [165, -66], rg: [62, -60], ff: 108, rf: -112, fly: 0, rly: 0 },
  // coach holding pads (facing right in own frame; drawn mirrored)
  pads: { hx: -6, hy: 34, lean: 4, head: 4, lg: [150, -60], rg: [120, -10], ff: 80, rf: -110, fly: 0, rly: 0 },
  padsCatch: { hx: -16, hy: 36, lean: 0, head: 2, lg: [130, -58], rg: [104, -10], ff: 80, rf: -112, fly: 0, rly: 0 },
};
function mixPose(a, b, t) {
  const o = {};
  for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)] : lerp(a[k], b[k] ?? a[k], t);
  return o;
}
function poseAt(keys, t) {
  const P = (p) => (typeof p === 'string' ? POSES[p] : p);
  if (t <= keys[0][0]) return { ...P(keys[0][1]) };
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, p0] = keys[i], [t1, p1, e = 'io'] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const x = (t - t0) / Math.max(1e-6, t1 - t0);
      return mixPose(P(p0), P(p1), e === 'out' ? eOut(x) : e === 'lin' ? x : eIO(x));
    }
  }
  return { ...P(keys[keys.length - 1][1]) };
}
function ik(sx, sy, tx, ty, a, b, bend) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  const dMax = a + b - 0.5, dMin = Math.abs(a - b) + 1;
  if (d > dMax) { tx = sx + (dx / d) * dMax; ty = sy + (dy / d) * dMax; d = dMax; }
  if (d < dMin) d = dMin;
  const base = Math.atan2(ty - sy, tx - sx);
  const ang = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const th = base + bend * ang;
  return { mx: sx + Math.cos(th) * a, my: sy + Math.sin(th) * a, ex: tx, ey: ty };
}
function skeleton(p) {
  const hip = [p.hx, HIP_Y + p.hy];
  const L = p.lean * D2R;
  const neck = [hip[0] + Math.sin(L) * LEN.torso, hip[1] - Math.cos(L) * LEN.torso];
  const sh = [lerp(hip[0], neck[0], 0.87), lerp(hip[1], neck[1], 0.87)];
  const shF = [sh[0] + 10, sh[1] + 4], shR = [sh[0] - 12, sh[1]];
  const H = (p.lean + p.head) * D2R;
  const headC = [neck[0] + Math.sin(H) * 62 + 6, neck[1] - Math.cos(H) * 62];
  const armF = ik(shF[0], shF[1], shF[0] + p.lg[0], shF[1] + p.lg[1], LEN.ua, LEN.fa, 1);
  const armR = ik(shR[0], shR[1], shR[0] + p.rg[0], shR[1] + p.rg[1], LEN.ua, LEN.fa, 1);
  const hipF = [hip[0] + 10, hip[1] + 8], hipR = [hip[0] - 10, hip[1] + 4];
  const legF = ik(hipF[0], hipF[1], p.ff, -16 - (p.fly || 0), LEN.th, LEN.sh, -1);
  const legR = ik(hipR[0], hipR[1], p.rf, -16 - (p.rly || 0), LEN.th, LEN.sh, -1);
  return { hip, neck, sh, shF, shR, headC, H, armF, armR, hipF, hipR, legF, legR };
}

// ---- drawing primitives (flat, no outlines; 2-tone shading) ----
const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `#${[f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
function cap(x1, y1, x2, y2, w, col, far) {
  const c = far ? shade(col, 0.72) : col;
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const s = ny > 0 ? 1 : -1; // shadow on lower side
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>
    <line x1="${x1 + nx * s * w * 0.22}" y1="${y1 + ny * s * w * 0.22}" x2="${x2 + nx * s * w * 0.22}" y2="${y2 + ny * s * w * 0.22}" stroke="${shade(c, 0.78)}" stroke-width="${w * 0.45}" stroke-linecap="round"/>`;
}
function hand(o, x, y, mx, my, far, kind) {
  const a = Math.atan2(y - my, x - mx) / D2R;
  const k = far ? 0.75 : 1;
  if (kind === 'gloves') {
    const r = 38;
    return `<g transform="translate(${x} ${y}) rotate(${a})">
      <rect x="${-r * 1.2}" y="${-r * 0.5}" width="${r * 0.75}" height="${r}" rx="8" fill="${shade('#111114', k)}"/>
      <ellipse cx="2" cy="0" rx="${r}" ry="${r * 0.86}" fill="${shade('#d3141b', k)}"/>
      <ellipse cx="2" cy="${r * 0.3}" rx="${r * 0.9}" ry="${r * 0.5}" fill="${shade('#a10d13', k)}"/>
      <ellipse cx="${-r * 0.1}" cy="${-r * 0.45}" rx="${r * 0.45}" ry="${r * 0.13}" fill="#fff" opacity="${0.25 * k}"/>
    </g>`;
  }
  if (kind === 'pads') {
    return `<g transform="translate(${x} ${y}) rotate(${a - 90})">
      <rect x="-40" y="-14" width="80" height="34" rx="14" fill="${shade('#1a1a1e', k)}"/>
      <rect x="-46" y="10" width="92" height="40" rx="18" fill="${shade('#d3141b', k)}"/>
      <circle cx="0" cy="30" r="14" fill="${shade('#f2f2f2', k)}"/>
    </g>`;
  }
  // bare fist with optional wrap
  return `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="19" fill="${shade(o.skin, k)}"/>${kind === 'wraps' ? `<rect x="-24" y="-17" width="18" height="34" rx="6" fill="${shade('#d3141b', k)}"/>` : ''}</g>`;
}

// 3/4 front-facing head (used for the coach): round face, short hair, thin glasses, chin beard, smile
function portraitHead(o, skin, hair) {
  const sd = shade(skin, 0.86);
  return `
    <ellipse cx="-50" cy="6" rx="11" ry="17" fill="${sd}"/>
    <path d="M-48 -8 Q-52 -62 4 -66 Q56 -64 58 -8 Q60 40 40 62 Q16 82 -6 80 Q-36 74 -46 40 Z" fill="${skin}"/>
    <path d="M-48 -8 Q-50 -64 4 -70 Q58 -68 58 -14 Q52 -40 30 -46 Q8 -40 -10 -48 Q-30 -40 -38 -20 L-40 6 Q-46 2 -48 -8 Z" fill="${hair}"/>
    <path d="M-26 -22 Q-12 -30 0 -24" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M18 -24 Q32 -30 46 -22" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-24 -4 Q-14 -11 -4 -4" stroke="#1a1412" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M20 -4 Q30 -11 40 -4" stroke="#1a1412" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="-32" y="-16" width="36" height="25" rx="7" fill="#cfe9ff" fill-opacity="0.18" stroke="#2a2a2a" stroke-width="3.5"/>
    <rect x="12" y="-16" width="38" height="25" rx="7" fill="#cfe9ff" fill-opacity="0.18" stroke="#2a2a2a" stroke-width="3.5"/>
    <path d="M4 -8 Q8 -11 12 -8" stroke="#2a2a2a" stroke-width="3.5" fill="none"/>
    <line x1="-32" y1="-10" x2="-46" y2="-6" stroke="#2a2a2a" stroke-width="3.5"/>
    <path d="M10 2 Q6 20 12 26 Q18 28 22 24" stroke="${shade(skin, 0.7)}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-42 28 Q-36 56 -22 70 Q-6 100 10 102 Q30 98 44 70 Q55 50 55 28 Q48 44 38 48 Q28 40 10 42 Q-8 40 -20 48 Q-32 44 -42 28 Z" fill="${hair}"/>
    <path d="M-45 0 Q-46 18 -42 30 M55 -2 Q56 14 55 28" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-8 34 Q10 28 30 34" stroke="${hair}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-2 44 Q11 54 24 44" stroke="#5a2a22" stroke-width="5" fill="#fff" stroke-linecap="round"/>`;
}

/**
 * o: {x, y, s, face, pose, skin, top, topText, bottom:'shorts'|'pants', bottomCol, shoes, hair, beard, hands:'fist'|'wraps'|'gloves'|'pads', bag, rim}
 */
function person(o) {
  const p = o.pose, k = skeleton(p);
  const b = o.build ?? 1;
  const { hip, neck, shF, shR, headC, armF, armR, hipF, hipR, legF, legR } = k;
  const skin = o.skin, top = o.top, bot = o.bottomCol;
  const g = [];
  g.push(`<ellipse cx="${(p.ff + p.rf) / 2}" cy="0" rx="${150 + Math.abs(p.ff - p.rf) * 0.4}" ry="18" fill="#000" opacity="0.35"/>`);
  const shoe = (x, y, far) => o.shoeType === 'slipper'
    ? `<g transform="translate(${x} ${y + 12})"><rect x="-26" y="4" width="76" height="10" rx="4" fill="${shade('#2b2620', far ? 0.75 : 1)}"/>
       <path d="M-26 6 Q-24 -12 -2 -14 L26 -12 Q40 -6 42 6 Z" fill="${shade(skin, far ? 0.75 : 1)}"/>
       <path d="M-8 6 Q4 -22 30 6 Z" fill="${shade('#4a5a3a', far ? 0.75 : 1)}"/></g>`
    : o.shoeType === 'boxing'
    ? `<g transform="translate(${x} ${y + 12})"><path d="M-24 4 L-26 -64 Q-24 -74 -10 -74 L14 -74 Q22 -66 20 -30 Q42 -18 48 2 L48 12 L-26 12 Z" fill="${shade(o.shoes, far ? 0.75 : 1)}"/>
       <path d="M-20 -60 L14 -60 M-20 -46 L16 -46 M-20 -32 L18 -32" stroke="${shade(o.shoeAccent || '#d3141b', far ? 0.75 : 1)}" stroke-width="6"/>
       <rect x="-27" y="6" width="76" height="8" rx="3" fill="${shade('#1a1a1a', far ? 0.7 : 1)}"/></g>`
    : `<g transform="translate(${x} ${y + 12})"><path d="M-26 4 Q-28 -18 -6 -20 L22 -14 Q46 -8 48 6 L48 12 L-26 12 Z" fill="${shade(o.shoes, far ? 0.75 : 1)}"/><rect x="-27" y="8" width="76" height="8" rx="3" fill="${shade('#d8d8d8', far ? 0.7 : 1)}"/></g>`;
  const leg = (h, L, far) => {
    let s = '';
    if (o.bottom === 'pants') {
      s += cap(h[0], h[1], L.mx, L.my, 64 * Math.sqrt(b), bot, far) + cap(L.mx, L.my, L.ex, L.ey - 8, 50 * Math.sqrt(b), bot, far);
    } else {
      s += cap(L.mx, L.my, L.ex, L.ey - 8, 40, skin, far);
      const kx = lerp(h[0], L.mx, 1.08), ky = lerp(h[1], L.my, 1.08);
      s += cap(h[0], h[1], kx, ky, 70, bot, far);
      s += `<line x1="${kx - 20}" y1="${ky + 3}" x2="${kx + 20}" y2="${ky - 3}" stroke="#d3141b" stroke-width="6" opacity="${far ? 0.6 : 1}"/>`;
    }
    return s + shoe(L.ex, L.ey - 8, far);
  };
  const arm = (shp, A, far) => {
    let s = cap(shp[0], shp[1], A.mx, A.my, 40 * b, skin, far) + cap(A.mx, A.my, A.ex, A.ey, 34 * b, skin, far);
    // short sleeve
    s += cap(shp[0], shp[1], lerp(shp[0], A.mx, o.longSleeve ? 1 : 0.5), lerp(shp[1], A.my, o.longSleeve ? 1 : 0.42), 54 * b, top, far);
    if (o.longSleeve) s += cap(A.mx, A.my, lerp(A.mx, A.ex, 0.8), lerp(A.my, A.ey, 0.8), 44, top, far);
    return s + hand(o, A.ex, A.ey, A.mx, A.my, far, o.hands);
  };
  g.push(arm(shR, armR, true));
  g.push(leg(hipR, legR, true));
  // bag strap behind
  if (o.bag) g.push(`<path d="M${shF[0] - 10} ${shF[1] - 10} L${hip[0] - 60} ${hip[1] + 10}" stroke="#121214" stroke-width="14"/>`);
  // torso (tee) in torso frame
  g.push(`<g transform="translate(${hip[0]} ${hip[1]}) rotate(${p.lean}) scale(${b} ${1 + (b - 1) * 0.15})">
    <path d="M-44 14 L-52 -150 Q-50 -190 -18 -196 L22 -196 Q56 -186 60 -146 L52 -60 L46 14 Z" fill="${top}"/>
    <path d="M-44 14 L-52 -150 Q-50 -178 -36 -188 L-26 -60 L-20 14 Z" fill="${shade(top, 0.8)}"/>
    ${o.topText ? `<text x="0" y="0" transform="translate(16 -118) scale(${o.face} 1)" font-family="Anton" font-size="30" text-anchor="middle" fill="${o.topTextCol || '#d3141b'}" letter-spacing="1">${o.topText}</text>` : ''}
    ${b > 1 ? `<path d="M8 -150 Q40 -150 58 -128 Q46 -112 12 -112" fill="none" stroke="${shade(top, 1.9)}" stroke-width="3" opacity="0.5"/>` : ''}
    <path d="M-48 6 L50 6 L52 40 L-50 40 Z" fill="${o.bottom === 'pants' ? bot : shade(bot, 1)}"/>
  </g>`);
  g.push(leg(hipF, legF, false));
  // neck + head (faceless profile)
  const H = (p.lean + p.head);
  g.push(cap(neck[0], neck[1] + 10, neck[0] + Math.sin(H * D2R) * 36, neck[1] - Math.cos(H * D2R) * 36, 34 * b, skin, false));
  const hair = o.hair ?? '#141210';
  if (o.portrait) g.push(`<g transform="translate(${headC[0]} ${headC[1]}) rotate(${H * 0.5})">${portraitHead(o, skin, hair)}</g>`);
  else g.push(`<g transform="translate(${headC[0]} ${headC[1]}) rotate(${H})">
    ${o.profileFace ? `<g>` : ''}
    <path d="M-40 -6 Q-44 -58 2 -60 Q44 -58 46 -8 L48 10 Q50 14 46 18 L44 30 Q40 50 14 54 Q-26 56 -38 30 Z" fill="${skin}"/>
    <path d="M44 4 L56 14 L45 20 Z" fill="${shade(skin, 0.92)}"/>
    ${o.hairStyle === 'short'
      ? `<path d="M-40 -2 Q-44 -58 2 -61 Q40 -60 45 -30 Q22 -44 -4 -42 Q-26 -36 -32 -10 Q-36 0 -40 -2 Z" fill="${hair}"/>`
      : `<path d="M-40 -6 Q-44 -58 2 -60 Q40 -60 46 -22 Q20 -34 -6 -30 Q-22 -26 -26 -4 Q-34 6 -40 4 Z" fill="${hair}"/>`}
    ${o.beard === 'long'
      ? `<path d="M-26 6 Q-22 30 0 34 L40 22 Q48 24 47 34 Q48 70 30 92 Q10 104 -8 92 Q-28 70 -32 40 Z" fill="${hair}"/>
         <path d="M18 24 Q32 18 46 24" stroke="${hair}" stroke-width="8" stroke-linecap="round"/>`
      : o.beard ? `<path d="M-14 22 Q-6 40 12 44 Q34 44 44 28 L46 36 Q40 56 12 58 Q-20 58 -30 30 Z" fill="${hair}"/>` : ''}
    ${o.glasses ? `<path d="M20 -10 L48 -10 Q50 -10 49 -6 L46 8 Q45 11 42 11 L24 11 Q20 11 20 7 Z" fill="#cfe9ff" fill-opacity="0.22" stroke="#0b0b0b" stroke-width="5"/>
       <path d="M26 -6 L34 -6" stroke="#9fd3ff" stroke-width="3" opacity="0.6"/>
       <line x1="-6" y1="-4" x2="20" y2="-6" stroke="#0b0b0b" stroke-width="5" stroke-linecap="round"/>` : ''}
    <ellipse cx="-8" cy="6" rx="9" ry="13" fill="${shade(skin, 0.85)}"/>
    ${o.cap ? `<path d="M-44 -10 Q-44 -64 4 -64 Q46 -62 48 -18 L84 -14 Q86 -6 48 -6 L-44 -4 Z" fill="${o.cap}"/>` : ''}
    ${o.profileFace ? `<ellipse cx="30" cy="0" rx="4.5" ry="6" fill="#1a1412"/>
      <path d="M20 -14 Q30 -18 40 -13" stroke="${hair}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M30 30 Q38 34 44 29" stroke="#6b3d2a" stroke-width="4" fill="none" stroke-linecap="round"/></g>` : ''}
  </g>`);
  g.push(arm(shF, armF, false));
  if (o.hold === 'banana') g.push(`<g transform="translate(${armF.ex + 6} ${armF.ey - 30}) rotate(-20)"><path d="M-8 30 Q-20 -10 10 -46 Q4 -8 14 30 Z" fill="#f2c318"/><path d="M-8 30 L14 30 L10 40 L-4 40Z" fill="#7a5a20"/></g>`);
  if (o.hold === 'bottle') g.push(`<g transform="translate(${armF.ex + 10} ${armF.ey - 20}) rotate(-50)"><rect x="-16" y="-50" width="32" height="76" rx="8" fill="#2b2c31"/><rect x="-16" y="-14" width="32" height="20" fill="#d3141b"/><rect x="-9" y="-62" width="18" height="14" rx="3" fill="#111"/></g>`);
  if (o.hold === 'thumb') g.push(`<g transform="translate(${armF.ex} ${armF.ey})"><rect x="-8" y="-46" width="16" height="34" rx="8" fill="${skin}"/></g>`);
  if (o.bag) g.push(`<g transform="translate(${hip[0] - 70} ${hip[1] + 40})"><rect x="-70" y="-40" width="140" height="86" rx="30" fill="#141417"/><rect x="-70" y="-6" width="140" height="12" fill="#d3141b"/><text x="0" y="36" font-family="Anton" font-size="22" text-anchor="middle" fill="#bfc3c9">PMAG</text></g>`);
  const s = o.s, f = o.face;
  const Wp = (pt) => [o.x + pt[0] * s * f, o.y + pt[1] * s];
  return { svg: `<g transform="translate(${o.x} ${o.y}) scale(${s * f} ${s})">${g.join('')}</g>`, k: { head: Wp(headC), lead: Wp([armF.ex, armF.ey]), rear: Wp([armR.ex, armR.ey]),
    chest: Wp([lerp(hip[0], neck[0], 0.62) + 10, lerp(hip[1], neck[1], 0.62)]), thigh: Wp([lerp(hipF[0], legF.mx, 0.5), lerp(hipF[1], legF.my, 0.5)]), foot: Wp([legF.ex + 10, legF.ey - 20]) } };
}

module.exports = { POSES, poseAt, person, mixPose, portraitHead };
