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
// The main statement of each event comes first and is open
const EVENTS = {
  birth: ['birth-date', 'nazareth', 'bethlehem', 'david', 'virgin-conception'],
  baptism: ['baptism'],
  teaching: ['disciples', 'kingdom', 'healer', 'brother-james'],
  crucifixion: ['crucifixion', 'death-date', 'temple', 'last-supper', 'jewish-leaders', 'burial'],
  resurrection: ['appearances', 'empty-tomb', 'resurrection', 'worship', 'james-death', 'rome-64'],
};
const NOTES = { top: 'Opening', birth: 'His birth', baptism: 'His baptism', teaching: 'His teaching', crucifixion: 'His crucifixion', resurrection: 'The resurrection', writers: 'The writers and the copies', 'timeline-section': 'The full timeline', close: 'How close the writers were', outside: 'Writers who were not followers', matches: 'The Bible and other evidence', objections: 'Objections', map: 'Places', copies: 'When the evidence was found', library: 'All sources' };
const DEATH = [30, 33];
const LEVEL = { met_jesus: 'The writer met Jesus', met_apostles: 'The writer met people who knew Jesus', knew_their_students: 'The writer knew students of the apostles', unknown: 'The link to Jesus is not certain' };
const KIND = { person: 'Person', place: 'Place', event: 'Event', custom: 'Custom' };
const VIEW = { neutral: 'Not a follower', opponent: 'An opponent' };
// The texts in the opening scene. The timeline shows all of them.
const SCENE = ['1-thessalonians', 'galatians', '1-corinthians', 'romans', 'mark', 'matthew', 'john', 'josephus-james', 'josephus-testimonium', 'ignatius-smyrnaeans', 'pliny-trajan', 'tacitus-annals'];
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
  levine:   { text: 'Amy-Jill Levine says that most scholars agree that Jesus gathered followers and taught in parables.', url: W + 'Historical_Jesus', publisher: 'Wikipedia, Historical Jesus' },
  lost:     { text: 'The original manuscripts of the New Testament books are not known to have survived.', url: W + 'Biblical_manuscript', publisher: 'Wikipedia, Biblical manuscript' },
  hand:     { text: 'Brent Nongbri says that handwriting alone cannot give a precise date. This is why each copy has a range of years.', url: 'https://www.cambridge.org/core/journals/new-testament-studies/article/palaeography-precision-and-publicity-further-thoughts-on-pryliii457-p52/1D4E56BF0E9D4DDDA313D0C2754E2F28', publisher: 'Cambridge University Press, New Testament Studies' },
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
// Each part of the page has its own list of notes. A note keeps one number inside a part.
const noteKey = new Map(), lists = new Map(); let part = 'top', count = 0;
function note(n) {
  if (!n || !safe(n.url)) return null;
  const key = `${n.url}|${n.text || ''}`, own = `${part}|${key}`;
  if (!noteKey.has(own)) {
    if (part === 'library' && noteKey.has(key)) noteKey.set(own, noteKey.get(key));
    else {
      noteKey.set(own, ++count); if (!noteKey.has(key)) noteKey.set(key, count);
      if (!lists.has(part)) {
        const ol = h('ol', { class: 'notes' }), sum = h('small'), box = h('details', { id: `notes-${part}` }, h('summary', {}, h('span', {}, NOTES[part], sum)), ol);
        $('note-list').append(box); lists.set(part, { ol, sum });
      }
      let host = ''; try { host = new URL(n.url).hostname.replace(/^www\./, ''); } catch { /* keep empty */ }
      const { ol, sum } = lists.get(part);
      ol.append(h('li', { id: `note-${count}`, value: count }, n.text ? `${n.text} ` : '', h('a', { href: n.url, target: '_blank', rel: 'noopener' }, n.publisher || host)));
      sum.textContent = `${ol.children.length} ${ol.children.length === 1 ? 'note' : 'notes'}`;
    }
  }
  const k = noteKey.get(own);
  return h('a', { class: 'fn', href: `#note-${k}`, 'aria-label': `Footnote ${k}`, on: e => { e.preventDefault(); e.stopPropagation(); showNote(e.currentTarget, n); } }, `${k}`);
}
// Fill the fixed footnotes of one part, then show its notes under its name
function begin(name, box = $(name)) { part = name; box.querySelectorAll('[data-fn]').forEach(e => { if (e.firstChild) return; const n = note(FIXED[e.dataset.fn]); if (n) e.append(n); }); }
const notesLink = name => h('a', { class: 'tonotes', href: `#notes-${name}`, on: e => { e.preventDefault(); const d = $(`notes-${name}`); d.open = true; d.scrollIntoView(); } }, `See the ${lists.get(name).ol.children.length} notes for this section`);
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

