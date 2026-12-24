// The opening scene. Plain WebGL, no library.
// Every light is one row entry from data/manuscripts.json: one handwritten Greek
// copy of New Testament text. Every line is one text from data/sources.json.
// Scroll position drives everything, so the reader controls the time.

const T0 = 30;              // start of the time axis (AD 30)
const HEIGHT = 9;           // height of the figure in scene units
const CHEST = 0.27;         // the point of the figure that sits at the origin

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

/* ---------- the figure: a robed outline with an empty face ---------- */
function figurePoints(count) {
  const W = 200, H = 220, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const X = x => W / 2 + x * H, Y = y => 6 + y * (H - 12);
  const half = s => {
    g.bezierCurveTo(X(s * .044), Y(-.002), X(s * .070), Y(.030), X(s * .072), Y(.078));
    g.bezierCurveTo(X(s * .073), Y(.120), X(s * .088), Y(.146), X(s * .124), Y(.170));
    g.bezierCurveTo(X(s * .165), Y(.198), X(s * .182), Y(.270), X(s * .232), Y(.392));
    g.bezierCurveTo(X(s * .262), Y(.450), X(s * .292), Y(.478), X(s * .286), Y(.496));
    g.bezierCurveTo(X(s * .270), Y(.512), X(s * .252), Y(.500), X(s * .240), Y(.500));
    g.bezierCurveTo(X(s * .238), Y(.580), X(s * .212), Y(.640), X(s * .176), Y(.655));
    g.bezierCurveTo(X(s * .160), Y(.600), X(s * .148), Y(.560), X(s * .138), Y(.520));
    g.bezierCurveTo(X(s * .136), Y(.700), X(s * .150), Y(.860), X(s * .186), Y(.992));
    g.quadraticCurveTo(X(s * .09), Y(1.012), X(0), Y(1));
  };
  g.fillStyle = '#fff';
  for (const s of [1, -1]) { g.beginPath(); g.moveTo(X(0), Y(0)); half(s); g.lineTo(X(0), Y(0)); g.fill(); }
  g.fillRect(X(0) - 1, Y(0), 2, Y(1) - Y(0));
  const body = g.getImageData(0, 0, W, H).data;

  // folds of the robe, used only as density
  g.clearRect(0, 0, W, H); g.strokeStyle = '#fff'; g.lineWidth = 1.6;
  const fold = (...p) => { g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.bezierCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5]), X(p[6]), Y(p[7])); g.stroke(); };
  fold(-.095, .155, -.03, .28, .06, .36, .128, .47);
  fold(-.075, .150, -.01, .25, .07, .31, .135, .38);
  fold(-.115, .175, -.07, .36, .01, .48, .125, .60);
  fold(-.125, .200, -.10, .42, -.04, .58, .10, .74);
  fold(.080, .150, .05, .20, .025, .22, .005, .235);
  for (const x of [-.10, -.055, -.012, .035, .085]) fold(x, .62 + x * .9, x * 1.02, .74, x * 1.25, .86, x * 1.6, .99);
  for (const s of [1, -1]) { fold(s * .15, .24, s * .17, .36, s * .20, .46, s * .20, .62); fold(s * .165, .25, s * .20, .37, s * .225, .44, s * .235, .54); fold(s * .135, .25, s * .145, .36, s * .16, .48, s * .175, .63); }
  const folds = g.getImageData(0, 0, W, H).data;

  const inside = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) inside[i] = body[i * 4 + 3] > 100 ? 1e3 : 0;
  // distance to the edge, two passes
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : inside[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside[y * W + x]) inside[y * W + x] = Math.min(inside[y * W + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4);
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) if (inside[y * W + x]) inside[y * W + x] = Math.min(inside[y * W + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);

  const cum = [], idx = []; let total = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = inside[i]; if (!d) continue;
    const fx = (x - W / 2) / H, fy = (y - 6) / (H - 12);
    const face = ((fx / .040) ** 2 + ((fy - .080) / .054) ** 2);
    let w = d < 2.2 ? 1 : folds[i * 4 + 3] > 90 ? .55 : .05;
    if (face < 1) w = 0; else if (face < 1.5) w = .85;    // the face stays empty
    if (!w) continue;
    total += w; cum.push(total); idx.push(i);
  }
  const out = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    const r = Math.random() * total; let a = 0, b = cum.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (cum[m] < r) a = m + 1; else b = m; }
    const i = idx[a], x = i % W + Math.random(), y = (i / W | 0) + Math.random();
    out[n * 3] = (x - W / 2) / H * HEIGHT;
    out[n * 3 + 1] = (CHEST - (y - 6) / (H - 12)) * HEIGHT;
    out[n * 3 + 2] = Math.sqrt(Math.min(inside[i], 16)) * .15 * (Math.random() < .72 ? 1 : -1);
  }
  return out;
}

