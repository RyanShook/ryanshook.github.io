import { initStage } from './stage.js';

const CAT = {
  new_testament:   { label: 'New Testament', trad: 'christian' },
  early_christian: { label: 'Early Christian', trad: 'christian' },
  jewish:          { label: 'Jewish', trad: 'jewish' },
  roman:           { label: 'Greek and Roman', trad: 'roman' },
  manuscript:      { label: 'Manuscript', trad: 'physical' },
  archaeology:     { label: 'Archaeology', trad: 'physical' },
  scholarship:     { label: 'Modern scholarship', trad: 'physical' },
};
const TRAD = { christian: 'Christian', jewish: 'Jewish', roman: 'Greek and Roman', physical: 'Objects and studies' };
const RGB = { christian: [1, .37, .17], jewish: [.24, .56, .95], roman: [0, .70, .56] };
const AGREE = { near_universal: 'Almost all scholars agree', majority: 'Most scholars agree', disputed: 'Scholars are divided' };
const REL = { states: 'says this directly', implies: 'supports this indirectly', disputes: 'disagrees with this' };
const GROUPS = ['life', 'ministry', 'death', 'after'];
const DEATH = [30, 33];
const W = 'https://en.wikipedia.org/wiki/', BG = 'https://www.biblegateway.com/passage/?version=WEB&search=';

// Footnotes for the fixed text in index.html
const FIXED = {
  aland:    { text: 'Greek New Testament manuscripts by century, from Aland and Aland, The Text of the New Testament (1995), page 81. The rows of the table add up to 5,197. The list of known copies has changed since then.', url: W + 'Biblical_manuscript', publisher: 'Wikipedia, Biblical manuscript' },
  birth:    { text: 'Most scholars put the birth of Jesus between 6 and 4 BC.', url: W + 'Chronology_of_Jesus', publisher: 'Wikipedia, Chronology of Jesus' },
  star:     { text: 'Matthew 2:1-2, World English Bible.', url: BG + 'Matthew+2%3A1-2', publisher: 'Bible Gateway' },
  ministry: { text: 'Scholars estimate that he began to preach in about AD 27 to 29.', url: W + 'Chronology_of_Jesus', publisher: 'Wikipedia, Chronology of Jesus' },
  mark19:   { text: 'Mark 1:9, World English Bible.', url: BG + 'Mark+1%3A9', publisher: 'Bible Gateway' },
  assent:   { text: 'The baptism by John and the crucifixion under Pilate have almost universal assent among scholars.', url: W + 'Historicity_of_Jesus', publisher: 'Wikipedia, Historicity of Jesus' },
  death:    { text: 'Scholars give a range of AD 30 to 36. Methods that use astronomy point to AD 30 or AD 33.', url: W + 'Chronology_of_Jesus', publisher: 'Wikipedia, Chronology of Jesus' },
  tacitus:  { text: 'Tacitus, Annals 15.44, translated by Church and Brodribb.', url: 'https://en.wikisource.org/wiki/The_Annals_(Tacitus)/Book_15', publisher: 'Wikisource' },
  cor:      { text: '1 Corinthians 15:3-8, World English Bible.', url: BG + '1+Corinthians+15%3A3-8', publisher: 'Bible Gateway' },
  cordate:  { text: 'Date range for 1 Corinthians.', url: W + 'Dating_the_Bible', publisher: 'Wikipedia, Dating the Bible' },
  dating:   { text: 'How scholars date the books of the Bible.', url: W + 'Dating_the_Bible', publisher: 'Wikipedia, Dating the Bible' },
  primary:  { text: 'Definition of a primary source.', url: W + 'Primary_source', publisher: 'Wikipedia, Primary source' },
  synoptic: { text: 'The shared material in Matthew, Mark and Luke.', url: W + 'Synoptic_Gospels', publisher: 'Wikipedia, Synoptic Gospels' },
  relief:   { text: 'Land height from the Terrain Tiles data set: Mapzen; SRTM and GMTED2010 courtesy of the U.S. Geological Survey; ETOPO1 from the U.S. National Oceanic and Atmospheric Administration; EU-DEM produced using Copernicus data and information funded by the European Union. The height is drawn larger than it is so that you can see it.', url: 'https://registry.opendata.aws/terrain-tiles/', publisher: 'Registry of Open Data on AWS, Terrain Tiles' },
  naturalearth: { text: 'Coast, lakes and rivers from Natural Earth, public domain.', url: 'https://www.naturalearthdata.com/', publisher: 'Natural Earth' },
};