const pop = $('pop'); let openedAt = 0;
function showNote(anchor, n) {
  pop.replaceChildren(h('div', {}, n.text || 'Source'), h('a', { href: n.url, target: '_blank', rel: 'noopener' }, `Open ${n.publisher || new URL(n.url).hostname.replace(/^www\./, '')}`));
  pop.showPopover(); openedAt = scrollY;
  const a = anchor.getBoundingClientRect(), b = pop.getBoundingClientRect();
  pop.style.left = `${Math.max(12, Math.min(innerWidth - b.width - 12, a.left - 24))}px`;
  pop.style.top = `${a.bottom + b.height + 14 > innerHeight ? Math.max(12, a.top - b.height - 10) : a.bottom + 10}px`;
}
addEventListener('scroll', () => { if (Math.abs(scrollY - openedAt) > 60 && pop.matches(':popover-open')) pop.hidePopover(); }, { passive: true });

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

const N = rows => rows.reduce((s, m) => s + m.papyri + m.majuscules + m.minuscules + m.lectionaries, 0);
// The data uses CE and BCE. The page uses AD and BC. Quotes stay as they are.
const era = (v, k) => typeof v === 'string' ? (/quote|url|^id$|_id$/.test(k) ? v : v.replace(/(\d+s?(?:(?:-| to | or |\/)\d+)*) CE\b/g, 'AD $1').replace(/\bBCE\b/g, 'BC')) : Array.isArray(v) ? v.map(x => era(x, k)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, era(b, a)])) : v;

