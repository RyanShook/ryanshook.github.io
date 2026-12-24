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
   Each copy is one short strand of light. A shape is a function that returns the
   path of one strand: u (0 to 1) -> [x, y, z, brightness].                      */
const R = Math.random, spread = s => (R() + R() + R() - 1.5) * s, TAU = Math.PI * 2;
const gauss = (x, w) => Math.exp(-((x / w) ** 2));

// Height, half width and half depth of the robe
const ROBE = [[1.78, .34, .30], [1.52, .68, .38], [1.22, 1.0, .46], [.5, .97, .50], [-.6, .84, .48], [-1.7, .88, .55], [-3.2, 1.05, .70], [-4.8, 1.27, .88], [-6.25, 1.55, 1.1]];
function robe(y) {
  let i = 0; while (i < ROBE.length - 2 && y < ROBE[i + 1][0]) i++;
  const a = ROBE[i], b = ROBE[i + 1], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))), s = t * t * (3 - 2 * t);
  return [mix(a[1], b[1], s), mix(a[2], b[2], s)];
}
const FACE = [0, 2.42, .34];
// Light comes from the face, and a softer light comes from behind
const lit = (x, y, z, nx, nz) => .13 + 1.25 * Math.exp(-Math.hypot(x - FACE[0], y - FACE[1], z - FACE[2]) / 1.45) + .62 * Math.pow(Math.abs(nx), 2.2) * (nz > -.5 ? 1 : .4) + (nz < 0 ? -.08 : 0);
const folds = (a, y) => { const d = Math.min(1, Math.max(0, (1.3 - y) / 6)); return Math.cos(a * 9 + Math.sin(y * .5) * .9) * (.018 + .085 * d) + Math.cos(a * 17 - y * .35) * (.008 + .03 * d); };