/* ---------- the other shapes, one for each moment ---------- */
const R = Math.random, spread = s => (R() + R() + R() - 1.5) * s;
const SHAPES = {
  star() {
    if (R() < .16) { const a = R() * 6.283, r = 2 + R() * 7; return [Math.cos(a) * r, Math.sin(a) * r * .8, spread(5)]; }
    const k = R() * 8 | 0, main = k % 2 === 0, len = main ? (k === 6 ? 7.2 : 4.4) : 1.9, u = Math.pow(R(), 1.7), a = k * Math.PI / 4, side = spread(.34) * Math.pow(1 - u, 1.5) + spread(.03);
    return [Math.cos(a) * u * len - Math.sin(a) * side, Math.sin(a) * u * len + Math.cos(a) * side, spread(.5) * (1 - u)];
  },
  water() {
    if (R() < .1) return [spread(.7), -2.6 + Math.pow(R(), 1.4) * 9, spread(.7)];
    const ring = R() < .72, r = ring ? (1 + (R() * 11 | 0)) * .82 + spread(.13) : Math.sqrt(R()) * 9.4, a = R() * 6.283;
    return [Math.cos(a) * r, -2.6, Math.sin(a) * r];
  },
  cross() {
    if (R() < .3) { const x = spread(9), z = spread(6); return [x, -5.2 + 1.5 * Math.exp(-(x * x + z * z) / 12) - R() * .12, z]; }
    const up = R() < .66, q = .27, side = (R() * 4) | 0, u = (R() * 2 - 1) * q, v = side % 2 ? q : -q, [a, b] = side < 2 ? [u, v] : [v, u];
    return up ? [a, -4 + R() * 8.2, b] : [(R() * 2 - 1) * 2.7, 1.9 + a, b];
  },
  tomb() {
    const c = R(), ground = -1.6, hill = x => ground + 6 * Math.exp(-((x / 5.6) ** 2));
    if (c < .13) { // the arched doorway
      const u = R() * 7.2, j = spread(.09);
      if (u < 4) return [(u < 2 ? -1.05 : 1.05) + j, ground + (u % 2) * .8, spread(.25)];
      const a = (u - 4) / 3.2 * Math.PI; return [Math.cos(a) * (1.05 + j), Math.sin(a) * (1.05 + j), spread(.25)];
    }
    if (c < .29) { // the round stone, rolled to the side
      const ring = R(), r = ring < .5 ? 1.5 + spread(.06) : ring < .68 ? 1.05 + spread(.05) : Math.sqrt(R()) * 1.5, a = R() * 6.283;
      return [3.1 + Math.cos(a) * r, ground + 1.5 + Math.sin(a) * r, 1.1 + (R() < .5 ? .25 : -.25)];
    }
    if (c < .47) { const z = Math.pow(R(), .8) * 8, w = 1 + z * .34; return [(R() * 2 - 1) * w, ground - .05 - z * .1, z]; } // light on the path
    if (c < .58) { const x = spread(16); return [x, ground - R() * .9, R() * 5 - 1]; }
    for (;;) {
      const x = spread(15), top = hill(x), y = R() < .42 ? top - Math.abs(spread(.12)) : ground + (top - ground) * R();
      if (Math.abs(x) < 1.2 && y < 1.2 && (y < 0 || x * x + y * y < 1.4)) continue;
      return [x, y, -.3 - Math.abs(x) * .16 + spread(.4)];
    }
  },
};
function shapePoints(name, count) { const o = new Float32Array(count * 3); for (let n = 0; n < count; n++) o.set(SHAPES[name](), n * 3); return o; }

