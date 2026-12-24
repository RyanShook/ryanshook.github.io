import { initStage } from './stage.js';
import { initSeams } from './seams.js';

const CAT = {
  new_testament:   { label: 'New Testament', trad: 'christian' },
  early_christian: { label: 'Early Christian', trad: 'christian' },
  jewish:          { label: 'Jewish', trad: 'jewish' },
  roman:           { label: 'Greek and Roman', trad: 'roman' },
  manuscript:      { label: 'Manuscript', trad: 'physical' },
  archaeology:     { label: 'Archaeology', trad: 'physical' },
};
const TRAD = { christian: 'Christian', jewish: 'Jewish', roman: 'Greek and Roman', physical: 'Objects and copies' };
const RGB = { christian: [1, .37, .17], jewish: [.24, .56, .95], roman: [0, .70, .56] };
const TYPE = { new_testament: 'New Testament', early_christian: 'Early Christian writer', jewish: 'Jewish writer', roman: 'Greek or Roman writer', manuscript: 'Manuscript', archaeology: 'Object or place' };
// The main statement of each event comes first
const EVENTS = {
  birth: ['birth-date', 'nazareth', 'bethlehem', 'david', 'virgin-conception', 'star', 'egypt'],
  baptism: ['baptism'],
  teaching: ['disciples', 'kingdom', 'healer', 'brother-james'],
  crucifixion: ['crucifixion', 'death-date', 'temple', 'last-supper', 'jewish-leaders', 'burial'],
  resurrection: ['appearances', 'empty-tomb', 'resurrection', 'worship', 'james-death', 'rome-64'],
};
const NOTES = { top: 'Opening', witnesses: 'The writers', birth: 'His birth', baptism: 'His baptism', teaching: 'His teaching', crucifixion: 'His crucifixion', resurrection: 'The resurrection', writers: 'The writers and the copies', 'timeline-section': 'The full timeline', close: 'From Jesus to our copies', outside: 'Writers who were not followers', matches: 'The Bible and other evidence', objections: 'Objections', map: 'Places', library: 'All sources', who: 'His question' };
// The writers that the reader can check, and leave out. The first id gives the facts on the card.
const WITNESSES = [
  { name: 'Paul', ids: ['galatians', '1-thessalonians', '1-corinthians', '2-corinthians', 'romans', 'philippians'], what: 'Six letters', care: 'He never met Jesus before the crucifixion. He says that he saw him only after the resurrection.', careFrom: 'paul-never-met' },
  { name: 'Mark', ids: ['mark'], what: 'A Gospel' }, { name: 'Matthew', ids: ['matthew'], what: 'A Gospel' }, { name: 'Luke', ids: ['luke', 'acts'], what: 'A Gospel and Acts' }, { name: 'John', ids: ['john'], what: 'A Gospel' },
  { name: 'Clement of Rome', ids: ['1-clement'], what: 'A letter' }, { name: 'Ignatius', ids: ['ignatius-smyrnaeans', 'ignatius-trallians', 'ignatius-ephesians', 'ignatius-magnesians'], what: 'Four letters' }, { name: 'Polycarp', ids: ['polycarp'], what: 'A letter' },
  { name: 'Josephus', ids: ['josephus-james', 'josephus-testimonium', 'josephus-john-baptist'], what: 'Three passages in one book', care: 'Christians copied his book, and they probably added words to the passage about Jesus. The passage about James does not have this problem.', careOf: 'josephus-testimonium' },
  { name: 'Pliny', ids: ['pliny-trajan'], what: 'A letter to the emperor' }, { name: 'Tacitus', ids: ['tacitus-annals'], what: 'A history of Rome' }, { name: 'Suetonius', ids: ['suetonius-nero', 'suetonius-claudius'], what: 'Lives of the emperors' }, { name: 'Lucian', ids: ['lucian-peregrinus'], what: 'A satire' }, { name: 'Celsus', ids: ['celsus'], what: 'A book against Christians' },
];
const DEATH = [30, 33];
// Late texts and pictures that show what Christians believed. They are not evidence for the event.
const LATE = new Set(['infancy-james', 'ascension-isaiah', 'odes-solomon', 'eusebius-nativity', 'jerome-bethlehem', 'priscilla-mary', 'dura-church', 'frankfurt-amulet']);
// The statement that gives the date of each event
const DATED = { birth: 'birth-date', baptism: 'ministry-start', crucifixion: 'death-date' };
// A short name and the outside evidence for each comparison. The full text opens when the reader selects one.
const TILES = {
  pilate: ['Pontius Pilate', 'A stone with his name'], caiaphas: ['Caiaphas, the high priest', 'Josephus, and a bone box'], crucified: ['His execution under Pilate', 'Tacitus'], 'john-baptist': ['John the Baptist', 'Josephus'],
  james: ['James, the brother of Jesus', 'Josephus'], 'herod-king': ['King Herod', 'Josephus'], nazareth: ['The village of Nazareth', 'A house from his time'], siloam: ['The Pool of Siloam', 'Found in 2004'], bethesda: ['The Pool of Bethesda', 'Found in Jerusalem'],
  antipas: ['Herod, the ruler of Galilee', 'Josephus'], herodias: ['Herod took the wife of his brother', 'Josephus'], sunset: ['Burial before sunset', 'Josephus'], archelaus: ['Archelaus, the son of Herod', 'Josephus'], quirinius: ['Quirinius, governor of Syria', 'A Roman tombstone'],
  gallio: ['Gallio, the proconsul', 'A stone from Delphi'], 'temple-foreigners': ['No foreigners in the inner Temple', 'A stone with the warning'], politarchs: ['The rulers of Thessalonica', 'A stone with their title'], festus: ['Festus, the governor', 'Josephus'], ananias: ['Ananias, the high priest', 'Josephus'], aretas: ['King Aretas', 'Josephus'], 'judas-galilean': ['Judas of Galilee', 'Josephus'],
  nails: ['A crucified man in a tomb', 'A heel bone with a nail'], 'burial-philo': ['A body given back for burial', 'Philo'], 'nailed-josephus': ['Soldiers nailed men to crosses', 'Josephus'], 'temple-fall': ['The fall of the Temple', 'Rome burned it in AD 70'], synagogue: ['A synagogue for reading', 'A stone from Jerusalem'], 'james-family': ['A brother named Judah', 'Hegesippus'], 'census-home': ['People went home for a census', 'A Roman order from Egypt'], 'bethlehem-town': ['The town of Bethlehem', 'A clay seal'],
  'simon-cyrene': ['Simon of Cyrene', 'A bone box with these names'], 'children-killed': ['The killing of the children', 'Josephus does not report it'], census: ['The date of the census in Luke', 'Josephus gives AD 6'],
};
// The first answer to each objection
const SHORTLY = {
  'no-one-wrote': 'True. The first letters came about 20 to 30 years later.', 'no-originals': 'True. But one piece of John is from the 2nd century.', 'paul-never-met': 'True. But he met Peter, and James, the brother of Jesus.', 'gospels-copy': 'Partly true. But Paul, John, Josephus and Tacitus also report his death.', 'gospels-late': 'Mark wrote about 40 years later. Paul wrote before him.',
  'josephus-changed': 'True for one passage. A second passage names his brother James.', 'tacitus-repeats': 'Possible. But he despised Christians, and he states it as a fact.', 'christian-sources': 'True. But his death on a cross was hard for Christians to explain.', myth: 'Paul met his brother. Josephus names the same brother.', 'no-archaeology': 'True. But objects confirm people and places in his story.',
};
const LEVEL = { met_jesus: 'The writer met Jesus', met_apostles: 'The text says that the writer met or heard people who knew Jesus', tradition: 'A later writer, or a clue in the text, links the writer to an apostle', knew_their_students: 'The writer knew someone who knew the apostles', unknown: 'We do not know if the writer met an apostle' };
// Links from one person to the next. The last item is a text. A tradition link comes from a later writer.
const CHAINS = [
  { id: 'galatians', people: ['Jesus', 'Peter and James', 'Paul'], text: 'His letters', how: 'Paul says that he met Peter and James.' },
  { id: 'mark', people: ['Jesus', 'Peter', 'Mark'], text: 'Gospel of Mark', how: 'Papias says that Mark wrote down what Peter taught.', loose: 2 },
  { id: 'irenaeus', people: ['Jesus', 'The apostles', 'Polycarp', 'Irenaeus'], text: 'Against Heresies', how: 'Irenaeus says that he saw Polycarp, and that apostles taught Polycarp.', also: 'polycarp', loose: 2 },
];
const DIRECT = { 'likely independent': 'Probably did not use Christian sources', disputed: 'Christians changed this text', 'possibly repeats Christians': 'May repeat what Christians said', 'repeats Christians': 'Learned this from Christians' };
const KIND = { person: 'Person', place: 'Place', event: 'Event', custom: 'Custom' };
const VIEW = { follower: 'A follower', neutral: 'Not a follower', opponent: 'An opponent' };
const SIDE = { follower: 'He was a follower, so he had a reason to write well of Jesus.', neutral: 'He was not a follower, so he had no reason to help Christians.', opponent: 'He was against Christians, so he had no reason to help them.' };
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
  johnbap:  { text: 'Josephus, Antiquities 18.116-119, translated by William Whiston.', url: 'https://en.wikisource.org/wiki/The_Antiquities_of_the_Jews/Book_XVIII', publisher: 'Wikisource' },
  death:    { text: 'Scholars give a range of AD 30 to 36. Methods that use astronomy point to AD 30 or AD 33.', url: W + 'Chronology_of_Jesus', publisher: 'Wikipedia, Chronology of Jesus' },
  tacitus:  { text: 'Tacitus, Annals 15.44, translated by Church and Brodribb.', url: 'https://en.wikisource.org/wiki/The_Annals_(Tacitus)/Book_15', publisher: 'Wikisource' },
  cor:      { text: '1 Corinthians 15:3-8, World English Bible.', url: BG + '1+Corinthians+15%3A3-8', publisher: 'Bible Gateway' },
  cordate:  { text: 'Estimated at AD 50 to 60.', url: 'https://www.earlychristianwritings.com/1corinthians.html', publisher: 'Early Christian Writings' },
  mark4:    { text: 'Mark 4:1-2, World English Bible.', url: BG + 'Mark+4%3A1-2', publisher: 'Bible Gateway' },
  cor1:     { text: '1 Corinthians 1:23, World English Bible.', url: BG + '1+Corinthians+1%3A23', publisher: 'Bible Gateway' },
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
// Each part of the page has its own list of notes, and the numbers start again in each part.
// The table and the source window count their own notes, because they change.
const noteId = new Map(), lists = new Map(); let part = 'top', own = null;
function list(name, n, key) {
  if (!lists.has(name)) {
    const ol = h('ol', { class: 'notes' }), sum = h('small'), box = h('details', { id: `notes-${name}` }, h('summary', {}, h('span', {}, NOTES[name], sum)), ol);
    $('note-list').append(box); lists.set(name, { ol, sum, at: new Map() });
  }
  const { ol, sum, at } = lists.get(name);
  if (!at.has(key)) {
    let host = ''; try { host = new URL(n.url).hostname.replace(/^www\./, ''); } catch { /* keep empty */ }
    const k = at.size + 1, id = `note-${name}-${k}`; at.set(key, k); if (!noteId.has(key)) noteId.set(key, id);
    ol.append(h('li', { id }, n.text ? `${n.text} ` : '', h('a', { href: n.url, target: '_blank', rel: 'noopener' }, n.publisher || host)));
    sum.textContent = `${k} ${k === 1 ? 'note' : 'notes'}`;
  }
  return [at.get(key), `note-${name}-${at.get(key)}`];
}
function note(n) {
  if (!n || !safe(n.url)) return null;
  const key = `${n.url}|${n.text || ''}`; let k, id;
  if (own) { if (!noteId.has(key)) list('library', n, key); if (!own.has(key)) own.set(key, own.size + 1); k = own.get(key); id = noteId.get(key); }
  else [k, id] = list(part, n, key);
  return h('a', { class: 'fn', href: `#${id}`, 'aria-label': `Footnote ${k}`, on: e => { e.preventDefault(); e.stopPropagation(); showNote(e.currentTarget, n); } }, `${k}`);
}
const alone = f => { const was = own; own = new Map(); try { return f(); } finally { own = was; } };
// Fill the fixed footnotes of one part, then show its notes under its name
function begin(name, box = $(name)) { part = name; box.querySelectorAll('[data-fn]').forEach(e => { if (e.firstChild) return; const n = note(FIXED[e.dataset.fn]); if (n) e.append(n); }); }
const notesLink = name => h('a', { class: 'chip', href: `#notes-${name}`, on: e => { e.preventDefault(); const d = $(`notes-${name}`); d.open = true; d.scrollIntoView(); } }, `All ${lists.get(name).ol.children.length} notes`);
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
const trust = (s, k) => s.credibility?.[k] ? (s.credibility.footnotes || []).filter(f => f.field === `credibility.${k}` && safe(f.url)) : [];
const linkNotes = s => s.link ? cite(s.link, 'link') : [];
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
    return h('div', { class: 'row', 'data-src': r.id },
      h('span', { class: 'name' }, r.open ? h('button', { type: 'button', on: r.open, 'aria-label': `${r.name}. ${r.say}` }, r.name) : h('span', {}, r.name), sup(r.notes), r.sub && h('small', {}, r.sub)),
      h('span', { class: 'track', style: `--c:${r.c};--i:${Math.min(i++, 24)}` },
        r.from != null && r.to > r.from && h('span', { class: 'thread', style: `left:${px(r.from)}%;width:${px(r.to) - px(r.from)}%` }),
        h('span', { class: r.hyp ? 'bar hyp' : 'bar', style: `left:${px(r.a)}%;width:${px(r.b) - px(r.a)}%` }),
        r.end && h('span', { class: 'bar end', style: `left:${px(r.end[0])}%;width:${px(r.end[1]) - px(r.end[0])}%` }),
        r.tag && h('span', { class: left ? 'tag left' : 'tag', style: left ? `left:${px(r.end ? r.end[0] : first)}%` : `left:${px(s)}%;margin-left:6px` }, r.tag)));
  };
  // a long group shows its first rows, and a button opens the others
  const more = rest => { const box = h('div', { hidden: true }, rest.map(row)), b = h('button', { class: 'chip showmore', type: 'button', 'aria-expanded': 'false', on: () => { box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden)); b.textContent = box.hidden ? `Show ${rest.length} more` : 'Show fewer'; } }, `Show ${rest.length} more`); return [box, b]; };
  const cursor = h('span', { class: 'cursor', hidden: true }, h('b'));
  const grid = h('div', { class: 'grid' }, life && h('span', { class: 'life', style: `left:${px(life[0])}%;width:${px(life[1]) - px(life[0])}%` }), ticks.map(t => h('i', { style: `left:${px(t)}%` })), cursor);
  const el = h('div', { class: 'plot' }, grid,
    groups.map(g => [g.title && h('div', { class: 'group' }, h('span', { class: 'dot', style: `--c:${g.c}` }), g.title), g.rows.length > SHORT + 2 ? [g.rows.slice(0, SHORT).map(row), more(g.rows.slice(SHORT))] : g.rows.map(row)]),
    h('div', { class: 'axis', 'aria-hidden': 'true' }, h('div', {}, ticks.map(t => h('span', { style: `left:${px(t)}%` }, x0 >= 1500 ? t : year(t))))));
  el.addEventListener('pointermove', e => {
    const r = grid.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; cursor.hidden = f < 0 || f > 1;
    let y = Math.round(x0 + f * (x1 - x0)); if (y === 0) y = 1; cursor.style.left = `${f * 100}%`; cursor.firstChild.textContent = x0 >= 1500 ? y : year(y);
  });
  el.addEventListener('pointerleave', () => cursor.hidden = true);
  box.replaceChildren(el); watcher.observe(el);
}

