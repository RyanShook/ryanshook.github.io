// The opening scene. Plain WebGL, no library.
// Every light is one row entry from data/manuscripts.json: one handwritten Greek
// copy of New Testament text. Every line is one text from data/sources.json.
// Scroll position drives everything, so the reader controls the time.

const T0 = 30;              // start of the time axis (AD 30)

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- matrices ---------- */
function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2), n = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * n, -1, 0, 0, 2 * far * near * n, 0];
}
function lookAt(e, c) {
  let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; const zl = Math.hypot(...z); z = z.map(v => v / zl);
  let x = [z[2], 0, -z[0]]; const xl = Math.hypot(...x); x = x.map(v => v / xl);
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1];
}
function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

/* ---------- shapes ----------
   Each shape is a set of flat surfaces. The surfaces are cut into as many pieces
   as there are copies, so the same pieces build each shape in turn.             */
const R = Math.random, spread = s => (R() + R() + R() - 1.5) * s, TAU = Math.PI * 2;
const gauss = (x, w) => Math.exp(-((x / w) ** 2));
const GLOW = 2;

function mesh() {
  const T = [];
  const tri = (a, b, c, e = 0) => T.push([a, b, c, e]);
  const grid = (rows, e = 0, keep = () => true) => { for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < rows[r].length - 1; c++) { const [p, q, s, u] = [rows[r][c], rows[r][c + 1], rows[r + 1][c + 1], rows[r + 1][c]]; for (const f of (r + c) % 2 ? [[p, q, s], [p, s, u]] : [[p, q, u], [q, s, u]]) if (keep(f)) tri(...f, e); } };
  // a closed tube: one ring of points for each step
  const tube = (rings, caps = true, e = 0) => { grid(rings.map(r => [...r, r[0]]), e); if (caps) for (const r of [rings[0], rings.at(-1)]) { const m = [0, 1, 2].map(k => r.reduce((s, q) => s + q[k], 0) / r.length); r.forEach((q, i) => tri(m, q, r[(i + 1) % r.length], e)); } };
  // the land: rings around the centre, with a height for each point
  const ground = (y, size, high = () => 0, rough = .12, from = 0) => { const rows = []; for (let r = 0; r <= 9; r++) { const row = []; for (let c = 0; c < 22; c++) { const a = (c + (r % 2) / 2) / 22 * TAU, q = from + Math.pow(r / 9, 1.35) * size, x = Math.cos(a) * q, z = Math.sin(a) * q; row.push([x, y + high(x, z) + (r ? spread(rough) : 0), z]); } rows.push([...row, row[0]]); } grid(rows); };
  const bits = (n, at) => { for (let i = 0; i < n; i++) { const [x, y, z, s] = at(); const q = () => [x + spread(s), y + spread(s), z + spread(s)]; tri(q(), q(), q(), 0); } };
  return { T, tri, grid, tube, ground, bits };
}

const ROBE = [[1.62, .50, .36], [1.22, .98, .46], [.35, .94, .50], [-.75, .80, .47], [-2.1, .92, .58], [-3.6, 1.12, .74], [-5.1, 1.36, .94], [-6.3, 1.62, 1.12]]; // height, half width, half depth
function robe(y) {
  let i = 0; while (i < ROBE.length - 2 && y < ROBE[i + 1][0]) i++;
  const a = ROBE[i], b = ROBE[i + 1], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])));
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

// A standing person in a robe, without the arms
function person(m) {
  // the robe, folded like paper
  m.grid(ROBE.map(([y, rx, rz], r) => { const row = []; for (let c = 0; c <= 22; c++) { const a = (c % 22) / 22 * TAU + .07, f = 1 + (c % 2 ? 1 : -1) * (.015 + .105 * Math.pow(r / 7, 1.2)); row.push([Math.cos(a) * rx * f + .05 * Math.sin(r * 1.2), y + (r === 7 ? (c % 2 ? -.04 : .06) : 0), Math.sin(a) * rz * f]); } return row; }));
  // the cloak across the chest
  m.grid([0, .16, .34, .52, .70, .86, 1].map((v, r) => [0, .35, .7, 1].map((w, c) => { const x = mix(-.88 + w * .5, 1.0 - w * .06, v), y = mix(1.50 + w * .04, -.55 - w * 1.9, v) - Math.sin(v * Math.PI) * (.2 + w * .34), [rx, rz] = robe(y), k = Math.min(.985, Math.abs(x / (rx * 1.1))); return [x, y, Math.sqrt(1 - k * k) * rz * 1.12 + .09 + (c + r) % 2 * .08]; })));
  // a head with no features, only planes
  m.tube([[2.86, .10, .12, .10], [2.76, .26, .30, .10], [2.52, .33, .37, .12], [2.26, .31, .36, .13], [2.04, .24, .30, .16], [1.80, .13, .17, .22]].map(([y, rx, rz, z]) => Array.from({ length: 9 }, (_, c) => { const a = c / 9 * TAU + Math.PI / 2; return [Math.cos(a) * rx, y, z + Math.sin(a) * rz]; })));
  // hair to the shoulders, open at the front
  m.grid([[2.98, .05, .05], [2.90, .28, .32], [2.62, .43, .46], [2.24, .47, .48], [1.86, .52, .46], [1.50, .62, .44], [1.24, .56, .40]].map(([y, rx, rz], r) => Array.from({ length: 11 }, (_, c) => { const open = r < 2 ? .25 : .62 + r * .05, a = Math.PI / 2 + open + c / 10 * (TAU - 2 * open), f = 1 + (c % 2 ? .05 : -.05) * r / 4; return [Math.cos(a) * rx * f, y - (r === 6 && c % 2 ? .14 : 0), .06 + Math.sin(a) * rz * f]; })));
}