const $ = id => document.getElementById(id);
// Small DOM helper. Text always goes in as text, never as HTML.
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'on') e.addEventListener('click', v);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false && k !== ''));
  return e;
}
const safe = url => /^https?:\/\//.test(url || '');
const color = s => `--c:var(--${CAT[s.category].trad})`;
const year = y => y < 0 ? `${-y} BC` : `AD ${y}`;
const known = s => s.date_start != null && s.date_end != null;
function range(a, b) {
  if (a == null || b == null) return 'Unknown';
  if (a >= 1500) return a === b ? `${a}` : `${a} to ${b}`;
  if (a === b) return year(a);
  if (a < 0 && b < 0) return `${-a} to ${-b} BC`;
  if (a < 0) return `${year(a)} to ${year(b)}`;
  return `AD ${a} to ${b}`;
}
const span = (lo, hi) => { lo = Math.max(0, lo); hi = Math.max(0, hi); return lo === hi ? `${lo}` : `${lo} to ${hi}`; };
const quoted = q => `“${q.replace(/^[“"]|[”"]$/g, '')}”`;

/* ---------- footnotes ---------- */
const notes = [], noteKey = new Map();
function note(n) {
  if (!n || !safe(n.url)) return null;
  const key = `${n.url}|${n.text || ''}`;
  if (!noteKey.has(key)) {
    notes.push(n); noteKey.set(key, notes.length);
    let host = ''; try { host = new URL(n.url).hostname.replace(/^www\./, ''); } catch { /* keep empty */ }
    $('note-list').append(h('li', { id: `note-${notes.length}` }, n.text ? `${n.text} ` : '', h('a', { href: n.url, target: '_blank', rel: 'noopener' }, n.publisher || host)));
  }
  const k = noteKey.get(key);
  return h('a', { class: 'fn', href: `#note-${k}`, 'aria-label': `Footnote ${k}`, on: e => { e.preventDefault(); e.stopPropagation(); showNote(e.currentTarget, n); } }, `${k}`);
}
function sup(list) {
  const seen = new Set(), links = (list || []).filter(n => n && safe(n.url) && !seen.has(n.url + n.text) && seen.add(n.url + n.text)).map(note);
  return links.length ? h('sup', {}, links.map((l, i) => i ? [' ', l] : l)) : null;
}
// Footnotes of one field, with the plain URL field as the fallback
function cite(o, field, url, text) {
  const own = (o.footnotes || []).filter(f => f.field === field && safe(f.url));
  if (own.length) return own;
  return safe(url) ? [{ url, text }] : [];
}
const dateNotes = s => cite(s, 'date', s.date_url || (s.basis ? s.url : null), s.basis || `Date of ${s.title}.`);
const quoteNotes = s => cite(s, 'quote', s.url, [s.author, s.reference, s.translation && `translated by ${s.translation}`].filter(Boolean).join(', ').replace('translated by World English Bible', 'World English Bible') + '.');
const saysNotes = s => { const n = cite(s, 'summary', null); return n.length ? n : quoteNotes(s); };
const copyNotes = s => cite(s, 'earliest_manuscript', s.earliest_manuscript?.url, `Date of ${s.earliest_manuscript?.name}.`);

const pop = $('pop');
function showNote(anchor, n) {
  pop.replaceChildren(h('div', {}, n.text || 'Source'), h('a', { href: n.url, target: '_blank', rel: 'noopener' }, `Open ${n.publisher || new URL(n.url).hostname.replace(/^www\./, '')}`));
  pop.showPopover();
  const a = anchor.getBoundingClientRect(), b = pop.getBoundingClientRect();
  pop.style.left = `${Math.max(12, Math.min(innerWidth - b.width - 12, a.left - 24))}px`;
  pop.style.top = `${a.bottom + b.height + 14 > innerHeight ? Math.max(12, a.top - b.height - 10) : a.bottom + 10}px`;
}
addEventListener('scroll', () => { if (pop.matches(':popover-open')) pop.hidePopover(); }, { passive: true });

/* ---------- shared pieces ---------- */
function chips(box, options, onPick) {
  const set = key => { [...box.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key)); onPick(key); };
  box.replaceChildren(...options.map(([k, label, trad]) => h('button', { class: 'chip', type: 'button', 'data-k': k, on: () => set(k) }, trad && h('span', { class: 'dot', style: `--c:var(--${trad})` }), label)));
  set(options[0][0]);
}
const watcher = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); watcher.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });

// One chart of year ranges. Rows: {name, sub, a, b, from, c, tag, notes, open, end}
function plot(box, { groups, x0, x1, ticks, life, dark }) {
  const px = y => (y - x0) / (x1 - x0) * 100;
  let i = 0;
  const row = r => {
    const s = r.end ? r.end[1] : r.b, first = r.a, left = px(s) > (innerWidth < 760 ? 62 : 78);
    return h('div', { class: 'row' },
      h('span', { class: 'name' }, r.open ? h('button', { type: 'button', on: r.open, 'aria-label': `${r.name}. ${r.say}` }, r.name) : h('span', {}, r.name), sup(r.notes), r.sub && h('small', {}, r.sub)),
      h('span', { class: 'track', style: `--c:${r.c};--i:${Math.min(i++, 24)}` },
        r.from != null && r.to > r.from && h('span', { class: 'thread', style: `left:${px(r.from)}%;width:${px(r.to) - px(r.from)}%` }),
        h('span', { class: r.hyp ? 'bar hyp' : 'bar', style: `left:${px(r.a)}%;width:${px(r.b) - px(r.a)}%` }),
        r.end && h('span', { class: 'bar end', style: `left:${px(r.end[0])}%;width:${px(r.end[1]) - px(r.end[0])}%` }),
        r.tag && h('span', { class: left ? 'tag left' : 'tag', style: left ? `left:${px(r.end ? r.end[0] : first)}%` : `left:${px(s)}%;margin-left:6px` }, r.tag)));
  };
  const cursor = h('span', { class: 'cursor', hidden: true }, h('b'));
  const grid = h('div', { class: 'grid' }, life && h('span', { class: 'life', style: `left:${px(life[0])}%;width:${px(life[1]) - px(life[0])}%` }), ticks.map(t => h('i', { style: `left:${px(t)}%` })), cursor);
  const el = h('div', { class: 'plot' }, grid,
    groups.map(g => [g.title && h('div', { class: 'group' }, h('span', { class: 'dot', style: `--c:${g.c}` }), g.title), g.rows.map(row)]),
    h('div', { class: 'axis', 'aria-hidden': 'true' }, h('div', {}, ticks.map(t => h('span', { style: `left:${px(t)}%` }, x0 >= 1500 ? t : year(t))))));
  el.addEventListener('pointermove', e => {
    const r = grid.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; cursor.hidden = f < 0 || f > 1;
    let y = Math.round(x0 + f * (x1 - x0)); if (y === 0) y = 1; cursor.style.left = `${f * 100}%`; cursor.firstChild.textContent = x0 >= 1500 ? y : year(y);
  });
  el.addEventListener('pointerleave', () => cursor.hidden = true);
  box.replaceChildren(el); watcher.observe(el);
}