/* ---------- shaders ---------- */
const LIGHTS_VS = `
attribute vec3 fig, next; attribute vec4 seed; attribute vec4 info; // info: year, kind, tube radius, disc flag
uniform mat4 vp; uniform float time, form, gather, morph, figA, water, flow, scale, px, hiA, hiB, hiOn, squash, bloom;
varying vec3 col; varying float a;
void main(){
  float year=info.x, kind=info.y;
  // galaxy: distance from the centre is time
  float r=1.3+(year-30.)*.0078, ang=seed.x*6.2832+time*.35/(.6+r*.35);
  vec3 disc=vec3(cos(ang)*r, sin(r*1.5-time*.8)*.10+(seed.y-.5)*.14, sin(ang)*r);
  vec3 floorp=disc+vec3(0.,-6.75,0.);
  vec3 f=fig+vec3(sin(time*.7+seed.x*40.),cos(time*.6+seed.y*40.),sin(time*.5+seed.z*40.))*.022;
  vec3 here=mix(f,floorp,info.w*figA);
  float m=smoothstep(seed.y*.4,seed.y*.4+.6,morph);
  here=mix(here,next+vec3(sin(time*.7+seed.x*40.),cos(time*.6+seed.y*40.),0.)*.022,m);
  here+=(seed.xyz-.5)*sin(m*3.1416)*vec3(6.,5.,6.);
  here.y+=water*sin(length(here.xz)*1.9-time*2.)*.2*step(here.y,-2.);
  float t=smoothstep(seed.w*.45,seed.w*.45+.55,form);
  vec3 start=vec3(disc.x*1.25,disc.y*6.+(seed.z-.5)*5.,disc.z*1.25);
  vec3 home=mix(start,here,t);
  // gather into one light
  float g=smoothstep(seed.y*.4,seed.y*.4+.6,gather);
  float sw=g*2.5; mat2 rot=mat2(cos(sw),-sin(sw),sin(sw),cos(sw));
  home.xz=rot*home.xz; home*=1.-g;
  // flow out along the time axis, earliest copies first
  float yt=clamp((year-30.)/1570.,0.,1.);
  float s=smoothstep(yt*.6+seed.w*.08,yt*.6+.32+seed.w*.08,flow);
  float ta=seed.x*6.2832+time*(.05+.05*seed.z);
  vec3 tube=vec3((year-30.)*scale*s, cos(ta)*info.z*squash*s, sin(ta)*info.z*squash*s);
  vec3 p=mix(home,tube,step(.001,flow)*step(.999,gather));
  vec4 cp=vp*vec4(p,1.); gl_Position=cp;
  float far=cp.w;
  float base=(kind<.5?7.5:kind<1.5?5.6:4.3)*mix(1.,5.,bloom);
  float hi=hiOn*step(hiA,year)*step(year,hiB);
  gl_PointSize=clamp(base*px*(1.+hi*.9)*(16./far),2.,mix(30.,70.,bloom)*px);
  col=kind<.5?vec3(1.,.97,.92):kind<1.5?vec3(1.,.74,.60):kind<2.5?vec3(1.,.40,.18):vec3(.80,.24,.10);
  col=mix(col,vec3(1.,.92,.84),hi*.75);
  float tw=.72+.28*sin(time*1.6+seed.x*60.);
  a=max((1.-g)*mix(.30+.6*t,.42+.4*(1.-figA),info.w), s*step(.999,gather))*tw*smoothstep(.15,1.1,far);
  a*=mix(1.,.35+hi*1.4,hiOn)*mix(1.7,.11,bloom);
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
attribute float n; uniform mat4 vp; uniform float time, px, core; varying vec3 col; varying float a;
void main(){ vec4 cp=vp*vec4(0.,0.,0.,1.); gl_Position=cp+n*0.;
  float b=1.+.06*sin(time*1.7);
  gl_PointSize=clamp((n<.5?34.:n<1.5?120.:300.)*b*core*px*(16./cp.w),2.,500.);
  col=n<.5?vec3(1.,.98,.94):n<1.5?vec3(1.,.62,.40):vec3(.99,.37,.17); a=(n<.5?1.3:n<1.5?.5:.2)*min(1.,core*1.4); }`;