// An open arm with a wide sleeve, on the side s
function openArm(m, s) {
  const arm = v => { const q = 1 - v; return [s * (q * q * .80 + 2 * q * v * 1.42 + v * v * 2.20), q * q * 1.12 + 2 * q * v * -.50 + v * v * -.62, 2 * q * v * .15 + v * v * 1.15]; };
  m.tube([0, .26, .5, .74, .97].map((v, r) => { const [x, y, z] = arm(v), drop = .30 + 1.45 * Math.pow(v, 1.7), ring = []; for (let c = 0; c < 8; c++) { const a = c / 8 * TAU + .39, up = Math.sin(a); ring.push([x - s * (up < 0 ? -up * .42 * v : 0) + s * Math.cos(a) * .04, y + (up > 0 ? up * .27 : up * drop), z + Math.cos(a) * (.26 + .06 * v) - (up < 0 ? -up * .22 * v : 0)]); } return ring; }), false);
  const [x, y, z] = arm(.97), P = (a, b, c) => [x + s * a, y + b, z + c];
  const palm = [P(-.15, .13, .02), P(-.15, -.02, .15), P(-.15, -.13, 0), P(-.15, -.02, -.15)], mid = [P(.18, .13, .16), P(.16, .03, .32), P(.18, -.03, .16), P(.24, .05, .0)];
  m.tube([palm, mid, [P(.46, .16, .28), P(.44, .12, .38), P(.46, .08, .28), P(.52, .12, .18)]]);
}

// Each shape stands in the same place: [size, height above its own zero]
const PLACE = { jesus: [1.12, 1.55], scroll: [1, -.1], manger: [.95, -1.67], water: [1, -2.3], figure: [1, 1.45], cross: [1, .5], tomb: [1.14, -3.08] };
const LAMP = [[.6, 4.6, 2.4], [0, .4, 2.6], [.6, 4.6, 2.4], [0, -1.6, 1.4], [0, -.9, 1.4], [0, 3.85, 1.7], [0, 2.5, -1.9], [0, -3.7, 1.2]]; // the light in each scene

const ORDER = ['jesus', 'scroll', 'jesus', 'manger', 'water', 'figure', 'cross', 'tomb'], LAST = ORDER.length - 1;