/* ---------- page ---------- */
function start({ sources, claims, events, places, manuscripts, map }) {
  sources = sources.filter(s => CAT[s.category]);
  // A value with no source is not shown.
  for (const s of sources) {
    if (known(s) && !dateNotes(s).length) s.date_start = s.date_end = null;
    if (!quoteNotes(s).length) s.quote = null;
    if (!saysNotes(s).length) s.summary = null;
    if (s.earliest_manuscript && !copyNotes(s).length) s.earliest_manuscript = null;
    if (s.scholar_view && !cite(s, 'scholar_view').length) s.scholar_view = null;
    s.disputes = (s.disputes || []).filter(d => safe(d.url));
  }
  const byId = new Map(sources.map(s => [s.id, s]));
  const trad = s => CAT[s.category].trad;
  const byDate = (a, b) => (a.date_start ?? 9999) - (b.date_start ?? 9999) || (a.date_end ?? 9999) - (b.date_end ?? 9999);
  const texts = sources.filter(s => s.kind === 'primary' && known(s) && RGB[trad(s)]).sort(byDate);
  const TR = ['christian', 'jewish', 'roman', 'physical'];

  document.querySelectorAll('[data-fn]').forEach(e => { const n = note(FIXED[e.dataset.fn]); if (n) e.append(n); });

  /* opening scene */
  const near = texts.filter(s => s.date_end <= 200 && s.status !== 'hypothetical');
  const root = $('stage');
  let stage = null;
  try {
    stage = initStage({ root, texts: near, manuscripts, tradColor: s => RGB[trad(s)], onOpen: open,
      label: (s, go) => h('span', { class: 'lab' }, h('button', { type: 'button', on: go }, s.short_title || s.title.split(',')[0]), sup(dateNotes(s))) });
  } catch (e) { console.error(e); }
  if (!stage) root.classList.add('still');
  else {
    const b = root.querySelector('.motion'); b.addEventListener('click', () => { const on = stage.toggle(); b.setAttribute('aria-pressed', on); b.lastElementChild.textContent = on ? 'Play motion' : 'Pause motion'; b.setAttribute('aria-label', b.lastElementChild.textContent); });
  }

  /* timeline */
  events = events.filter(e => known(e) && safe(e.url || e.footnotes?.[0]?.url)).sort(byDate);
  const evNotes = e => e.footnotes?.length ? e.footnotes : [{ url: e.url, text: e.basis || e.title, publisher: e.publisher }];
  const past = events.filter(e => e.group !== 'discovery' && e.date_end <= 200);
  const x1 = Math.ceil((Math.max(...near.map(s => s.date_end)) + 14) / 10) * 10, x0 = -45 < Math.min(...past.map(e => e.date_start), -8) - 4 ? Math.min(...past.map(e => e.date_start), -8) - 4 : -45;
  const ticks = [1]; for (let t = innerWidth < 760 || x1 > 160 ? 50 : 25; t <= x1 - 4; t += innerWidth < 760 || x1 > 160 ? 50 : 25) ticks.push(t);
  const evRows = g => past.filter(e => g.includes(e.group) && e.date_end >= x0).map(e => ({ name: e.title, notes: evNotes(e), a: Math.max(x0, e.date_start), b: e.date_end, c: g[0] === 'life' ? '#fff' : '#a1a1aa', tag: e.date_label || range(e.date_start, e.date_end) }));
  const textRows = t => near.filter(s => trad(s) === t).map(s => { const gap = `${span(s.date_start - DEATH[1], s.date_end - DEATH[0])} years`; return {
    name: s.title, sub: s.status === 'hypothetical' ? 'Proposed source, no copy exists' : s.author || 'Author unknown', notes: dateNotes(s), a: s.date_start, b: s.date_end, from: DEATH[1], to: s.date_start, c: `var(--${t})`, tag: gap, say: `${range(s.date_start, s.date_end)}, ${gap} after his death`, hyp: s.status === 'hypothetical', open: () => open(s.id) }; });
  const tl = [
    { k: 'events', title: 'His life', c: '#fff', rows: evRows(['life']) },
    { k: 'events', title: 'The world around him', c: '#a1a1aa', rows: evRows(['context', 'writing']) },
    ...TR.slice(0, 3).map(t => ({ k: t, title: `${TRAD[t]} writers`, c: `var(--${t})`, rows: textRows(t) })),
  ].filter(g => g.rows.length);
  chips($('tl-chips'), [['all', 'All'], ...(past.length ? [['events', 'Events']] : []), ...TR.slice(0, 3).filter(t => near.some(s => trad(s) === t)).map(t => [t, TRAD[t], t])],
    k => plot($('timeline'), { groups: tl.filter(g => k === 'all' || g.k === k), x0, x1, ticks, life: [-5, DEATH[1]] }));
  $('hyp-note').hidden = !near.some(s => s.status === 'hypothetical');

  /* claims */
  $('claim-key').replaceChildren(...[
    ...TR.map(t => h('span', {}, h('i', { class: 'm', style: `--c:var(--${t})` }), TRAD[t])),
    h('span', {}, h('i', { class: 'm implies', style: '--c:var(--ink)' }), 'Indirect support'),
    claims.some(c => c.support.some(s => s.relation === 'disputes')) && h('span', {}, h('i', { class: 'm disputes', style: '--c:var(--ink)' }), 'Disagrees')].filter(Boolean));
  claims.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
  $('claim-list').replaceChildren(...claims.map((c, n) => {
    const support = c.support.filter(s => byId.has(s.source_id)).sort((a, b) => TR.indexOf(trad(byId.get(a.source_id))) - TR.indexOf(trad(byId.get(b.source_id))) || byDate(byId.get(a.source_id), byId.get(b.source_id)));
    const why = cite(c, 'agreement', c.agreement_url, c.agreement_note), extra = cite(c, 'note');
    const body = h('div', { class: 'body', id: `claim-${c.id}`, hidden: n !== 0 },
      why.length && c.agreement_note ? h('p', {}, c.agreement_note, sup(why)) : null,
      c.note && extra.length ? h('p', {}, c.note, sup(extra)) : null,
      h('div', { class: 'quotes' }, support.map(u => {
        const s = byId.get(u.source_id), q = u.quote || (u.reference === s.reference || !u.reference ? s.quote : null);
        const n = u.footnotes?.length ? u.footnotes : safe(u.url) ? [{ url: u.url, text: `${s.title}, ${u.reference || ''}`.replace(/, $/, '.') }] : quoteNotes(s);
        return h('div', { class: 'q', style: color(s) },
          h('button', { type: 'button', on: () => open(s.id) }, h('i', { class: `m ${u.relation}` }), s.title),
          q ? h('blockquote', {}, quoted(q), sup(n)) : h('p', {}, s.summary, sup(n)),
          h('small', {}, [u.reference || s.reference, range(s.date_start, s.date_end), REL[u.relation]].filter(Boolean).join(' · '), sup(dateNotes(s))));
      })));
    const btn = h('button', { type: 'button', 'aria-expanded': String(n === 0), 'aria-controls': body.id, on: () => { body.hidden = !body.hidden; btn.setAttribute('aria-expanded', String(!body.hidden)); } },
      h('span', { class: 'st' }, c.statement),
      h('span', { class: 'marks', role: 'img', 'aria-label': `${support.length} sources` }, support.map((u, i) => { const s = byId.get(u.source_id); return h('i', { class: `m ${u.relation}`, style: `${color(s)};--i:${i}`, title: `${s.title} ${REL[u.relation]}` }); })),
      h('span', { class: 'agree' }, why.length && AGREE[c.agreement] || 'Agreement not yet checked'),
      h('span', { class: 'plus', 'aria-hidden': 'true' }));
    const el = h('div', { class: 'claim' }, h('h3', {}, btn), body); watcher.observe(el); return el;
  }));

  /* quotes */
  const withQ = sources.filter(s => s.quote && s.translation), feat = withQ.filter(s => s.featured);
  const qs = (feat.length > 2 ? feat : withQ).sort(byDate), reel = $('reel');
  reel.replaceChildren(...qs.map(s => { const words = quoted(s.quote).split(' ');
    return h('figure', { class: 'slide' }, h('blockquote', { class: words.length > 26 ? 'long' : null }, words.map((w, i) => [i ? ' ' : '', h('span', { class: 'w', style: `--i:${i}` }, w)]), sup(quoteNotes(s))),
      h('figcaption', {}, s.author || 'Author unknown', h('span', {}, `${s.reference}, ${range(s.date_start, s.date_end)}`, sup(dateNotes(s))))); }));
  let at = 0; const go = d => { at = (at + d + qs.length) % qs.length; reel.scrollTo({ left: at * reel.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  $('prev').addEventListener('click', () => go(-1)); $('next').addEventListener('click', () => go(1));
  reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });
  const see = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('on', e.isIntersecting); e.target.inert = !e.isIntersecting; if (e.isIntersecting) { at = qs.indexOf(qs[[...reel.children].indexOf(e.target)]); $('count').textContent = `${at + 1} of ${qs.length}`; } }), { threshold: .4 });
  [...reel.children].forEach(s => see.observe(s));

  drawMap(places, map, byId);

  /* oldest copies */
  const withMs = texts.filter(s => s.earliest_manuscript?.date_start != null).sort((a, b) => (a.earliest_manuscript.date_start - a.date_end) - (b.earliest_manuscript.date_start - b.date_end));
  if (withMs.length) {
    const g1 = Math.ceil((Math.max(...withMs.map(s => s.earliest_manuscript.date_end)) + 60) / 100) * 100, gt = [], st = g1 > 800 ? (innerWidth < 760 ? 400 : 200) : 100;
    for (let t = st; t < g1 - 20; t += st) gt.push(t);
    plot($('gaps'), { x0: 0, x1: g1, ticks: gt, groups: [{ rows: withMs.map(s => { const m = s.earliest_manuscript, gap = `${span(m.date_start - s.date_end, m.date_end - s.date_start)} years`; return {
      name: s.title, sub: m.name, notes: [...dateNotes(s), ...copyNotes(s)], a: s.date_start, b: s.date_end, from: s.date_end, to: m.date_start, end: [m.date_start, m.date_end], c: color(s).slice(4), tag: gap, say: `Oldest copy ${m.name}, ${gap} later`, open: () => open(s.id) }; }) }] });
  }
  const noMs = texts.filter(s => !withMs.includes(s));
  $('gap-note').textContent = 'Filled bar: when the text was written. Open bar: the date range of its oldest known copy.' + (noMs.length ? ` Not shown, because no copy date is confirmed: ${noMs.map(s => s.title).join('; ')}.` : '');
  $('counts').replaceChildren(h('table', { class: 'counts' }, h('thead', {}, h('tr', {}, ['Century', 'Papyri', 'Majuscules', 'Minuscules', 'Lectionaries'].map(t => h('th', {}, t)))), h('tbody', {}, manuscripts.map(m => h('tr', {}, [m.century, m.papyri, m.majuscules, m.minuscules, m.lectionaries].map(v => h('td', {}, String(v))))))), h('p', { class: 'note' }, 'Majuscules use capital letters. Minuscules use small joined letters. Lectionaries hold readings for worship.', sup([FIXED.aland])));
  const finds = events.filter(e => e.group === 'discovery');
  if (finds.length) {
    const f0 = Math.floor((Math.min(...finds.map(e => e.date_start)) - 5) / 50) * 50, ft = []; for (let t = f0 + 50; t <= 2025; t += (2030 - f0 > 250 ? 100 : 50)) ft.push(t);
    const box = h('div'); $('finds').replaceChildren(h('h2', { style: 'font-size:30px;margin:72px 0 24px' }, 'When was the evidence found?'), box);
    plot(box, { x0: Math.max(1500, f0), x1: 2030, ticks: ft, groups: [{ rows: finds.map(e => ({ name: e.title, notes: evNotes(e), a: e.date_start, b: e.date_end, c: 'var(--ink)', tag: e.date_label || range(e.date_start, e.date_end) })) }] });
  }

  /* debates */
  $('debate-list').replaceChildren(...sources.flatMap(s => s.disputes.map(d =>
    h('div', {}, h('h3', {}, h('button', { type: 'button', on: () => open(s.id) }, s.title)), h('p', {}, d.text, sup([{ url: d.url, text: d.text, publisher: d.publisher }]))))));

  /* library */
  const cats = Object.keys(CAT).filter(c => sources.some(s => s.category === c));
  const primary = sources.filter(s => s.kind === 'primary').length, secondary = sources.length - primary;
  $('lib-intro').textContent = `${primary} primary sources${secondary ? ` and ${secondary} secondary sources` : ''}. Open one to read it at its source.`;
  let cat = 'all';
  function drawLib() {
    const q = $('search').value.trim().toLowerCase();
    const list = sources.filter(s => (cat === 'all' || s.category === cat) && (!q || [s.title, s.author, s.quote, s.summary, s.reference].join(' ').toLowerCase().includes(q))).sort(byDate);
    $('lib-body').replaceChildren(...list.map(s => h('tr', {},
      h('td', {}, h('button', { type: 'button', on: () => open(s.id) }, s.title), h('div', { style: 'color:var(--muted);font-size:14px' }, s.author || 'Author unknown')),
      h('td', {}, h('span', { class: 'cat', style: color(s) }, h('span', { class: 'dot' }), CAT[s.category].label)),
      h('td', {}, range(s.date_start, s.date_end), sup(dateNotes(s))), h('td', {}, s.summary, sup(saysNotes(s))))));
    $('lib-empty').hidden = list.length > 0;
  }
  $('search').addEventListener('input', drawLib);
  chips($('lib-chips'), [['all', 'All'], ...cats.map(c => [c, CAT[c].label, CAT[c].trad])], k => { cat = k; drawLib(); });

  /* source detail, with a link that can be shared */
  const dlg = $('dlg');
  function open(id) {
    const s = byId.get(id); if (!s) return;
    const m = s.earliest_manuscript, used = claims.filter(c => c.support.some(u => u.source_id === id));
    const row = (k, v, n) => v ? [h('dt', {}, k), h('dd', {}, v, sup(n))] : [];
    const block = (t, ...v) => h('div', {}, h('h3', {}, t), ...v);
    dlg.replaceChildren(...[
      h('button', { class: 'close', type: 'button', 'aria-label': 'Close', on: () => dlg.close() }, '×'),
      h('h2', { id: 'dlg-title' }, s.title), h('p', { class: 'by' }, s.author || 'Author unknown'),
      s.quote && h('blockquote', {}, quoted(s.quote), sup(quoteNotes(s))),
      s.summary && h('p', {}, s.summary, sup(saysNotes(s))),
      s.scholar_view && block('What scholars conclude', h('p', {}, s.scholar_view, sup(cite(s, 'scholar_view')))),
      h('dl', {}, row('Reference', s.reference, quoteNotes(s)), row('Written', range(s.date_start, s.date_end) + (s.date_note ? `. ${s.date_note}` : ''), dateNotes(s)),
        row('Type', CAT[s.category].label), row('Language', s.language, saysNotes(s)), row('Translation', s.translation, quoteNotes(s)),
        row('Oldest copy', m && `${m.name}, ${range(m.date_start, m.date_end)}`, m && copyNotes(s))),
      s.disputes.length && block('Open questions', h('ul', {}, s.disputes.map(d => h('li', {}, d.text, sup([{ url: d.url, text: d.text, publisher: d.publisher }]))))),
      used.length && block('Used for', h('ul', {}, used.map(c => h('li', {}, c.statement)))),
      safe(s.url) && h('p', { style: 'margin-top:28px' }, h('a', { class: 'btn', href: s.url, target: '_blank', rel: 'noopener' }, 'Read the source')),
    ].filter(Boolean));
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    try { history.replaceState(null, '', `#source-${id}`); } catch { /* not allowed in some previews */ }
  }
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { /* as above */ } });
  if (location.hash.startsWith('#source-')) open(location.hash.slice(8));
}