const SHORT = 5;
const N = rows => rows.reduce((s, m) => s + m.papyri + m.majuscules + m.minuscules + m.lectionaries, 0);
// The data uses CE and BCE. The page uses AD and BC. Quotes stay as they are.
const era = (v, k) => typeof v === 'string' ? (/quote|url|^id$|_id$/.test(k) ? v : v.replace(/(\d+s?(?:(?:-| to | or |\/)\d+)*) CE\b/g, 'AD $1').replace(/\bBCE\b/g, 'BC')) : Array.isArray(v) ? v.map(x => era(x, k)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, era(b, a)])) : v;

/* ---------- page ---------- */
function start({ sources, claims, events, places, manuscripts, map, sayings, objections, matches, sections, key_facts }) {
  sources = sources.filter(s => CAT[s.category]);
  // A value with no source is not shown.
  for (const s of sources) {
    if (known(s) && !dateNotes(s).length) s.date_start = s.date_end = null;
    if (!quoteNotes(s).length) s.quote = null;
    if (!saysNotes(s).length) s.summary = null;
    if (s.earliest_manuscript && !copyNotes(s).length) s.earliest_manuscript = null;
    s.disputes = (s.disputes || []).filter(d => safe(d.url));
  }
  const byId = new Map(sources.map(s => [s.id, s]));
  const trad = s => CAT[s.category].trad;
  const byDate = (a, b) => (a.date_start ?? 9999) - (b.date_start ?? 9999) || (a.date_end ?? 9999) - (b.date_end ?? 9999);
  const texts = sources.filter(s => s.kind === 'primary' && known(s) && RGB[trad(s)]).sort(byDate);
  // Objects, and texts that do not name Jesus, support the setting only
  const setting = s => trad(s) === 'physical' || s.independence === 'does not mention Jesus';
  const counts = u => { const s = byId.get(u.source_id); return s && !LATE.has(s.id) && !setting(s); };
  const TR = ['christian', 'jewish', 'roman', 'physical'];


  /* the evidence for each event */
  const card = (s, u) => {
    const q = u.quote || (u.reference === s.reference || !u.reference ? s.quote : null);
    const n = u.footnotes?.length ? u.footnotes : safe(u.url) ? [{ url: u.url, text: `${s.title}, ${u.reference || ''}`.replace(/, $/, '.'), publisher: u.publisher }] : quoteNotes(s);
    return h('div', { class: 'q', style: color(s), 'data-src': s.id }, using([s.id], s.short_title || s.title, true),
      h('span', { class: 'type' }, TYPE[s.category]), h('button', { type: 'button', on: () => open(s.id) }, s.short_title || s.title),
      q ? h('blockquote', {}, quoted(q), sup(n)) : u.reference && u.reference !== s.reference && safe(n[0]?.url) && s.kind === 'primary' && RGB[trad(s)] ? h('p', {}, h('a', { href: n[0].url, target: '_blank', rel: 'noopener' }, `Read ${u.reference}`), sup(n)) : h('p', {}, s.summary, sup(n)),
      h('small', {}, [u.reference || s.reference, `${s.kind === 'primary' && RGB[trad(s)] ? 'written ' : ''}${range(s.date_start, s.date_end)}`].filter(Boolean).join(', '), sup(dateNotes(s).slice(0, 1)), LATE.has(s.id) ? '. This shows later belief only.' : setting(s) ? '. This supports the setting only.' : u.relation !== 'states' && `. ${u.relation === 'implies' ? 'Indirect support.' : 'Disagrees.'}`));
  };
  // Text that opens in a window when the reader selects words on the page. All of it is made at the start, so the lists of notes are complete.
  const deeps = new Map(), panel = $('deep'), inner = panel.querySelector('.in'); let openId = null, from = null, openY = 0;
  function deep(id, title, under, kids) {
    const body = h('div', { class: 'deepbody' }, under && h('div', { class: 'under' }, under), kids); $('deeps').append(body); deeps.set(id, { title, body });
    return id;
  }
  const opener = (id, cls, ...kids) => h('button', { type: 'button', class: cls, 'aria-haspopup': 'dialog', on: e => show(id, e.currentTarget) }, kids);
  function shut(back) {
    if (!openId) return; $('deeps').append(deeps.get(openId).body); openId = null; panel.hidden = true; if (pop.matches(':popover-open')) pop.hidePopover();
    from?.setAttribute('aria-expanded', 'false'); if (back) from?.focus({ preventScroll: true });
  }
  function show(id, anchor) {
    const d = deeps.get(id); if (!d) return; const again = openId === id && from === anchor; if (openId) shut(); if (again) return;
    openId = id; from = anchor; openY = scrollY; $('deep-title').textContent = d.title; inner.replaceChildren(d.body); panel.hidden = false; inner.scrollTop = 0; anchor?.setAttribute('aria-expanded', 'true');
    if (innerWidth > 760) {
      const a = anchor.getBoundingClientRect(), w = panel.offsetWidth, tall = panel.offsetHeight, box = (anchor.closest('.panel, .tile, .ask') || anchor).getBoundingClientRect(), right = box.right + 16;
      const beside = right + w < innerWidth - 12, left = beside ? right : Math.max(12, Math.min(innerWidth - w - 12, a.left)), below = a.bottom + 10 + tall < innerHeight - 12;
      panel.style.left = `${left}px`; panel.style.top = `${Math.max(12, beside ? Math.min(innerHeight - tall - 12, a.top - 40) : below ? a.bottom + 10 : a.top - tall - 10 > 12 ? a.top - tall - 10 : innerHeight - tall - 12)}px`;
    } else panel.removeAttribute('style');
    $('deep-title').focus({ preventScroll: true });
  }
  panel.querySelector('.close').addEventListener('click', () => shut(true));
  addEventListener('keydown', e => { if (e.key === 'Escape' && openId && !pop.matches(':popover-open') && !$('dlg').open) shut(true); });
  document.addEventListener('click', e => { if (openId && e.target.isConnected && !e.target.closest('#deep,#pop,#dlg,#picked,.deep,[aria-haspopup]')) shut(); });
  addEventListener('scroll', () => { if (openId && Math.abs(scrollY - openY) > innerHeight * .6) shut(); }, { passive: true });
  const matchNotes = m => [{ url: m.bible_url, text: `${m.bible_ref}, World English Bible.`, publisher: 'Bible Gateway' }];
  const foundNotes = m => m.footnotes.filter(f => f.field !== 'bible');
  const MATCH = { direct: 'Agrees', indirect: 'Fits, but does not prove it', possible: 'Possible, but not certain', conflict: 'Does not agree' }, COUNT = { direct: 'agree', indirect: 'fit, but do not prove it', possible: 'possible, but not certain', conflict: 'does not agree' };
  const verdict = m => h('span', { class: `verdict ${m.strength}` }, MATCH[m.strength]);
  // The sources that the reader left out. Each part of the page that shows sources adds a function to `redo`.
  const out = new Set(), redo = [], stands = c => c.support.filter(u => counts(u) && !out.has(u.source_id) && u.relation !== 'disputes').length;
  const live = make => { const e = h('span', { class: 'agree' }); const f = () => { e.textContent = make(); }; redo.push(f); f(); return e; };
  function apply() {
    document.querySelectorAll('[data-src]').forEach(e => { const no = out.has(e.dataset.src); if (e.matches('.q')) e.classList.toggle('unused', no); else e.hidden = no; });
    // words on the page that have no source left are crossed out
    document.querySelectorAll('.deep').forEach(e => { const c = claimAt.get((e.dataset.deep || '').replace(/^claim-/, '')), no = e.dataset.source ? out.has(e.dataset.source) : !!c && !stands(c); e.classList.toggle('none', no); if (no) e.setAttribute('aria-description', 'No source is left for this in your selection'); else e.removeAttribute('aria-description'); });
    redo.forEach(f => f());
    const good = claims.filter(stands).length, all = `${sources.length - out.size} of ${sources.length} sources in use.`; $('picked').classList.toggle('some', out.size > 0);
    $('picked-text').replaceChildren(h('b', {}, all), ` ${good} of ${claims.length} facts have a source.`);
  }
  const leave = (ids, yes) => { ids.forEach(i => yes ? out.add(i) : out.delete(i)); apply(); };
  // A switch for one source or for a group. It is on while one or more of them are in use.
  function using(ids, name, quiet) {
    const tick = h('input', { type: 'checkbox', role: 'switch', 'aria-label': `Use ${name}` }), text = quiet ? null : h('span'), e = h('label', { class: 'use' }, tick, h('span', { class: 'knob', 'aria-hidden': 'true' }), text);
    tick.addEventListener('change', () => leave(ids, !tick.checked));
    const f = () => { const k = ids.filter(i => !out.has(i)).length; tick.checked = k > 0; e.classList.toggle('part', k > 0 && k < ids.length); if (text) text.textContent = !k ? 'Left out' : k < ids.length ? `${k} of ${ids.length} in use` : 'In use'; };
    redo.push(f); f(); return e;
  }
  // The list where the reader chooses sources. It opens from each part of the page, and from the bar at the bottom.
  const CHRISTIAN = sources.filter(s => trad(s) === 'christian').map(s => s.id), GOSPELS = ['mark', 'matthew', 'luke', 'john'];
  function picker(id, title, ids) {
    const mine = ids.map(i => byId.get(i)).filter(Boolean), quick = (label, no) => h('button', { class: 'chip', type: 'button', on: () => { out.clear(); leave(no, true); } }, label);
    return deep(id, title, live(() => { const good = claims.filter(stands).length; return `${mine.filter(s => !out.has(s.id)).length} of ${mine.length} are in use. ${good} of ${claims.length} facts on the page have a source.`; }),
      [h('div', { class: 'chips' }, quick('Use all', []), quick('No Gospels', GOSPELS), quick('No Christian writers', CHRISTIAN)),
        Object.keys(CAT).map(c => { const group = mine.filter(s => s.category === c).sort(byDate); return group.length ? h('details', { class: 'pickgroup', style: color(group[0]), open: ids.length < 30 && group.length < 9 }, h('summary', {}, h('span', { class: 'dot' }), h('span', { class: 'nm' }, CAT[c].label), using(group.map(s => s.id), `all: ${CAT[c].label}`)),
          group.map(s => h('div', { class: 'pick' }, h('button', { type: 'button', on: () => open(s.id) }, s.short_title || s.title, h('small', {}, range(s.date_start, s.date_end))), using([s.id], s.short_title || s.title, true)))) : null; })]);
  }
  // One dot for each source, in the color of its group. An empty dot is a source that the reader left out.
  const dots = (id, ids) => { const mine = ids.map(i => byId.get(i)).filter(Boolean).sort((a, b) => TR.indexOf(trad(a)) - TR.indexOf(trad(b))), row = h('span', { class: 'dots', 'aria-hidden': 'true' }, mine.map(s => h('i', { style: color(s) }))), text = live(() => `${mine.filter(s => !out.has(s.id)).length} of ${mine.length} sources in use`);
    redo.push(() => mine.forEach((s, i) => row.children[i].classList.toggle('off', out.has(s.id)))); return opener(id, 'dotrow', row, text, h('span', { class: 'go' }, 'Choose sources')); };
  // How many texts speak about a statement, in full sentences
  const sourceCount = list => { if (!list.length) return 'No source is left in your selection.'; const main = list.filter(counts), no = main.filter(u => u.relation === 'disputes').length, late = list.filter(u => LATE.has(u.source_id)).length, back = list.length - main.length - late;
    return [`${main.length} ancient ${main.length === 1 ? 'text speaks' : 'texts speak'} about this.`, no && `${no} ${no === 1 ? 'disagrees' : 'disagree'}.`, back && `${back} more ${back === 1 ? 'source supports' : 'sources support'} the setting only.`, late && `${late} later ${late === 1 ? 'source shows' : 'sources show'} belief only.`].filter(Boolean).join(' '); };
  const matchFrom = m => { const s = byId.get(m.outside_source_id); return s ? h('button', { type: 'button', on: () => open(s.id) }, s.short_title || s.title) : m.outside_name; };
  matches = matches.filter(m => m.footnotes?.some(f => f.field !== 'bible' && safe(f.url)) && safe(m.bible_url));
  // a long list of cards shows the first ones, and a button opens the others
  const shorten = list => { if (list.length < 6) return list; const n = list.length - 4, box = h('div', { hidden: true }, list.slice(4)), b = h('button', { class: 'chip showmore', type: 'button', 'aria-expanded': 'false', on: () => { box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden)); b.textContent = box.hidden ? `Show ${n} more` : 'Show fewer'; } }, `Show ${n} more`); return [...list.slice(0, 4), box, b]; };
  function statement(c) {
    const place = u => LATE.has(u.source_id) ? 2 : counts(u) ? 0 : 1, support = c.support.filter(u => byId.has(u.source_id)).sort((a, b) => place(a) - place(b) || TR.indexOf(trad(byId.get(a.source_id))) - TR.indexOf(trad(byId.get(b.source_id))) || byDate(byId.get(a.source_id), byId.get(b.source_id)));
    const why = cite(c, 'agreement', c.agreement_url, c.agreement_note), extra = cite(c, 'note');
    return deep(`claim-${c.id}`, c.statement,
      live(() => sourceCount(support.filter(u => !out.has(u.source_id)))),
      [why.length && c.agreement_note ? h('p', {}, c.agreement_note, sup(why)) : null, c.note && extra.length ? h('p', {}, c.note, sup(extra)) : null, shorten(support.map(u => card(byId.get(u.source_id), u)))]);
  }
  const claimAt = new Map(claims.map(c => [c.id, c]));
  begin('top', document.querySelector('.step.first'));
  for (const c of claims.filter(c => !c.event)) statement(c);
  picker('pick-all', 'Choose your sources', sources.map(s => s.id));
  $('picked-open').addEventListener('click', e => show('pick-all', e.currentTarget));

  /* the writers: who they were, and a switch to leave each one out */
  begin('witnesses');
  {
    const people = WITNESSES.map(w => ({ ...w, ids: w.ids.filter(i => byId.has(i)) })).filter(w => w.ids.length && known(byId.get(w.ids[0])));
    const one = w => {
      const all = w.ids.map(i => byId.get(i)).filter(known), s = all[0], a = Math.min(...all.map(x => x.date_start)), b = Math.max(...all.map(x => x.date_end)), lo = Math.max(0, a - DEATH[1]), hi = b - DEATH[0], m = s.earliest_manuscript?.date_start != null && s.earliest_manuscript;
      const cared = trust(s, 'caution').length > 0, care = w.careFrom ? cite(objections.find(o => o.id === w.careFrom) || {}, 'limit') : w.careOf ? cite(byId.get(w.careOf), 'independence') : cared ? trust(s, 'caution') : cite(s, 'independence');
      const say = w.care || (cared ? s.credibility.caution : s.independence_note), d = s.disputes[0], row = (k, v, n) => v && n.length ? [h('dt', {}, k), h('dd', {}, v, sup(n))] : [];
      deep(`who-${s.id}`, w.name, h('span', { class: 'agree' }, `${VIEW[s.viewpoint]}. ${span(lo, hi)} years after the crucifixion.`),
        [using(w.ids, w.name), h('dl', { class: 'facts' }, row('Who he was', s.credibility?.who, trust(s, 'who')), row('Why his words count', s.credibility?.trust, trust(s, 'trust')), say && care.length ? row('Be careful', say, care) : d ? row('Be careful', d.text, [{ url: d.url, text: d.text, publisher: d.publisher }]) : [],
          row('Whom he knew', s.link?.how, linkNotes(s)), row('Which side he was on', SIDE[s.viewpoint], linkNotes(s).slice(0, 1)), row('What we have', w.what, saysNotes(s).slice(0, 1)), row('When he wrote', range(a, b), all.flatMap(x => dateNotes(x).slice(0, 1))),
          row('Our oldest copy', m && `${m.name}, ${range(m.date_start, m.date_end)}. That is ${span(m.date_start - s.date_end, m.date_end - s.date_start)} years after he wrote.`, m ? copyNotes(s).slice(0, 1) : [])),
          h('div', { class: 'chips' }, all.map(x => h('button', { class: 'chip', type: 'button', on: () => open(x.id) }, x.short_title || x.title)))]);
      const line = h('div', { class: 'writer', style: color(s) }, opener(`who-${s.id}`, 'nm', w.name), h('span', { class: 'strip', 'aria-hidden': 'true' }, h('i', { style: `left:${lo / 1.52}%;width:${Math.max(2.5, (hi - lo) / 1.52)}%` })), h('span', { class: 'yrs' }, h('span', { class: 'sr' }, 'Years after his death: '), span(lo, hi)), using(w.ids, w.name, true));
      redo.push(() => line.classList.toggle('left-out', w.ids.every(i => out.has(i)))); return line;
    };
    const side = w => byId.get(w.ids[0]).viewpoint === 'follower';
    const set = (title, list) => [h('h3', {}, title), list.map(one)];
    $('witnesses').firstElementChild.append(h('div', { class: 'panel proof writers' }, set('Followers of Jesus', people.filter(side)), set('Not followers', people.filter(w => !side(w))),
      h('div', { class: 'scale', 'aria-hidden': 'true' }, h('span', {}, '0'), h('span', {}, '50'), h('span', {}, '100'), h('span', {}, '150 years')), h('div', { class: 'chips' }, notesLink('witnesses'))), h('div', { class: 'turn', 'data-shape': 'jesus' }));
  }
  const placed = new Set(Object.values(EVENTS).flat()), sayAt = new Map(sayings.map(q => [q.id, q]));
  // a comparison between the Bible and other evidence
  const compare = m => h('div', { class: 'pair' }, h('p', {}, h('b', {}, 'The Bible. '), m.bible, sup(matchNotes(m)), h('small', {}, `${m.bible_ref}${m.bible_quote ? `: ${quoted(m.bible_quote)}` : ''}`)),
    h('p', {}, h('b', {}, 'Outside the Bible. '), m.outside, sup(foundNotes(m)), m.note && cite(m, 'note').length ? [' ', m.note] : null, h('small', {}, matchFrom(m))), verdict(m));
  for (const [name, ids] of Object.entries(EVENTS)) {
    begin(name);
    const box = $(name), about = sections.find(x => x.id === name), found = matches.filter(m => m.event === name);
    // the ancient words that the reader sees first
    box.querySelectorAll('[data-quote]').forEach(e => {
      const [id, from] = e.dataset.quote.split('|'), cap = e.querySelector('figcaption'), q = id === 'say' ? sayAt.get(from) : claimAt.get(id)?.support.find(u => u.source_id === from), s = byId.get(id === 'say' ? 'matthew' : from);
      const n = q && (q.footnotes?.length ? q.footnotes : safe(q.url) ? [{ url: q.url, text: `${s.title}, ${q.reference}.`, publisher: q.publisher }] : []);
      if (!q?.quote || !n.length) { e.remove(); return; }
      e.setAttribute('data-src', s.id); e.style.cssText = color(s); e.prepend(h('blockquote', {}, quoted(q.quote), sup(n.slice(0, 1)))); if (id !== 'say') cap.append(sup(dateNotes(s).slice(0, 1)));
    });
    const cited = box.querySelector('[data-cite]'), n = about && sup(cite(about, 'outside_evidence')); if (n) cited.replaceWith(n);
    const own = [...ids.map(i => claimAt.get(i)), ...claims.filter(c => c.event === name && !placed.has(c.id))].filter(Boolean);
    own.forEach(statement);
    if (about?.date_reason) { const c = claimAt.get(DATED[name]); deep(`date-${name}`, 'How we know the date', null, [h('p', {}, about.date_reason, sup(cite(about, 'date_reason'))), c && [h('p', {}, c.note, sup(cite(c, 'note'))), c.support.filter(u => byId.has(u.source_id)).map(u => card(byId.get(u.source_id), u))]]); }
    const words = sayings.filter(q => (q.event ? q.event === name : name === 'teaching') && q.quote && q.footnotes?.some(f => safe(f.url)));
    if (found.length) deep(`found-${name}`, 'Names and places that we can check', null, found.map(compare));
    if (words.length) deep(`words-${name}`, 'His words in the Gospels', null, words.map(q => h('div', { class: 'q', style: '--c:var(--christian)' }, h('blockquote', {}, quoted(q.quote), sup(q.footnotes)), h('small', {}, q.reference))));
    const used = [...new Set([...own.flatMap(c => c.support.map(u => u.source_id)), ...found.map(m => m.outside_source_id)])].filter(i => byId.has(i));
    picker(`pick-${name}`, `Sources for this part`, used);
    box.querySelector('.proof').append(...[h('div', { class: 'chips' }, words.length > 0 && opener(`words-${name}`, 'chip', name === 'teaching' ? 'More of his words' : 'His words'), found.length > 0 && opener(`found-${name}`, 'chip', 'Names and places that we can check'), notesLink(name)), dots(`pick-${name}`, used)]);
  }
  { const years = texts.filter(s => trad(s) === 'christian' && s.gap_years)[0], first = `${span(years.date_start - DEATH[1], years.date_end - DEATH[0])}`, using_ = h('span');
    redo.push(() => { using_.textContent = sources.length - out.size; });
    $('totals').append(...[[using_, 'ancient sources in use'], [first, 'years from his death to the first letters'], [WITNESSES.filter(w => byId.get(w.ids[0])?.viewpoint !== 'follower').length, 'writers who were not followers']].map(([n, t]) => h('div', {}, h('dt', {}, t), h('dd', {}, n)))); }
  document.querySelectorAll('a.deep').forEach(a => { a.setAttribute('role', 'button'); a.addEventListener('click', e => { e.preventDefault(); a.dataset.source ? open(a.dataset.source) : show(a.dataset.deep, a); }); a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
  begin('writers', document.querySelector('.steps'));

  /* opening scene */
  const near = texts.filter(s => s.date_end <= 200 && s.gap_years);
  const root = $('stage');
  let stage = null;
  try {
    stage = initStage({ root, texts: near.filter(s => SCENE.includes(s.id)), manuscripts, tradColor: s => RGB[trad(s)], onOpen: open,
      label: (s, go) => h('span', { class: 'lab', 'data-src': s.id }, h('button', { type: 'button', on: go }, s.short_title || s.title.split(',')[0]), sup(dateNotes(s).slice(0, 1))) });
  } catch (e) { console.error(e); }
  if (!stage) root.classList.add('flat');
  else {
    const b = root.querySelector('.motion'); b.addEventListener('click', () => { const on = stage.toggle(); b.setAttribute('aria-pressed', on); b.lastElementChild.textContent = on ? 'Play motion' : 'Pause motion'; b.setAttribute('aria-label', b.lastElementChild.textContent); });
  }

  /* timeline */
  begin('timeline-section');
  events = events.filter(e => known(e) && safe(e.url || e.footnotes?.[0]?.url)).sort(byDate);
  const evNotes = e => e.footnotes?.length ? e.footnotes : [{ url: e.url, text: e.basis || e.title, publisher: e.publisher }];
  const past = events.filter(e => e.group !== 'discovery' && e.date_end <= 200);
  const x1 = Math.ceil((Math.max(...near.map(s => s.date_end)) + 14) / 10) * 10, x0 = -45 < Math.min(...past.map(e => e.date_start), -8) - 4 ? Math.min(...past.map(e => e.date_start), -8) - 4 : -45;
  const ticks = [1]; for (let t = innerWidth < 760 || x1 > 160 ? 50 : 25; t <= x1 - 4; t += innerWidth < 760 || x1 > 160 ? 50 : 25) ticks.push(t);
  const evRows = g => past.filter(e => g.includes(e.group) && e.date_end >= x0).map(e => ({ name: e.title, notes: evNotes(e), a: Math.max(x0, e.date_start), b: e.date_end, c: g[0] === 'life' ? '#fff' : '#a1a1aa', tag: e.date_label || range(e.date_start, e.date_end), say: 'Go to the evidence', open: EVENTS[e.event] && (() => $(e.event).scrollIntoView()) }));
  const textRows = t => near.filter(s => trad(s) === t).map(s => { const gap = `${span(s.date_start - DEATH[1], s.date_end - DEATH[0])} years`; return {
    name: s.short_title || s.title, sub: s.status === 'hypothetical' ? 'Proposed source, no copy exists' : s.author || 'Author unknown', notes: dateNotes(s), a: s.date_start, b: s.date_end, from: DEATH[1], to: s.date_start, c: `var(--${t})`, tag: gap, say: `${range(s.date_start, s.date_end)}, ${gap} after his death`, hyp: s.status === 'hypothetical', id: s.id, open: () => open(s.id) }; });
  const tl = [
    { k: 'events', title: 'His life', c: '#fff', rows: evRows(['life']) },
    { k: 'events', title: 'The world around him', c: '#a1a1aa', rows: evRows(['context']) },
    ...TR.slice(0, 3).map(t => ({ k: t, title: `${TRAD[t]} writers`, c: `var(--${t})`, rows: textRows(t) })),
  ].filter(g => g.rows.length);
  chips($('tl-chips'), [...(past.length ? [['events', 'Events']] : []), ...TR.slice(0, 3).filter(t => near.some(s => trad(s) === t)).map(t => [t, `${TRAD[t]} writers`, t]), ['all', 'All']],
    k => { plot($('timeline'), { groups: tl.filter(g => k === 'all' || g.k === k), x0, x1, ticks, life: [-5, DEATH[1]] }); apply(); });
  $('hyp-note').hidden = !near.some(s => s.status === 'hypothetical');

  /* how close each writer was, with the oldest copy */
  begin('close');
  const linked = texts.filter(s => trad(s) === 'christian' && s.gap_years && (linkNotes(s).length || s.earliest_manuscript?.date_start != null));
  const level = s => !linkNotes(s).length || !LEVEL[s.link?.level] ? 'unknown' : s.link.level === 'met_apostles' && s.link.certainty !== 'stated in the text' ? 'tradition' : s.link.level;
  let lastHow = '';
  const how = s => { const t = linkNotes(s).length > 0 && s.link.how; if (!t || t === lastHow) return null; lastHow = t; return t; };
  $('chains').replaceChildren(...CHAINS.filter(c => byId.has(c.id)).map(c => { const s = byId.get(c.id), m = s.earliest_manuscript;
    return h('div', { class: 'chain', 'data-src': c.id }, h('ol', {}, c.people.map((p, i) => h('li', { class: i === c.loose ? 'loose' : null }, h('b', {}, p))),
      h('li', { class: 'text' }, h('b', {}, h('button', { type: 'button', on: () => open(c.id) }, c.text)), h('small', {}, range(s.date_start, s.date_end), sup(dateNotes(s).slice(0, 1)))),
      m && h('li', { class: 'copy' }, h('b', {}, 'Oldest copy'), h('small', {}, `${range(m.date_start, m.date_end)}${m.held_by ? `, ${m.held_by}` : ''}`, sup(copyNotes(s).slice(0, 1))))),
    h('p', {}, c.how, sup([...linkNotes(s).slice(0, 2), ...(c.also ? linkNotes(byId.get(c.also)).slice(0, 1) : [])]))); }));

  {
    const ct = innerWidth < 1000 ? [100, 200, 300, 400] : [50, 100, 150, 200, 250, 300, 350, 400], x1 = innerWidth < 1000 ? 760 : 540;
    plot($('close-plot'), { x0: 20, x1, ticks: ct, life: DEATH, groups: Object.keys(LEVEL).map(l => ({ title: LEVEL[l], c: 'var(--christian)', rows: linked.filter(s => level(s) === l).map(s => {
      const m = s.earliest_manuscript?.date_start != null && s.earliest_manuscript, shown = m && m.date_end <= x1, wrote = `Written ${range(s.date_start, s.date_end)}. `;
      const copy = m ? `Oldest copy ${range(m.date_start, m.date_end)}: ${m.name}${m.held_by ? `, ${m.held_by}` : ''}.` : 'We did not confirm its oldest copy.';
      return { name: s.short_title || s.title, sub: (t => [t, t && h('br'), wrote + copy].filter(Boolean))(how(s)), notes: [...linkNotes(s).slice(0, 1), ...dateNotes(s).slice(0, 1), ...(m ? copyNotes(s).slice(0, 1) : [])], a: s.date_start, b: s.date_end, from: shown ? s.date_end : null, to: shown ? m.date_start : null, end: shown ? [m.date_start, m.date_end] : null, c: 'var(--christian)',
        tag: shown ? `${span(m.date_start - s.date_end, m.date_end - s.date_start)} years later` : m ? `Oldest copy: ${range(m.date_start, m.date_end)}` : null, say: wrote + copy, id: s.id, open: () => open(s.id) }; }) })).filter(g => g.rows.length) });
  }

  /* writers who were not followers */
  begin('outside');
  const others = texts.filter(s => ['jewish', 'roman'].includes(trad(s)) && s.gap_years);
  const facts = claims.map(c => ({ c, by: c.support.filter(u => others.some(s => s.id === u.source_id) && counts(u) && u.relation !== 'disputes') })).filter(f => f.by.length).sort((a, b) => b.by.length - a.by.length);
  const dlRow = ({ c, by }) => { if (!deeps.has(`claim-${c.id}`)) return null; const row = h('div', { class: 'ask' }, h('dt', {}, opener(`claim-${c.id}`, '', c.statement)),
    h('dd', {}, by.map(u => { const s = byId.get(u.source_id); return h('button', { class: 'chip', type: 'button', 'data-src': s.id, on: () => open(s.id) }, h('span', { class: 'dot', style: color(s) }), s.short_title || s.title, u.relation === 'implies' && h('small', {}, 'indirect'), s.independence === 'disputed' && h('small', {}, 'text was changed')); })));
    redo.push(() => { row.hidden = by.every(u => out.has(u.source_id)); }); return row; };
  $('matrix').replaceChildren(h('dl', { class: 'without' }, facts.slice(0, SHORT).map(dlRow)), h('details', {}, h('summary', {}, `See ${facts.length - SHORT} more facts`), h('dl', { class: 'without' }, facts.slice(SHORT).map(dlRow))));
  const top = ['josephus-james', 'tacitus-annals', 'pliny-trajan', 'lucian-peregrinus', 'josephus-testimonium', 'celsus'].map(i => byId.get(i)).filter(s => s && s.quote);
  $('outside-cards').replaceChildren(...top.map(s => { const lo = Math.max(0, s.date_start - DEATH[1]), hi = s.date_end - DEATH[0];
    return h('article', { style: color(s), 'data-src': s.id }, h('h3', {}, h('button', { type: 'button', on: () => open(s.id) }, s.short_title || s.title)),
      h('p', { class: 'who' }, `${VIEW[s.viewpoint]}. He wrote ${span(lo, hi)} years after the crucifixion.`, sup(dateNotes(s).slice(0, 1))),
      h('blockquote', {}, quoted(s.quote), sup(quoteNotes(s).slice(0, 1))),
      DIRECT[s.independence] && cite(s, 'independence').length ? h('p', { class: 'limit' }, `${DIRECT[s.independence]}.`, sup(cite(s, 'independence'))) : null); }));
  const fact = id => { const f = key_facts.find(x => x.id === id); return f && f.footnotes?.length ? h('p', {}, f.text, sup(f.footnotes)) : null; };
  $('outside-limit').replaceChildren(...['no-lifetime', 'first-outside'].map(fact).filter(Boolean));

  /* the Bible beside other evidence */
  begin('matches');
  $('matches').hidden = !matches.length;
  $('match-count').textContent = matches.length;
  const GROUP = { direct: 'agree', indirect: 'fit, but do not prove it', possible: 'are possible, but not certain', conflict: 'does not agree' }, at = m => { const i = Object.keys(TILES).indexOf(m.id); return i < 0 ? 99 : i; };
  $('match-list').replaceChildren(...Object.keys(GROUP).map(k => {
    const list = matches.filter(m => m.strength === k).sort((a, b) => at(a) - at(b)); if (!list.length) return '';
    const tiles = list.map(m => { const [name, by] = TILES[m.id] || [m.bible, m.outside_name || '']; deep(`match-${m.id}`, name, null, compare(m)); const e = opener(`match-${m.id}`, 'tile', h('b', {}, name), h('span', {}, by)); if (byId.has(m.outside_source_id)) e.dataset.src = m.outside_source_id; return e; });
    const n = h('b'); redo.push(() => { n.textContent = list.filter(m => !out.has(m.outside_source_id)).length; });
    const rest = tiles.slice(12), box = h('div', { class: 'tiles', hidden: true }, rest);
    return h('div', { class: `group-${k}` }, h('h3', { class: 'score' }, n, h('span', {}, GROUP[k])), h('div', { class: 'tiles' }, tiles.slice(0, 12)), rest.length ? [box, h('button', { class: 'chip showmore', type: 'button', on: e => { box.hidden = !box.hidden; e.currentTarget.textContent = box.hidden ? `Show ${rest.length} more` : 'Show fewer'; } }, `Show ${rest.length} more`)] : null); }));

  /* objections */
  begin('objections');
  objections = objections.filter(o => o.footnotes?.some(f => safe(f.url)));
  $('objections').hidden = !objections.length;
  $('objection-list').replaceChildren(...objections.map(o => { const lim = cite(o, 'limit');
    deep(`objection-${o.id}`, quoted(o.objection), null, [h('p', { class: 'answer' }, o.answer, sup(cite(o, 'answer'))), o.limit && lim.length ? h('p', {}, h('strong', {}, 'The limit. '), o.limit, sup(lim)) : null,
      h('div', { class: 'chips' }, (o.source_ids || []).filter(i => byId.has(i)).map(i => { const s = byId.get(i); return h('button', { class: 'chip', type: 'button', 'data-src': i, on: () => open(i) }, h('span', { class: 'dot', style: color(s) }), s.short_title || s.title); }))]);
    return opener(`objection-${o.id}`, 'ask row2', h('b', {}, quoted(o.objection)), h('span', {}, SHORTLY[o.id] || o.answer)); }));
  $('objection-note').replaceChildren(...[fact('no-doubt-then')].filter(Boolean));

  begin('map');
  drawMap(places, map, byId);

  /* finds and copies */
  part = 'close';
  $('counts').replaceChildren(h('table', { class: 'counts' }, h('thead', {}, h('tr', {}, ['Century', 'Papyri', 'Majuscules', 'Minuscules', 'Lectionaries'].map(t => h('th', {}, t)))), h('tbody', {}, manuscripts.map(m => h('tr', {}, [m.century, m.papyri, m.majuscules, m.minuscules, m.lectionaries].map(v => h('td', {}, String(v))))))), h('p', { class: 'note' }, 'Majuscules use capital letters. Minuscules use small joined letters. Lectionaries hold readings for worship.', sup([FIXED.aland])));
  const finds = events.filter(e => e.group === 'discovery');
  if (finds.length) {
    const f0 = Math.floor((Math.min(...finds.map(e => e.date_start)) - 5) / 50) * 50, ft = []; for (let t = f0 + 50; t <= 2025; t += (2030 - f0 > 250 ? 100 : 50)) ft.push(t);
    plot($('finds'), { x0: Math.max(1500, f0), x1: 2030, ticks: ft, groups: [{ rows: finds.map(e => ({ name: e.title, notes: evNotes(e), a: e.date_start, b: e.date_end, c: 'var(--ink)', tag: e.date_label || range(e.date_start, e.date_end) })) }] });
  }

  /* his question */
  begin('who');
  { const q = sayAt.get('q-who'); if (q) $('who-quote').replaceChildren(h('p', {}, quoted(q.quote), sup(q.footnotes)), h('cite', {}, `Jesus, in ${q.reference}`)); else $('who').hidden = true; }

  /* library */
  begin('library');
  const cats = Object.keys(CAT).filter(c => sources.some(s => s.category === c));
  const primary = sources.filter(s => s.kind === 'primary').length, secondary = sources.length - primary;
  $('lib-intro').textContent = `${primary} primary sources${secondary ? ` and ${secondary} secondary sources` : ''}. Open one to read it at its source.`;
  let cat = 'all', full = false;
  function drawLib() { alone(() => {
    const q = $('search').value.trim().toLowerCase();
    const list = sources.filter(s => (cat === 'all' || s.category === cat) && (!q || [s.title, s.author, s.quote, s.summary, s.reference].join(' ').toLowerCase().includes(q))).sort(byDate);
    const cutTo = !full && cat === 'all' && !q ? 6 : list.length;
    $('lib-body').replaceChildren(...list.slice(0, cutTo).map(s => h('tr', {},
      h('td', {}, h('button', { type: 'button', on: () => open(s.id) }, s.title), out.has(s.id) && h('strong', { class: 'was-out' }, ' Left out'), s.status === 'disputed' && h('span', { class: 'flag' }, ' Disputed'), h('div', { style: 'color:var(--muted);font-size:14px' }, s.author || 'Author unknown')),
      h('td', {}, h('span', { class: 'cat', style: color(s) }, h('span', { class: 'dot' }), CAT[s.category].label)),
      h('td', {}, range(s.date_start, s.date_end), sup(dateNotes(s))), h('td', {}, s.summary, sup(saysNotes(s))))));
    $('lib-empty').hidden = list.length > 0; $('lib-more').hidden = cutTo >= list.length; $('lib-more').textContent = `Show all ${list.length} sources`;
  }); }
  redo.push(() => drawLib()); $('search').addEventListener('input', drawLib); $('lib-more').addEventListener('click', () => { full = true; drawLib(); });
  chips($('lib-chips'), [['all', 'All'], ...cats.map(c => [c, CAT[c].label, CAT[c].trad])], k => { cat = k; drawLib(); });

  /* source detail, with a link that can be shared */
  const dlg = $('dlg');
  function open(id) {
    const s = byId.get(id); if (!s) return;
    const m = s.earliest_manuscript, about = no => claims.filter(c => c.support.some(u => u.source_id === id && (u.relation === 'disputes') === no));
    const row = (k, v, n) => v ? [h('dt', {}, k), h('dd', {}, v, sup(n))] : [];
    const block = (t, ...v) => h('div', {}, h('h3', {}, t), ...v);
    alone(() => dlg.replaceChildren(...[
      h('button', { class: 'close', type: 'button', 'aria-label': 'Close', on: () => dlg.close() }, '×'),
      h('h2', { id: 'dlg-title' }, s.title), s.author || s.kind === 'primary' && RGB[trad(s)] ? h('p', { class: 'by' }, s.author || 'Author unknown') : null,
      s.status === 'disputed' && h('p', { class: 'flag' }, 'Disputed. Read the open questions below.'), LATE.has(s.id) && h('p', { class: 'flag' }, 'This shows what Christians believed later. It is not evidence for the event.'),
      s.quote && h('blockquote', {}, quoted(s.quote), sup(quoteNotes(s))),
      s.summary && h('p', {}, s.summary, sup(saysNotes(s))),
      h('dl', {}, row('Who wrote it', s.credibility?.who, trust(s, 'who')), row('Why it counts', s.credibility?.trust, trust(s, 'trust')), row('Be careful', s.credibility?.caution, trust(s, 'caution')), row('Reference', s.reference, quoteNotes(s)), row(RGB[trad(s)] ? 'Written' : 'Made', range(s.date_start, s.date_end) + (s.date_note ? `. ${s.date_note}` : ''), dateNotes(s)),
        row('Type', CAT[s.category].label), row('Language', s.language, saysNotes(s)), row('Translation', s.translation, quoteNotes(s)),
        row('Kept at', cite(s, 'held_by').length && s.held_by, cite(s, 'held_by')),
        row('Link to Jesus', s.link && linkNotes(s).length && `${s.link.how}${s.link.certainty ? ` (${s.link.certainty})` : ''}`, linkNotes(s)),
        row('Independence', s.independence_note && cite(s, 'independence').length && s.independence_note, cite(s, 'independence')),
        row('Oldest copy', m && [`${m.name}, ${range(m.date_start, m.date_end)}${m.held_by ? `. Kept at ${m.held_by}` : ''}${m.contains ? `. It has ${m.contains.replace(/^(A|The|Almost|Parts)\b/, w => w.toLowerCase()).replace(/\.$/, '')}` : ''}. ${m.note || ''} `, safe(m.image_url) && h('a', { href: m.image_url, target: '_blank', rel: 'noopener' }, 'See the images')], m && copyNotes(s))),
      s.disputes.length && block('Open questions', h('ul', {}, s.disputes.map(d => h('li', {}, d.text, sup([{ url: d.url, text: d.text, publisher: d.publisher }]))))),
      ...[['Supports', about(false)], ['Disagrees with', about(true)]].map(([t, list]) => list.length && block(t, h('ul', {}, list.map(c => h('li', {}, c.statement))))),
      h('p', { class: 'actions' }, safe(s.url) && h('a', { class: 'btn', href: s.url, target: '_blank', rel: 'noopener' }, 'Read the source'), (() => { const b = h('button', { class: 'btn plain', type: 'button', on: () => { leave([id], !out.has(id)); name(); } }), name = () => { b.textContent = out.has(id) ? 'Use this source again' : 'Leave this source out'; }; name(); return b; })()),
    ].filter(Boolean)));
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    try { history.replaceState(null, '', `#source-${id}`); } catch { /* not allowed in some previews */ }
  }
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { if (openId) openY = scrollY; try { history.replaceState(null, '', location.pathname + location.search); } catch { /* as above */ } });
  apply();
  // each section changes into the next one, and its parts rise into place
  initSeams(document.querySelector('main'));
  document.querySelectorAll('main > section:not(.stage) > .wrap > *').forEach(e => { if (e.querySelector('.plot')) return; e.classList.add('rise'); watcher.observe(e); });
  let past1 = false; const bar = () => { const on = scrollY > innerHeight * .8; if (on !== past1) { past1 = on; $('picked').classList.toggle('on', on); } }; addEventListener('scroll', bar, { passive: true }); bar();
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
const FILES = ['sources', 'claims', 'events', 'places', 'manuscripts', 'map', 'sayings', 'objections', 'matches', 'sections', 'key_facts'];
Promise.all(FILES.map(load))
  .then(data => start(Object.fromEntries(FILES.map((f, i) => [f, f === 'map' ? data[i] : era(data[i], f)]))))
  .catch(e => { console.error(e); $('stage').classList.add('flat'); $('timeline').replaceChildren(h('p', { class: 'fail' }, 'The source data did not load. Reload the page to try again.')); });