const SHAPES = {
  // the first shape: he holds out one hand, in front of rays
  jesus(n) {
    const m = mesh(); person(m);
    const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    openArm(m, -1);
    { const [from, bend, to, cuff] = [[.78, 1.12, 0], [1.42, -.35, .05], [1.12, -1.75, .95], .84];
      const at = v => [0, 1, 2].map(k => { const q = 1 - v; return q * q * from[k] + 2 * q * v * bend[k] + v * v * to[k]; });
      const ring = (v, r, fall = 0, count = 8) => { const c = at(v), t = unit(at(v + .01).map((x, k) => x - at(v - .01)[k])), a = unit(cross(t, [0, 0, 1])), b = cross(t, a); return Array.from({ length: count }, (_, i) => { const u = i / count * TAU + .39, o = [0, 1, 2].map(k => a[k] * Math.cos(u) * r + b[k] * Math.sin(u) * r); return [c[0] + o[0], c[1] + o[1] - (o[1] - o[2] * .4 < 0 ? fall : 0), c[2] + o[2]]; }); };
      m.tube([0, .25, .5, .75, 1].map(q => ring(Math.max(.02, q * cuff), .27 + .20 * q * q, q ** 3 * .75)), false);
      m.tube([ring(cuff - .12, .19, 0, 6), ring(.97, .13, 0, 6)]);
      // the hand: a palm and joined fingers
      const c = at(.97), t = unit(at(.98).map((x, k) => x - at(.94)[k])), a = unit(cross(t, [0, 0, 1])), b = cross(t, a), slab = (d, w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [0, 1, 2].map(k => c[k] + t[k] * d + a[k] * x + b[k] * y));
      m.tube([slab(0, .11, .08), slab(.20, .18, .08), slab(.42, .17, .07), slab(.72, .10, .04)]);
    }
    // rays behind the head
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + .11, l = i % 2 ? 1.95 : 2.7, P = (r, d, z) => [Math.cos(a + d) * r, 2.45 + Math.sin(a + d) * r, z]; m.tri(P(1.02, -.055, -.75), P(1.02, .055, -.75), P(l, 0, -.95), GLOW); }
    m.ground(-6.35, 12);
    m.bits(Math.min(420, n - m.T.length), () => { const r = 3.2 + Math.pow(R(), .7) * 9, a = R() * TAU; return [Math.cos(a) * r, 1 + Math.sin(a) * r, spread(5) - 2, .14]; });
    return m.T;
  },
  // an open scroll with three columns of writing, for the people who wrote about him
  scroll(n) {
    const m = mesh(), W = 3.15, bend = x => .34 * Math.cos(x * 1.05) - .1, lean = y => -y * .10;
    m.grid(Array.from({ length: 9 }, (_, r) => Array.from({ length: 15 }, (_, c) => { const x = mix(-W, W, c / 14), y = mix(3.5, -2.9, r / 8); return [x, y + (r % 8 ? 0 : spread(.10)), bend(x) + lean(y) + (c + r) % 2 * .07]; })));
    // the lines of writing are light
    for (let k = 0; k < 3; k++) for (let i = 0; i < 11; i++) { const x0 = -2.72 + k * 1.90, x1 = x0 + (i === 10 ? .8 : 1.36 + R() * .28), y = 2.86 - i * .52, P = (x, d) => [x, y + d, bend(x) + lean(y) + .15]; m.grid([[P(x0, .085), P((x0 + x1) / 2, .085), P(x1, .085)], [P(x0, -.085), P((x0 + x1) / 2, -.085), P(x1, -.085)]], GLOW); }
    // the two rolls, and the rods inside them
    const ring = (x, y, r, z, count) => Array.from({ length: count }, (_, i) => { const a = i / count * TAU; return [x + Math.cos(a) * r, y, z + lean(y) + Math.sin(a) * r]; });
    for (const s of [-1, 1]) { const x = s * 3.62, z = -.28;
      m.tube([3.62, 1.5, -.8, -3.02].map((y, i) => ring(x, y, .62 + (i % 2) * .05, z, 11)));
      m.tube([[4.62, .10], [4.5, .24], [4.2, .24], [4.08, .13], [3.6, .13]].map(([y, r]) => ring(x, y, r, z, 7))); m.tube([[-3.0, .13], [-3.5, .13], [-3.62, .24], [-3.92, .24], [-4.04, .10]].map(([y, r]) => ring(x, y, r, z, 7))); }
    m.ground(-4.8, 12);
    m.bits(Math.min(300, n - m.T.length), () => { const r = 4.6 + Math.pow(R(), .7) * 7, a = R() * TAU; return [Math.cos(a) * r, .6 + Math.sin(a) * r, spread(5) - 2.5, .14]; });
    return m.T;
  },
  figure() {
    const m = mesh(); person(m);
    openArm(m, 1); openArm(m, -1);
    m.ground(-6.35, 12);
    return m.T;
  },
  manger() {
    const m = mesh();
    const board = (a, b, w, d) => { const u = [0, 1, 2].map(k => b[k] - a[k]), l = Math.hypot(...u), n = u.map(v => v / l), s = Math.abs(n[1]) > .9 ? [1, 0, 0] : [-n[2], 0, n[0]], q = Math.hypot(...s), e = s.map(v => v / q), f = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]]; m.tube([a, b].map(c => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([i, j]) => c.map((v, k) => v + e[k] * i + f[k] * j)))); };
    // the trough: three boards on each side, then the ends
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const z = s * (.62 + i * .36), y = -1.35 + i * .62; board([-2.75, y, z], [2.75, y + spread(.08), z], .10, .29); }
    board([-2.7, -1.62, 0], [2.7, -1.62, 0], .62, .08);
    for (const x of [-2.62, 2.62]) { const P = (y, z, d) => [x + d, y, z], ring = d => [P(-1.62, -.6, d), P(-1.62, .6, d), P(.12, 1.42, d), P(.12, -1.42, d)]; m.tube([ring(-.08), ring(.08)]); }
    // the crossed legs
    for (const x of [-2.05, 2.05]) for (const s of [1, -1]) board([x + s * .11, -3.4, s * 1.5], [x + s * .11, .62, -s * 1.62], .15, .19);
    // straw, and a wrapped child as a plain light
    m.bits(260, () => [(R() * 2 - 1) * 2.35, -.2 + R() * .3, (R() * 2 - 1) * .95, .36]);
    { const rows = []; for (let r = 0; r <= 6; r++) { const v = r / 6, ra = [.05, .30, .46, .50, .40, .36, .05][r], ring = []; for (let c = 0; c < 8; c++) { const a = c / 8 * TAU + r * .2; ring.push([mix(-1.25, 1.2, v), .22 + Math.sin(a) * ra * .85, Math.cos(a) * ra]); } rows.push(ring); } m.tube(rows, false, GLOW); }
    m.ground(-3.4, 11);
    // the stable behind it: posts, beams and an open roof
    for (const x of [-4.1, 4.1]) for (const z of [-2.4, .9]) board([x, -3.4, z], [x, 1.55, z], .15, .15);
    for (const z of [-2.4, .9]) { board([-4.6, 1.5, z], [4.6, 1.5, z], .13, .13); for (const s of [1, -1]) board([s * 4.9, 1.35, z], [0, 3.25, z], .13, .13); }
    for (const s of [1, -1]) m.grid([-2.9, -1.4, 0, 1.3].map(z => [5.2, 3.5, 1.75, 0].map(x => [s * x, 3.42 - x * .388 + spread(.1), z])));
    // the houses of the town
    for (const [x, z, w, t] of [[-8.6, -6.5, 1.5, 2.3], [-6.2, -8, 1.3, 3.3], [-3.2, -8.6, 1.6, 2.5], [.2, -9, 1.4, 3.1], [3.4, -8.4, 1.5, 2.2], [6.3, -7.6, 1.4, 3.2], [8.9, -6.2, 1.5, 2.4]]) m.tube([-3.5, -3.5 + t].map(y => [[-w, -1.2], [w, -1.2], [w, 1.2], [-w, 1.2]].map(([a, b]) => [x + a, y, z + b])));
    // the star, far above
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, l = k === 6 ? 1.5 : k % 2 ? .38 : .85, q = d => [Math.cos(a + d) * .15, 5.0 + Math.sin(a + d) * .15, -2]; m.tri(q(-.39), q(.39), [Math.cos(a) * l, 5.0 + Math.sin(a) * l, -2], GLOW); m.tri(q(-.39), q(.39), [0, 5.0, -2], GLOW); }
    return m.T;
  },
  water(n) {
    const m = mesh(), rows = [];
    for (let r = 0; r <= 17; r++) rows.push(Array.from({ length: 45 }, (_, c) => { const a = ((c % 44) + (r % 2) / 2) / 44 * TAU, q = .03 + Math.pow(r / 17, 1.3) * 12.5; return [Math.cos(a) * q, -2.6, Math.sin(a) * q]; }));
    m.grid(rows);
    // a folded dove
    const Y = 2.5, P = (x, y, z) => [x, y + Y, z], beak = P(0, -.62, 1.35), head = P(0, -.12, .92), neck = P(0, .12, .35), belly = P(0, -.62, .15), rump = P(0, .02, -.75);
    for (const s of [1, -1]) { const q = P(s * .30, -.14, .2), a = P(s * 1.25, .72, .42), b = P(s * 2.75, 1.02, -.35), c = P(s * 1.45, .28, -.72), d = P(s * .62, .02, -.62);
      m.tri(beak, head, q); m.tri(beak, q, belly); m.tri(head, neck, q); m.tri(belly, q, rump); m.tri(q, d, rump); m.tri(neck, q, d); m.tri(neck, d, rump);
      m.tri(neck, a, q); m.tri(q, a, d); m.tri(a, c, d); m.tri(a, b, c); m.tri(rump, P(s * .62, .10, -1.75), P(0, -.05, -1.6)); }
    m.bits(n - m.T.length, () => { const a = R() * TAU, y = Math.pow(R(), .7) * 9.6 - 2.4, r = Math.sqrt(R()) * (.25 + (y + 2.6) * .22); return [Math.cos(a) * r, y, Math.sin(a) * r, .07]; }); // light from above
    return m.T;
  },
  cross() {
    const m = mesh(), beam = (from, to, n, up) => m.tube(Array.from({ length: n + 1 }, (_, i) => { const d = mix(from, to, i / n), q = .30, j = () => i % n ? spread(.09) : 0; return [[-q, -q * .5], [-q * .5, -q], [q * .5, -q], [q, -q * .5], [q, q * .5], [q * .5, q], [-q * .5, q], [-q, q * .5]].map(([a, b]) => up ? [a + j(), d, b + j()] : [d, 1.95 + a + j(), b + j() + .02]); }));
    beam(-4.3, 4.3, 7, true); beam(-2.75, 2.75, 5, false);
    m.ground(-5.4, 13, (x, z) => 1.75 * gauss(Math.hypot(x, z), 3.6), .32);
    return m.T;
  },
  tomb() {
    const m = mesh(), low = -1.6, hill = x => low + 6 * gauss(x, 5.4);
    const xs = [-12, -8.6, -6.6, -5, -3.8, -2.7, -1.75, -1.06, -.45, .45, 1.06, 1.75, 2.7, 3.8, 5, 6.6, 8.6, 12];
    const open = (x, y) => Math.abs(x) < 1.1 && y < (Math.abs(x) < .5 ? 1.05 : .8);
    m.grid([0, .17, .34, .47, .62, .82, 1].map((l, r) => xs.map(x => { const top = hill(x), rough = r && r < 6 && Math.abs(x) > 1.8 ? 1 : 0; return [x + spread(.3) * rough, low + (top - low) * l + spread(.35) * rough, (1 - l) * 1.1 - l * l * 3.4 - Math.abs(x) * .10 + spread(.7) * rough]; })), 0, f => !open(f.reduce((s, q) => s + q[0], 0) / 3, f.reduce((s, q) => s + q[1], 0) / 3));
    // the doorway and the light in it
    const arch = w => [[-w, low], [-w, -.7], [-w, 0], ...[.75, .5, .25].map(a => [Math.cos(a * Math.PI), Math.sin(a * Math.PI) * w]), [w, 0], [w, -.7], [w, low]];
    const A = arch(1.02), B = arch(1.42); m.grid([A.map(q => [...q, -.6]), A.map(q => [...q, 1.35]), B.map(q => [...q, 1.25]), B.map(q => [...q, -.3])]);
    A.slice(1).forEach((q, i) => m.tri([0, -.5, -.6], [...A[i], -.6], [...q, -.6], GLOW)); m.tri([0, -.5, -.6], [...A[0], -.6], [...A.at(-1), -.6], GLOW);
    // the round stone, rolled to the side
    const ring = (r, z) => Array.from({ length: 12 }, (_, i) => [3.15 + Math.cos(i / 12 * TAU) * r, low + 1.5 + Math.sin(i / 12 * TAU) * r, z]); m.tube([ring(1.28, 1.35), ring(1.5, 1.52), ring(1.5, 1.88), ring(1.22, 2.05)]);
    m.ground(low - .02, 13);
    return m.T;
  },
};