/* ---------- map ---------- */
function drawMap(places, shapes, byId) {
  const box = $('map-box'), list = $('places'), K = shapes.k, NS = 'http://www.w3.org/2000/svg';
  places = places.filter(p => p.lat != null && p.lon != null && (p.footnotes || []).some(f => safe(f.url)));
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true');
  const add = (cls, d) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); e.setAttribute('class', cls); svg.append(e); return e; };
  // shaded land height, cut to the coast; west, south, east and north are the edges of each picture
  const relief = (name, land, [w, s, e, n]) => {
    const clip = document.createElementNS(NS, 'clipPath'), cut = document.createElementNS(NS, 'path'), im = document.createElementNS(NS, 'image');
    clip.id = `${name}-land`; cut.setAttribute('d', land); clip.append(cut);
    for (const [k, v] of Object.entries({ x: w * K, y: -n, width: (e - w) * K, height: n - s, preserveAspectRatio: 'none', 'clip-path': `url(#${clip.id})` })) im.setAttribute(k, v);
    svg.append(clip, im); return im;
  };
  const far = [add('land', shapes.far.land), relief('relief-far', shapes.far.land, [-12, 20, 50, 50]), add('coast', shapes.far.land), add('river', shapes.far.river)];
  const close = [add('land', shapes.near.land), relief('relief-near', shapes.near.land, [32.5, 29.5, 38.5, 35.5]), add('coast', shapes.near.land), add('river', shapes.near.river), add('water', shapes.near.water)];
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); far[1].setAttribute('href', 'relief-far.webp'); close[1].setAttribute('href', 'relief-near.webp'); } }, { rootMargin: '1200px' }).observe(box);
  const layer = h('div'); box.replaceChildren(svg, layer);
  let view = null, goal = null, pins = [], chosen = null, moving = false;
  const xy = p => [p.lon * K, -p.lat];
  const fit = (pts, pad, min) => {
    const xs = pts.map(p => xy(p)[0]), ys = pts.map(p => xy(p)[1]), a = box.clientWidth / box.clientHeight;
    let w = Math.max((Math.max(...xs) - Math.min(...xs)) * pad, min), hh = Math.max((Math.max(...ys) - Math.min(...ys)) * pad, min);
    if (w / hh < a) w = hh * a; else hh = w / a;
    return [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2, w];
  };
  function paint() {
    const bw = box.clientWidth, bh = box.clientHeight, w = view[2], hh = w * bh / bw, x0 = view[0] - w / 2, y0 = view[1] - hh / 2;
    svg.setAttribute('viewBox', `${x0} ${y0} ${w} ${hh}`);
    const zoomed = w < 4.4; far.forEach(e => e.style.opacity = zoomed ? 0 : 1); close.forEach(e => e.style.opacity = zoomed ? 1 : 0);
    const used = pins.map(p => { const [x, y] = xy(p.p); p.x = (x - x0) / w * bw; p.y = (y - y0) / hh * bh; p.el.style.transform = `translate(${p.x}px,${p.y}px)`; return [p.x - 9, p.y - 9, p.x + 9, p.y + 9]; });
    for (const p of [...pins].sort((a, b) => (b.p === chosen) - (a.p === chosen))) {
      const lw = p.lw ||= p.lab.offsetWidth, tries = [[p.x + 15, p.y - 10], [p.x - lw - 15, p.y - 10], [p.x - lw / 2, p.y - 34], [p.x - lw / 2, p.y + 14]];
      const ok = tries.find(([x, y]) => x > 4 && x + lw < bw - 4 && y > 4 && y + 20 < bh - 4 && !used.some(u => x < u[2] && x + lw > u[0] && y < u[3] && y + 20 > u[1]));
      p.lab.style.visibility = ok ? 'visible' : 'hidden';
      if (ok) { p.lab.style.transform = `translate(${ok[0]}px,${ok[1]}px)`; used.push([ok[0], ok[1], ok[0] + lw, ok[1] + 20]); }
    }
  }
  function move(to) {
    goal = to; if (!view || matchMedia('(prefers-reduced-motion: reduce)').matches) { view = to; paint(); return; }
    if (moving) return; moving = true;
    const tick = () => { view = [view[0] + (goal[0] - view[0]) * .11, view[1] + (goal[1] - view[1]) * .11, Math.exp(Math.log(view[2]) + (Math.log(goal[2]) - Math.log(view[2])) * .11)];
      if (Math.abs(view[2] / goal[2] - 1) < .002 && Math.hypot(view[0] - goal[0], view[1] - goal[1]) < goal[2] * .001) { view = goal; moving = false; } paint(); if (moving) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  let here = [], pad = 1.3;
  const whole = () => fit(here, pad, 1.2);
  function choose(p, zoom) {
    chosen = chosen === p ? null : p;
    pins.forEach(q => q.el.setAttribute('aria-pressed', q.p === chosen));
    [...list.children].forEach((li, i) => { const on = here[i] === chosen; li.firstChild.setAttribute('aria-expanded', on); li.lastChild.hidden = !on; if (on && !zoom && list.scrollHeight > list.clientHeight) list.scrollTop = li.offsetTop - list.offsetTop; });
    const all = whole(); move(chosen ? [...fit([chosen], 1, .1).slice(0, 2), all[2] * .55] : all);
  }
  // pins can overlap on a small map, so a tap goes to the closest one
  const closest = e => { const b = box.getBoundingClientRect(), d = q => Math.hypot(q.x - (e.clientX - b.left), q.y - (e.clientY - b.top)); return pins.reduce((a, q) => d(q) < d(a) ? q : a).p; };
  function show(kind) {
    here = places.filter(p => p.kind === kind); chosen = null; pad = kind === 'life' ? 1.35 : 1.25;
    pins = here.map(p => { const el = h('button', { class: p.certainty && p.certainty !== 'secure' ? 'pin loose' : 'pin', type: 'button', 'aria-label': p.name, 'aria-pressed': 'false', on: e => choose(e.detail ? closest(e) : p) }, h('i')); return { p, el, lab: h('span', { class: 'plab', 'aria-hidden': 'true' }, p.name) }; });
    layer.replaceChildren(...pins.map(p => p.el), ...pins.map(p => p.lab));
    list.replaceChildren(...here.map(p => h('li', {}, h('button', { type: 'button', 'aria-expanded': 'false', on: () => choose(p, true) }, p.name, p.modern_name && p.modern_name !== p.name && h('small', {}, `now ${p.modern_name}`)),
      h('div', { hidden: true }, p.what, sup(p.footnotes), p.certainty === 'traditional' ? ' The location is traditional.' : p.certainty === 'disputed' ? ' The location is disputed.' : ''))));
    move(whole());
  }
  const kinds = [['life', 'His life'], ['writing', 'Where texts were written'], ['find', 'Where evidence was found']].filter(([k]) => places.some(p => p.kind === k));
  if (!kinds.length) { $('map').hidden = true; return; }
  chips($('map-chips'), kinds, show);
  new ResizeObserver(() => { if (here.length) { pins.forEach(p => p.lw = 0); view = goal = chosen ? view : whole(); paint(); } }).observe(box);
}

const load = f => fetch(`data/${f}.json`).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
Promise.all(['sources', 'claims', 'events', 'places', 'manuscripts', 'map'].map(load))
  .then(([sources, claims, events, places, manuscripts, map]) => start({ sources, claims, events, places, manuscripts, map }))
  .catch(e => { console.error(e); $('stage').classList.add('still'); $('timeline').replaceChildren(h('p', { class: 'fail' }, 'The source data did not load. Reload the page to try again.')); });