const SHAPES = {
  figure() {
    const c = R();
    if (c < .20) { // the ground: rings of light, one ring for each century
      const ring = 1 + (R() * 15 | 0), r = 1.6 + ring * .82 + spread(.05), a0 = R() * TAU, len = (.5 + R() * 1.6) / Math.sqrt(r);
      return u => { const a = a0 + u * len; return [Math.cos(a) * r, -6.35, Math.sin(a) * r, .5 * Math.exp(-r / 8)]; };
    }
    if (c < .33) { // the head covering, open at the front
      const a = Math.PI / 2 + (.62 + R() * (TAU - 1.24)), from = R() * .7, len = .22 + R() * .3;
      return u => { const s = Math.min(1, from + u * len), top = Math.min(1, s / .42), fall = Math.max(0, (s - .42) / .58);
        const r = Math.sin(top * Math.PI / 2), w = mix(.50, .86, fall * fall) + Math.cos(a * 8) * .03 * fall, dz = mix(.52, .46, fall);
        const x = Math.cos(a) * r * w, z = Math.sin(a) * r * dz, y = 2.52 + Math.cos(top * Math.PI / 2) * .66 - fall * 1.28;
        return [x, y, z, .35 + .9 * Math.pow(Math.abs(Math.cos(a)), 2) + (Math.sin(a) > .45 ? .55 : 0)]; };
    }
    if (c < .36) { const a = R() * TAU, r = Math.sqrt(R()) * .8; return u => [Math.cos(a + u) * r * .34, 2.42 + Math.sin(a + u) * r * .46, .3, .75]; } // light in place of a face
    if (c < .56) { // arms and hanging sleeves
      const s = R() < .5 ? 1 : -1, arm = v => { const q = 1 - v; return [s * (q * q * .92 + 2 * q * v * 1.42 + v * v * 2.12), q * q * 1.18 + 2 * q * v * -.62 + v * v * -.72, 2 * q * v * .15 + v * v * 1.15]; };
      const kind = R();
      if (kind < .08) { const [x, y, z] = arm(1.04), a = R() * TAU, r = Math.sqrt(R()) * .15; return u => [x + s * (Math.cos(a) * r + u * .24), y + Math.sin(a) * r * .5 + u * .05, z + u * .22, 1.15]; }
      if (kind < .42) { // along the arm
        const a = R() * TAU, from = R() * .8, len = .15 + R() * .2, rad = .23 + spread(.03);
        return u => { const v = Math.min(1, from + u * len), [x, y, z] = arm(v), n = Math.sin(a); return [x + Math.cos(a) * rad * .5, y + n * rad, z + Math.cos(a) * rad, .22 + .7 * Math.max(0, n) + .3 * v]; };
      }
      const v = .34 + R() * .66, [x, y, z] = arm(v), long = 1.75 * Math.sin(Math.pow((v - .3) / .7, .75) * Math.PI * .60) + .1, from = Math.pow(R(), .8) * .75, len = .2 + R() * .28, fold = Math.cos(v * 34);
      return u => { const d = Math.min(1, from + u * len); return [x - s * d * (.10 + .22 * v) + fold * .035 * d, y - .12 - d * long, z - d * .30 + fold * .11 * d + (R() < 0 ? 0 : 0), .16 + .42 * Math.max(0, fold) + .5 * gauss(d - 1, .12) + .3 * (1 - d)]; };
    }
    if (c < .66) { // the cloak across the chest
      const w = R(), from = R() * .75, len = .16 + R() * .22;
      return u => { const v = Math.min(1, from + u * len), x = mix(-.86 + w * .42, .93 - w * .05, v), y = mix(1.42 + w * .12, -.35 - w * 1.65, v) - Math.sin(v * Math.PI) * (.28 + w * .30), [rx, rz] = robe(y), k = Math.min(.98, Math.abs(x / (rx * 1.06)));
        const z = Math.sqrt(1 - k * k) * rz * 1.12 + .05; return [x, y, z, .14 + lit(x, y, z, 0, 1) * .9 + .32 * Math.pow(Math.abs(Math.cos(w * 15)), 6)]; };
    }
    // the robe, with strands that run down the folds
    let a = R() < .8 ? R() * Math.PI : Math.PI + R() * Math.PI; if (R() < .6) a = Math.round(a * 9 / TAU) * TAU / 9 + spread(.13);
    const y0 = 1.7 - Math.pow(R(), .85) * 7.6, len = .5 + R() * 1.5;
    return u => { const y = Math.max(-6.25, y0 - u * len), [rx, rz] = robe(y), aa = a + Math.sin(y * .5) * .1, f = 1 + folds(aa, y), nx = Math.cos(aa), nz = Math.sin(aa), x = nx * rx * f + .10 * Math.sin((1.5 - y) * .42), z = nz * rz * f;
      return [x, y, z, lit(x, y, z, nx, nz) * (nz < -.1 ? .4 : 1) * (.62 + 5.5 * Math.max(0, f - 1)) + .3 * gauss(y + 6.25, .12)]; };
  },
  star() {
    const c = R();
    if (c < .5) { // the sky turns around the star
      const r = 1.7 + Math.pow(R(), .8) * 10, a0 = R() * TAU, len = .16 + R() * .42, z = spread(3) - 1.5;
      return u => [Math.cos(a0 + u * len) * r, Math.sin(a0 + u * len) * r, z, .5 * u * Math.exp(-r / 9)];
    }
    const k = R() * 8 | 0, main = k % 2 === 0, size = main ? (k === 6 ? 7.4 : 4.6) : 1.9, a = k * Math.PI / 4, from = Math.pow(R(), 1.6) * .9, len = .1 + R() * .15, side = spread(.36);
    return u => { const v = Math.min(1, from + u * len), w = side * Math.pow(1 - v, 2.6); return [Math.cos(a) * v * size - Math.sin(a) * w, Math.sin(a) * v * size + Math.cos(a) * w, 0, .25 + 1.1 * Math.pow(1 - v, 1.5)]; };
  },
  water() {
    const c = R();
    if (c < .14) { const a = R() * TAU, r = Math.sqrt(R()), y0 = -2 + R() * 9.5; return u => { const y = y0 - u * 1.7; return [Math.cos(a) * r * (.32 + (y + 2.6) * .05), Math.max(-2.6, y), Math.sin(a) * r * (.32 + (y + 2.6) * .05), .3 + .7 * Math.exp(-Math.max(0, y + 2.6) / 4)]; }; }
    const ring = 1 + (R() * 14 | 0), r = ring * .74 + (c < .8 ? spread(.05) : spread(.7)), a0 = R() * TAU, len = (.35 + R() * 1.1) / Math.sqrt(Math.max(.4, r));
    return u => [Math.cos(a0 + u * len) * r, -2.6, Math.sin(a0 + u * len) * r, c < .8 ? .2 + 1.0 * Math.exp(-r / 4.2) : .16];
  },
  cross() {
    const c = R();
    if (c < .26) { const r = Math.pow(R(), .7) * 10 + .2, a0 = R() * TAU, len = .5 / Math.sqrt(r) + R() * .3, y = -5.3 + 1.7 * gauss(r, 3.4) - R() * .05; return u => [Math.cos(a0 + u * len) * r, y, Math.sin(a0 + u * len) * r * .8, .12 + .55 * Math.exp(-r / 3)]; }
    if (c < .34) { const a = R() * TAU, r = 1.4 + R() * 6, len = .5 + R() * 1.6; return u => [Math.cos(a) * (r + u * len), 1.95 + Math.sin(a) * (r + u * len), -1.2, .34 * Math.exp(-r / 2.6)]; } // light behind the beams
    const up = R() < .66, q = .25, side = R() * 4 | 0, e = R() < .5 ? (R() < .5 ? -q : q) : (R() * 2 - 1) * q, v = side % 2 ? q : -q, [m, n] = side < 2 ? [e, v] : [v, e], edge = Math.abs(e) > .24 ? .5 : 0, wob = R() * 6;
    const span = up ? 8.3 : 5.3, start = R() * span, len = .5 + R() * 1.3;
    return u => { const d = Math.min(span, start + u * len), g = Math.sin(d * 1.3 + wob) * .02;
      return up ? [m + g, -4.05 + d, n, .18 + edge + .75 * gauss(d - 6, 2.2)] : [-2.65 + d, 1.95 + m + g, n, .18 + edge + .75 * gauss(d - 2.65, 1.4)]; };
  },
  tomb() {
    const c = R(), ground = -1.6, hill = x => ground + 6 * gauss(x, 5.6);
    if (c < .11) { // the arched doorway
      const o = R() * .11, s0 = R() * 6.6, len = .5 + R() * .8, w = 1.05 + o;
      return u => { const s = Math.min(6.5, s0 + u * len); if (s < 1.6) return [-w, ground + s, .1, 1.15 - o * 4]; if (s > 4.9) return [w, -(s - 4.9), .1, 1.15 - o * 4]; const a = Math.PI - (s - 1.6) / 3.3 * Math.PI; return [Math.cos(a) * w, Math.sin(a) * w, .1, 1.15 - o * 4]; };
    }
    if (c < .25) { // the round stone, rolled to the side
      const r = R() < .4 ? 1.5 - R() * .05 : .15 + R() * 1.3, a0 = R() * TAU, len = .4 + R() * .9, z = 1.1 + (R() < .5 ? .22 : -.22);
      return u => { const a = a0 + u * len; return [3.1 + Math.cos(a) * r, ground + 1.5 + Math.sin(a) * r, z, .16 + (r > 1.4 ? .5 : .12) + .65 * Math.max(0, -Math.cos(a)) * (r / 1.5)]; };
    }
    if (c < .47) { // light that comes out of the door
      const a = (R() - .5) * 1.25, from = Math.pow(R(), 1.2) * 8, len = .8 + R() * 1.8, x0 = (R() * 2 - 1) * .85, h = R() < .3 ? R() * 1.7 : 0;
      return u => { const d = from + u * len; return [x0 + Math.sin(a) * d, ground + h * (1 - d / 14) - d * .06, Math.cos(a) * d, 1.05 * Math.exp(-d / 3.6) * (h ? .5 : 1)]; };
    }
    // the hill, drawn as height lines
    const lvl = R() < .28 ? 1 : R(), x0 = spread(15), len = .7 + R() * 1.5, off = spread(.05);
    return u => { const x = x0 + (u - .5) * len, top = hill(x), y = ground + (top - ground) * lvl + off + Math.sin(x * 2.1 + lvl * 9) * .05 * lvl, inDoor = Math.abs(x) < 1.18 && y < 1.2 && (y < 0 || Math.hypot(x, y) < 1.18);
      return [x, y, -.4 - Math.abs(x) * .15 + (1 - lvl) * 1.2, inDoor ? 0 : (lvl === 1 ? .5 : .12) + .7 * gauss(Math.hypot(x, y) - 1.1, 1.3)]; };
  },
};
// K points for each strand. The middle points come first, so the glow can use only them.
function shapePoints(name, count, K) {
  const o = new Float32Array(count * K * 4);
  for (let n = 0; n < count; n++) { const f = SHAPES[name](); for (let k = 0; k < K; k++) o.set(f(ORDER(k, K) / (K - 1)), (k * count + n) * 4); }
  return o;
}
const ORDER = (k, K) => { const m = K >> 1; return k === 0 ? m : k <= m ? k - 1 : k; };

