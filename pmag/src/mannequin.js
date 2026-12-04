// Articulated wooden-mannequin style fighters (side view) with 2-bone IK for arms/legs.
// Pose = { hx, hy, lean, head, lg:[x,y], rg:[x,y], ff, rf }  (local, facing right, y down)
//  hx/hy : hip offset from base   lean : torso lean (deg, + = forward)   head : head tilt (deg)
//  lg/rg : lead / rear glove target relative to that shoulder
//  ff/rf : front / rear foot x relative to base (feet stay on the floor)
const D2R = Math.PI / 180;
const LEN = { torso: 200, neck: 26, ua: 118, fa: 110, th: 168, sh: 162 };
const HIP_Y = -300; // standing hip height above floor in stance

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

const POSES = {
  guard: { hx: 0, hy: 0, lean: 10, head: 6, lg: [104, -52], rg: [66, -60], ff: 95, rf: -120 },
  guardHigh: { hx: -6, hy: 8, lean: 12, head: 14, lg: [92, -72], rg: [70, -84], ff: 95, rf: -120 },
  jab: { hx: 22, hy: 4, lean: 18, head: 8, lg: [232, -40], rg: [66, -62], ff: 110, rf: -115 },
  drop: { hx: 6, hy: 0, lean: 6, head: 0, lg: [70, 170], rg: [62, -46], ff: 100, rf: -118 },
  cross: { hx: 40, hy: 8, lean: 24, head: 12, lg: [80, -20], rg: [236, -46], ff: 112, rf: -100 },
  load: { hx: -14, hy: 6, lean: 6, head: 6, lg: [100, -56], rg: [30, -50], ff: 95, rf: -122 },
  hit: { hx: -48, hy: -4, lean: -16, head: -30, lg: [120, 10], rg: [60, 20], ff: 92, rf: -125 },
  hitLight: { hx: -26, hy: 0, lean: -6, head: -22, lg: [110, -30], rg: [62, -40], ff: 95, rf: -122 },
};

function mixPose(a, b, t) {
  const o = {};
  for (const k of Object.keys(a)) {
    o[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)] : lerp(a[k], b[k], t);
  }
  return o;
}
/**
 * keys: [[time, poseName|poseObj, easing?('io'|'out'|'lin')], ...] sorted by time.
 * Returns blended pose at t, plus idle bounce when `bounce` factor given.
 */
function poseAt(keys, t) {
  const P = (p) => (typeof p === 'string' ? POSES[p] : p);
  if (t <= keys[0][0]) return { ...P(keys[0][1]) };
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, p0] = keys[i], [t1, p1, e = 'io'] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const x = (t - t0) / Math.max(1e-6, t1 - t0);
      const k = e === 'out' ? easeOut(x) : e === 'lin' ? x : ease(x);
      return mixPose(P(p0), P(p1), k);
    }
  }
  return { ...P(keys[keys.length - 1][1]) };
}

// 2-bone IK. bendSign chooses which side the middle joint bends to.
function ik(sx, sy, tx, ty, a, b, bendSign) {
  let dx = tx - sx, dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const dMax = a + b - 0.5, dMin = Math.abs(a - b) + 1;
  if (d > dMax) { tx = sx + (dx / d) * dMax; ty = sy + (dy / d) * dMax; d = dMax; }
  if (d < dMin) d = dMin;
  dx = tx - sx; dy = ty - sy;
  const base = Math.atan2(dy, dx);
  const ang = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const th = base + bendSign * ang;
  return { mx: sx + Math.cos(th) * a, my: sy + Math.sin(th) * a, ex: tx, ey: ty };
}

function skeleton(p, bob = 0) {
  const hip = [p.hx, HIP_Y + p.hy + bob];
  const L = p.lean * D2R;
  const neck = [hip[0] + Math.sin(L) * LEN.torso, hip[1] - Math.cos(L) * LEN.torso];
  const sh = [lerp(hip[0], neck[0], 0.86), lerp(hip[1], neck[1], 0.86)];
  const shF = [sh[0] + 14, sh[1] + 4], shR = [sh[0] - 16, sh[1] - 2];
  const H = (p.lean + p.head) * D2R;
  const headC = [neck[0] + Math.sin(H) * (LEN.neck + 50), neck[1] - Math.cos(H) * (LEN.neck + 50)];
  // arms: elbow bends downward (bendSign chosen so elbow sits below the line)
  const armF = ik(shF[0], shF[1], shF[0] + p.lg[0], shF[1] + p.lg[1], LEN.ua, LEN.fa, 1);
  const armR = ik(shR[0], shR[1], shR[0] + p.rg[0], shR[1] + p.rg[1], LEN.ua, LEN.fa, 1);
  // legs: knee bends forward
  const hipF = [hip[0] + 12, hip[1] + 6], hipR = [hip[0] - 14, hip[1] + 2];
  const legF = ik(hipF[0], hipF[1], p.ff, -14, LEN.th, LEN.sh, -1);
  const legR = ik(hipR[0], hipR[1], p.rf, -14, LEN.th, LEN.sh, -1);
  return { hip, neck, sh, shF, shR, headC, H, armF, armR, hipF, hipR, legF, legR };
}