// Cut the surfaces into exactly n pieces, largest first, and write them as (centre, offset).
function pieces(name, n) {
  const T = SHAPES[name](n), [size, rise] = PLACE[name], area = ([a, b, c]) => { const u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => c[k] - a[k]); return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; };
  const A = T.map(area), sum = A.reduce((s, a) => s + a, 0), out = []; let run = 0, given = 0;
  const cut = (t, k, e) => { if (k <= 1) { out.push([t, e]); return; }
    const len = (i, j) => Math.hypot(t[i][0] - t[j][0], t[i][1] - t[j][1], t[i][2] - t[j][2]), L = [len(0, 1), len(1, 2), len(2, 0)], i = L.indexOf(Math.max(...L)), a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], f = Math.ceil(k / 2) / k, m = a.map((v, q) => mix(v, b[q], f));
    cut([a, m, c], Math.ceil(k / 2), e); cut([m, b, c], Math.floor(k / 2), e); };
  // the 4th and 5th numbers give the place in the whole surface, so only its real edges are drawn
  T.forEach(([a, b, c, e], i) => { run += A[i] / sum * (n - T.length); const k = 1 + Math.round(run) - given; given += k - 1; cut([[...a, 1, 0], [...b, 0, 1], [...c, 0, 0]], k, e); });
  // Give each piece a place that matches in every shape: from top to bottom in bands, then from left to right.
  // So the top of one shape becomes the top of the next, and each piece has a short way to go.
  const mid = (t, k) => (t[0][k] + t[1][k] + t[2][k]) / 3, tall = out.map(o => [mid(o[0], 1) + spread(.3), o]).sort((p, q) => q[0] - p[0]).slice(0, n), keyed = [];
  for (let i = 0; i < n; i += 180) keyed.push(...tall.slice(i, i + 180).sort((p, q) => mid(p[1][0], 0) - mid(q[1][0], 0)));
  const cen = new Float32Array(n * 12), off = new Float32Array(n * 12);
  keyed.forEach(([, [t, e]], i) => { const m = [0, 1, 2].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3); t.forEach((v, j) => { const o = (i * 3 + j) * 4; cen.set([m[0] * size, m[1] * size + rise, m[2] * size, v[3] + e], o); off.set([...[0, 1, 2].map(k => (v[k] - m[k]) * size * 1.012), v[4]], o); }); });
  return [cen, off];
}