/* ---------- shaders ---------- */
const LIGHTS_VS = `
attribute vec4 fig, next, seed, info; attribute float k; // xyz and brightness; info: year, kind, tube radius, first shape flag
uniform mat4 vp; uniform float time, form, morph, figA, water, gather, flow, scale, px, hiA, hiB, hiOn, bloom;
varying vec3 col; varying float a;
vec3 drift(vec3 p,float t){ return vec3(sin(p.y*.55+t*.5+p.z*.4)+sin(p.z*.9-t*.37),sin(p.x*.6-t*.43+p.z*.5)+sin(p.x*.35+t*.31),sin(p.y*.5+t*.47)+sin(p.x*.8+t*.29)); }
void main(){
  float year=info.x, kind=info.y;
  vec3 f=fig.xyz, g2=next.xyz;
  float cloth=figA*smoothstep(1.5,-6.,f.y)*step(-6.3,f.y);
  f.x+=sin(f.y*.8+time*.9)*.07*cloth; f.z+=cos(f.y*.7+time*.75)*.09*cloth;
  float turn=time*.05*figA*step(f.y,-6.3); f.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*f.xz;
  // each strand leaves at its own time, and its tail follows its head
  float m=clamp(morph*1.75-seed.y*.45-k*.30,0.,1.); m=m*m*m*(m*(m*6.-15.)+10.);
  float mid=sin(m*3.1416);
  vec3 p=mix(f,g2,m); float sh=mix(fig.w,next.w,m);
  p+=(drift(p*.55+seed.xyz*.7,time)*1.15+(seed.xyz-.5)*2.2)*mid;
  p.xz=mat2(cos(mid*.55),-sin(mid*.55),sin(mid*.55),cos(mid*.55))*p.xz;
  float hgt=length(p.xz); p.y+=water*sin(hgt*2.1-time*2.1)*.17*exp(-hgt*.13)*step(p.y,-2.4)*(1.-mid);
  p+=drift(p+seed.xyz,time*.8)*.012;
  sh=mix(sh,.55,mid*.8);
  // the first shape forms out of a wide field
  float t=clamp(form*1.7-seed.w*.45-k*.25,0.,1.); t=1.-pow(1.-t,3.);
  float ang=seed.x*6.2832+(1.-t)*2.2+k*.35; float wide=4.+seed.z*13.;
  p=mix(vec3(cos(ang)*wide,(seed.y-.5)*13.,sin(ang)*wide),p,t); sh=mix(.22,sh,t);
  // gather into one light
  float g=clamp(gather*1.6-seed.y*.4-k*.2,0.,1.); g=g*g*(3.-2.*g);
  float sw=g*2.8; p.xz=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*p.xz; p*=1.-g;
  // flow out along the time axis, earliest copies first
  float yt=clamp((year-30.)/1570.,0.,1.), s=smoothstep(yt*.6+seed.w*.08,yt*.6+.32+seed.w*.08,flow);
  float ta=seed.x*6.2832+time*(.05+.05*seed.z)+(k-.5)*.5;
  vec3 tube=vec3((year-30.+(k-.5)*22.)*scale*s, cos(ta)*info.z*s, sin(ta)*info.z*s);
  float inTube=step(.001,flow)*step(.999,gather); p=mix(p,tube,inTube);
  vec4 cp=vp*vec4(p,1.); gl_Position=cp; float far=cp.w;
  float hi=hiOn*step(hiA,year)*step(year,hiB);
  float early=kind<.5?1.9:kind<1.5?1.45:1.;
  float run=exp(-pow((fract(k*.45-time*.17+seed.x)-.5)*4.6,2.));       // light that runs along the strand
  float base=(1.55+.75*sh)*mix(1.,early,inTube)*(1.+hi*.6)*mix(1.,7.5,bloom);
  gl_PointSize=clamp(base*px*(16./far),1.1*px,mix(16.,80.,bloom)*px);
  vec3 kc=kind<.5?vec3(1.,.97,.92):kind<1.5?vec3(1.,.74,.60):kind<2.5?vec3(1.,.40,.18):vec3(.80,.24,.10);
  vec3 warm=mix(vec3(.93,.23,.07),vec3(1.,.52,.22),smoothstep(.1,.6,sh)); warm=mix(warm,vec3(1.,.88,.70),smoothstep(.55,1.35,sh));
  col=mix(mix(warm,kc,.12),kc,inTube); col=mix(col,vec3(1.,.92,.84),hi*.75);
  float ends=1.-pow(abs(k-.5)*2.,3.)*.75;
  a=max((1.-g)*sh, s*inTube*.75)*(.42+.95*run)*ends*smoothstep(.15,1.1,far);
  a*=mix(1.,.35+hi*1.4,hiOn)*mix(1.25,.10,bloom);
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
const CORE = [.58, .62, .30, .42, .72, 0, 0, 0]; // brightness of the centre in each shape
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
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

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
  const draw = (m, n) => { m.bufs.forEach((b, i) => { const [loc, size] = m.prog.attrs[i]; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); }); gl.drawArrays(gl.POINTS, 0, n); };

  /* lights */
  const KINDS = ['papyri', 'majuscules', 'minuscules', 'lectionaries'];
  const bins = manuscripts.map(m => ({ ...m, count: KINDS.reduce((s, k) => s + m[k], 0) }));
  const N = bins.reduce((s, b) => s + b.count, 0);
  const density = y => { let d = 0, w = 0; for (let o = -60; o <= 60; o += 15) { const k = Math.exp(-(o * o) / 2400); w += k; for (const b of bins) if (y + o >= b.start && y + o < b.end) d += k * b.count / (b.end - b.start); } return d / w; };
  const radius = []; for (let y = 0; y <= 1700; y += 10) radius.push(Math.sqrt(density(y)) * 1.12 + .05);
  const K = Math.min(innerWidth, innerHeight) < 600 ? 10 : 14;   // points in each strand
  const shapes = ['figure', 'star', 'water', 'cross', 'tomb'].map(s => shapePoints(s, N, K)), seed = new Float32Array(N * K * 4), info = new Float32Array(N * K * 4), along = new Float32Array(N * K);
  let i = 0;
  for (const b of bins) KINDS.forEach((k, ki) => { for (let c = 0; c < b[k]; c++, i++) {
    const y = b.start + Math.random() * (b.end - b.start);
    const sd = [R(), R(), R(), R()], inf = [y, ki, radius[Math.round(y / 10)] * Math.sqrt(R()), 0];
    for (let j = 0; j < K; j++) { const o = j * N + i; seed.set(sd, o * 4); info.set(inf, o * 4); along[o] = ORDER(j, K) / (K - 1); }
  } });
  const lights = buffers(program(LIGHTS_VS, [['fig', 4], ['next', 4], ['seed', 4], ['info', 4], ['k', 1]]), [...shapes, seed, info, along]);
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
  const back = buffers(program(BACK_VS, [['q', 2]], BACK_FS), [new Float32Array([-1, -1, 3, -1, -1, 3])]);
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
        [[0, wide ? -2.6 : 0, figD], [wide ? -Math.min(4.2, aspect * 2.3) : 0, wide ? -2.2 : figD * .055 - 1.9, 0]],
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
  const target = () => { const r = root.getBoundingClientRect(); const max = root.offsetHeight - sticky.offsetHeight; return max > 10 ? Math.min(7, Math.max(0, (-r.top) / max * 7)) : 0; };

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
    const form = still ? 1 : sm(0, 1, (clock - born - .2) / 4), gather = sm(4.12, 4.7, p), flow = sm(5.12, 6.02, p), morph = k < 4 ? sm(.2, .8, p - k) : 0;
    const zoom = sm(5.08, 5.8, p), scale = Math.exp(mix(Math.log(scaleA), Math.log(scaleB), zoom));
    const now = p < 5.05 ? mix(T0, lastYear + 4, sm(4.5, 5.02, p)) : lastYear + 4;

    /* touch or hover on the stream counts the copies in that period */
    let hit = null;
    if (hover && p > 6.7) { const x = eye[0] + (hover[0] / w - .5) * span(Math.hypot(eye[2], eye[1] - at[1])) * aspect, y = T0 + x / scale; hit = hover[1] > h * .36 && bins.find(b => y >= b.start && y < b.end && b.end - b.start === 100) || null;  }

    const bright = CORE[k] * (k ? 1 : form) * (1 - morph) + CORE[Math.min(4, k + 1)] * morph, first = k === 0 ? 1 - morph : 0;
    const cy = FACE[1] * first, cz = FACE[2] * first + (k === 2 ? -1.2 * morph : k === 3 ? -1.2 * (1 - morph) : 0), cup = k === 2 ? 1.95 * morph : k === 3 ? 1.95 * (1 - morph) : 0;
    gl.disable(gl.BLEND); gl.useProgram(back.prog.p);
    { const c = [0, 1, 3].map(r => vp[4 + r] * (cy + cup) + vp[8 + r] * cz + vp[12 + r]), u = back.prog.u;
      gl.uniform1f(u.cx, c[0] / c[2]); gl.uniform1f(u.cyy, c[1] / c[2]); gl.uniform1f(u.ratio, aspect); gl.uniform1f(u.size, mix(wide ? 1.15 : .8, .5, sm(4.6, 5, p))); gl.uniform1f(u.power, mix(bright * 1.15, .22, gather) * (1 - sm(5.6, 6.2, p) * .6)); }
    draw(back, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const set = (m, vals) => { gl.useProgram(m.prog.p); gl.uniformMatrix4fv(m.prog.u.vp, false, vp); for (const [n, v] of Object.entries(vals)) if (m.prog.u[n]) gl.uniform1f(m.prog.u[n], v); };
    if (gather < 1 || flow > 0) { const s = Math.min(4, k); lights.bufs = [shapeBufs[s], shapeBufs[Math.min(4, s + 1)], ...rest]; set(lights, { time: clock, form, bloom: 0, morph, figA: k === 0 ? 1 : 0, water: k === 1 ? morph : k === 2 ? 1 - morph : 0, gather, flow, scale, px: dpr, hiOn: hit ? 1 : 0, hiA: hit ? hit.start : 0, hiB: hit ? hit.end : 0 }); draw(lights, N * (quality > .5 ? K : K >> 1)); if (quality > .6) { gl.uniform1f(lights.prog.u.bloom, 1); gl.drawArrays(gl.POINTS, 0, N); } }
    if (p > 4.4) { set(lines, { time: clock, now, scale, px: dpr, squash: mix(1, .06, zoom), fade: 1 - sm(5.2, 5.75, p), pick }); draw(lines, P.length / 4); }
    set(core, { time: clock, px: dpr, cy: cy + cup, cz, core: mix(bright, mix(1, .34, sm(4.7, 5.1, p)), gather) }); draw(core, 3);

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