// ---- rendering ----
const SKINS = {
  chrome: { base: '#d9dde3', hi: '#ffffff', lo: '#7d838d', edge: '#5b6069', far: '#a9aeb7' },
  graphite: { base: '#4b4e56', hi: '#8a8f99', lo: '#1f2126', edge: '#141519', far: '#393b42' },
};

function defs(id, sk) {
  return `
  <radialGradient id="${id}J" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${sk.hi}"/><stop offset="0.55" stop-color="${sk.base}"/><stop offset="1" stop-color="${sk.lo}"/></radialGradient>
  <radialGradient id="${id}Jf" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${sk.base}"/><stop offset="0.6" stop-color="${sk.far}"/><stop offset="1" stop-color="${sk.lo}"/></radialGradient>
  <radialGradient id="${id}G" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#ff7b70"/><stop offset="0.35" stop-color="#e3141c"/><stop offset="1" stop-color="#6d0508"/></radialGradient>
  <radialGradient id="${id}Gf" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#e65048"/><stop offset="0.4" stop-color="#b80e14"/><stop offset="1" stop-color="#4d0306"/></radialGradient>`;
}

// tapered limb with shading: dark edge, base, highlight streak
function limb(x1, y1, x2, y2, w1, w2, sk, far) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l, ny = dx / l;
  const poly = (k1, k2) =>
    `M${x1 + nx * k1} ${y1 + ny * k1} L${x2 + nx * k2} ${y2 + ny * k2} L${x2 - nx * k2} ${y2 - ny * k2} L${x1 - nx * k1} ${y1 - ny * k1} Z`;
  const base = far ? sk.far : sk.base;
  // light from top-left: highlight on side whose normal points up
  const s = ny < 0 ? 1 : -1;
  const hx1 = x1 + nx * s * w1 * 0.22, hy1 = y1 + ny * s * w1 * 0.22, hx2 = x2 + nx * s * w2 * 0.22, hy2 = y2 + ny * s * w2 * 0.22;
  const sx1 = x1 - nx * s * w1 * 0.3, sy1 = y1 - ny * s * w1 * 0.3, sx2 = x2 - nx * s * w2 * 0.3, sy2 = y2 - ny * s * w2 * 0.3;
  return `<path d="${poly(w1 / 2 + 3, w2 / 2 + 3)}" fill="${sk.edge}" stroke="${sk.edge}" stroke-width="6" stroke-linejoin="round"/>
    <path d="${poly(w1 / 2, w2 / 2)}" fill="${base}"/>
    <line x1="${sx1}" y1="${sy1}" x2="${sx2}" y2="${sy2}" stroke="${sk.lo}" stroke-width="${w2 * 0.35}" stroke-linecap="round" opacity="0.55"/>
    <line x1="${hx1}" y1="${hy1}" x2="${hx2}" y2="${hy2}" stroke="${sk.hi}" stroke-width="${w2 * 0.2}" stroke-linecap="round" opacity="${far ? 0.25 : 0.6}"/>`;
}
const joint = (x, y, r, id, far, sk) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${sk.edge}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}${far ? 'Jf' : 'J'})"/>`;

function gloveM(ex, ey, mx, my, id, far, scale = 1) {
  const a = Math.atan2(ey - my, ex - mx) / D2R;
  const r = 40 * scale;
  return `<g transform="translate(${ex} ${ey}) rotate(${a})">
    <rect x="${-r * 1.25}" y="${-r * 0.55}" width="${r * 0.8}" height="${r * 1.1}" rx="8" fill="#1a0a0b"/>
    <rect x="${-r * 1.2}" y="${-r * 0.5}" width="${r * 0.7}" height="${r}" rx="7" fill="url(#${id}${far ? 'Gf' : 'G'})"/>
    <ellipse cx="${r * 0.05}" cy="0" rx="${r * 0.98}" ry="${r * 0.86}" fill="url(#${id}${far ? 'Gf' : 'G'})" stroke="#3a0204" stroke-width="3"/>
    <ellipse cx="${r * 0.15}" cy="${r * 0.55}" rx="${r * 0.45}" ry="${r * 0.3}" fill="url(#${id}${far ? 'Gf' : 'G'})" stroke="#3a0204" stroke-width="2.5"/>
    <ellipse cx="${-r * 0.15}" cy="${-r * 0.45}" rx="${r * 0.42}" ry="${r * 0.14}" fill="#fff" opacity="${far ? 0.15 : 0.35}" transform="rotate(-10)"/>
  </g>`;
}

/**
 * Render a fighter. o: {x, y(floor), s, face:1|-1, pose, skin:'chrome'|'graphite', id, bob}
 * Returns {svg, k} where k has world positions (head, gloves).
 */