/* ---------- shaders ---------- */
const PIECES_VS = `
attribute vec4 cenA, offA, cenB, offB, seed, info; // info: year, kind, tube radius, corner
uniform mat4 vp; uniform float time, form, morph, water, gather, flow, scale, hiA, hiB, hiOn;
varying vec3 pos, tint; varying vec4 edge; varying float alpha, glow, tubed, lift, land;
mat3 turn(vec3 a, float r){ float c=cos(r), s=sin(r), d=1.-c; return mat3(c+a.x*a.x*d,a.x*a.y*d+a.z*s,a.x*a.z*d-a.y*s, a.x*a.y*d-a.z*s,c+a.y*a.y*d,a.y*a.z*d+a.x*s, a.x*a.z*d+a.y*s,a.y*a.z*d-a.x*s,c+a.z*a.z*d); }
void main(){
  float year=info.x, kind=info.y; vec3 axis=normalize(seed.xyz-.5);
  // each piece leaves at its own time and turns on the way
  float m=clamp(morph*1.6-seed.w*.12-(7.-cenA.y)*.034,0.,1.); m=m*m*(3.-2.*m); float mid=sin(m*3.1416);
  float eA=step(1.5,cenA.w), eB=step(1.5,cenB.w);
  vec3 c=mix(cenA.xyz,cenB.xyz,m), o=mix(offA.xyz,offB.xyz,m);
  c+=(seed.xyz-.5)*vec3(.9,.7,1.6)*mid;
  { float a=mid*(.35+.55*seed.y); c.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*c.xz; c.y+=mid*(.25+seed.z*.7); }
  o=turn(axis,mid*(.6+seed.x*1.3))*o;
  edge=vec4(mix(cenA.w-2.*eA,cenB.w-2.*eB,step(.5,m)), mix(offA.w,offB.w,step(.5,m)), 0., 1.-smoothstep(0.,.12,mid)); edge.z=1.-edge.x-edge.y; glow=mix(eA,eB,m);
  // water waves
  vec3 v=c+o; float r=length(v.xz), w=water*(1.-mid)*step(v.y,-4.4);
  o.y+=w*sin(r*1.75-time*1.9)*.30*exp(-r*.09);
  // the first shape builds itself from far away
  float t=clamp(form*1.6-seed.w*.35-(6.3+cenA.y)*.026,0.,1.); t=1.-pow(1.-t,3.);
  vec3 away=vec3(cos(seed.x*6.2832),(seed.y-.5)*1.6,sin(seed.x*6.2832))*(6.+seed.z*9.);
  c=mix(away+c*.3,c,t); o=turn(axis,(1.-t)*5.)*o*mix(.6,1.,t);
  // gather into one light
  float g=clamp(gather*1.6-seed.y*.6,0.,1.); g=g*g*(3.-2.*g); float sw=g*2.8;
  c.xz=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*c.xz; c*=1.-g; o=turn(axis,g*6.)*o*(1.-g);
  // flow out along the time axis, earliest copies first
  float yt=clamp((year-30.)/1570.,0.,1.), s=smoothstep(yt*.6+seed.w*.08,yt*.6+.32+seed.w*.08,flow);
  tubed=step(.001,flow)*step(.999,gather);
  float ta=seed.x*6.2832+time*(.05+.05*seed.z), k=info.w*2.0944+seed.y*6.; vec3 flake=turn(axis,time*(.3+seed.z*.5)+seed.x*6.)*vec3(cos(k),sin(k),0.)*(.05+.035*seed.w);
  float early=kind<1.5?1.35:1.;
  c=mix(c,vec3((year-30.)*scale*s,cos(ta)*info.z*s,sin(ta)*info.z*s),tubed); o=mix(o,flake*early*s,tubed);
  pos=c+o; vec4 cp=vp*vec4(pos,1.); gl_Position=cp;
  float hi=hiOn*step(hiA,year)*step(year,hiB);
  vec3 kc=kind<.5?vec3(1.,.97,.92):kind<1.5?vec3(1.,.74,.60):kind<2.5?vec3(1.,.40,.18):vec3(.82,.26,.11);
  tint=mix(vec3(.97+seed.x*.06),mix(kc,vec3(1.,.92,.84),hi*.75),tubed); lift=mix(1.,.3+hi*1.1,hiOn);
  land=step(mix(cenA.y,cenB.y,m),-3.9)*smoothstep(2.,4.5,length(pos.xz));
  alpha=mix(1.,1.-smoothstep(4.5,11.5,length(pos.xz)),(1.-tubed)*max(step(pos.y,-3.),.55*step(6.,length(pos.xz))))*smoothstep(.1,.7,cp.w)*(1.-g*(1.-tubed))*mix(1.,smoothstep(0.,.3,t),1.-tubed);
}`;
const PIECES_FS = `#extension GL_OES_standard_derivatives : enable
precision highp float; varying vec3 pos, tint; varying vec4 edge; varying float alpha, glow, tubed, lift, land;
uniform vec3 eye, lamp, sun; uniform float power;
void main(){
  vec3 V=normalize(eye-pos), N=normalize(cross(dFdx(pos),dFdy(pos))); if(dot(N,V)<0.) N=-N;
  float key=max(0.,dot(N,normalize(sun))), side=max(0.,dot(N,normalize(vec3(.90,.18,.10))));
  vec3 L=lamp-pos; float d=length(L), near=max(0.,dot(N,L/d)*.75+.25)/(1.+d*d*.16), rim=pow(1.-abs(dot(N,V)),2.5);
  vec3 stone=vec3(.060,.055,.064)+vec3(.98,.90,.84)*pow(key,1.6)*.62+vec3(1.,.33,.12)*(side*.62+rim*.22)+vec3(1.,.50,.22)*near*power*1.25;
  vec3 e=edge.xyz/max(fwidth(edge.xyz),vec3(1e-5)); float line=(1.-smoothstep(0.,1.,min(e.x,min(e.y,e.z))))*edge.w;
  stone*=1.-.45*land; stone+=line*(vec3(1.,.62,.38)*(.03+.12*near*power)+stone*.30);
  stone=mix(stone,vec3(1.,.80,.56)*1.12,glow);
  vec3 flake=.30+.95*vec3(key+side*.5); vec3 col=mix(stone*tint,tint*flake,tubed)*lift;
  gl_FragColor=vec4(col*alpha,alpha);
}`;
const LINES_VS = `
attribute vec4 pos; attribute vec4 meta; attribute vec3 tint; // pos: year at this point, slot, side, along 0..1 ; meta: first year, size, seed, node flag
uniform mat4 vp; uniform float time, now, scale, px, squash, fade, pick; varying vec3 col; varying float a;
void main(){
  float k=pos.w; float ease=k*k*(3.-2.*k);
  vec3 p=vec3((pos.x-30.)*scale, pos.y*ease*squash, sin(k*3.1416)*pos.z*squash);
  vec4 cp=vp*vec4(p,1.); gl_Position=cp;
  float shown=smoothstep(0.,3.,now-pos.x);
  float pulse=exp(-pow((fract(k*.9-time*.16+meta.z)-.5)*11.,2.));
  float me=step(abs(pick-meta.x),.1);
  gl_PointSize=clamp(meta.y*px*(1.+me*.5)*(18./cp.w)*(1.+pulse*.5*(1.-meta.w)),1.*px,40.*px);
  col=mix(tint,vec3(1.),meta.w*.35+me*.3); a=shown*fade*(meta.w>.5?1.:(.42+pulse*.9+me*.6));
}`;
const CORE_VS = `
attribute float n; uniform mat4 vp; uniform float time, px, core, cy, cz; varying vec3 col; varying float a;
void main(){ vec4 cp=vp*vec4(0.,cy,cz,1.); gl_Position=cp+n*0.;
  float b=1.+.06*sin(time*1.7);
  gl_PointSize=clamp((n<.5?34.:n<1.5?120.:300.)*b*core*px*(16./cp.w),2.,500.);
  col=n<.5?vec3(1.,.98,.94):n<1.5?vec3(1.,.62,.40):vec3(.99,.37,.17); a=(n<.5?1.3:n<1.5?.5:.2)*min(1.,core*1.4); }`;
