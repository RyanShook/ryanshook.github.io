// The change between two sections of the page: flat pieces of the next section
// fly up and lock together while the reader scrolls.
export function initSeams(root) {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), seams = [];
  const rgb = e => getComputedStyle(e).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number);
  const page = e => { const c = getComputedStyle(e).backgroundColor; return /, 0\)$|transparent/.test(c) ? [255, 255, 255] : rgb(e); };
  const all = [...root.children].filter(e => e.tagName === 'SECTION' && !e.hidden);
  all.slice(1).forEach((next, i) => {
    const el = document.createElement('div'), canvas = document.createElement('canvas');
    el.className = 'seam'; el.setAttribute('aria-hidden', 'true'); el.append(canvas); next.before(el);
    const from = page(all[i]), to = page(next); el.style.backgroundColor = `rgb(${from})`;
    seams.push({ el, canvas, to, c: canvas.getContext('2d'), n: i + 1, near: false });
  });
  // the same pieces each time, so nothing jumps after a resize
  const rand = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function size(s) {
    const w = s.el.clientWidth, h = s.el.clientHeight, d = Math.min(devicePixelRatio || 1, 2), R = rand(s.n * 97), cell = Math.max(46, Math.min(92, w / 13)), cols = Math.ceil(w / cell), rows = Math.max(3, Math.round(h / cell));
    s.canvas.width = w * d; s.canvas.height = h * d; s.w = w; s.h = h; s.d = d; s.last = -1;
    const at = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols + 1 }, (_, c) => [(c + (c && c < cols ? (R() - .5) * .6 : 0)) * w / cols, (r + (r && r < rows ? (R() - .5) * .6 : 0)) * h / rows]));
    s.pieces = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const [p, q, u, v] = [at[r][c], at[r][c + 1], at[r + 1][c + 1], at[r + 1][c]];
      for (const t of (r + c) % 2 ? [[p, q, u], [p, u, v]] : [[p, q, v], [q, u, v]]) { const m = [0, 1].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3);
        s.pieces.push({ m, t: t.map(a => [a[0] - m[0], a[1] - m[1]]), wait: (1 - m[1] / h) * .55 + R() * .16, spin: (R() - .5) * 5, dx: (R() - .5) * 220, dy: 60 + R() * 170, warm: R() }); } }
  }
  function paint(s) {
    const top = s.el.getBoundingClientRect().top, v = innerHeight, p = still.matches ? 1 : Math.max(0, Math.min(1, (v - top) / (v * .62 + s.h * .5)));
    if (Math.abs(p - s.last) < .0008) return; s.last = p;
    const { c, d, to } = s; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, s.w, s.h);
    if (p === 1) { c.fillStyle = `rgb(${to})`; c.fillRect(0, 0, s.w, s.h); return; }
    for (const f of s.pieces) {
      let e = Math.max(0, Math.min(1, (p - f.wait) / .29)); if (!e) continue; e = 1 - (1 - e) ** 3;
      const g = 1 - e, a = f.spin * g, co = Math.cos(a), si = Math.sin(a), z = .25 + .75 * e, hot = [252, 95 + f.warm * 80, 43 + f.warm * 106], k = Math.min(1, g * 1.5);
      c.fillStyle = c.strokeStyle = `rgba(${to.map((x, j) => Math.round(x + (hot[j] - x) * k))},${Math.min(1, e * 3)})`;
      c.beginPath(); f.t.forEach(([x, y], j) => { const X = f.m[0] + f.dx * g + (x * co - y * si) * z, Y = f.m[1] + f.dy * g + (x * si + y * co) * z; j ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.fill(); if (e > .97) { c.lineWidth = 1.2; c.stroke(); }
    }
  }
  let due = false; const ask = () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; for (const s of seams) if (s.near) paint(s); }); } };
  const watch = new IntersectionObserver(es => { for (const e of es) seams.find(s => s.el === e.target).near = e.isIntersecting; ask(); }, { rootMargin: '10% 0px' });
  const resize = new ResizeObserver(es => { for (const e of es) size(seams.find(s => s.el === e.target)); ask(); });
  for (const s of seams) { size(s); watch.observe(s.el); resize.observe(s.el); }
  addEventListener('scroll', ask, { passive: true }); still.addEventListener('change', () => { seams.forEach(s => s.last = -1); ask(); });
}