function fighter(o) {
  const sk = SKINS[o.skin];
  const id = o.id;
  let pose = o.pose;
  // aim: blend a glove target toward a world point. o.aim = [{hand:'lead'|'rear', at:[wx,wy], amt}]
  if (o.aim && o.aim.length) {
    const k0 = skeleton(pose, o.bob ?? 0);
    pose = { ...pose };
    for (const a of o.aim) {
      if (!a || a.amt <= 0) continue;
      const lx = (a.at[0] - o.x) / (o.s * o.face), ly = (a.at[1] - o.y) / o.s;
      const sh = a.hand === 'lead' ? k0.shF : k0.shR, key = a.hand === 'lead' ? 'lg' : 'rg';
      pose[key] = [lerp(pose[key][0], lx - sh[0], a.amt), lerp(pose[key][1], ly - sh[1], a.amt)];
    }
  }
  o = { ...o, pose };
  const k = skeleton(o.pose, o.bob ?? 0);
  const { hip, neck, shF, shR, headC, H, armF, armR, hipF, hipR, legF, legR } = k;
  const p = [];
  p.push(`<defs>${defs(id, sk)}</defs>`);
  p.push(`<ellipse cx="${(o.pose.ff + o.pose.rf) / 2}" cy="0" rx="200" ry="20" fill="#000" opacity="0.55"/>`);
  // far arm (rear)
  p.push(limb(shR[0], shR[1], armR.mx, armR.my, 34, 28, sk, true), joint(armR.mx, armR.my, 15, id, true, sk));
  p.push(limb(armR.mx, armR.my, armR.ex, armR.ey, 28, 22, sk, true));
  p.push(gloveM(armR.ex, armR.ey, armR.mx, armR.my, id, true));
  // far leg (rear)
  const foot = (x, far) => `<path d="M${x - 30} -2 Q${x - 34} -30 ${x - 4} -30 L${x + 30} -22 Q${x + 50} -14 ${x + 46} 0 Z" fill="${far ? sk.far : sk.base}" stroke="${sk.edge}" stroke-width="6" stroke-linejoin="round"/>`;
  p.push(limb(hipR[0], hipR[1], legR.mx, legR.my, 44, 34, sk, true), joint(legR.mx, legR.my, 18, id, true, sk));
  p.push(limb(legR.mx, legR.my, legR.ex, legR.ey, 32, 22, sk, true), joint(legR.ex, legR.ey, 12, id, true, sk), foot(legR.ex, true));
  // torso: pelvis, waist, chest
  const L = o.pose.lean * D2R;
  const chest = [lerp(hip[0], neck[0], 0.68), lerp(hip[1], neck[1], 0.68)];
  const waist = [lerp(hip[0], neck[0], 0.32), lerp(hip[1], neck[1], 0.32)];
  p.push(limb(hip[0], hip[1], chest[0], chest[1], 50, 70, sk, false));
  p.push(`<g transform="translate(${hip[0]} ${hip[1]}) rotate(${o.pose.lean})"><ellipse rx="56" ry="40" fill="${sk.edge}"/><ellipse rx="52" ry="36" fill="url(#${id}J)"/></g>`);
  p.push(joint(waist[0], waist[1], 26, id, false, sk));
  p.push(`<g transform="translate(${chest[0]} ${chest[1]}) rotate(${o.pose.lean})"><ellipse rx="64" ry="82" fill="${sk.edge}"/><ellipse rx="60" ry="78" fill="url(#${id}J)"/></g>`);
  // near leg (front)
  p.push(limb(hipF[0], hipF[1], legF.mx, legF.my, 46, 36, sk, false), joint(legF.mx, legF.my, 19, id, false, sk));
  p.push(limb(legF.mx, legF.my, legF.ex, legF.ey, 34, 24, sk, false), joint(legF.ex, legF.ey, 13, id, false, sk), foot(legF.ex, false));
  // neck + head
  p.push(limb(neck[0], neck[1], neck[0] + Math.sin(H) * 34, neck[1] - Math.cos(H) * 34, 26, 22, sk, false));
  p.push(`<g transform="translate(${headC[0]} ${headC[1]}) rotate(${o.pose.lean + o.pose.head})">
      <ellipse rx="47" ry="57" fill="${sk.edge}"/><ellipse rx="44" ry="54" fill="url(#${id}J)"/>
      <ellipse cx="18" cy="8" rx="16" ry="30" fill="${sk.lo}" opacity="0.18"/></g>`);
  // shoulders + near arm
  p.push(joint(shR[0], shR[1], 20, id, true, sk));
  p.push(limb(shF[0], shF[1], armF.mx, armF.my, 36, 30, sk, false), joint(shF[0], shF[1], 22, id, false, sk), joint(armF.mx, armF.my, 16, id, false, sk));
  p.push(limb(armF.mx, armF.my, armF.ex, armF.ey, 30, 23, sk, false));
  p.push(gloveM(armF.ex, armF.ey, armF.mx, armF.my, id, false));

  const s = o.s, f = o.face;
  const W = (pt) => [o.x + pt[0] * s * f, o.y + pt[1] * s];
  return {
    svg: `<g transform="translate(${o.x} ${o.y}) scale(${s * f} ${s})">${p.join('')}</g>`,
    k: { head: W(headC), lead: W([armF.ex, armF.ey]), rear: W([armR.ex, armR.ey]), chest: W(chest) },
  };
}

module.exports = { POSES, poseAt, fighter, mixPose };