/* ---------- page ---------- */
function start({ sources, claims, events, places, manuscripts, map, sayings, objections, matches }) {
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


  /* the evidence for each event */
  const card = (s, u) => {
    const q = u.quote || (u.reference === s.reference || !u.reference ? s.quote : null);
    const n = u.footnotes?.length ? u.footnotes : safe(u.url) ? [{ url: u.url, text: `${s.title}, ${u.reference || ''}`.replace(/, $/, '.'), publisher: u.publisher }] : quoteNotes(s);
    return h('div', { class: 'q', style: color(s) },
      h('button', { type: 'button', on: () => open(s.id) }, h('i', { class: `m ${u.relation}` }), s.short_title || s.title),
      q ? h('blockquote', {}, quoted(q), sup(n)) : u.reference && u.reference !== s.reference && safe(n[0]?.url) && s.kind === 'primary' && RGB[trad(s)] ? h('p', {}, h('a', { href: n[0].url, target: '_blank', rel: 'noopener' }, `Read ${u.reference}`), sup(n)) : h('p', {}, s.summary, sup(n)),
      h('small', {}, [u.reference || s.reference, `${s.kind === 'primary' && RGB[trad(s)] ? 'written ' : ''}${range(s.date_start, s.date_end)}`].filter(Boolean).join(', '), sup(dateNotes(s).slice(0, 1)), u.relation !== 'states' && `. ${u.relation === 'implies' ? 'Indirect support.' : 'Disagrees.'}`));
  };
  function statement(c, first) {
    const support = c.support.filter(u => byId.has(u.source_id)).sort((a, b) => TR.indexOf(trad(byId.get(a.source_id))) - TR.indexOf(trad(byId.get(b.source_id))) || byDate(byId.get(a.source_id), byId.get(b.source_id)));
    const why = cite(c, 'agreement', c.agreement_url, c.agreement_note), extra = cite(c, 'note');
    const body = h('div', { class: 'body', id: `claim-${c.id}`, hidden: !first },
      why.length && c.agreement_note ? h('p', {}, c.agreement_note, sup(why)) : null, c.note && extra.length ? h('p', {}, c.note, sup(extra)) : null,
      support.map(u => card(byId.get(u.source_id), u)));
    const btn = h('button', { type: 'button', 'aria-expanded': String(first), 'aria-controls': body.id, on: () => { body.hidden = !body.hidden; btn.setAttribute('aria-expanded', String(!body.hidden)); } },
      h('span', { class: 'st' }, c.statement), h('span', { class: 'plus', 'aria-hidden': 'true' }),
      h('span', { class: 'under' }, h('span', { class: 'marks', role: 'img', 'aria-label': `${support.length} sources` }, support.map(u => { const s = byId.get(u.source_id); return h('i', { class: `m ${u.relation}`, style: color(s) }); })), h('span', { class: 'agree' }, why.length && AGREE[c.agreement] || `${support.length} ${support.length === 1 ? 'source' : 'sources'}`)));
    return h('div', { class: 'claim' }, h('h3', {}, btn), body);
  }
  begin('top', document.querySelector('.step.first'));
  const claimAt = new Map(claims.map(c => [c.id, c])), placed = new Set(Object.values(EVENTS).flat());
  for (const [name, ids] of Object.entries(EVENTS)) {
    begin(name);
    const own = [...ids.map(i => claimAt.get(i)), ...claims.filter(c => c.event === name && !placed.has(c.id))].filter(Boolean);
    const words = sayings.filter(q => (q.event ? q.event === name : name === 'teaching') && q.quote && q.footnotes?.some(f => safe(f.url)));
    $(name).firstElementChild.append(h('div', { class: 'evidence' }, own.map((c, i) => statement(c, i === 0)),
      words.length > 0 && (() => { const box = h('div', { class: 'body', hidden: true, id: `words-${name}` }, words.map(q => h('div', { class: 'q', style: '--c:var(--christian)' }, h('blockquote', {}, quoted(q.quote), sup(q.footnotes)), h('small', {}, q.reference))));
        const btn = h('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': box.id, on: () => { box.hidden = !box.hidden; btn.setAttribute('aria-expanded', String(!box.hidden)); } }, h('span', { class: 'st' }, 'His words in the Gospels'), h('span', { class: 'plus', 'aria-hidden': 'true' }), h('span', { class: 'under' }, h('span', { class: 'agree' }, `${words.length} quotes`)));
        return h('div', { class: 'claim' }, h('h3', {}, btn), box); })()), notesLink(name));
  }
  $('totals').append(...[[sources.length, 'sources'], [claims.reduce((n, c) => n + c.support.length, 0), 'links from a source to a fact'], [N(manuscripts), 'handwritten copies counted'], [places.length, 'places on the map']].map(([n, t]) => h('div', {}, h('dt', {}, t), h('dd', {}, n.toLocaleString('en-US')))));
  begin('writers', document.querySelector('.steps'));

  /* opening scene */
  const near = texts.filter(s => s.date_end <= 200 && s.gap_years);
  const root = $('stage');
  let stage = null;
  try {
    stage = initStage({ root, texts: near.filter(s => SCENE.includes(s.id)), manuscripts, tradColor: s => RGB[trad(s)], onOpen: open,
      label: (s, go) => h('span', { class: 'lab' }, h('button', { type: 'button', on: go }, s.short_title || s.title.split(',')[0]), sup(dateNotes(s).slice(0, 1))) });
  } catch (e) { console.error(e); }
  if (!stage) root.classList.add('flat');
  else {
    const b = root.querySelector('.motion'); b.addEventListener('click', () => { const on = stage.toggle(); b.setAttribute('aria-pressed', on); b.lastElementChild.textContent = on ? 'Play motion' : 'Pause motion'; b.setAttribute('aria-label', b.lastElementChild.textContent); });
  }

  /* timeline */
  begin('timeline-section');
  const JUMP = { birth: 'birth', ministry: 'baptism', 'crucifixion-30': 'crucifixion', 'crucifixion-33': 'crucifixion' };
  events = events.filter(e => known(e) && safe(e.url || e.footnotes?.[0]?.url)).sort(byDate);
  const evNotes = e => e.footnotes?.length ? e.footnotes : [{ url: e.url, text: e.basis || e.title, publisher: e.publisher }];
  const past = events.filter(e => e.group !== 'discovery' && e.date_end <= 200);
  const x1 = Math.ceil((Math.max(...near.map(s => s.date_end)) + 14) / 10) * 10, x0 = -45 < Math.min(...past.map(e => e.date_start), -8) - 4 ? Math.min(...past.map(e => e.date_start), -8) - 4 : -45;
  const ticks = [1]; for (let t = innerWidth < 760 || x1 > 160 ? 50 : 25; t <= x1 - 4; t += innerWidth < 760 || x1 > 160 ? 50 : 25) ticks.push(t);
  const evRows = g => past.filter(e => g.includes(e.group) && e.date_end >= x0).map(e => ({ name: e.title, notes: evNotes(e), a: Math.max(x0, e.date_start), b: e.date_end, c: g[0] === 'life' ? '#fff' : '#a1a1aa', tag: e.date_label || range(e.date_start, e.date_end), say: 'Go to the evidence', open: JUMP[e.id] && (() => $(JUMP[e.id]).scrollIntoView()) }));
  const textRows = t => near.filter(s => trad(s) === t).map(s => { const gap = `${span(s.date_start - DEATH[1], s.date_end - DEATH[0])} years`; return {
    name: s.short_title || s.title, sub: s.status === 'hypothetical' ? 'Proposed source, no copy exists' : s.author || 'Author unknown', notes: dateNotes(s), a: s.date_start, b: s.date_end, from: DEATH[1], to: s.date_start, c: `var(--${t})`, tag: gap, say: `${range(s.date_start, s.date_end)}, ${gap} after his death`, hyp: s.status === 'hypothetical', open: () => open(s.id) }; });
  const tl = [
    { k: 'events', title: 'His life', c: '#fff', rows: evRows(['life']) },
    { k: 'events', title: 'The world around him', c: '#a1a1aa', rows: evRows(['context']) },
    ...TR.slice(0, 3).map(t => ({ k: t, title: `${TRAD[t]} writers`, c: `var(--${t})`, rows: textRows(t) })),
  ].filter(g => g.rows.length);
  chips($('tl-chips'), [['all', 'All'], ...(past.length ? [['events', 'Events']] : []), ...TR.slice(0, 3).filter(t => near.some(s => trad(s) === t)).map(t => [t, TRAD[t], t])],
    k => plot($('timeline'), { groups: tl.filter(g => k === 'all' || g.k === k), x0, x1, ticks, life: [-5, DEATH[1]] }));
  $('hyp-note').hidden = !near.some(s => s.status === 'hypothetical');

  /* how close each writer was, with the oldest copy */
  begin('close');
  const linkNotes = s => cite(s, 'link');
  const linked = texts.filter(s => trad(s) === 'christian' && s.gap_years && (linkNotes(s).length || s.earliest_manuscript?.date_start != null));
  const level = s => linkNotes(s).length && LEVEL[s.link?.level] ? s.link.level : 'unknown';
  {
    const ct = innerWidth < 1000 ? [100, 200, 300, 400] : [50, 100, 150, 200, 250, 300, 350, 400], x1 = innerWidth < 1000 ? 760 : 540;
    plot($('close-plot'), { x0: 20, x1, ticks: ct, life: DEATH, groups: Object.keys(LEVEL).map(l => ({ title: LEVEL[l], c: 'var(--christian)', rows: linked.filter(s => level(s) === l).map(s => {
      const m = s.earliest_manuscript?.date_start != null && s.earliest_manuscript, shown = m && m.date_end <= x1, wrote = `Written ${range(s.date_start, s.date_end)}. `;
      const copy = m ? `Oldest copy ${range(m.date_start, m.date_end)}: ${m.name}${m.held_by ? `, ${m.held_by}` : ''}.` : 'We did not confirm its oldest copy.';
      return { name: s.short_title || s.title, sub: [linkNotes(s).length > 0 && s.link.how, h('br'), wrote + copy].filter((v, i, all) => v && (i !== 1 || all[0])), notes: [...linkNotes(s).slice(0, 1), ...dateNotes(s).slice(0, 1), ...(m ? copyNotes(s).slice(0, 1) : [])], a: s.date_start, b: s.date_end, from: shown ? s.date_end : null, to: shown ? m.date_start : null, end: shown ? [m.date_start, m.date_end] : null, c: 'var(--christian)',
        tag: shown ? `${span(m.date_start - s.date_end, m.date_end - s.date_start)} years later` : m ? `Oldest copy: ${range(m.date_start, m.date_end)}` : null, say: wrote + copy, open: () => open(s.id) }; }) })).filter(g => g.rows.length) });
  }

  /* writers who were not followers */
  begin('outside');
  const others = texts.filter(s => ['jewish', 'roman'].includes(trad(s)) && s.gap_years);
  const facts = claims.map(c => ({ c, by: c.support.filter(u => others.some(s => s.id === u.source_id) && u.relation !== 'disputes') })).filter(f => f.by.length).sort((a, b) => b.by.length - a.by.length);
  const cols = others.filter(s => facts.some(f => f.by.some(u => u.source_id === s.id)));
  $('matrix').replaceChildren(h('table', { class: 'matrix' },
    h('thead', {}, h('tr', {}, h('td'), cols.map(s => h('th', { scope: 'col' }, h('button', { type: 'button', on: () => open(s.id) }, s.short_title || s.title))))),
    h('tbody', {}, facts.map(({ c, by }) => h('tr', {}, h('th', { scope: 'row' }, c.statement), cols.map(s => { const u = by.find(v => v.source_id === s.id); return h('td', {}, u && h('button', { type: 'button', style: color(s), 'aria-label': `${s.short_title || s.title} ${REL[u.relation]}`, on: () => open(s.id) }, h('i', { class: `m ${u.relation}` }))); }))))));
  watcher.observe($('matrix'));
  $('matrix-key').replaceChildren(...['jewish', 'roman'].map(t => h('span', {}, h('i', { class: 'm', style: `--c:var(--${t})` }), TRAD[t])), h('span', {}, h('i', { class: 'm implies', style: '--c:#fff' }), 'Indirect support'));
  const top = ['josephus-james', 'josephus-testimonium', 'pliny-trajan', 'tacitus-annals', 'lucian-peregrinus', 'celsus'].map(i => byId.get(i)).filter(s => s && s.quote);
  $('outside-cards').replaceChildren(...top.map(s => { const lo = Math.max(0, s.date_start - DEATH[1]), hi = s.date_end - DEATH[0], d = s.disputes[0];
    return h('article', { style: color(s) }, h('p', { class: 'big' }, lo === hi ? lo : `${lo} to ${hi}`, h('small', {}, ' years after his death', sup(dateNotes(s).slice(0, 1)))),
      h('h3', {}, h('button', { type: 'button', on: () => open(s.id) }, s.short_title || s.title)), h('p', { class: 'who' }, [VIEW[s.viewpoint], s.reference].filter(Boolean).join(' · ')),
      h('blockquote', {}, quoted(s.quote), sup(quoteNotes(s).slice(0, 1))),
      s.earliest_manuscript?.date_start != null && h('p', { class: 'limit' }, `Oldest copy that we checked: ${range(s.earliest_manuscript.date_start, s.earliest_manuscript.date_end)}.`, sup(copyNotes(s).slice(0, 1))),
      d && h('p', { class: 'limit' }, h('strong', {}, 'Open question. '), d.text, sup([{ url: d.url, text: d.text, publisher: d.publisher }]))); }));

  /* the Bible beside other evidence */
  begin('matches');
  matches = matches.filter(m => m.footnotes?.some(f => safe(f.url)));
  $('matches').hidden = !matches.length;
  $('match-list').replaceChildren(...matches.map(m => { const s = byId.get(m.outside_source_id), rest = m.footnotes.filter(f => f.url !== m.bible_url); return h('div', {}, h('p', { class: 'kind' }, KIND[m.kind]),
    h('p', {}, m.bible, sup([{ url: m.bible_url, text: `${m.bible_ref}, World English Bible.`, publisher: 'Bible Gateway' }]), h('small', {}, m.bible_ref)),
    h('p', {}, h('i', { class: m.strength === 'indirect' ? 'm implies' : 'm', style: s ? color(s) : '--c:var(--physical)' }), h('span', {}, m.outside, sup(rest), h('small', {}, s ? h('button', { type: 'button', on: () => open(s.id) }, s.short_title || s.title) : m.outside_name)))); }));

  /* objections */
  begin('objections');
  objections = objections.filter(o => o.footnotes?.some(f => safe(f.url)));
  $('objections').hidden = !objections.length;
  $('objection-list').replaceChildren(...objections.map((o, n) => {
    const body = h('div', { class: 'body', id: `objection-${o.id}`, hidden: n !== 0 }, h('p', { class: 'answer' }, o.answer, sup(o.footnotes.filter(f => f.field !== 'limit'))), o.limit && h('p', {}, h('strong', {}, 'What this does not prove. '), o.limit, sup(o.footnotes.filter(f => f.field === 'limit'))),
      h('div', { class: 'chips' }, (o.source_ids || []).filter(i => byId.has(i)).map(i => { const s = byId.get(i); return h('button', { class: 'chip', type: 'button', on: () => open(i) }, h('span', { class: 'dot', style: color(s) }), s.short_title || s.title); })));
    const btn = h('button', { type: 'button', 'aria-expanded': String(n === 0), 'aria-controls': body.id, on: () => { body.hidden = !body.hidden; btn.setAttribute('aria-expanded', String(!body.hidden)); } }, h('span', { class: 'st' }, quoted(o.objection)), h('span', { class: 'plus', 'aria-hidden': 'true' }));
    return h('div', { class: 'claim plain' }, h('h3', {}, btn), body); }));

  begin('map');
  drawMap(places, map, byId);

  /* finds and copies */
  begin('copies');
  $('counts').replaceChildren(h('table', { class: 'counts' }, h('thead', {}, h('tr', {}, ['Century', 'Papyri', 'Majuscules', 'Minuscules', 'Lectionaries'].map(t => h('th', {}, t)))), h('tbody', {}, manuscripts.map(m => h('tr', {}, [m.century, m.papyri, m.majuscules, m.minuscules, m.lectionaries].map(v => h('td', {}, String(v))))))), h('p', { class: 'note' }, 'Majuscules use capital letters. Minuscules use small joined letters. Lectionaries hold readings for worship.', sup([FIXED.aland])));
  const finds = events.filter(e => e.group === 'discovery');
  if (finds.length) {
    const f0 = Math.floor((Math.min(...finds.map(e => e.date_start)) - 5) / 50) * 50, ft = []; for (let t = f0 + 50; t <= 2025; t += (2030 - f0 > 250 ? 100 : 50)) ft.push(t);
    plot($('finds'), { x0: Math.max(1500, f0), x1: 2030, ticks: ft, groups: [{ rows: finds.map(e => ({ name: e.title, notes: evNotes(e), a: e.date_start, b: e.date_end, c: 'var(--ink)', tag: e.date_label || range(e.date_start, e.date_end) })) }] });
  }

  /* library */
  begin('library');
  const cats = Object.keys(CAT).filter(c => sources.some(s => s.category === c));
  const primary = sources.filter(s => s.kind === 'primary').length, secondary = sources.length - primary;
  $('lib-intro').textContent = `${primary} primary sources${secondary ? ` and ${secondary} secondary sources` : ''}. Open one to read it at its source.`;
  let cat = 'all', full = false;
  function drawLib() {
    const q = $('search').value.trim().toLowerCase();
    const list = sources.filter(s => (cat === 'all' || s.category === cat) && (!q || [s.title, s.author, s.quote, s.summary, s.reference].join(' ').toLowerCase().includes(q))).sort(byDate);
    const cutTo = !full && cat === 'all' && !q ? 12 : list.length;
    $('lib-body').replaceChildren(...list.slice(0, cutTo).map(s => h('tr', {},
      h('td', {}, h('button', { type: 'button', on: () => open(s.id) }, s.title), h('div', { style: 'color:var(--muted);font-size:14px' }, s.author || 'Author unknown')),
      h('td', {}, h('span', { class: 'cat', style: color(s) }, h('span', { class: 'dot' }), CAT[s.category].label)),
      h('td', {}, range(s.date_start, s.date_end), sup(dateNotes(s))), h('td', {}, s.summary, sup(saysNotes(s))))));
    $('lib-empty').hidden = list.length > 0; $('lib-more').hidden = cutTo >= list.length; $('lib-more').textContent = `Show all ${list.length} sources`;
  }
  $('search').addEventListener('input', drawLib); $('lib-more').addEventListener('click', () => { full = true; drawLib(); });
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
        row('Link to Jesus', s.link && linkNotes(s).length && `${s.link.how}${s.link.certainty ? ` (${s.link.certainty})` : ''}`, linkNotes(s)),
        row('Oldest copy', m && [`${m.name}, ${range(m.date_start, m.date_end)}${m.held_by ? `. Kept at ${m.held_by}` : ''}${m.contains ? `. ${m.contains}` : ''} `, safe(m.image_url) && h('a', { href: m.image_url, target: '_blank', rel: 'noopener' }, 'See the images')], m && copyNotes(s))),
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
const FILES = ['sources', 'claims', 'events', 'places', 'manuscripts', 'map', 'sayings', 'objections', 'matches'];
Promise.all(FILES.map(load))
  .then(data => start(Object.fromEntries(FILES.map((f, i) => [f, f === 'map' ? data[i] : era(data[i], f)]))))
  .catch(e => { console.error(e); $('stage').classList.add('flat'); $('timeline').replaceChildren(h('p', { class: 'fail' }, 'The source data did not load. Reload the page to try again.')); });