const CORE = [.12, .55, .16, .12, .62, 0, 0, 0]; // brightness of the centre in each shape
const FS = `precision mediump float; varying vec3 col; varying float a;
void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard;
  float g=exp(-d*d*5.)*(1.-d*d); gl_FragColor=vec4(col*g*a,1.); }`;

export function initStage({ root, texts, manuscripts, tradColor, onOpen, label }) {
  const canvas = root.querySelector('canvas'), sticky = root.querySelector('.sticky');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const program = (vs, attrs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, FS]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u, attrs: attrs.map(([n, size]) => [gl.getAttribLocation(p, n), size]) };
  };
  const buffers = (prog, arrays) => ({ prog, bufs: arrays.map(d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }) });
  const draw = (m, n) => { m.bufs.forEach((b, i) => { const [loc, size] = m.prog.attrs[i]; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); }); gl.drawArrays(gl.POINTS, 0, n); };

  /* lights */
  const KINDS = ['papyri', 'majuscules', 'minuscules', 'lectionaries'];
  const bins = manuscripts.map(m => ({ ...m, count: KINDS.reduce((s, k) => s + m[k], 0) }));
  const N = bins.reduce((s, b) => s + b.count, 0);
  const density = y => { let d = 0, w = 0; for (let o = -60; o <= 60; o += 15) { const k = Math.exp(-(o * o) / 2400); w += k; for (const b of bins) if (y + o >= b.start && y + o < b.end) d += k * b.count / (b.end - b.start); } return d / w; };
  const radius = []; for (let y = 0; y <= 1700; y += 10) radius.push(Math.sqrt(density(y)) * 1.12 + .05);
  const shapes = [figurePoints(N), ...['star', 'water', 'cross', 'tomb'].map(s => shapePoints(s, N))], seed = new Float32Array(N * 4), info = new Float32Array(N * 4);
  let i = 0;
  for (const b of bins) KINDS.forEach((k, ki) => { for (let c = 0; c < b[k]; c++, i++) {
    const y = b.start + Math.random() * (b.end - b.start);
    seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    info.set([y, ki, radius[Math.round(y / 10)] * Math.sqrt(Math.random()), Math.random() < .3 ? 1 : 0], i * 4);
  } });
  const lights = buffers(program(LIGHTS_VS, [['fig', 3], ['next', 3], ['seed', 4], ['info', 4]]), [...shapes, seed, info]);
  const shapeBufs = lights.bufs.slice(0, 5), rest = lights.bufs.slice(5);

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
  const core = buffers(program(CORE_VS, [['n', 1]]), [new Float32Array([2, 1, 0])]);

  /* labels */
  const layer = root.querySelector('.labels'), axis = root.querySelector('.years'), tip = root.querySelector('.tip'), year = root.querySelector('.year');
  let pick = -1, hover = null;
  for (const n of nodes) {
    n.el = label(n.s, () => onOpen(n.s.id)); layer.append(n.el);
    n.el.addEventListener('pointerenter', () => pick = n.id); n.el.addEventListener('pointerleave', () => pick = -1);
  }
  const ticks = [200, 400, 600, 800, 1000, 1200, 1400, 1600].map(y => { const e = document.createElement('span'); e.textContent = `AD ${y}`; axis.append(e); return { y, e }; });
  const steps = [...root.querySelectorAll('.step')];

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
    const aim = wide ? -Math.min(4.2, aspect * 2.3) : 0, up = figD * .155 - .6;
    return {
      scaleA: view * (wide ? .40 : .62) / (lastYear - T0), scaleB: L / 1570,
      cam: [
        [[0, wide ? -.4 : 1, figD], [wide ? -Math.min(4.2, aspect * 2.3) : 0, wide ? -2.2 : figD * .055 - 1.9, 0]],
        [[0, wide ? 0 : 1, figD], [aim, wide ? -.6 : up, 0]],
        [[0, wide ? 3.6 : 6, figD * .95], [aim, wide ? -1 : up, 0]],
        [[wide ? 2.5 : 2, -2, figD], [aim, wide ? -.4 : up, 0]],
        [[wide ? -1 : .9, .8, figD * 1.22], [wide ? aim * 1.05 : .9, wide ? -.2 : up + .8, 0]],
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
  const target = () => { const r = root.getBoundingClientRect(); const max = root.offsetHeight - sticky.offsetHeight; return max > 10 ? Math.min(7, Math.max(0, (64 - r.top) / max * 7)) : 0; };

  function frame(ms) {
    if (!running) return;
    const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
    // lower the resolution, then the glow, on a device that cannot keep up
    slow = slow * .96 + (dt > .026 ? .04 : 0); if (slow > .6 && quality > .5) { quality *= .72; slow = 0; size(); }
    if (!paused && !still) clock += dt;
    if (born === null) born = clock;
    const goal = target(); p = p === null || still ? goal : p + (goal - p) * (1 - Math.exp(-dt * 7)); if (Math.abs(goal - p) < .0005) p = goal;
    mx += (tx - mx) * .05; my += (ty - my) * .05;

    const { cam, scaleA, scaleB } = shots();
    const k = Math.min(6, Math.floor(p)), e = sm(.16, .84, p - k), A = cam[k], B = cam[k + 1];
    const eye = A[0].map((v, j) => mix(v, B[0][j], e)), at = A[1].map((v, j) => mix(v, B[1][j], e));
    const loose = 1 - sm(4.2, 5, p), sway = still ? 0 : Math.sin(clock * .22) * 2.6 * loose;
    eye[0] += sway + mx * (3 * loose + .8); eye[1] -= my * (1.6 * loose + .5);
    const vp = mul(perspective(FOV, aspect, .05, 200), lookAt(eye, at));
    const form = still ? 1 : sm(0, 1, (clock - born - .2) / 3.2), gather = sm(4.12, 4.7, p), flow = sm(5.12, 6.02, p), morph = k < 4 ? sm(.2, .8, p - k) : 0;
    const zoom = sm(5.08, 5.8, p), scale = Math.exp(mix(Math.log(scaleA), Math.log(scaleB), zoom));
    const now = p < 5.05 ? mix(T0, lastYear + 4, sm(4.5, 5.02, p)) : lastYear + 4;

    /* touch or hover on the stream counts the copies in that period */
    let hit = null;
    if (hover && p > 6.7) { const x = eye[0] + (hover[0] / w - .5) * span(Math.hypot(eye[2], eye[1] - at[1])) * aspect, y = T0 + x / scale; hit = hover[1] > h * .36 && bins.find(b => y >= b.start && y < b.end && b.end - b.start === 100) || null;  }

    gl.clearColor(.047, .047, .058, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const set = (m, vals) => { gl.useProgram(m.prog.p); gl.uniformMatrix4fv(m.prog.u.vp, false, vp); for (const [n, v] of Object.entries(vals)) if (m.prog.u[n]) gl.uniform1f(m.prog.u[n], v); };
    if (gather < 1 || flow > 0) { const s = Math.min(4, k); lights.bufs = [shapeBufs[s], shapeBufs[Math.min(4, s + 1)], ...rest]; set(lights, { time: clock, form, bloom: 0, morph, figA: k === 0 ? 1 : 0, water: k === 1 ? morph : k === 2 ? 1 - morph : 0, gather, flow, scale, px: dpr, squash: 1, hiOn: hit ? 1 : 0, hiA: hit ? hit.start : 0, hiB: hit ? hit.end : 0 }); draw(lights, N); if (quality > .6) { gl.uniform1f(lights.prog.u.bloom, 1); gl.drawArrays(gl.POINTS, 0, N); } }
    if (p > 4.4) { set(lines, { time: clock, now, scale, px: dpr, squash: mix(1, .06, zoom), fade: 1 - sm(5.2, 5.75, p), pick }); draw(lines, P.length / 4); }
    set(core, { time: clock, px: dpr, core: mix(CORE[k] * (k ? 1 : form) * (1 - morph) + CORE[Math.min(4, k + 1)] * morph, mix(1, .34, sm(4.7, 5.1, p)), gather) }); draw(core, 3);

    /* text over the scene */
    steps.forEach((el, j) => { const d = Math.abs(p - j), o = 1 - sm(.18, .42, d); el.style.opacity = o; el.style.transform = `translateY(${(j - p) * 60}px)`; el.firstElementChild.style.pointerEvents = o > .5 ? 'auto' : 'none'; el.inert = o < .05; });
    const project = (x, y, z) => { const c = [0, 1, 3].map(r => vp[r] * x + vp[4 + r] * y + vp[8 + r] * z + vp[12 + r]); return [(c[0] / c[2] + 1) / 2 * w, (1 - c[1] / c[2]) / 2 * h]; };
    const showL = sm(4.7, 4.9, p) * (1 - sm(5.1, 5.3, p)); layer.style.visibility = showL > .02 ? 'visible' : 'hidden';
    if (showL > .02) for (const n of nodes) {
      const on = n.show && now >= n.s.date_start, flip = n.s.date_end > T0 + (lastYear - T0) * (wide ? .72 : .55);
      const [x, y] = project(((flip ? Math.max(T0 + 1, n.s.date_start) : n.s.date_end) - T0) * scale, n.slot, 0);
      n.el.style.opacity = on ? showL : 0; n.el.style.pointerEvents = on && showL > .5 ? 'auto' : 'none';
      n.el.style.transform = `translate(${x + (flip ? -12 : 12)}px,${y}px) translate(${flip ? '-100%' : '0'},-50%)`;
    }
    const showA = sm(6.6, 6.9, p); axis.style.visibility = showA > .02 ? 'visible' : 'hidden';
    if (showA > .02) { const base = project(0, -4.6, 0)[1]; for (const t of ticks) { const [x] = project((t.y - T0) * scale, -4.6, 0); t.e.style.opacity = (!wide && t.y % 400) ? 0 : showA; t.e.style.transform = `translate(${x}px,${Math.min(base, h - 40)}px) translateX(-50%)`; } }
    tip.hidden = !hit;
    if (hit) { const lab = `${hit.century} century`; if (tip.dataset.c !== hit.century) { tip.dataset.c = hit.century; tip.replaceChildren(Object.assign(document.createElement('strong'), { textContent: hit.count.toLocaleString('en-US') }), ` ${hit.count === 1 ? 'copy' : 'copies'}`, document.createElement('br'), lab); } const tw = tip.offsetWidth; tip.style.transform = `translate(${Math.max(8, Math.min(w - tw - 8, hover[0] - tw / 2))}px,${Math.max(h * .3, hover[1] - 96)}px)`; }
    const yv = p < 5.1 ? now : T0 + 1570 * sm(0, 1, Math.min(1, flow)); year.style.opacity = sm(4.5, 4.6, p) * (1 - sm(5.75, 5.95, p)); year.lastElementChild.textContent = Math.round(Math.min(1600, yv));
    requestAnimationFrame(frame);
  }
  const run = on => { if (on && !running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; };
  let seen = true;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; run(seen); }).observe(root);
  document.addEventListener('visibilitychange', () => run(!document.hidden && seen));
  const reduce = () => { still = still_.matches; root.classList.toggle('still', still); size(); };
  still_.addEventListener('change', reduce); reduce(); root.classList.add('live');
  canvas.addEventListener('webglcontextlost', () => { running = false; root.classList.remove('live'); root.classList.add('still'); });
  return { toggle: () => (paused = !paused), total: N };
}