const CORE = [.66, .62, .66, .55, .50, .60, .58, .80]; // brightness of the light in each scene
const FS = `precision mediump float; varying vec3 col; varying float a;
void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard;
  float g=exp(-d*d*5.)*(1.-d*d); gl_FragColor=vec4(col*g*a,1.); }`;

const BACK_VS = `attribute vec2 q; varying vec2 v; void main(){ v=q; gl_Position=vec4(q,0.,1.); }`;
const BACK_FS = `precision mediump float; varying vec2 v; uniform float cx, cyy, ratio, power, size;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 d=(v-vec2(cx,cyy))*vec2(ratio,1.); float r=length(d)/size;
  vec3 c=vec3(.047,.047,.058)+power*(vec3(.30,.105,.035)*exp(-r*r*2.6)+vec3(.10,.03,.012)*exp(-r*1.5));
  gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1.); }`;

export function initStage({ root, texts, manuscripts, tradColor, onOpen, label }) {
  const canvas = root.querySelector('canvas'), sticky = root.querySelector('.sticky');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;

  const program = (vs, attrs, fs = FS) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u, attrs: attrs.map(([n, size]) => [gl.getAttribLocation(p, n), size]) };
  };
  const buffers = (prog, arrays) => ({ prog, bufs: arrays.map(d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }) });
  const draw = (m, n, kind = gl.POINTS) => { m.bufs.forEach((b, i) => { const [loc, size] = m.prog.attrs[i]; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); }); gl.drawArrays(kind, 0, n); };

  /* pieces, one for each copy */
  const KINDS = ['papyri', 'majuscules', 'minuscules', 'lectionaries'];
  const bins = manuscripts.map(m => ({ ...m, count: KINDS.reduce((s, k) => s + m[k], 0) }));
  const N = bins.reduce((s, b) => s + b.count, 0);
  const density = y => { let d = 0, w = 0; for (let o = -60; o <= 60; o += 15) { const k = Math.exp(-(o * o) / 2400); w += k; for (const b of bins) if (y + o >= b.start && y + o < b.end) d += k * b.count / (b.end - b.start); } return d / w; };
  const radius = []; for (let y = 0; y <= 1700; y += 10) radius.push(Math.sqrt(density(y)) * 1.12 + .05);
  const made = {}, shapes = ORDER.flatMap(s => made[s] ||= pieces(s, N)), seed = new Float32Array(N * 12), info = new Float32Array(N * 12);
  const order = Array.from({ length: N }, (_, n) => n); for (let n = N - 1; n > 0; n--) { const j = Math.floor(R() * (n + 1)); [order[n], order[j]] = [order[j], order[n]]; }
  let i = 0;
  for (const b of bins) KINDS.forEach((k, ki) => { for (let c = 0; c < b[k]; c++, i++) {
    const y = b.start + Math.random() * (b.end - b.start), sd = [R(), R(), R(), R()], ra = radius[Math.round(y / 10)] * Math.sqrt(R());
    for (let j = 0; j < 3; j++) { const o = (order[i] * 3 + j) * 4; seed.set(sd, o); info.set([y, ki, ra, j], o); }
  } });
  const parts = buffers(program(PIECES_VS, [['cenA', 4], ['offA', 4], ['cenB', 4], ['offB', 4], ['seed', 4], ['info', 4]], PIECES_FS), [...shapes, seed, info]);
  const shapeBufs = parts.bufs.slice(0, ORDER.length * 2), rest = parts.bufs.slice(ORDER.length * 2);

  /* lines, one for each text */
  const sorted = [...texts].sort((a, b) => a.date_start - b.date_start || a.date_end - b.date_end);
  const lastYear = Math.max(...sorted.map(s => s.date_end));
  const P = [], M = [], C = [];
  const wide0 = innerWidth > innerHeight;
  const nodes = sorted.map((s, n) => {
    const slot = mix(wide0 ? 7.6 : 5.6, wide0 ? -5.8 : -6.4, sorted.length > 1 ? n / (sorted.length - 1) : .5), side = Math.sin(n * 2.4) * 3, col = tradColor(s);
    const add = (y, k, size, node) => { P.push(y, slot, side, k); M.push(s.date_start + n * .001, size, (n * .37) % 1, node); C.push(...col); };
    const start = Math.max(T0 + 1, s.date_start), steps = 150;
    for (let j = 1; j < steps; j++) add(T0 + (start - T0) * j / steps, j / steps, 6, 0);
    const width = Math.max(0, s.date_end - start), dots = Math.max(1, Math.round(width * 2));
    for (let j = 0; j <= dots; j++) add(start + width * j / dots, 1, j === 0 || j === dots ? 18 : 11, 1);
    return { s, slot, id: s.date_start + n * .001 };
  });
  const lines = buffers(program(LINES_VS, [['pos', 4], ['meta', 4], ['tint', 3]]), [new Float32Array(P), new Float32Array(M), new Float32Array(C)]);
  const back = buffers(program(BACK_VS, [['q', 2]], BACK_FS), [new Float32Array([-1, -1, 3, -1, -1, 3])]);
  const core = buffers(program(CORE_VS, [['n', 1]]), [new Float32Array([2, 1, 0])]);

  /* labels */
  const layer = root.querySelector('.labels'), axis = root.querySelector('.years'), tip = root.querySelector('.tip'), year = root.querySelector('.year'), pause = root.querySelector('.motion');
  let pick = -1, hover = null;
  for (const n of nodes) {
    n.el = label(n.s, () => onOpen(n.s.id)); layer.append(n.el);
    n.el.addEventListener('pointerenter', () => pick = n.id); n.el.addEventListener('pointerleave', () => pick = -1);
  }
  const ticks = [200, 400, 600, 800, 1000, 1200, 1400, 1600].map(y => { const e = document.createElement('span'); e.textContent = `AD ${y}`; axis.append(e); return { y, e }; });
  const steps = [...root.querySelectorAll('.step, [data-shape]')]; // each one starts a new shape

  /* size */
  let w, h, dpr, aspect, wide, quality = 1, slow = 0;
  function size() {
    w = canvas.clientWidth; h = canvas.clientHeight; aspect = w / h; wide = aspect > 1;
    dpr = Math.min(devicePixelRatio || 1, 2) * quality; if (w * h * dpr * dpr > 5e6) dpr = Math.sqrt(5e6 / (w * h));
    canvas.width = w * dpr; canvas.height = h * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    const room = Math.floor(h * (wide ? .72 : .56) / (wide ? 25 : 27)), every = Math.max(1, Math.ceil(nodes.length / room));
    nodes.forEach((n, k) => n.show = every === 1 || n.s.featured || k % every === 0);
  }
  new ResizeObserver(size).observe(canvas); size();

  const FOV = .785;
  const span = d => 2 * d * Math.tan(FOV / 2);
  function shots() {
    const D = 24, view = span(D) * aspect, left = wide ? .42 : .06, cx = view * (.5 - left);
    const L = wide ? 26 : 11.5, D4 = Math.max(wide ? 17 : 20, L * 1.2 / (span(1) * aspect));
    const figD = wide ? 15.5 : Math.max(18.5, 7.4 / (span(1) * aspect));
    const aim = wide ? -Math.min(4.2, aspect * 2.3) : 0, up = figD * .11 - .3;
    return {
      scaleA: view * (wide ? .40 : .62) / (lastYear - T0), scaleB: L / 1570,
      cam: [
        ...ORDER.map(() => [[0, wide ? 1.1 : 1.8, figD], [aim, wide ? -.35 : up, 0]]),   // the shape stays in one place
        [[cx, wide ? 1.5 : 2.6, D], [cx, wide ? 1.5 : 2.6, 0]],
        [[1310 * L / 1570, .35, .5], [0, 0, 0]],
        [[L * .5 - (wide ? 1.5 : 0), 3.5, D4], [L * .5 - (wide ? 1.5 : 0), wide ? .6 : 1.6, 0]],
      ],
    };
  }

  let p = null, mx = 0, my = 0, tx = 0, ty = 0, running = false, paused = false, clock = 0, last = 0, born = null, still = false;
  const still_ = matchMedia('(prefers-reduced-motion: reduce)');
  root.addEventListener('pointermove', e => { const r = sticky.getBoundingClientRect(); tx = (e.clientX - r.left) / w - .5; ty = (e.clientY - r.top) / h - .5; hover = [e.clientX - r.left, e.clientY - r.top]; });
  root.addEventListener('pointerdown', e => { const r = sticky.getBoundingClientRect(); hover = [e.clientX - r.left, e.clientY - r.top]; });
  root.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') { tx = ty = 0; return; } hover = null; tx = ty = 0; });
  // The shape is locked while the text of one step goes past, and it changes in the empty space between two steps
  const FROM = 1.5, OVER = 1.25;
  const target = () => { let v = 0; for (let j = 1; j < steps.length; j++) { const y = steps[j].getBoundingClientRect().top; if (y > h * FROM) break; v = j - 1 + Math.min(1, (h * FROM - y) / (h * OVER)); } return still ? Math.round(v) : v; };

  function frame(ms) {
    if (!running) return;
    const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
    // lower the resolution, then the glow, on a device that cannot keep up
    slow = slow * .96 + (dt > .026 ? .04 : 0); if (slow > .6 && quality > .5) { quality *= .72; slow = 0; size(); }
    if (!paused && !still) clock += dt;
    if (born === null) born = clock;
    const goal = target(), was = p;
    // a fast scroll still shows the change, because the shape has a top speed
    if (p === null || still) p = goal; else { const far = Math.abs(goal - p), top = Math.max(1.1, far * 1.6) * dt; p += Math.max(-top, Math.min(top, (goal - p) * (1 - Math.exp(-dt * 7)))); }
    if (still && was !== null && was !== p) canvas.animate([{ opacity: 0 }, { opacity: 1 }], 600);
    if (Math.abs(goal - p) < .0005) p = goal;
    mx += (tx - mx) * .05; my += (ty - my) * .05;

    const { cam, scaleA, scaleB } = shots(), q = p - (LAST - 4); // q counts from the tomb = 4, writing = 5, copies = 6 and 7
    const k = Math.min(LAST + 2, Math.floor(p)), e = sm(.16, .84, p - k), A = cam[k], B = cam[k + 1];
    const eye = A[0].map((v, j) => mix(v, B[0][j], e)), at = A[1].map((v, j) => mix(v, B[1][j], e));
    // while the shape changes, it comes to the middle and the camera goes part of the way around it
    if (k < LAST && !still) { const f = Math.sin(Math.PI * sm(0, 1, p - k)), turn = f * (k % 2 ? -.42 : .42), d = eye[2] * (1 + f * (wide ? .10 : .04)); at[0] *= 1 - f * (steps[k + 1].matches('.step') ? .8 : 0); eye[0] = Math.sin(turn) * d; eye[2] = Math.cos(turn) * d; eye[1] += f * 1.1; }
    const loose = 1 - sm(4.2, 5, q), sway = still ? 0 : Math.sin(clock * .25) * 1.7 * loose;
    eye[0] += sway + mx * (3 * loose + .8); eye[1] -= my * (1.6 * loose + .5);
    const vp = mul(perspective(FOV, aspect, .05, 200), lookAt(eye, at));
    const form = still ? 1 : sm(0, 1, (clock - born - .2) / 4), gather = sm(4.12, 4.7, q), flow = sm(5.12, 6.02, q), morph = k < LAST ? sm(0, 1, p - k) : 0;
    const zoom = sm(5.08, 5.8, q), scale = Math.exp(mix(Math.log(scaleA), Math.log(scaleB), zoom));
    const now = q < 5.05 ? mix(T0, lastYear + 4, sm(4.5, 5.02, q)) : lastYear + 4;

    /* touch or hover on the stream counts the copies in that period */
    let hit = null;
    if (hover && q > 6.7) { const x = eye[0] + (hover[0] / w - .5) * span(Math.hypot(eye[2], eye[1] - at[1])) * aspect, y = T0 + x / scale; hit = hover[1] > h * .36 && bins.find(b => y >= b.start && y < b.end && b.end - b.start === 100) || null;  }

    const s = Math.min(LAST, k), n = Math.min(LAST, s + 1), lamp = LAMP[s].map((v, j) => mix(v, LAMP[n][j], morph));
    const bright = mix(CORE[s] * (k ? 1 : form), CORE[n], morph), halo = [lamp[1] * (1 - gather), Math.min(0, lamp[2]) * (1 - gather)];
    gl.disable(gl.BLEND); gl.useProgram(back.prog.p);
    { const c = [0, 1, 3].map(r => vp[4 + r] * halo[0] + vp[8 + r] * halo[1] + vp[12 + r]), u = back.prog.u;
      gl.uniform1f(u.cx, c[0] / c[2]); gl.uniform1f(u.cyy, c[1] / c[2]); gl.uniform1f(u.ratio, aspect); gl.uniform1f(u.size, mix(wide ? 1.15 : .8, .5, sm(4.6, 5, q))); gl.uniform1f(u.power, mix(bright * 1.15, .22, gather) * (1 - sm(5.6, 6.2, q) * .6)); }
    draw(back, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const set = (m, vals) => { gl.useProgram(m.prog.p); gl.uniformMatrix4fv(m.prog.u.vp, false, vp); for (const [n, v] of Object.entries(vals)) if (m.prog.u[n]) gl.uniform1f(m.prog.u[n], v); };
if (gather < 1 || flow > 0) {
      parts.bufs = [...shapeBufs.slice(s * 2, s * 2 + 2), ...shapeBufs.slice(n * 2, n * 2 + 2), ...rest];
      set(parts, { time: clock, form, morph, water: ORDER[s] === 'water' ? 1 - sm(0, .4, morph) : ORDER[n] === 'water' ? sm(.6, 1, morph) : 0, gather, flow, scale, power: bright, hiOn: hit ? 1 : 0, hiA: hit ? hit.start : 0, hiB: hit ? hit.end : 0 });
      gl.uniform3f(parts.prog.u.eye, ...eye); gl.uniform3f(parts.prog.u.lamp, ...lamp);
      gl.uniform3f(parts.prog.u.sun, -.55 + mx * 2.6, .62 - my * 1.6, .62);   // the light follows the pointer
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); draw(parts, N * 3, gl.TRIANGLES); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE);
    }
    if (q > 4.4) { set(lines, { time: clock, now, scale, px: dpr, squash: mix(1, .06, zoom), fade: 1 - sm(5.2, 5.75, q), pick }); draw(lines, P.length / 4); }
    set(core, { time: clock, px: dpr, cy: 0, cz: 0, core: mix(0, mix(1, .34, sm(4.7, 5.1, q)), gather) }); draw(core, 3);

    // on a narrow screen the text goes over the shape, so the shape gets darker there
    if (!wide) { const j = Math.round(p), text = steps[j].closest('.step'), r = text.getBoundingClientRect(), deep = steps[j].matches('.turn') ? sm(.55, 1, steps[j].getBoundingClientRect().top / h) * .9 : text.classList.contains('event') ? sm(.15, .75, -r.top / h) * sm(.2, .7, r.bottom / h) : 0; canvas.style.opacity = 1 - .72 * deep; pause.style.opacity = 1 - deep; pause.inert = deep > .5; } else { canvas.style.opacity = pause.style.opacity = 1; pause.inert = false; }
    const project = (x, y, z) => { const c = [0, 1, 3].map(r => vp[r] * x + vp[4 + r] * y + vp[8 + r] * z + vp[12 + r]); return [(c[0] / c[2] + 1) / 2 * w, (1 - c[1] / c[2]) / 2 * h]; };
    const showL = sm(4.7, 4.9, q) * (1 - sm(5.1, 5.3, q)); layer.style.visibility = showL > .02 ? 'visible' : 'hidden';
    if (showL > .02) for (const n of nodes) {
      const on = n.show && now >= n.s.date_start, flip = n.s.date_end > T0 + (lastYear - T0) * (wide ? .72 : .55);
      const [x, y] = project(((flip ? Math.max(T0 + 1, n.s.date_start) : n.s.date_end) - T0) * scale, n.slot, 0);
      n.el.style.opacity = on ? showL : 0; n.el.style.pointerEvents = on && showL > .5 ? 'auto' : 'none';
      n.el.style.transform = `translate(${x + (flip ? -12 : 12)}px,${y}px) translate(${flip ? '-100%' : '0'},-50%)`;
    }
    const showA = sm(6.6, 6.9, q); axis.style.visibility = showA > .02 ? 'visible' : 'hidden';
    if (showA > .02) { const base = project(0, -4.6, 0)[1]; for (const t of ticks) { const [x] = project((t.y - T0) * scale, -4.6, 0); t.e.style.opacity = (!wide && t.y % 400) ? 0 : showA; t.e.style.transform = `translate(${x}px,${Math.min(base, h - 40)}px) translateX(-50%)`; } }
    tip.hidden = !hit;
    if (hit) { const lab = `${hit.century} century`; if (tip.dataset.c !== hit.century) { tip.dataset.c = hit.century; tip.replaceChildren(Object.assign(document.createElement('strong'), { textContent: hit.count.toLocaleString('en-US') }), ` ${hit.count === 1 ? 'copy' : 'copies'}`, document.createElement('br'), lab); } const tw = tip.offsetWidth; tip.style.transform = `translate(${Math.max(8, Math.min(w - tw - 8, hover[0] - tw / 2))}px,${Math.max(h * .3, hover[1] - 96)}px)`; }
    const yv = q < 5.1 ? now : T0 + 1570 * sm(0, 1, Math.min(1, flow)); year.style.opacity = sm(4.5, 4.6, q) * (1 - sm(5.75, 5.95, q)); year.lastElementChild.textContent = Math.round(Math.min(1600, yv));
    requestAnimationFrame(frame);
  }
  const run = on => { if (on && !running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; };
  let seen = true;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; run(seen); }).observe(root);
  document.addEventListener('visibilitychange', () => run(!document.hidden && seen));
  const reduce = () => { still = still_.matches; size(); };
  still_.addEventListener('change', reduce); reduce(); root.classList.add('live');
  canvas.addEventListener('webglcontextlost', () => { running = false; root.classList.remove('live'); root.classList.add('flat'); });
  return { toggle: () => (paused = !paused), total: N };
}
