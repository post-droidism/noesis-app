import * as R from './rec.js';
import { PLATES, setBig } from './plates.js';
import * as W from './grow.js';
import * as L from './listen.js';
import { picture } from './share.js';
import { script, minutes } from './podcast.js';

// ---------- Vocabulary ----------
const D = { // discipline: name, printing ink. Plates are always printed in black on this colour.
  phil: ['Philosophy', '#9db7e4'], psych: ['Psychology', '#f0a3ad'], pol: ['Politics', '#e9583c'], econ: ['Economics', '#79b678'], hist: ['History', '#d8a23c'], math: ['Mathematics', '#86cccb'],
  phys: ['Physics', '#aaa5e3'], neuro: ['Neuroscience', '#e198cd'], soc: ['Society', '#ef8c50'], rel: ['Religion', '#cdb678'], eso: ['Esoterica', '#b89c8c'], lit: ['Literature', '#6cbb9b'],
  ling: ['Language', '#f1cb48'], law: ['Law', '#b3bac3'], ai: ['AI', '#6eb2d8'], geo: ['Geopolitics', '#b8be4c'], art: ['Art', '#ee6f6b'], evo: ['Evolution', '#95c36a'] };
const NAMES = Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v[0]]));
const F = { rabbit: 'Rabbit hole', book: 'Book discovery', contra: 'Contrarian view', thought: 'Thought experiment', psych: 'Psychological concept', mystery: 'Historical mystery', debate: 'Debate', paradox: 'Paradox', whatif: 'What if?', master: 'One-minute masterclass' };
const ST = { Established: 'Specialists broadly agree on the core claim, though details may be open.', Contested: 'Specialists disagree in print about the main claim. Both sides are given.', Theory: 'An influential framework for interpreting things. It is not the kind of claim an experiment settles.', 'Philosophical argument': 'It stands or falls by reasoning. Thoughtful people reject it.', Speculation: 'Disciplined guesswork that goes beyond present evidence.' };
const LV = [['Curious beginner', 'The idea and why it matters.'], ['General intellectual', 'Adds the wider implications.'], ['Undergraduate', 'Adds the scholarly notes: terms, dates, objections.'], ['Academic', 'Opens notes, sources and reading on every page, and favours harder ideas.'], ['Specialist', 'As Academic, with the hardest ideas first.']];
const ART = { slaveship: 'Turner, The Slave Ship, 1840', pearl: 'Vermeer, Girl with a Pearl Earring, about 1665', judith: 'Artemisia Gentileschi, Judith Slaying Holofernes, about 1620', arcadia: 'Poussin, Et in Arcadia ego, about 1638', sunrise: 'Monet, Impression, Sunrise, 1872', saturn: 'Goya, Saturn Devouring His Son, about 1819–23', socrates: 'David, The Death of Socrates, 1787', narcissus: 'Caravaggio, Narcissus, about 1597–99', 'athens-pair': 'Raphael, The School of Athens, detail, 1509–11', athens: 'Raphael, The School of Athens, 1509–11', garden: 'Bosch, The Garden of Earthly Delights, about 1490–1510', 'bosch-hell': 'Bosch, The Garden of Earthly Delights, detail', 'bosch-eden': 'Bosch, The Garden of Earthly Delights, detail', temeraire: 'Turner, The Fighting Temeraire, 1839', orrery: 'Wright of Derby, The Orrery, about 1766', wanderer: 'Friedrich, Wanderer above the Sea of Fog, about 1818', philosopher: 'Rembrandt, Philosopher in Meditation, 1632', goya: 'Goya, The Sleep of Reason Produces Monsters, 1799', tulp: 'Rembrandt, The Anatomy Lesson of Dr Tulp, 1632', death: 'Bruegel, The Triumph of Death, about 1562', 'death-table': 'Bruegel, The Triumph of Death, detail', isle: 'Böcklin, Isle of the Dead, 1880', babel: 'Bruegel, The Tower of Babel, 1563', wave: 'Hokusai, Under the Wave off Kanagawa, about 1831', meninas: 'Velázquez, Las Meninas, 1656', liberty: 'Delacroix, Liberty Leading the People, 1830', raft: 'Géricault, The Raft of the Medusa, 1818–19', artpainting: 'Vermeer, The Art of Painting, about 1666–68', cards: 'Caravaggio, The Cardsharps, about 1594', nightmare: 'Fuseli, The Nightmare, 1781', may3: 'Goya, The Third of May 1808, 1814', icarus: 'After Bruegel, Landscape with the Fall of Icarus, about 1558', train: 'Turner, Rain, Steam and Speed, 1844', hunters: 'Bruegel, The Hunters in the Snow, 1565', monk: 'Friedrich, The Monk by the Sea, 1808–10', issus: 'Altdorfer, The Battle of Alexander at Issus, 1529', geographer: 'Vermeer, The Geographer, 1669', alchemist: 'Wright of Derby, The Alchemist Discovering Phosphorus, 1771', keys: 'Perugino, Delivery of the Keys, 1481–82', pandemonium: 'John Martin, Pandemonium, 1841', leviathan: 'Abraham Bosse, frontispiece to Leviathan, 1651, detail', starry: 'Van Gogh, The Starry Night, 1889', ancient: 'William Blake, The Ancient of Days, 1794', melencolia: 'Dürer, Melencolia I, 1514', ambassadors: 'Holbein, The Ambassadors, 1533' };
const POS = { pearl: '50% 38%', judith: '55% 50%', saturn: '50% 18%', narcissus: '50% 30%', wanderer: '50% 42%', goya: '50% 62%', philosopher: '40% 60%', meninas: '50% 88%', artpainting: '50% 55%', geographer: '50% 45%', alchemist: '60% 72%', ancient: '50% 30%', melencolia: '60% 45%', issus: '50% 62%' };
const TRAILS = [
  ['From Žižek to your phone', 'How a joke about ideology leads, through Lacan, Hegel and Marx, to the feed in your hand.', ['ideology', 'big-other', 'mirror-stage', 'master-slave', 'dialectic', 'commodity-fetishism', 'attention-economy', 'goodhart', 'panopticon']],
  ['Peacocks to infinity', 'Costly tails, costly gifts, lost books, and numbers that never end.', ['spandrels', 'handicap', 'conspicuous', 'gift', 'liminality', 'axial-age', 'hermes', 'voynich', 'library-babel', 'cantor', 'godel']],
  ['Can anyone know anything?', 'From the silence of the mystics to machines that learn, and back to the self.', ['apophatic', 'gettier', 'induction', 'black-box', 'chinese-room', 'hard-problem', 'split-brain', 'theseus', 'banach-tarski']],
  ['Nobody meant this to happen', 'Sensible people, terrible totals.', ['jevons', 'commons', 'schelling', 'simpson', 'arrow', 'veil', 'theodicy']],
  ['How we fool ourselves', 'Famous experiments, famous mistakes, and a brain that fills in the rest.', ['milgram', 'genovese', 'dunning-kruger', 'simpson', 'libet', 'split-brain', 'false-memory', 'hm', 'place-cells', 'memory-palace']],
  ['Younger than they look', 'Ancient things made recently, and the patterns people swear by.', ['golden-ratio', 'invention-tradition', 'tarot', 'hermes', 'alchemy', 'dee', 'voynich', 'zipf', 'benford']],
  ['Is anyone in there?', 'A butterfly, a chariot, a chatbot and a teddy bear.', ['butterfly', 'anatta', 'theseus', 'split-brain', 'capgras', 'blindsight', 'chinese-room', 'turing-test', 'eliza', 'transitional', 'mirror-stage']],
  ['Who rules, and how would we know?', 'From the giant made of people to a city with no palace.', ['leviathan', 'legibility', 'knowledge-problem', 'commons', 'grotius', 'terra-nullius', 'easter-island', 'bronze-collapse', 'linear-b', 'indus', 'gobekli']],
  ['What nearly did not survive', 'Torn papyrus, one scorched manuscript, a hidden book, and cities whose builders were denied.', ['sappho', 'beowulf', 'gilgamesh', 'popol-vuh', 'maya', 'cahokia', 'great-zimbabwe', 'benin', 'achebe', 'orientalism', 'arabian-nights']],
  ['What the judges wrote down', 'Ordinary people, heard because someone was putting them on trial.', ['martin-guerre', 'menocchio', 'benandanti', 'salem', 'templars', 'cathars', 'mani', 'gnostics']],
  ['What do we owe each other?', 'From the golden rule to a pianist who does not play.', ['golden-rule', 'mozi', 'mencius', 'levinas', 'weil-attention', 'silence', 'beckett']]
];
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safe = u => /^https:\/\//.test(u) ? esc(u) : '#';
const yr = y => y < 0 ? `about ${-y} BC` : y;
const olib = (a, t) => 'https://openlibrary.org/search?q=' + encodeURIComponent(`${t} ${a}`);

// ---------- Saved state: this browser at once, and the reader's private database when signed in ----------
let S = { items: {}, prefs: { lv: 2, bal: 50, mute: [], mode: 'auto', cols: [], t: 0 }, days: { t: 0, d: {} } };
let col = null, ready = false, sync = 'local'; const dirty = new Set(), busy = new Set();
try { const o = JSON.parse(localStorage.getItem('noesis') || 'null'); if (o?.items) S = { ...S, ...o, prefs: { ...S.prefs, ...o.prefs } }; } catch { }
const it = id => S.items[id] ||= {};
const docOf = k => k === '_prefs' ? S.prefs : k === '_days' ? S.days : S.items[k];
let lsT, dbT;
function touch(k) { const d = docOf(k); if (d) d.t = Date.now(); dirty.add(k); clearTimeout(lsT); lsT = setTimeout(local, 150); clearTimeout(dbT); dbT = setTimeout(flush, 1200); }
function local() { const j = JSON.stringify(S); try { localStorage.setItem('noesis', j); } catch { } window.noesis?.save(j); }
async function flush() {
  if (!col || !ready) return;
  for (const k of [...dirty]) { if (busy.has(k)) continue; const d = docOf(k); dirty.delete(k); if (!d) continue; busy.add(k);
    try { await col.doc(k).set(JSON.parse(JSON.stringify(d))); setSync('synced'); }
    catch (e) { if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') { dirty.add(k); clearTimeout(dbT); dbT = setTimeout(flush, 15000); } else setSync('refused'); }
    finally { busy.delete(k); } }
}
function setSync(s) { if (sync !== s) { sync = s; const e = $('sync'); if (e) e.textContent = SYNC[s]; } }
const SYNC = { local: 'Kept on this device only. Noesis has no accounts, and nothing you do here is sent to us.', synced: 'Saved to your private space, and available on any device where you sign in to Claude.', refused: 'This copy is read-only for you, so your progress stays in this browser.' };
addEventListener('pagehide', () => { leave(); local(); flush(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { leave(); local(); flush(); } else enter(cur); });
const today = f => { const k = R.dayKey(), d = S.days.d[k] ||= {}; f(d); touch('_days'); };

// ---------- Posts ----------
let BASE = [], EXTRA = [], SHARDS = new Map(), FULL = new Map(), TOPICS = {}, HID = new Set(), P = [], by = {}, G = new Map(), editor = false, db = null, uidv = null;
function rebuild() { const ids = new Set(BASE.map(b => b.id)), more = []; for (const p of [...LIBP.values(), ...EXTRA, ...[...SHARDS.values()].flat()]) if (!ids.has(p.id)) { ids.add(p.id); more.push(FULL.get(p.id) || p); } P = [...BASE, ...more].filter(p => !HID.has(p.id)); by = Object.fromEntries(P.map(p => [p.id, p])); G = R.graph(P); }

// ---------- The large library: files under lib/, so its size is not bound by the database ----------
// lib/manifest.json holds { b: number of files, n: ideas, d: ideas per discipline }. An idea lives in file hash(id) % b.
// A reader holds only a working set. tools/library.mjs adds ideas and rebuilds the files; ideas moved there can then leave the database.
let LIB = { b: 0, n: 0, d: {} }, LIBP = new Map(), TITLES = null, titling = null; const got = new Map();
const good = p => p && typeof p.id === 'string' && typeof p.t === 'string' && typeof p.art === 'string' && D[p.d] && F[p.f] && ST[p.st] && [p.src, p.rel, p.read, p.who].every(Array.isArray) && p.q?.[1]?.length > 1;
const fileOf = id => R.hash(id) % LIB.b;
function pull(i) { // one file, fetched once; a failure may be tried again
  if (!got.has(i)) got.set(i, fetch(`lib/${String(i).padStart(4, '0')}.json`).then(r => { if (!r.ok) throw Error('lib ' + r.status); return r.json(); }).then(l => { for (const p of l) if (good(p)) LIBP.set(p.id, p); }).catch(e => { got.delete(i); throw e; }));
  return got.get(i);
}
async function pullAll(L) { L = [...new Set(L)].filter(i => !got.has(i)); if (!L.length) return false; await Promise.allSettled(L.map(pull)); rebuild(); layout = null; return true; }
const mine = n => LIB.b ? pullAll(Object.keys(S.items).filter(id => !by[id]).sort((a, b) => (S.items[b].t || 0) - (S.items[a].t || 0)).slice(0, n).map(fileOf)) : Promise.resolve(false);
let widening = false;
async function widen(n = 2) { // more unread ideas, from files not opened yet
  if (!LIB.b || widening || got.size >= LIB.b) return; widening = true; const L = []; for (let i = Math.random() * LIB.b | 0, k = 0; k < LIB.b && L.length < n; k++, i = (i + 1) % LIB.b) if (!got.has(i)) L.push(i);
  try { await pullAll(L); } finally { widening = false; }
}
function titles() { // every id, title and discipline, fetched only for searching and for avoiding duplicates
  if (!LIB.b) return Promise.resolve(TITLES = []);
  return titling ||= fetch('lib/titles.json').then(r => { if (!r.ok) throw Error('titles'); return r.json(); }).then(l => TITLES = l.filter(x => D[x[2]]).map(([id, t, d, topic]) => ({ id, t, d, topic, hook: '', who: [], rel: [], read: [], src: [], nx: [] }))).catch(e => { titling = null; throw e; });
}
const ALL = () => TITLES?.length ? [...P, ...TITLES.filter(x => !by[x.id])] : P;
const total = () => P.length + Math.max(0, LIB.n - LIBP.size);
const count = k => { let n = LIB.d[k] || 0; for (const p of LIBP.values()) if (p.d === k) n--; return P.reduce((s, p) => s + (p.d === k), Math.max(0, n)); };
async function openLib() { try { const r = await fetch('lib/manifest.json'); if (!r.ok) return; const m = await r.json(); if (!(m.b > 0)) return; LIB = m; await mine(8); await widen(12); if (tab === 'explore') explore(); } catch { } }

// Ideas written in the app load as a short entry first. The full text is fetched when one is about to be read.
const fetching = new Map();
function ensure(id) {
  const p = by[id]; if (!p?.lite) return Promise.resolve(p); if (fetching.has(id)) return fetching.get(id);
  const j = db.doc('ideas/' + id).get().then(s => { if (!s.exists) throw Error('missing'); const o = JSON.parse(s.data().j); if (s.data().chk) o.chk = s.data().chk; Object.assign(p, o); delete p.lite; FULL.set(id, p); if (by[id] && by[id] !== p) { Object.assign(by[id], o); delete by[id].lite; } return p; }).finally(() => fetching.delete(id));
  fetching.set(id, j); return j;
}

// ---------- Feed ----------
const feed = $('feed'); let recent = [], slot = 0, kinds = {}, stir = false, cur = null, t0 = 0, why = {}, queue = [], reviews = new Set(), introduced = false;
const mix = (p) => { const o = p.q[1].map((t, i) => [t, i]); let h = R.hash(p.id); for (let i = o.length - 1; i > 0; i--) { h = Math.imul(h ^ i, 16777619) >>> 0; const j = h % (i + 1);[o[i], o[j]] = [o[j], o[i]]; } return o; };
const threads = p => [...(G.get(p.id) || [])].slice(0, 5).map(([i, w]) => `<button class="thread" data-go="${i}"><b>${esc(by[i].t)}.</b> ${esc(w)}</button>`).join('');
function artHTML(p) {
  const [k, n] = p.art.split(':');
  if (k === 'plate' && PLATES[n]) return `<div class="art plate" data-plate="${n}"></div>`;
  if (k === 'img' && ART[n]) return `<figure class="art pic"><img src="img/${n}.jpg" alt="${esc(ART[n])}" style="object-position:${POS[n] || '50% 50%'}"><figcaption>${esc(ART[n])}</figcaption></figure>`;
  const [w, c] = k === 'big' ? p.art.slice(4).split('|') : [p.t, NAMES[p.d]], bk = p.f === 'book' && p.read[0];
  return `<div class="art big v${R.hash(p.id) % 3} ${p.f}" data-big="${esc(w)}">${bk ? `<p>${esc(p.read[0][0])}<br><i>${esc(p.read[0][1])}</i></p>` : ''}<b>${esc(w)}</b><span>${esc(c || '')}</span></div>`;
}
const quiz = (p, q = p.q[0]) => `<h3>${esc(q)}</h3><div class="opts" data-q="${p.id}">${mix(p).map(([t, i]) => `<button data-o="${i}">${esc(t)}</button>`).join('')}</div><p class="sm" data-ex="${p.id}" aria-live="polite"></p>`;
const canWrite = () => !!(ask && editor && db);
function unwritten(p) { if (!canWrite() || !p.nx?.length) return ''; const h = W.known(ALL()), l = p.nx.filter(t => !h.has(R.words(t).sort().join(' '))); return l.length ? `<p class="nx">Not written yet: ${l.map(t => `<button class="ln" data-write="${esc(t)}" data-in="${p.d}">${esc(t)}</button>`).join(', ')}.</p>` : ''; }
const ARTSY = new Set(['phil', 'psych', 'pol', 'hist', 'soc', 'rel', 'eso', 'lit', 'ling', 'law', 'art', 'geo']);
const ext = (u, t) => `<a href="${safe(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
function further(p) { // searches are labelled as searches; sources are the checked links
  const w = p.src.find(s => /wikipedia/.test(s[1])), t = (w ? w[0].replace('Wikipedia: ', '') : p.t).replace(/ \(.*\)/, ''), q = encodeURIComponent(t);
  return `<p>Search for “${esc(t)}” in ${ext('https://www.bbc.co.uk/search?q=' + encodeURIComponent('In Our Time ' + t), 'BBC radio, for a discussion')}, ${ext('https://www.youtube.com/results?search_query=' + encodeURIComponent(t + ' lecture'), 'recorded lectures')}, ${ext('https://scholar.google.com/scholar?q=' + q, 'Google Scholar')}, ${ARTSY.has(p.d) ? ext('https://philpapers.org/s/' + q, 'PhilPapers') : ext('https://arxiv.org/search/?searchtype=all&query=' + q, 'arXiv')} or the ${ext('https://archive.org/search?query=' + q, 'Internet Archive')}.</p>`;
}
const when = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
// Free editions at Project Gutenberg, chosen by hand for particular ideas (books.json). The build checks each number against Gutenberg's own catalogue.
let SHELF = { works: {}, ideas: {} };
const pg = w => w.g ? `https://www.gutenberg.org/ebooks/${w.g}` : 'https://www.gutenberg.org/ebooks/search/?query=' + encodeURIComponent(`${w.t.split(/[:,]/)[0]} ${w.a}`);
function deeper(p) {
  const free = (SHELF.ideas[p.id] || []).map(k => SHELF.works[k]).filter(Boolean), wiki = p.src.filter(s => /^https:\/\/en\.wikipedia\.org\/wiki\//.test(s[1])).slice(0, 2), b = p.read[0], out = (u, t, x) => `<a class="thread" href="${safe(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b> ${x}</a>`;
  const l = [...free.map(w => out(pg(w), w.t + '.', `${esc(w.a)}. ${w.g ? 'Free to read at Project Gutenberg.' : 'Look for it at Project Gutenberg.'}`)), ...(!free.length && b ? [out(olib(b[0], b[1]), b[1] + '.', `${esc(b[0])}. Find a copy at Open Library.`)] : []), ...wiki.map(s => out(s[1], s[0].replace('Wikipedia: ', '') + '.', 'The background, at Wikipedia.'))];
  return l.length ? `<h3>Go deeper</h3>${l.join('')}` : '';
}
const made = p => p.made ? '<p class="made">Written by Claude in December 2026. Some of its facts were compared with the encyclopedia page under Sources. No person has reviewed it.</p>' : p.own ? '<p class="made">Written by Claude in December 2026 from general knowledge. The link under Sources is for checking it: the text has not been compared with it line by line.</p>' : p.gen ? `<p class="made">Written by Claude on ${when(p.gen)} ${p.src.length ? 'from the web pages listed under Sources' : 'without web sources'}. ${p.chk ? `Checked again on ${when(p.chk.at)}: ${esc(p.chk.t)}` : 'Nobody has reviewed it.'}</p>` : '';
function shell(p) { const e = document.createElement('article'); e.className = 'card cloth shut'; e.style.setProperty('--c', D[p.d][1]); e.dataset.id = p.id; e.setAttribute('aria-label', p.t); e.innerHTML = `${artHTML(p)}<div class="txt"><p class="meta">${esc(NAMES[p.d])}.</p><h2>${esc(p.t)}</h2><p class="hook">${esc(p.hook)}</p><button class="btn read" data-open>${p.art.startsWith('plate') ? 'Open and try it' : 'Read it'}</button><p data-wait>Fetching the rest…</p></div>`; return e; }
function card(p, reason) {
  const e0 = p.lite && shell(p); if (e0) return e0;
  const l = S.prefs.lv, e = document.createElement('article'), x = it(p.id), open = l >= 4, notes = l >= 3 || x.r;
  e.className = 'card cloth shut'; e.style.setProperty('--c', D[p.d][1]); e.dataset.id = p.id; e.setAttribute('aria-label', p.t);
  e.innerHTML = `${artHTML(p)}<div class="txt"><p class="meta">${esc(NAMES[p.d])}. ${esc(F[p.f])}${p.f === 'whatif' ? '' : '.'} <button data-st="${esc(p.st)}">${esc(p.st)}</button></p>
    <h2>${esc(p.t)}</h2><p class="hook">${esc(p.hook)}</p><button class="btn read" data-open>${p.art.startsWith('plate') ? 'Open and try it' : 'Read it'}</button>
    <div class="body"><p>${esc(p.body)}</p>${p.ctx ? `<p>${esc(p.ctx)}</p>` : ''}<p><i>Why it matters.</i> ${esc(p.why)}${l >= 2 ? ' ' + esc(p.deep) : ''}</p></div>${made(p)}${L.can ? `<div class="btns pod" data-podbox="${p.id}">${podBtns(p.id)}</div>` : ''}
    ${p.poll ? `<div class="aside"><h3>${esc(p.poll.q)}</h3><div class="opts" data-poll="${p.id}">${p.poll.o.map((o, i) => `<button data-o="${i}" ${x.p === i ? 'class="y"' : ''}>${esc(o[0])}</button>`).join('')}</div><p class="sm" aria-live="polite">${x.p >= 0 ? esc(p.poll.o[x.p][1]) : ''}</p></div>` : ''}
    <h3>From here</h3>${threads(p)}${unwritten(p)}
    ${deeper(p)}
    <button class="more" data-more aria-expanded="${open}">Notes, sources and a question</button>
    <div class="deep" ${open ? '' : 'hidden'}>
      ${quiz(p)}
      <h3>Notes</h3><p data-notes="${p.id}">${notes ? esc(p.adv) : 'Answer the question correctly to open these, or choose a higher level in Profile.'}</p>
      <h3>Sources</h3><ul>${p.src.map(s => `<li>${ext(s[1], s[0])}</li>`).join('')}</ul>
      ${p.read.length ? `<h3>Books</h3><ul>${p.read.map(r => `<li><i>${esc(r[1])}</i>, ${esc(r[0])}, ${esc(yr(r[2]))}. ${ext(olib(r[0], r[1]), 'Open Library')}, ${ext('https://archive.org/search?query=' + encodeURIComponent(r[1] + ' ' + r[0]), 'Internet Archive')}</li>`).join('')}</ul>` : ''}
      <h3>Listen, watch, dig</h3>${further(p)}
      ${p.who?.length ? `<h3>People</h3><p>${p.who.map(w => `<button class="ln" data-who="${esc(w)}">${esc(w)}</button>`).join(', ')}</p>` : ''}
      <h3><label for="n-${p.id}">Your note</label></h3><textarea id="n-${p.id}" rows="2" data-note="${p.id}" placeholder="Only you can see this">${esc(x.n || '')}</textarea>
      <p class="btns" style="margin-top:12px"><button class="ln" data-col="${p.id}">Add to a collection</button><button class="ln" data-flag="${p.id}">Report an error</button>${p.gen && editor ? `${ask ? `<button class="ln" data-chk="${p.id}">Check it against the web</button>` : ''}<button class="ln" data-out="${p.id}">Take it out</button>` : ''}</p>
    </div>${reason ? `<p class="why">${esc(reason)}</p>` : ''}<button class="btn next" data-next>Next idea</button></div>`;
  return e;
}
function special(c, html, key) { const e = document.createElement('article'); e.className = 'card solo cloth'; e.style.setProperty('--c', c); e.dataset.k = key; e.innerHTML = `<div class="txt">${html}</div>`; return e; }
function reviewCard(p) { return special(D[p.d][1], `<p class="meta">Do you remember? ${esc(NAMES[p.d])}.</p><h2>${esc(p.t)}</h2>${quiz(p)}<button class="thread" data-go="${p.id}"><b>Read it again.</b> ${esc(p.hook)}</button>`, 'review'); }
// A guess before reading. It is only for fun: it is kept apart from the review questions, so a miss is never held against anyone.
function guessCard(p) { const e = special(D[p.d][1], `<p class="meta">Have a guess. ${esc(NAMES[p.d])}.</p><h2>${esc(p.t)}</h2><p class="hook">${esc(p.hook)}</p><h3>${esc(p.q[0])}</h3><div class="opts" data-guess="${p.id}">${mix(p).map(([t, i]) => `<button data-o="${i}">${esc(t)}</button>`).join('')}</div><p class="sm" aria-live="polite"></p>`, 'guess'); e.classList.add('guess'); e.dataset.gid = p.id; return e; }
function guessed(box, i) {
  if (box.dataset.done) return; box.dataset.done = 1; const p = by[box.dataset.guess], ok = i === p.q[2]; for (const b of box.children) { b.disabled = true; b.className = +b.dataset.o === p.q[2] ? 'y' : +b.dataset.o === i ? 'n' : ''; }
  it(p.id).g = ok ? 2 : 1; touch(p.id); let n = 0, r = 0; today(d => { n = d.gn = (d.gn || 0) + 1; r = d.gr = (d.gr || 0) + (ok ? 1 : 0); });
  feed.focus({ preventScroll: true }); const o = box.nextElementSibling; o.textContent = `${ok ? 'Yes.' : 'Not quite.'} ${p.q[3]}${n > 1 ? ` That is ${r} of ${n} today.` : ''}`; o.insertAdjacentHTML('afterend', `<button class="btn" data-go="${p.id}">Read the story</button>`);
}
// The last line of an essay names what is waiting below it
function tease(e = cur) { const b = e?.querySelector('[data-next]'), n = e?.nextElementSibling; if (b && n) b.textContent = n.dataset.id && by[n.dataset.id] ? 'Next: ' + by[n.dataset.id].t : n.dataset.k === 'guess' ? 'Next: have a guess' : 'Next idea'; }
function dailyCard() { // which reason really links two ideas
  const h = R.hash('d' + R.dayKey()), E = P.flatMap(p => p.rel.filter(r => by[r[0]]).map(r => [p, by[r[0]], r[1]])), [a, b, w] = E[h % E.length], o = [[w, 1]];
  for (let k = 7; o.length < 3; k += 13) { const e = E[(h + k * 31) % E.length]; if (!o.some(x => x[0] === e[2]) && e[0] !== a && e[1] !== b && e[0] !== b) o.push([e[2], 0]); }
  o.sort((x, y) => R.hash(x[0] + h) - R.hash(y[0] + h));
  return special('#f1cb48', `<p class="meta">One for today.</p><h2>What joins these two?</h2><p class="hook">${esc(a.t)} and ${esc(b.t)}</p><div class="opts" data-daily>${o.map(x => `<button data-o="${x[1]}">${esc(x[0])}</button>`).join('')}</div><p class="sm" aria-live="polite"></p><h3>Need a hint?</h3><button class="thread" data-go="${a.id}"><b>${esc(a.t)}.</b> ${esc(a.hook)}</button><button class="thread" data-go="${b.id}"><b>${esc(b.t)}.</b> ${esc(b.hook)}</button>`, 'daily');
}
function dress(e) { const pl = e.querySelector('[data-plate]'); if (pl) PLATES[pl.dataset.plate](pl, P); const b = e.querySelector('[data-big]'); if (b) figs.observe(b); }
function mount(e, before = null) { feed.insertBefore(e, before); io.observe(e); dress(e); const id = e.dataset.id;
  if (id && by[id]?.lite) ensure(id).then(p => { const y = e.querySelector('.why')?.textContent || e.dataset.why; e.innerHTML = card(p, y).innerHTML; dress(e); if (e === cur) { t0 = performance.now(); paint(); } }, () => { const w = e.querySelector('[data-wait]'); if (w) w.textContent = 'The rest could not be fetched. It will try again next time.'; });
  return e; }
const figs = new ResizeObserver(l => l.forEach(x => setBig(x.target))); document.fonts?.ready.then(() => feed.querySelectorAll('[data-big]').forEach(setBig));
function grow(n = 3) {
  if (LIB.b && P.reduce((s, p) => s + !it0(p.id).s, 0) < 250) widen();
  for (let k = 0; k < n; k++) {
    if (queue.length) { const id = queue.shift(); if (by[id]) { recent.push(id); mount(card(by[id], 'You are walking a trail.')).dataset.fix = 1; } continue; }
    if (slot === 2 && !(S.days.d[R.dayKey()] || {}).dl && !feed.querySelector('[data-k=daily]')) mount(dailyCard());
    if (slot % 4 === 1) { const p = R.due(P, S.items).find(p => !reviews.has(p.id)); if (p?.lite) ensure(p.id).catch(() => { }); else if (p) { reviews.add(p.id); mount(reviewCard(p)); } }
    if (slot >= 5 && canWrite() && S.prefs.grow === undefined && !feed.querySelector('[data-k=grow]')) mount(growCard());
    if (slot % 4 === 3 && feed.lastElementChild?.dataset.k !== 'guess') { const g = R.next(P.filter(p => !p.lite && !it0(p.id).g && p.q?.[1]?.length > 2), S.items, S.prefs, recent, 0, NAMES); if (g && !it0(g.id).s) { recent.push(g.id); mount(guessCard(by[g.id])); } }
    const x = R.next(P, S.items, S.prefs, recent, slot++, NAMES);
    if (!x) { if (!feed.querySelector('article')) mount(special('#f1cb48', '<h2>Every discipline is muted</h2><p>Turn at least one back on in Profile.</p>', 'none')); return; }
    recent.push(x.id); kinds[x.id] = x.k; { const e = card(by[x.id], x.why); e.dataset.why = x.why; mount(e); }
  }
}
// A cover opens into its essay in place. Opening is the clearest sign of interest, so it is recorded.
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function unfold(e, quiet) {
  if (!e.classList.contains('shut')) return; e.classList.remove('shut'); const id = e.dataset.id; it(id).o = 1; touch(id);
  if (!quiet) feed.focus({ preventScroll: true }); if (!quiet && innerWidth < 900) e.querySelector('h2').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
}
function heart(x, y) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'heart'); s.setAttribute('aria-hidden', 'true'); s.style.left = x + 'px'; s.style.top = y + 'px'; s.innerHTML = '<path d="M12 21C5 15.500 2 12 2 8.300 2 5.300 4.300 3 7.200 3 9.200 3 11 4.100 12 5.800 13 4.100 14.800 3 16.800 3 19.700 3 22 5.300 22 8.300 22 12 19 15.500 12 21z"/>'; document.body.append(s); setTimeout(() => s.remove(), 760); }
let tap = [0, null];
function tapped(e) { // double tap on the picture likes it; one tap on the words opens the essay
  const c = e.target.closest('.card'), id = c?.dataset.id; if (!id || e.target.closest('a,input,textarea,label')) return;
  if (e.target.closest('.txt')) { if (c.classList.contains('shut')) unfold(c); return; }
  if (!e.target.closest('.art') || e.target.closest('.cell')) return;
  if (tap[1] === c && e.timeStamp - tap[0] < 340) { tap = [0, null]; window.noesis?.tick(); heart(e.clientX, e.clientY); const x = it(id); if (x.l !== 1) { x.l = 1; touch(id); replan(); paint(); } } else tap = [e.timeStamp, c];
}
// When a reaction is strong enough to change the picture, drop what was queued below and choose again.
// The very next card stays: it is already drawn, so a quick flick never meets a blank.
function replan() {
  stir = false; if (!cur || queue.length) return; const later = []; for (let n = cur.nextSibling?.nextSibling; n; n = n.nextSibling) if (!n.dataset.fix && (!n.dataset.k || n.dataset.k === 'guess')) later.push(n);
  for (const n of later) { io.unobserve(n); n.remove(); const i = recent.lastIndexOf(n.dataset.id || n.dataset.gid); if (i >= 0) recent.splice(i, 1); if (n.dataset.id) slot = Math.max(0, slot - 1); } grow(3);
}
const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && tab === 'feed') { if (cur !== e.target) { leave(); cur = e.target; for (const o of feed.querySelectorAll('.on')) o.classList.remove('on'); cur.classList.add('on'); if (stir) replan(); enter(cur); paint(); } } }, { root: feed, rootMargin: '-49% 0px -49% 0px' });
function enter(e) { tend(); t0 = e?.dataset.id && tab === 'feed' && !document.hidden ? performance.now() : 0; if (e && [...feed.children].indexOf(e) >= feed.children.length - 4) grow(); tease(e); }
function leave() {
  if (!t0 || !cur?.dataset.id) return; const s = Math.min(180, (performance.now() - t0) / 1000), id = cur.dataset.id, x = it(id); t0 = 0; if (s < .8) return;
  const was = x.x; x.d = Math.round(((x.d || 0) + s) * 10) / 10; x.s = (x.s || 0) + 1; x.f ||= Date.now(); if (kinds[id]) x.k = kinds[id]; if (x.o && by[id] && x.d >= R.seconds(by[id]) * .6) x.x = 1; if (x.x !== was || x.o || s < 2) stir = true;
  touch(id); today(d => { d.s = Math.round((d.s || 0) + s); if (x.x && !was) d.r = (d.r || 0) + 1; });
}
function reset(first) { leave(); feed.textContent = ''; cur = null; recent = []; slot = 0; reviews.clear(); if (first && by[first]) { recent.push(first); unfold(mount(card(by[first])), 1); } grow(4); feed.scrollTop = 0; cur = feed.querySelector('article'); enter(cur); paint(); }
function goTo(id) { // open an idea right after the present one, without leaving the feed
  if (!by[id]) { if (LIB.b && !got.has(fileOf(id))) pullAll([fileOf(id)]).then(() => by[id] ? goTo(id) : toast('That idea could not be opened.')); return; } show('feed'); const n = cur?.nextSibling, e = n?.dataset?.id === id ? n : mount(card(by[id], cur?.dataset.id && G.get(id)?.has(cur.dataset.id) ? `You followed a thread from ${by[cur.dataset.id].t}.` : 'You chose it.'), n || null); if (!recent.includes(id)) recent.push(id); unfold(e, 1); e.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
}

// ---------- Actions ----------
let voice = null, talking = false;
function paint() {
  const p = by[cur?.dataset.id], x = p ? it(p.id) : {}; const c = tab === 'feed' && cur ? cur.style.getPropertyValue('--c') : '#f1cb48'; document.body.style.setProperty('--c', c); $('where').textContent = tab === 'feed' && !p ? 'Scroll deeper. Think differently.' : '';
  $('acts').hidden = tab !== 'feed'; const a = (k, l, on) => `<button data-a="${k}" ${on === undefined ? '' : `aria-pressed="${!!on}"`} ${p ? '' : 'disabled'}>${l}</button>`;
  $('acts').innerHTML = a('like', x.l === 1 ? 'Liked' : 'Like', x.l === 1) + a('save', x.v ? 'Saved' : 'Save', x.v) + a('hole', 'Follow') + (voice || L.can ? a('listen', talking || PL.on ? 'Stop' : 'Listen', talking || PL.on) : '') + a('share', 'Share') + a('less', 'Less');
}
let tt; function toast(m) { const e = $('toast'); e.textContent = m; e.className = ''; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 3200); }
async function say(p) {
  if (!voice) return PL.on ? PL.stop() : aloud(cur);
  const stop = () => { talking = false; paint(); }; if (talking) { voice.stop(); return stop(); }
  talking = true; paint(); try { await voice.speak([p.t + '.', p.hook, p.body, p.ctx || '', p.why].join(' ').slice(0, 1990), { language: 'en' }); } catch (e) { if (e?.code === 'not_granted') voice = null; if (e?.code && !/stop|replac/.test(e.code + (e.message || ''))) toast('Narration is not available right now.'); } stop();
}
// Listening: the essay opens and each paragraph is marked as it is read. Scrolling away is allowed; the voice carries on.
let reading = null, lines = [];
const sayPrefs = () => ({ r: 1, v: '', go: 1, ...S.prefs.say });
const PL = L.player({
  part(k) { if (episode) return; lines.forEach((e, i) => e.classList.toggle('saying', i === k)); if (tab === 'feed' && cur === reading && lines[k]) { const b = lines[k].getBoundingClientRect(), f = feed.getBoundingClientRect(); if (k && (b.top < f.top || b.bottom > f.bottom)) feed.scrollBy({ top: b.top - f.top - f.height * .2, behavior: calm() ? 'auto' : 'smooth' }); } },
  state: bar, fail() { episode = null; bar(); toast('This device has no voice that can read aloud here.'); },
  end() { if (episode) return podDone(); const from = reading; if (!sayPrefs().go) return bar(); if (feed.lastElementChild === from) grow(); let n = from.isConnected ? from.nextElementSibling : cur; while (n && !n.dataset.id) { n = n.nextElementSibling; if (!n) { grow(); n = feed.lastElementChild; if (!n?.dataset.id) break; } } if (!n?.dataset.id || n === from) return bar(); if (cur === from && tab === 'feed') n.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); aloud(n); }
}, sayPrefs);
function aloud(e) {
  const p = by[e?.dataset.id]; if (!p) return; if (p.lite) { ensure(p.id).then(() => aloud(e), () => toast('The rest could not be fetched.')); return; }
  episode = null; for (const x of lines) x.classList.remove('saying'); unfold(e, 1); reading = e; lines = [e.querySelector('h2'), e.querySelector('.hook'), ...e.querySelectorAll('.body p')]; PL.start(lines.map(x => x.textContent)); paint();
}
function bar() {
  if (!PL.on && episode) { episode = null; podShow(); } { const n = $('p-now'); n.hidden = !episode; n.textContent = episode ? `Podcast. ${by[episode]?.t || ''}${pods().filter(i => i !== episode).length ? `, then ${pods().filter(i => i !== episode).length} more` : ''}` : ''; }
  const o = $('player'), was = !o.hidden; o.hidden = !PL.on; if (!PL.on) for (const x of lines) x.classList.remove('saying'); if (was === o.hidden) paint(); if (!PL.on) return;
  o.style.setProperty('--done', PL.done); $('p-play').textContent = PL.playing ? 'Pause' : 'Play'; $('p-rate').textContent = sayPrefs().r + '×';
}
// The podcast queue: ideas read as two-voice episodes, one after another. The queue is kept with the reader's other settings.
let episode = null;
const pods = () => S.prefs.pod || [], setPods = l => { S.prefs.pod = l; touch('_prefs'); podShow(); if (PL.on) bar(); };
const episodeOf = p => { const n = [...(G.get(p.id) || [])].find(([i]) => by[i]); return script(p, { hash: R.hash(p.id), field: NAMES[p.d], status: ST[p.st], notes: S.prefs.lv >= 3, options: mix(p).map(x => x[0]), next: n && [by[n[0]].t, n[1]] }); };
function podBtns(id) { return pods().includes(id) ? `<button class="btn on" data-pod="play" data-pid="${id}">${episode === id ? 'Playing' : 'Play episode'}</button><button class="ln" data-pod="rm" data-pid="${id}">Take out of queue</button>` : `<button class="btn" data-pod="add" data-pid="${id}">Turn this into a podcast</button>`; }
function podShow() { for (const b of document.querySelectorAll('[data-podbox]')) b.innerHTML = podBtns(b.dataset.podbox); if (tab === 'library' && lib === 'Podcast') library(); }
const fetchIdea = async id => { if (!by[id] && LIB.b) await pullAll([fileOf(id)]); if (!by[id]) throw Error('missing'); return ensure(id); };
async function podPlay(id) { try { const p = await fetchIdea(id); for (const x of lines) x.classList.remove('saying'); episode = id; PL.start(episodeOf(p)); podShow(); paint(); } catch { episode = null; toast('That episode could not be opened.'); bar(); } }
function podDone() { const l = pods(), i = l.indexOf(episode), left = l.filter(x => x !== episode), n = left[i < 0 ? 0 : i] ?? left[0]; setPods(left); if (n) podPlay(n); else { episode = null; bar(); podShow(); toast('That was the last episode in your queue.'); } }
function podAct(k, id) {
  if (k === 'add') { if (!pods().includes(id)) setPods([...pods(), id]); touch(id); toast(PL.on && episode ? 'Added to your queue. It will play after the others.' : `Added to your podcast queue. ${pods().length > 1 ? `${pods().length} episodes are waiting in Library.` : 'Find it in Library, under Podcast.'}`); }
  if (k === 'rm') { if (episode === id) PL.stop(); setPods(pods().filter(x => x !== id)); }
  if (k === 'top') setPods([id, ...pods().filter(x => x !== id)]);
  if (k === 'play') { if (episode === id) PL.toggle(); else podPlay(id); }
}
function podList() {
  const l = pods(); if (!L.can) return '<p class="empty">This browser cannot read aloud.</p>'; if (!l.length) return '<p class="empty">Nothing queued yet. Open any idea and press Turn this into a podcast. Two voices will talk you through it.</p>';
  const need = l.filter(id => !by[id]); if (need.length && LIB.b) pullAll(need.map(fileOf)).then(ch => { if (ch) podShow(); });
  const known = l.filter(id => by[id] && !by[id].lite), m = known.reduce((n, id) => n + minutes(episodeOf(by[id]), sayPrefs().r), 0);
  return `<p class="sm" style="margin:10px 0">${l.length} ${l.length === 1 ? 'episode' : 'episodes'}, about ${m} ${m === 1 ? 'minute' : 'minutes'}. Each leaves the queue once it has played.</p>${episode ? '' : `<button class="btn on" data-pod="play" data-pid="${l[0]}" style="margin-bottom:14px">Play the queue</button>`}<div class="list">${l.map((id, i) => by[id] ? `<div class="ep">${row(by[id], `${episode === id ? 'Playing now. ' : ''}${by[id].lite ? '' : `About ${minutes(episodeOf(by[id]), sayPrefs().r)} min. `}${NAMES[by[id].d]}.`)}<p class="btns"><button class="ln" data-pod="play" data-pid="${id}">${episode === id ? 'Pause or play' : 'Play'}</button>${i ? `<button class="ln" data-pod="top" data-pid="${id}">Move to top</button>` : ''}<button class="ln" data-pod="rm" data-pid="${id}">Remove</button></p></div>` : '').join('')}</div>`;
}
const setSay = o => { S.prefs.say = { ...sayPrefs(), ...o }; touch('_prefs'); };
function voiceBox() {
  const draw = () => { const o = sayPrefs(), V = L.voices(), pickV = (id, l, v, d) => `<p style="margin-top:10px"><label for="${id}">${l}</label></p><select id="${id}"><option value="">${d}</option>${V.map(x => `<option ${x.name === v ? 'selected' : ''} value="${esc(x.name)}">${esc(x.name)} (${esc(x.lang)})</option>`).join('')}</select>`; return `<h3>Listening</h3>${V.length > 1 ? pickV('vs', 'Voice', o.v, 'Your device’s usual voice') + pickV('vs2', 'Second voice, for podcasts', o.v2, 'Choose one for me') : ''}<p style="margin-top:14px">When an idea ends</p><div class="btns" style="margin-top:6px"><button class="btn ${o.go ? 'on' : ''}" data-go1="1">Read the next</button><button class="btn ${o.go ? '' : 'on'}" data-go1="0">Stop</button></div><p class="sm" style="margin-top:14px">The voices come with your device, so they differ from phone to phone. You can often add better ones in its accessibility settings.</p><div class="btns"><button class="btn" data-x>Done</button></div>`; };
  dialog(draw(), e => { const b = e.target.closest('[data-go1]'); if (b) { setSay({ go: +b.dataset.go1 }); $('dlg').innerHTML = draw(); hook(); } }); const hook = () => { for (const [i, k] of [['vs', 'v'], ['vs2', 'v2']]) { const v = $(i); if (v) v.onchange = () => { setSay({ [k]: v.value }); PL.again(); }; } }; hook();
}
$('player').onclick = e => { const k = e.target.closest('button')?.dataset.p; if (k === 'play') PL.toggle(); if (k === 'back') PL.jump(-1); if (k === 'skip') PL.jump(1); if (k === 'stop') PL.stop(); if (k === 'voice') voiceBox(); if (k === 'rate') { const R = [1, 1.25, 1.5, .8]; setSay({ r: R[(R.indexOf(sayPrefs().r) + 1) % R.length] }); bar(); PL.again(); } };

// Sharing: a picture made on this device, with the link beside it. It is ready before the button is pressed, because phones only open the share sheet straight after a tap.
function shareBox(p) {
  const link = window.noesis?.link?.(p.id) || '', text = `${p.t}\n${p.hook}`, body = `${text}\n\n${p.body}${p.src[0] ? `\n\nSource: ${p.src[0][1]}` : ''}`; let shape = 'post', file = null, url = '', turn = 0;
  const [k, n] = p.art.split(':'), img = k === 'img' && ART[n], [big, under] = k === 'big' ? p.art.slice(4).split('|') : [NAMES[p.d], ''];
  const canFile = () => { try { return !!navigator.canShare?.({ files: [file] }); } catch { return false; } };
  const draw = () => `<h3>Share this idea</h3><div class="shot ${shape}">${url ? `<img src="${url}" alt="A card with the title and opening line of ${esc(p.t)}">` : '<p>Making the picture…</p>'}</div><div class="chips">${[['post', 'Post'], ['story', 'Story']].map(([a, b]) => `<button data-shape="${a}" class="${shape === a ? 'on' : ''}">${b}</button>`).join('')}</div><div class="btns">${file && canFile() ? '<button class="btn on" data-s="file">Share picture</button>' : ''}${file ? '<button class="btn" data-s="save">Save picture</button>' : ''}${window.noesis?.sharing ? '<button class="btn" data-s="link">Send as text</button>' : ''}<button class="btn" data-s="copy">${link ? 'Copy link' : 'Copy text'}</button><button class="btn" data-x>Close</button></div>`;
  const show = () => { if ($('dlg').open) $('dlg').innerHTML = draw(); };
  async function make() {
    const me = ++turn; file = null; if (url) URL.revokeObjectURL(url); url = ''; show();
    try { const b = await picture(p, { shape, ink: D[p.d][1], field: NAMES[p.d], img: img && `img/${n}.jpg`, credit: img, pos: POS[n], big, under, dark: p.f === 'mystery', link: link.replace(/^https?:\/\/|\/?#.*$/g, '') }); if (me !== turn || !$('dlg').open) return; file = new File([b], `noesis-${p.id.slice(0, 40)}.jpg`, { type: 'image/jpeg' }); url = URL.createObjectURL(b); show(); }
    catch { if (me === turn) { show(); const q = $('dlg').querySelector('.shot p'); if (q) q.textContent = 'The picture could not be made. You can still send the words.'; } }
  }
  dialog(draw(), async e => {
    const b = e.target.closest('button'), s = b?.dataset.s; if (!b) return; if (b.dataset.shape) { shape = b.dataset.shape; return make(); }
    if (s === 'file') try { await navigator.share({ files: [file], text: link ? `${p.t}\n${link}` : p.t }); $('dlg').close(); } catch (x) { if (x?.name !== 'AbortError') toastOver('Your phone would not open its share sheet. Save the picture instead.'); }
    if (s === 'save') { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); }
    if (s === 'link') { if (await window.noesis.share(p.t, link ? text : body, p.id)) $('dlg').close(); else toastOver('That could not be shared.'); }
    if (s === 'copy') try { await navigator.clipboard.writeText(link || body); toastOver(link ? 'Link copied.' : 'Copied with its source.'); } catch { toastOver('Copying was blocked by the browser.'); }
  });
  $('dlg').addEventListener('close', () => { turn++; if (url) URL.revokeObjectURL(url); }, { once: true }); make();
}
const toastOver = m => { const d = $('dlg'); if (!d.open) return toast(m); let o = d.querySelector('.said'); if (!o) { o = document.createElement('p'); o.className = 'said'; o.setAttribute('role', 'status'); d.append(o); } o.textContent = m; }; // a dialog covers the ordinary toast
$('acts').onclick = async e => {
  const k = e.target.closest('[data-a]')?.dataset.a, p = by[cur?.dataset.id]; if (!k || !p) return; const x = it(p.id);
  if (k === 'like') { window.noesis?.tick(); x.l = x.l === 1 ? 0 : 1; touch(p.id); replan(); toast(x.l ? 'More along these lines coming up.' : 'Taken back.'); }
  if (k === 'save') { x.v = x.v ? 0 : 1; x.vt = Date.now(); touch(p.id); replan(); toast(x.v ? 'Saved to your library.' : 'Removed from your library.'); }
  if (k === 'less') { x.l = -1; touch(p.id); replan(); toast(`You will see less ${NAMES[p.d]}, and not this again.`); cur.nextElementSibling?.scrollIntoView({ behavior: 'smooth' }); }
  if (k === 'hole') { walk = [p.id]; show('holes'); }
  if (k === 'listen') say(p);
  if (k === 'share') shareBox(p);
  paint();
};
function answer(p, i, box) {
  const right = i === p.q[2], x = it(p.id); if (box.dataset.done) return; box.dataset.done = 1;
  for (const b of box.children) { b.disabled = true; if (+b.dataset.o === p.q[2]) b.className = 'y'; else if (+b.dataset.o === i) b.className = 'n'; }
  S.items[p.id] = R.grade(x, right); touch(p.id); today(d => { d.q = (d.q || 0) + 1; if (right) d.c = (d.c || 0) + 1; });
  box.nextElementSibling.textContent = `${right ? 'Yes.' : 'Not quite.'} ${p.q[3]} This question returns in ${R.GAPS[S.items[p.id].b]} ${R.GAPS[S.items[p.id].b] === 1 ? 'day' : 'days'}.`;
  if (right) feed.querySelectorAll(`[data-notes="${CSS.escape(p.id)}"]`).forEach(n => n.textContent = p.adv);
}
feed.onclick = e => {
  const t = e.target.closest('button'); if (!t) return tapped(e); const d = t.dataset, box = t.closest('.opts');
  if (d.pod) return podAct(d.pod, d.pid);
  if ('open' in d) return unfold(t.closest('.card')); if ('next' in d) return t.closest('.card').nextElementSibling?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
  if (d.go) return goTo(d.go);
  if (d.st) return dialog(`<h3>${esc(d.st)}</h3><p>${esc(ST[d.st])}</p>`);
  if ('more' in d) { const x = t.nextElementSibling, q = by[cur?.dataset.id]; x.hidden = !x.hidden; t.setAttribute('aria-expanded', !x.hidden); if (!x.hidden && q) { it(q.id).m = 1; touch(q.id); } return; }
  if (d.who) { walk = ['w:' + d.who]; return show('holes'); }
  if (d.write) return request(d.write, d.in, t); if (d.chk) return recheck(d.chk, t); if (d.out) return takeOut(d.out); if (d.grow !== undefined) { setGrow(+d.grow); cur?.nextElementSibling?.scrollIntoView({ behavior: 'smooth' }); return; }
  if (d.col) return collect(d.col); if (d.flag) return report(d.flag);
  if (box?.dataset.guess) return guessed(box, +d.o);
  if (box?.dataset.q) return answer(by[box.dataset.q], +d.o, box);
  if (box?.dataset.poll) { const p = by[box.dataset.poll], i = +d.o; it(p.id).p = i; touch(p.id);[...box.children].forEach((b, k) => b.className = k === i ? 'y' : ''); box.nextElementSibling.textContent = p.poll.o[i][1]; return; }
  if (box && 'daily' in box.dataset && !box.dataset.done) { box.dataset.done = 1;[...box.children].forEach(b => { b.disabled = true; b.className = b.dataset.o === '1' ? 'y' : b === t ? 'n' : ''; }); const ok = d.o === '1'; box.nextElementSibling.textContent = ok ? 'That is the link. A new pair arrives tomorrow.' : 'Those words join two other ideas. The highlighted one is right.'; today(x => { x.dl = ok ? 2 : 1; }); }
};
let nt; feed.oninput = e => { const id = e.target.dataset.note; if (!id) return; it(id).n = e.target.value.slice(0, 4000); clearTimeout(nt); nt = setTimeout(() => touch(id), 500); local(); };
feed.onkeydown = e => { if (/TEXTAREA|INPUT/.test(e.target.tagName)) return; const f = { ArrowDown: 'nextElementSibling', j: 'nextElementSibling', ArrowUp: 'previousElementSibling', k: 'previousElementSibling' }[e.key]; if (f && cur?.[f]) { e.preventDefault(); cur[f].scrollIntoView({ behavior: 'smooth' }); } };
function dialog(h, f) { const x = $('dlg'); x.style.setProperty('--c', document.body.style.getPropertyValue('--c')); x.innerHTML = h + (f ? '' : `<div class="btns"><button class="btn" data-x>Close</button></div>`); x.onclick = e => { if (e.target === x || e.target.closest('[data-x]')) x.close(); else f?.(e); }; x.showModal(); }
function collect(id) {
  const draw = () => `<h3>Collections</h3><div class="chips">${S.prefs.cols.map((c, i) => { const on = (it(id).c || []).includes(c); return `<button data-c="${i}" class="${on ? 'on' : ''}" style="${on ? 'background:var(--ink);color:var(--bg)' : ''}">${esc(c)}</button>`; }).join('') || '<p>You have none yet.</p>'}</div><p style="margin:14px 0 4px"><label for="nc">New collection</label></p><input type="text" id="nc" maxlength="60"><div class="btns"><button class="btn" data-add>Add</button><button class="btn" data-x>Done</button></div>`;
  dialog(draw(), e => { const b = e.target.closest('button'); if (!b) return; const x = it(id); x.c ||= []; if (b.dataset.c) { const c = S.prefs.cols[b.dataset.c]; x.c = x.c.includes(c) ? x.c.filter(y => y !== c) : [...x.c, c]; } else if ('add' in b.dataset) { const v = $('nc').value.trim(); if (!v) return; if (!S.prefs.cols.includes(v)) S.prefs.cols.push(v); if (!x.c.includes(v)) x.c.push(v); touch('_prefs'); } touch(id); $('dlg').innerHTML = draw(); });
}
function report(id) { // opens the reader's own mail app, so nothing is sent without them seeing it
  const to = window.noesis?.email, p = by[id]; if (!to && window.noesis?.reports) return dialog(`<h3>Report an error</h3><p>${esc(p.t)}</p><p style="margin-top:8px">This opens a public report form on GitHub, where you need a free account. Say what is wrong, and add a source if you have one.</p><div class="btns"><a class="btn" target="_blank" rel="noopener" href="${safe(window.noesis.reports)}?title=${encodeURIComponent('Error: ' + p.t)}&body=${encodeURIComponent(`Idea: ${p.t} (${p.id})\n\nWhat is wrong:\n`)}">Open the form</a><button class="btn" data-x>Cancel</button></div>`, () => { });
  if (!to) return dialog('<h3>Report an error</h3><p>No contact address has been set for this version of the app.</p>');
  dialog(`<h3>Report an error</h3><p>${esc(p.t)}</p><p style="margin-top:8px">This opens an email to the editor with the idea’s title filled in. Say what is wrong, and add a source if you have one.</p><div class="btns"><a class="btn" href="mailto:${esc(to)}?subject=${encodeURIComponent('Noesis: ' + p.t)}&body=${encodeURIComponent(`Idea: ${p.t} (${p.id})\n\nWhat is wrong:\n`)}">Write the email</a><button class="btn" data-x>Cancel</button></div>`, () => { });
}

// ---------- The library writes itself: only for the owner and editors, and only when they have switched it on ----------
let ask = null, web = false, warm = false, note = '', rest = 0, fails = 0, tried = new Set(), turn = Math.random() * 4 | 0;
const writing = new Set(); // what is being written now
const lanes = () => S.prefs.hour > 100 ? 6 : S.prefs.hour ? 4 : 1; // writers at once: four manage about 400 an hour. One until the first succeeds, so permission is asked for once
const BRIM = 3000; // every reader downloads the index of ideas still in the database, so past this they must move to lib/ first (tools/library.mjs)
const waiting = () => [...SHARDS.values()].reduce((n, l) => n + l.length, 0);
let hourly = []; try { hourly = JSON.parse(localStorage.getItem('noesis-hour') || '[]').filter(Number.isFinite); } catch { }
const lastHour = () => (hourly = hourly.filter(t => t > Date.now() - 36e5)).length;
let saves = Promise.resolve(); const inTurn = f => { const j = saves.then(f); saves = j.catch(() => { }); return j; }; // saving is one at a time, as writers share index records
const unread = () => P.filter(p => p.gen && !it0(p.id).s).length;
function growCard() { return special('#f1cb48', `<p class="meta">A question from the library.</p><h2>Shall I keep writing?</h2><p class="hook">There are ${total().toLocaleString('en')} ideas here. Claude can go on adding more while you read, following what you enjoy.</p><p>Each one is researched on the web, listed with its sources and kept for good. It uses your own Claude allowance, and Claude will ask your permission the first time. Nobody reviews these ideas, and each says so.</p><div class="btns" style="margin-top:16px"><button class="btn on" data-grow="10">Yes, up to 10 a day</button><button class="btn" data-grow="0">No</button></div><p class="sm" style="margin-top:12px">You can change this in Profile.</p>`, 'grow'); }
function setGrow(n, hour = 0) { S.prefs.grow = n; S.prefs.hour = hour; touch('_prefs'); fails = 0; rest = 0; if (n || hour) { toast('Good. New ideas will turn up as you read.'); tend(); } status(); }
function status() {
  const e = $('gs'); if (!e) return; const hr = S.prefs.hour, w = [...writing].map(x => x.l), halted = fails > (hr ? 12 : 3);
  e.textContent = [hr ? `${lastHour()} written in the last hour, ${W.spent(S.days.d)} today.` : S.prefs.grow ? `${W.spent(S.days.d)} written today.` : 'Nothing is being written.', w.length ? `Writing now: ${w.join('; ')}.` : '', note, hr && waiting() >= BRIM ? `Paused: ${BRIM.toLocaleString('en')} new ideas are waiting to be moved into the large library. Ask Claude to do it.` : '', halted ? 'It has stopped after repeated trouble. Choose a pace above to start again.' : ''].filter(Boolean).join(' ');
}
function nearest(topic, d, n = 40) { const m = R.model(P), w = R.words(topic); return P.map(p => { const v = m.vec.get(p.id); return [w.reduce((s, x) => s + (v[x] || 0), 0) * 3 + (p.d === d ? .5 : 0) + Math.random() * .25, p]; }).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]); }
async function writeOne(topic, d) {
  const me = { l: topic || 'something new in ' + NAMES[d] }; writing.add(me); status(); const c = new AbortController(), k = setTimeout(() => c.abort(), 240000);
  try {
    await titles(); const r = await ask(W.prompt(topic, d, NAMES, F, Object.keys(ST), nearest(topic, d), P.filter(p => p.d === d).map(p => p.topic || p.t), web), { cache: false, signal: c.signal, ...(web ? { webSearch: true } : {}) });
    warm = true; return await inTurn(async () => { const p = W.shape(W.extract(r.text), topic, d, ALL(), { formats: F, statuses: Object.keys(ST) }, r.sources || []); if (web && !p.src.length) throw Error('It found no pages to rest on, so it was not kept.');
    await db.doc('ideas/' + p.id).set({ j: JSON.stringify(p), at: p.gen }); const raw = new Map([...SHARDS].map(([i, l]) => [i, l])), sh = W.shardFor(raw), l = [...(raw.get(sh) || []).map(x => x.src0 || W.lite(x)), W.lite(p)];
    await db.doc('index/' + sh).set({ j: JSON.stringify(l), n: l.length }); FULL.set(p.id, p); SHARDS.set(sh, l.map(wrapLite)); rebuild(); today(x => { x.g = (x.g || 0) + 1; }); hourly.push(Date.now()); try { localStorage.setItem('noesis-hour', JSON.stringify(hourly)); } catch { } fails = 0; note = ''; return by[p.id]; });
  } finally { clearTimeout(k); writing.delete(me); status(); }
}
const wrapLite = x => ({ ...W.fromLite(x), src0: x });
function trouble(e) { // says what went wrong and decides how long to wait
  const c = e?.code; fails++; if (c === 'not_granted') { ask = null; note = 'You have not given permission, so nothing is being written.'; } else if (c === 'rate_limited') { rest = Date.now() + 20 * 60e3; note = 'Your Claude allowance needs a rest. It will try again in twenty minutes.'; } else { rest = Date.now() + 15e3 * fails; note = c ? 'Claude could not be reached. It will try again shortly.' : 'The last attempt was dropped. ' + (e?.message || ''); } status(); return note;
}
function room() { // may another idea be started now?
  const hr = S.prefs.hour; if (!canWrite() || !ready || document.hidden || Date.now() < rest || writing.size >= (warm ? lanes() : 1)) return false;
  if (hr) return waiting() < BRIM && fails <= 12 && lastHour() + writing.size < hr;
  return S.prefs.grow && tab === 'feed' && fails <= 3 && W.spent(S.days.d) < S.prefs.grow && unread() < Math.max(4, S.prefs.grow);
}
async function tend() { // by the day: one at a time while For you is open. By the hour: several at once, on any tab
  if (!room()) return; try { await titles(); } catch { return; }
  while (room()) {
    const T = R.taste(P, S.items, S.prefs), k = W.pickTopic(ALL(), S.items, T, TOPICS, S.prefs.mute, tried, turn++); if (!k) return; if (k.t) tried.add(R.words(k.t).sort().join(' ') || k.t.toLowerCase());
    writeOne(k.t, k.d).then(() => { stir = true; }, trouble).then(() => setTimeout(tend, 2000));
  }
}
setInterval(tend, 10000);
function guess(q) { const v = R.search(P, q, NAMES)[0]; if (v) return v.d; const n = nearest(q, '', 5); return n[0]?.d || 'phil'; }
async function request(topic, d, btn) {
  if (!canWrite()) return toast('Writing needs you to be signed in as the owner of this library.'); if (writing.size > (S.prefs.hour ? lanes() : 0)) return toast(`Still writing about ${[...writing][0].l}. Try again when it is done.`);
  if (btn) { btn.disabled = true; btn.style.opacity = .6; } toast(`Looking into ${topic}. Carry on reading; it takes a minute or so.`);
  try { const p = await writeOne(topic, d || guess(topic)); if (tab === 'feed') { mount(card(p, 'You asked for it.'), cur?.nextSibling || null).dataset.fix = 1; recent.push(p.id); toast(`${p.t} is ready. It is next.`); } else { toast(`${p.t} is ready.`); goTo(p.id); } } catch (e) { toast(trouble(e)); if (btn) { btn.disabled = false; btn.style.opacity = 1; } }
}
async function recheck(id, btn) {
  if (!ask) return; const p = by[id]; btn.disabled = true; btn.textContent = 'Checking…';
  try { const r = await ask(W.checkPrompt(p), { cache: false, ...(web ? { webSearch: true } : {}) }), k = { t: r.text.replace(/\s+/g, ' ').trim().slice(0, 900), at: Date.now() }; p.chk = k; const d = db.doc('ideas/' + id), s = await d.get(); if (s.exists) await d.set({ ...JSON.parse(JSON.stringify(s.data())), chk: k }); const e = btn.closest('article'); e.innerHTML = card(p, e.dataset.why).innerHTML; dress(e); e.querySelector('.made')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { btn.disabled = false; btn.textContent = 'Check it against the web'; toast(trouble(e)); }
}
function takeOut(id) { dialog(`<h3>Take it out?</h3><p>${esc(by[id].t)} will no longer be shown to anyone. You can bring it back from the editor’s desk in Profile.</p><div class="btns"><button class="btn" data-yes>Take it out</button><button class="btn" data-x>Leave it</button></div>`, async e => { if (!e.target.closest('[data-yes]')) return; try { await db.doc('hidden/' + id).set({ at: Date.now() }); $('dlg').close(); const c = cur; c?.nextElementSibling?.scrollIntoView(); setTimeout(() => { if (c?.dataset.id === id && c !== cur) { io.unobserve(c); c.remove(); } }, 700); toast('Taken out.'); } catch { toast('That could not be saved.'); } }); }

// ---------- Explore ----------
let disc = null;
const row = (p, sub) => `<button class="row" data-id="${p.id}" style="--rc:${D[p.d][1]}"><b>${esc(p.t)}</b><span>${esc(sub ?? p.hook)}</span></button>`;
function explore() {
  const q = $('q').value.trim(), o = $('xo');
  if (q) { if (LIB.b && !TITLES) titles().then(() => { if (tab === 'explore' && $('q').value.trim()) explore(); }, () => { }); const l = R.search(ALL().filter(p => !HID.has(p.id)), q, NAMES), u = encodeURIComponent(q); o.innerHTML = `<h3>${l.length ? `${l.length} in Noesis` : 'Not in Noesis yet'}</h3><div class="list">${l.slice(0, 30).map(p => row(p, p.hook || NAMES[p.d])).join('')}</div>${canWrite() && q.length > 2 ? `<button class="btn on" data-write="${esc(q)}" style="margin-top:18px">Write about “${esc(q)}”</button>` : ''}<h3>Look further</h3><div class="btns">${[['Wikipedia', 'https://en.wikipedia.org/w/index.php?search='], ['Stanford Encyclopedia', 'https://plato.stanford.edu/search/searcher.py?query='], ['Open Library', 'https://openlibrary.org/search?q='], ['Internet Archive', 'https://archive.org/search?query='], ['Project Gutenberg', 'https://www.gutenberg.org/ebooks/search/?query='], ['arXiv', 'https://arxiv.org/search/?searchtype=all&query=']].map(x => `<a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="${x[1] + u}">${x[0]}</a>`).join('')}</div>`; return; }
  const K = Object.keys(D), sp = k => { const n = count(k); return `<button class="spine" data-d="${k}" aria-pressed="${disc === k}" aria-label="${NAMES[k]}, ${n} ideas" style="--c:${D[k][1]};--h:${74 + R.hash(k + 'z') % 26};--w:${8 + n / 2}"><span>${NAMES[k]}</span><span style="text-orientation:upright;writing-mode:horizontal-tb;margin:0">${n}</span></button>`; };
  const un = P.filter(p => !it0(p.id).s), pool = un.length ? un : P, a = pool[R.hash('c' + R.dayKey()) % pool.length], l = disc ? P.filter(p => p.d === disc).sort((x, y) => x.lv - y.lv) : [];
  o.innerHTML = `<div class="shelf">${K.slice(0, 9).map(sp).join('')}</div><div class="shelf">${K.slice(9).map(sp).join('')}</div>` + (disc ? `<h3 id="dh">${NAMES[disc]}</h3><div class="list">${l.slice(0, 120).map(p => row(p)).join('')}</div>${count(disc) > Math.min(120, l.length) ? `<p class="sm">Showing ${Math.min(120, l.length)} of ${count(disc).toLocaleString('en')}. Search to find the rest.</p>` : ''}` : `<h3>Today’s curiosity</h3><div class="list">${row(a)}</div><h3>Books</h3><div class="list"><button class="row" data-f="book" style="--rc:#f1cb48"><b>${books().length} books to discover</b><span>What each one argues, how it came to be written, and what people have said against it. Listed by title.</span></button></div><h3>Trails to walk</h3><div class="list">${TRAILS.map((t, i) => `<button class="row" data-tr="${i}" style="--rc:${D[by[t[2][0]]?.d || 'phil'][1]}"><b>${esc(t[0])}</b><span>${esc(t[1])} ${t[2].length} stops.</span></button>`).join('')}</div><h3>By kind</h3><div class="chips">${Object.entries(F).map(([k, v]) => `<button data-f="${k}">${v}</button>`).join('')}</div><h3 id="fk"></h3><div class="list" id="fl"></div>`);
}
const it0 = id => S.items[id] || {};
$('q').oninput = explore;
$('explore').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.write) return request(d.write, null, b); if (d.id) goTo(d.id); if (d.d) { disc = disc === d.d ? null : d.d; explore(); $('dh')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } if (d.tr) trail(+d.tr); if (d.f) { $('fl').innerHTML = d.f === 'book' ? books().map(p => row(p, `${p.read[0][0]}, ${p.read[0][1]}. ${p.hook}`)).join('') : P.filter(p => p.f === d.f).slice(0, 400).map(p => row(p)).join(''); $('fk').textContent = F[d.f]; $('fk').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); } };
const books = () => P.filter(p => p.f === 'book' && p.read[0]).sort((a, b) => a.read[0][1].replace(/^(The|A|An) /, '').localeCompare(b.read[0][1].replace(/^(The|A|An) /, '')));
function trail(i) { const t = TRAILS[i][2].filter(x => by[x]); while (cur?.nextSibling) { io.unobserve(cur.nextSibling); cur.nextSibling.remove(); } queue = t.slice(1); goTo(t[0]); grow(2); }

// ---------- Rabbit holes ----------
// Node keys: a post id, "w:Thinker", "b:Book" or "d:discipline"
let walk = [];
const label = k => k[1] === ':' ? (k[0] === 'd' ? NAMES[k.slice(2)] : k.slice(2)) : by[k]?.t || k;
const colour = k => by[k] ? D[by[k].d][1] : k[0] === 'd' ? D[k.slice(2)][1] : '#9a958c';
function nbrs(k) {
  if (by[k]) { const p = by[k]; return [...[...G.get(k)].map(([i, w]) => [i, w]), ...p.who.map(w => ['w:' + w, `${w} is one of its thinkers`]), ...p.read.slice(0, 1).map(r => ['b:' + r[1], `A book on it, by ${r[0]}`]), ['d:' + p.d, 'Its discipline']]; }
  const v = k.slice(2); if (k[0] === 'w') return [...P.filter(p => p.who.includes(v)).map(p => [p.id, `An idea tied to ${v}`]), ...[...new Set(P.flatMap(p => p.read.filter(r => r[0] === v).map(r => r[1])))].map(b => ['b:' + b, `Written by ${v}`])];
  if (k[0] === 'b') return [...P.filter(p => p.read.some(r => r[1] === v)).map(p => [p.id, 'Recommended reading for this idea']), ...[...new Set(P.flatMap(p => p.read.filter(r => r[1] === v).map(r => r[0])))].filter(a => P.some(p => p.who.includes(a))).map(a => ['w:' + a, 'Its author'])];
  return P.filter(p => p.d === v).map(p => [p.id, 'Part of ' + NAMES[v]]);
}
const small = () => $('gm').clientWidth < 700;
const wrap = s => { const w = s.split(' '), l = ['']; for (const x of w) (l.at(-1) + ' ' + x).trim().length > 15 && l.at(-1) ? l.push(x) : l[l.length - 1] = (l.at(-1) + ' ' + x).trim(); return l.length > 3 ? [...l.slice(0, 2), l[2] + '…'] : l; };
function holes(sel) {
  if (!walk.length) walk = [by[cur?.dataset.id] ? cur.dataset.id : 'ideology']; const k = walk.at(-1);
  // Fill the trail and panel first: the map gets whatever height they leave.
  $('trail').innerHTML = walk.map((w, i) => `${i ? '<span aria-hidden="true" style="flex:none">→</span>' : ''}<button data-i="${i}">${esc(label(w))}</button>`).join(''); $('trail').scrollLeft = 1e5;
  const pr = walk.at(-2), link = pr && nbrs(pr).find(n => n[0] === k)?.[1], p = by[k], bk = k[0] === 'b' && P.flatMap(q => q.read).find(r => r[1] === k.slice(2));
  $('info').innerHTML = `<h2>${esc(label(k))}</h2>${link ? `<p class="sm">From ${esc(label(pr))}: ${esc(link)}${/[.?!]$/.test(link) ? '' : '.'}</p>` : ''}<p>${p ? esc(p.hook) : bk ? `By ${esc(bk[0])}, ${esc(yr(bk[2]))}.` : k[0] === 'w' ? `Appears in ${nbrs(k).filter(n => by[n[0]]).length} of the ideas here.` : `${nbrs(k).length} ideas.`}</p><div class="btns">${p ? `<button class="btn on" data-r="${k}">Read it</button>` : bk ? `<a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="${esc(olib(bk[0], bk[1]))}">Find on Open Library</a>` : k[0] === 'w' ? `<a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(k.slice(2))}">Look up on Wikipedia</a>` : ''}<button class="btn" data-far>Take me somewhere far</button>${walk.filter(x => by[x]).length > 2 ? '<button class="btn" data-walk>Read this path</button>' : ''}</div>`;
  const g = $('g'), box = $('gm'), W = box.clientWidth || 375, H = box.clientHeight || 380; g.setAttribute('width', W); g.setAttribute('height', H); let N = nbrs(k); const big = W > 700; const max = big ? 14 : Math.max(5, Math.min(9, (H / 50 | 0) - 1 | 1)); if (N.length > max) { const pr = walk.at(-2); N = [...N.filter(n => n[0] === pr), ...N.filter(n => n[0] !== pr)].slice(0, max); }
  const cx = W / 2, cy = H / 2, rx = Math.min(W / 2 - 58, 420), ry = H / 2 - 62, pos = N.map((n, i) => { const t = (2 * i + 1) / N.length, v = t <= 1 ? 2 * t - 1 : 3 - 2 * t; return [cx + (t <= 1 ? 1 : -1) * rx * Math.sqrt(1 - v * v), cy + ry * v]; /* even steps down each side, so labels keep clear of each other */ });
  const node = (key, x, y, me, ty = y) => { const L = me && small() ? [] : wrap(label(key)), r = me ? 15 : by[key] ? 9 : 8, sh = by[key] ? `<circle r="${r}"/>` : key[0] === 'b' ? `<rect x="-6" y="-9" width="12" height="18"/>` : key[0] === 'd' ? `<rect x="-8" y="-8" width="16" height="16" transform="rotate(45)"/>` : `<rect x="-8" y="-8" width="16" height="16"/>`; return `<g class="n ${me ? 'me' : ''}" data-n="${esc(key)}" tabindex="0" role="button" aria-label="${esc(label(key))}" style="--nc:${colour(key)};transform:translate(${x}px,${y}px)"><circle r="30" style="fill:transparent;stroke:none"/>${sh}${L.map((t, i) => `<text y="${(ty > cy - 4 || me ? r + (me ? 24 : 17) : -r - 8 - (L.length - 1) * 15) + i * (me ? 23 : 15)}">${esc(t)}</text>`).join('')}</g>`; };
  g.innerHTML = pos.map(p => `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}"/>`).join('') + N.map((n, i) => node(n[0], cx, cy, 0, pos[i][1])).join('') + node(k, cx, cy, 1);
  const gs = g.querySelectorAll('.n'); requestAnimationFrame(() => requestAnimationFrame(() => N.forEach((n, i) => gs[i].style.transform = `translate(${pos[i][0]}px,${pos[i][1]}px)`)));
}
const step = k => { const i = walk.indexOf(k); if (i >= 0) walk = walk.slice(0, i + 1); else walk.push(k); holes(); };
$('g').onclick = e => { const n = e.target.closest('.n'); if (n && n.dataset.n !== walk.at(-1)) step(n.dataset.n); }; $('g').onkeydown = e => { if (e.key === 'Enter') { const n = e.target.closest('.n'); if (n) step(n.dataset.n); } };
$('trail').onclick = e => { const b = e.target.closest('button'); if (b) { walk = walk.slice(0, +b.dataset.i + 1); holes(); } };
$('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r) goTo(b.dataset.r);
  if ('far' in b.dataset) { const s = by[walk.at(-1)] ? walk.at(-1) : nbrs(walk.at(-1)).find(n => by[n[0]])?.[0]; const L = P.map(p => R.path(G, s, p.id)).filter(x => x && x.length > 3 && by[x.at(-1)].d !== by[s].d); const c = L[Math.random() * L.length | 0]; if (c) { walk = c; holes(); } }
  if ('walk' in b.dataset) { const t = [...new Set(walk.filter(x => by[x]))]; while (cur?.nextSibling) { io.unobserve(cur.nextSibling); cur.nextSibling.remove(); } queue = t.slice(1); goTo(t[0]); grow(2); } };
let gw = 0; const gro = new ResizeObserver(() => { const w = $('gm').clientWidth + $('gm').clientHeight; if (tab === 'holes' && w && Math.abs(w - gw) > 2) { gw = w; holes(); } }); gro.observe($('gm'));

// ---------- Library ----------
let lib = 'Saved'; const LT = ['Saved', 'Podcast', 'Collections', 'Notes', 'Books', 'Thinkers', 'History', 'Gaps', 'Mastered'];
function library() {
  $('lt').innerHTML = LT.map(t => `<button role="tab" aria-selected="${t === lib}" data-t="${t}">${t}</button>`).join('');
  const met = P.filter(p => it0(p.id).s), none = t => `<p class="empty">${t}</p>`, list = (l, f, t) => l.length ? `<div class="list">${l.map(p => row(p, f?.(p))).join('')}</div>` : none(t), date = n => new Date(n).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const count = (ks) => { const m = new Map(); for (const [k, p] of ks) (m.get(k) || m.set(k, []).get(k)).push(p); return [...m].sort((a, b) => b[1].length - a[1].length); };
  $('lo').innerHTML = {
    Saved: () => list(P.filter(p => it0(p.id).v).sort((a, b) => (it0(b.id).vt || 0) - (it0(a.id).vt || 0)), null, 'Nothing saved yet. Press Save under any idea in the feed and it will wait here.'),
    Podcast: podList,
    Collections: () => S.prefs.cols.length ? S.prefs.cols.map((c, i) => `<h3>${esc(c)}</h3>${list(P.filter(p => (it0(p.id).c || []).includes(c)), null, 'Empty.')}<button class="sm" data-dc="${i}" style="text-decoration:underline;min-height:44px">Remove this collection</button>`).join('') : none('Group ideas in your own way. Open Go deeper on any idea and choose Add to a collection.'),
    Notes: () => list(P.filter(p => it0(p.id).n), p => it0(p.id).n, 'Your notes on ideas gather here. There is a space for one under Go deeper.'),
    Books: () => { const l = count(met.flatMap(p => p.read.map(r => [r.join('|'), p]))); return l.length ? `<div class="list">${l.map(([k, ps]) => { const [a, t, y] = k.split('|'); return `<a class="row" style="--rc:${D[ps[0].d][1]};text-decoration:none" target="_blank" rel="noopener" href="${esc(olib(a, t))}"><b>${esc(t)}</b><span>${esc(a)}, ${esc(yr(+y))}. Met through ${esc(ps[0].t)}.</span></a>`; }).join('')}</div>` : none('Books recommended by the ideas you read will be listed here.'); },
    Thinkers: () => { const l = count(met.flatMap(p => p.who.map(w => [w, p]))); return l.length ? `<div class="list">${l.map(([w, ps]) => `<button class="row" data-n="w:${esc(w)}" style="--rc:${D[ps[0].d][1]}"><b>${esc(w)}</b><span>${esc(ps.map(p => p.t).join('; '))}</span></button>`).join('')}</div>` : none('The people behind the ideas you read will be listed here.'); },
    History: () => list(met.sort((a, b) => it0(b.id).t - it0(a.id).t), p => `Last seen ${date(it0(p.id).t)}. ${it0(p.id).x ? 'Read through.' : 'Glanced at.'}`, 'What you read will be listed here.'),
    Gaps: () => list(R.gaps(P, S.items), p => p.q?.[0] || p.hook, 'No gaps recorded. A question you miss appears here until you recall it.'),
    Mastered: () => list(P.filter(p => (it0(p.id).b || 0) >= 1 && it0(p.id).r >= 2), p => `Recalled ${it0(p.id).r} times. Next check ${date(it0(p.id).u)}.`, 'An idea counts as mastered once you have answered its question again after a gap of at least a day. Scrolling past does not count.')
  }[lib]();
}
$('library').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.pod) return podAct(d.pod, d.pid); if (d.t) { lib = d.t; library(); } if (d.id) goTo(d.id); if (d.n) { walk = [d.n]; show('holes'); } if (d.dc) { const c = S.prefs.cols.splice(+d.dc, 1)[0]; touch('_prefs'); for (const k in S.items) if (S.items[k].c?.includes(c)) { S.items[k].c = S.items[k].c.filter(x => x !== c); touch(k); } library(); } };

// ---------- Profile ----------
let layout = null;
function force() { // settle the whole map once
  if (layout) return layout; const Q = P.length <= 420 ? P : [...P.filter(p => it0(p.id).s), ...P.filter(p => !it0(p.id).s)].slice(0, 420), n = Q.length, X = Q.map((p, i) => [Math.cos(i * 2.4) * Math.sqrt(i + 1) * 9, Math.sin(i * 2.4) * Math.sqrt(i + 1) * 9]), ix = Object.fromEntries(Q.map((p, i) => [p.id, i])), E = []; for (const [a, m] of G) for (const b of m.keys()) if (a < b && a in ix && b in ix) E.push([ix[a], ix[b]]);
  for (let s = 0; s < 260; s++) { const k = 1 - s / 260, V = X.map(p => [-p[0] * .012, -p[1] * .018]); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = X[i][0] - X[j][0], dy = X[i][1] - X[j][1], q = 90 / (dx * dx + dy * dy + 4); V[i][0] += dx * q; V[i][1] += dy * q; V[j][0] -= dx * q; V[j][1] -= dy * q; } for (const [a, b] of E) { const dx = X[b][0] - X[a][0], dy = X[b][1] - X[a][1]; V[a][0] += dx * .05; V[a][1] += dy * .05; V[b][0] -= dx * .05; V[b][1] -= dy * .05; } X.forEach((p, i) => { p[0] += V[i][0] * k; p[1] += V[i][1] * k; }); } return layout = { X, E, Q };
}
function learned() {
  const T = R.taste(P, S.items, S.prefs), W = Object.entries(T.w).filter(x => x[1] > .04).sort((a, b) => b[1] - a[1]).slice(0, 14), up = Object.entries(T.d).filter(x => x[1] > .1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => NAMES[x[0]]), dn = Object.entries(T.d).filter(x => x[1] < -.15).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => NAMES[x[0]]), f = Object.entries(T.f).filter(x => x[1] > .1).sort((a, b) => b[1] - a[1])[0], no = S.prefs.no || [];
  if (T.n < 4) return '<p class="sm">Not much yet. Read, like or skip a few ideas and this will say what it makes of you, in plain words you can correct.</p>';
  const and = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0];
  return `<p class="sm">${up.length ? `You are drawn to ${and(up)}. ` : ''}${dn.length ? `Less so to ${and(dn)}. ` : ''}${f ? `Of the kinds of piece, you get most from ${{ rabbit: 'rabbit holes', book: 'books', contra: 'contrarian views', thought: 'thought experiments', psych: 'psychology', mystery: 'mysteries', debate: 'debates', paradox: 'paradoxes', whatif: 'what-ifs', master: 'short explanations' }[f[0]]}. ` : ''}It is choosing ideas around level ${R.target(P, S.items, S.prefs, T).toFixed(1)} of 4.</p>${W.length ? `<p class="sm" style="margin:10px 0 8px">Words that run through what you enjoy. Tap any that is wrong, and it will be ignored.</p><div class="chips">${W.map(w => `<button data-no="${esc(w[0])}">${esc(w[0])}</button>`).join('')}</div>` : ''}${no.length ? `<p class="sm" style="margin-top:10px">Ignoring ${esc(and(no))}. <button class="ln" data-k="unno">Undo</button></p>` : ''}`;
}
function profile() {
  const pr = S.prefs, W = R.week(S.days.d), w = W.map(x => x[1]), sum = k => w.reduce((s, d) => s + (d[k] || 0), 0), M = R.mastery(P, S.items), dueN = R.due(P, S.items).length, read = P.filter(p => it0(p.id).x).length, kept = Object.values(M).reduce((s, m) => s + m.kept, 0), act = w.filter(d => d.r || d.q).length, mx = Math.max(1, ...w.map(d => d.r || 0));
  const ds = P.filter(p => it0(p.id).f > Date.now() - 7 * R.DAY).map(p => p.d), top = Object.entries(ds.reduce((o, d) => (o[d] = (o[d] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]), cold = Object.keys(D).filter(k => !M[k]?.met && !pr.mute.includes(k));
  $('po').innerHTML = `<h2>Profile</h2><div class="nums"><div><b>${read}</b><span>ideas read through</span></div><div><b>${kept}</b><span>recalled after a gap</span></div><div><b>${dueN}</b><span>${dueN === 1 ? 'question' : 'questions'} ready for review</span></div><div><b>${act}</b><span>days with learning in the last 7</span></div></div>
  ${dueN ? '<button class="btn on" data-k="rev">Review now</button>' : ''}
  <h3>Your last seven days</h3><div class="wk">${W.map(([k, d]) => { const [y, m, q] = k.split('-'); return `<div>${d.r || ''}<i style="height:${(d.r || 0) / mx * 78}px"></i>${new Date(y, m - 1, q).toLocaleDateString(undefined, { weekday: 'short' })}</div>`; }).join('')}</div>
  <p class="sm" style="margin-top:10px">${sum('r') || sum('q') ? `You read ${sum('r')} ${sum('r') === 1 ? 'idea' : 'ideas'} through and answered ${sum('c')} of ${sum('q')} questions correctly, in about ${Math.max(1, Math.round(sum('s') / 60))} ${Math.round(sum('s') / 60) > 1 ? 'minutes' : 'minute'}. ${top.length ? `Most of it was ${NAMES[top[0][0]]}. ` : ''}${cold.length ? `You have not opened ${NAMES[cold[R.dayKey().slice(-1) % cold.length]]} yet.` : ''}` : 'Your weekly report fills in as you read. Days off cost you nothing here: there is no streak to lose.'}</p>
  <h3>Your map</h3><p class="sm">${P.length > 420 ? 'What you have read and its surroundings.' : 'Every idea and its connections.'} Filled ones you have read. Tap any to go down that hole.</p><svg id="map" role="group" aria-label="Map of all ideas"></svg>
  <h3>What you have kept</h3><p class="sm">Colour is what you have read through. Black is what you recalled again after a gap.</p>${Object.keys(D).map(k => { const m = { met: 0, kept: 0, ...M[k], n: count(k) || 1 }; return `<div class="bar" style="--bc:${D[k][1]}"><span>${NAMES[k]}</span><div><i style="width:${m.met / m.n * 100}%"></i><i style="width:${m.kept / m.n * 100}%"></i></div><span>${m.met} of ${m.n}</span></div>`; }).join('')}
  <h3>What the feed has learned</h3>${learned()}
  <h3>Your level</h3><div class="lv" role="radiogroup" aria-label="Level">${LV.map((l, i) => `<button role="radio" aria-checked="${pr.lv === i + 1}" data-lv="${i + 1}"><b>${l[0]}</b><span class="sm">${l[1]}</span></button>`).join('')}</div>
  <h3>What the feed shows you</h3><p class="sm">It learns from which covers you open, how fully you read, what you like, save, look into or dismiss, and which questions you miss. The last hour counts most, and older interests fade over weeks. Reading longer than an idea needs counts for nothing. Every seventh idea is a counterpoint whatever you do.</p>
  <label class="ctl" for="bal" style="max-width:480px;margin:10px 0"><span>Familiar</span><span>Surprising</span><input type="range" id="bal" min="0" max="100" step="20" value="${pr.bal}"></label><p class="sm" id="balt"></p>
  <p class="sm" style="margin:14px 0 8px">Tap a discipline to leave it out.</p><div class="chips">${Object.keys(D).map(k => `<button data-mu="${k}" aria-pressed="${!pr.mute.includes(k)}">${NAMES[k]}</button>`).join('')}</div>
  ${canWrite() ? `<h3>Growing the library</h3><p class="sm">${total().toLocaleString('en')} ideas so far, ${P.filter(p => p.gen).length.toLocaleString('en')} of them written here. How many may Claude add? A daily number is written one at a time while For you is open. The hourly pace writes several at once on any tab, for as long as Noesis is on screen, and uses your Claude allowance quickly.</p><div class="btns" style="margin:10px 0">${[0, 5, 10, 25, 50, 100].map(n => `<button class="btn ${!pr.hour && (pr.grow || 0) === n ? 'on' : ''}" data-gr="${n}">${n ? n + ' a day' : 'None'}</button>`).join('')}${[100, 500].map(n => `<button class="btn ${pr.hour === n ? 'on' : ''}" data-hr="${n}">${n} an hour</button>`).join('')}</div><p class="sm" id="gs" aria-live="polite"></p>` : ''}
  ${window.noesis?.native ? `<h3>One idea a day</h3><p class="sm">A single notification with an idea you have not read. Tap it to open the idea.</p><div class="btns" style="margin:10px 0">${[[null, 'Off'], [8, '8 am'], [13, '1 pm'], [20, '8 pm']].map(([h, l]) => { const r = window.noesis.reminder(); return `<button class="btn ${(r.on ? r.hour : null) === h ? 'on' : ''}" data-rem="${h ?? ''}">${l}</button>`; }).join('')}</div>` : ''}
  ${(k => k ? `<h3>Keep Noesis on your phone</h3><p class="sm">${k === 'button' ? 'Add it to your home screen and it opens like any app, with or without a connection.' : k === 'ios' ? 'Tap your browser’s Share button, then Add to Home Screen. It opens like any app, with or without a connection. The home screen copy starts its own reading history, so add it before you read much here.' : 'Open your browser’s menu and choose Install or Add to Home screen. It opens like any app, with or without a connection.'}</p>${k === 'button' ? '<button class="btn" data-k="inst" style="margin-top:10px">Add to home screen</button>' : ''}` : '')(window.noesis?.install())}
  <h3>Appearance</h3><div class="btns">${[['auto', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']].map(m => `<button class="btn ${pr.mode === m[0] ? 'on' : ''}" data-m="${m[0]}">${m[1]}</button>`).join('')}</div>
  <h3>Your data</h3><p class="sm" id="sync">${SYNC[sync]}</p><button class="btn" data-k="wipe" style="margin-top:10px">Erase my history</button>
  <h3>How Noesis is made</h3><p class="sm">The ${BASE.length} founding posts were written by Claude, an AI, as original summaries. The source links were checked in December 2026, and a sample of the facts was compared with encyclopedia entries, but the text has not been reviewed by a human specialist. Use the sources, and report anything wrong. A later batch was written by Claude and compared with the encyclopedia page each idea cites, but not reviewed by a specialist either. A hundred book pieces added on 29 December 2026 were written by Claude from general knowledge, and only a small sample was checked against sources. Each one says so. About four hundred more entries say that some of their facts were compared with the encyclopedia page: for those, every link was opened and the dates were checked by computer against it. Ideas marked as written by Claude on a given date were written from web sources, have had no review at all, and say so. The paintings are in the public domain, from Wikimedia Commons. The free books are links to Project Gutenberg, which checks copyright for the United States; elsewhere, check that the book is free where you live. Labels such as Established or Contested describe the state of the debate, and you can tap them on any idea.</p>${window.noesis?.email || window.noesis?.privacy ? `<p class="sm" style="margin-top:10px">${[window.noesis.privacy && ext(window.noesis.privacy, 'Privacy policy'), window.noesis.email && `<a href="mailto:${esc(window.noesis.email)}">${esc(window.noesis.email)}</a>`].filter(Boolean).join('. ')}</p>` : ''}
  <div id="desk"></div>`;
  const bt = () => $('balt').textContent = `About one idea in ${R.surpriseEvery(+$('bal').value)} comes from a field you rarely read.`; bt(); $('bal').oninput = e => { pr.bal = +e.target.value; touch('_prefs'); bt(); };
  const { X, E, Q } = force(), xs = X.map(p => p[0]), ys = X.map(p => p[1]), x0 = Math.min(...xs) - 12, y0 = Math.min(...ys) - 12, vw = Math.max(...xs) - x0 + 12, vh = Math.max(...ys) - y0 + 12; $('map').setAttribute('viewBox', `${x0} ${y0} ${vw} ${vh}`);
  $('map').innerHTML = E.map(([a, b]) => `<path d="M${X[a]}L${X[b]}" stroke="currentColor" opacity=".4" stroke-width="1"/>`).join('') + Q.map((p, i) => `<circle cx="${X[i][0]}" cy="${X[i][1]}" r="${it0(p.id).x ? 9 : 7}" data-n="${p.id}" tabindex="0" role="button" style="stroke:${D[p.d][1]};stroke-width:3;fill:${it0(p.id).x ? `${D[p.d][1]}` : 'var(--bg)'}"><title>${esc(p.t)}</title></circle>`).join('');
  if (editor) desk(); status();
}
$('profile').onclick = async e => { const n = e.target.closest('#map [data-n]'); if (n) { walk = [n.dataset.n]; return show('holes'); } const b = e.target.closest('button'); if (!b) return; const d = b.dataset, pr = S.prefs, y = $('profile').scrollTop, again = () => { profile(); $('profile').scrollTop = y; };
  if (d.rem !== undefined) { let ok = false; try { ok = await window.noesis.remind(d.rem === '' ? null : +d.rem); } catch { } again(); toast(!ok ? 'Notifications are off for Noesis. Turn them on in your phone’s settings.' : d.rem === '' ? 'No more reminders.' : 'Set. An idea will arrive each day.'); }
  if (d.gr !== undefined) { setGrow(+d.gr); again(); } if (d.hr) { setGrow(pr.grow || 0, +d.hr); again(); }
  if (d.no) { pr.no = [...(pr.no || []), d.no]; touch('_prefs'); again(); stale = true; } if (d.k === 'unno') { pr.no = []; touch('_prefs'); again(); stale = true; }
  if (d.lv) { pr.lv = +d.lv; touch('_prefs'); again(); stale = true; } if (d.mu) { pr.mute = pr.mute.includes(d.mu) ? pr.mute.filter(x => x !== d.mu) : [...pr.mute, d.mu]; touch('_prefs'); again(); stale = true; } if (d.m) { pr.mode = d.m; touch('_prefs'); mode(); again(); }
  if (d.k === 'inst') { await window.noesis.installNow(); again(); }
  if (d.k === 'rev') { const l = R.due(P, S.items).slice(0, 10); await Promise.allSettled(l.map(p => ensure(p.id))); show('feed'); const nx = cur?.nextSibling || null, made = l.filter(p => !p.lite).map(p => { reviews.add(p.id); return mount(reviewCard(p), nx); }); made[0]?.scrollIntoView(); }
  if (d.k === 'wipe') dialog('<h3>Erase your history?</h3><p>This removes your reading history, saves, notes, collections and quiz results, on this device. It cannot be undone.</p><div class="btns"><button class="btn" data-yes>Erase everything</button><button class="btn" data-x>Keep it</button></div>', async e => { if (!e.target.closest('[data-yes]')) return; const ks = Object.keys(S.items); S.items = {}; S.days = { t: Date.now(), d: {} }; S.prefs.cols = []; dirty.clear(); touch('_days'); touch('_prefs'); local(); $('dlg').close(); let bad = 0; if (col) for (const k of ks) try { await col.doc(k).delete(); } catch { bad++; } profile(); reset(); toast(bad ? 'Erased here. Some saved copies could not be reached; try again later.' : 'Your history is gone.'); });
};
function mode() { const m = S.prefs.mode; m === 'auto' ? document.documentElement.removeAttribute('data-mode') : document.documentElement.setAttribute('data-mode', m); }

// ---------- Editor's desk: reports, moderation and adding verified posts. Only editors can write these. ----------
async function desk() {
  const o = $('desk'); let dr = {}; try { dr = JSON.parse(localStorage.getItem('noesis-draft') || '{}'); } catch { }
  const f = (k, l, t = 'input', r = 3) => `<label for="e-${k}">${l}${t === 'input' ? `<input type="text" id="e-${k}">` : `<textarea id="e-${k}" rows="${r}"></textarea>`}</label>`, sel = (k, l, O) => `<label for="e-${k}">${l}<select id="e-${k}">${O.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>`;
  o.innerHTML = `<h3>Editor’s desk</h3><p class="sm">Only you and people you make editors can use this.</p><h3>Reports</h3><div id="fl2" class="sm">Loading…</div><h3>Hidden and added posts</h3><div id="md" class="sm"></div>
  <h3>Add an idea</h3><p class="sm">It must pass the editorial checks, and you must confirm that you opened the sources, before readers see it.</p><form id="ef">${f('t', 'Title')}${sel('d', 'Discipline', Object.entries(NAMES))}${sel('f', 'Kind', Object.entries(F))}${sel('st', 'Status of the claim', Object.keys(ST).map(s => [s, s]))}${sel('lv', 'Difficulty', [1, 2, 3, 4, 5].map(n => [n, LV[n - 1][0]]))}${f('hook', 'Hook', 'area', 2)}${f('body', 'Explanation, 40 to 110 words', 'area', 6)}${f('ctx', 'Backstory: who, when and how it came about', 'area', 3)}${f('why', 'Why it matters', 'area', 2)}${f('deep', 'Wider implications', 'area', 2)}${f('adv', 'Scholarly notes, with the main objection', 'area', 4)}${f('q', 'Question')}${f('o0', 'Correct answer')}${f('o1', 'Wrong answer')}${f('o2', 'Another wrong answer')}${f('ex', 'Why the answer is right')}${f('who', 'Thinkers, separated by commas')}${f('src', 'Sources, one per line: name | https link', 'area', 3)}${f('read', 'Further reading, one per line: author | title | year', 'area', 2)}${sel('r', 'Connected to', P.map(p => [p.id, p.t]).sort((a, b) => a[1].localeCompare(b[1])))}${f('rw', 'How they connect')}<label style="grid-template-columns:24px 1fr;align-items:start"><input type="checkbox" id="e-ok" style="width:20px;height:20px">I opened each source, and it supports what this says. It contains no invented quotations or references.</label><ul class="errs" id="ee" aria-live="polite"></ul><div class="btns"><button class="btn on">Check and publish</button></div></form>`;
  const F2 = ['t', 'd', 'f', 'st', 'lv', 'hook', 'body', 'ctx', 'why', 'deep', 'adv', 'q', 'o0', 'o1', 'o2', 'ex', 'who', 'src', 'read', 'r', 'rw']; F2.forEach(k => { if (dr[k]) $('e-' + k).value = dr[k]; });
  const v = k => $('e-' + k).value.trim(), form = $('ef'); form.oninput = () => { try { localStorage.setItem('noesis-draft', JSON.stringify(Object.fromEntries(F2.map(k => [k, v(k)])))); } catch { } };
  form.onsubmit = async e => { e.preventDefault(); const lines = s => s.split('\n').map(x => x.split('|').map(y => y.trim())).filter(x => x[0]);
    const p = { id: v('t').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60), t: v('t'), d: v('d'), f: v('f'), st: v('st'), lv: +v('lv'), art: 'type', who: v('who').split(',').map(x => x.trim()).filter(Boolean), hook: v('hook'), body: v('body'), ctx: v('ctx'), why: v('why'), deep: v('deep'), adv: v('adv'), q: [v('q'), [v('o0'), v('o1'), v('o2')], 0, v('ex')], rel: [[v('r'), v('rw')]], src: lines(v('src')).map(x => [x[0], x[1] || '']), read: lines(v('read')).map(x => [x[0], x[1] || x[0], +x[2] || '']) };
    const er = R.check(p, ALL()); if (!$('e-ok').checked) er.push('Confirm that you opened the sources.'); $('ee').innerHTML = er.map(x => `<li>${esc(x)}</li>`).join(''); if (er.length) return;
    try { await db.doc('posts/' + p.id).set({ j: JSON.stringify(p), at: Date.now() }); form.reset(); try { localStorage.removeItem('noesis-draft'); } catch { } toast('Published. Readers can see it now.'); } catch { $('ee').innerHTML = '<li>It could not be saved. Your draft is still here.</li>'; } };
  $('md').innerHTML = [...HID].map(id => `<p>${esc(BASE.find(p => p.id === id)?.t || [...SHARDS.values()].flat().find(p => p.id === id)?.t || id)}, hidden. <button data-un="${esc(id)}" style="text-decoration:underline;min-height:44px">Show again</button></p>`).join('') + EXTRA.map(p => `<p>${esc(p.t)}, added. <button data-hi="${esc(p.id)}" style="text-decoration:underline;min-height:44px">Hide</button></p>`).join('') || 'Nothing hidden or added.';
  o.onclick = async e => { const b = e.target.closest('[data-un],[data-hi]'); if (!b) return; try { b.dataset.un ? await db.doc('hidden/' + b.dataset.un).delete() : await db.doc('hidden/' + b.dataset.hi).set({ at: Date.now() }); toast('Done.'); } catch { toast('That could not be saved.'); } };
  try { const s = await db.collection('flags').get(), l = s.docs.flatMap(d => d.data().l || []).sort((a, b) => b.at - a.at).slice(0, 50); $('fl2').innerHTML = l.length ? l.map(x => `<p><b>${esc(by[x.id]?.t || x.id)}</b>: ${esc(x.v)} <button data-hi="${esc(x.id)}" style="text-decoration:underline;min-height:44px">Hide this post</button></p>`).join('') : 'No reports.'; } catch { $('fl2').textContent = 'Reports could not be loaded.'; }
}

// ---------- Navigation and start ----------
let tab = 'feed', stale = false; const TABS = [['feed', 'For you'], ['explore', 'Explore'], ['holes', 'Rabbit holes'], ['library', 'Library'], ['profile', 'Profile']];
function show(t) {
  if (t !== tab) { leave(); $('toast').hidden = true; } const was = tab; tab = t; for (const [k] of TABS) $(k).hidden = k !== t; $('nav').innerHTML = TABS.map(([k, l]) => `<button data-t="${k}" ${k === t ? 'aria-current="page"' : ''}>${l}</button>`).join('');
  if (t === 'explore') explore(); if (t === 'holes') holes(); if (t === 'library') library(); if (t === 'profile') profile(); if (t === 'library' || t === 'profile') mine(400).then(ch => { if (ch && tab === t && !$('ef')?.contains(document.activeElement)) t === 'library' ? library() : profile(); });
  if (t === 'feed' && was !== 'feed') { if (stale) { stale = false; const y = cur?.dataset.id; reset(y); } else { cur?.scrollIntoView(); enter(cur); } } paint();
}
$('nav').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (!t) return; if (t === 'feed' && tab === 'feed') { cur?.nextElementSibling?.scrollIntoView({ behavior: 'smooth' }); } show(t); };
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && cur?.dataset.id !== h && (by[h] || LIB.b)) goTo(h); });

mode();
try { [BASE, SHELF] = await Promise.all([fetch('posts.json').then(r => r.json()), fetch('books.json').then(r => r.ok ? r.json() : SHELF).catch(() => SHELF)]); rebuild(); $('boot')?.remove(); fetch('topics.json').then(r => r.json()).then(t => { TOPICS = t; }).catch(() => { }); const h = location.hash.slice(1); const far = h && !by[h]; const fresh = !Object.keys(S.items).length; reset(h); show('feed'); if (fresh && !h) toast('Swipe up for the next idea. Tap the words to read. Double-tap the picture to like it.'), $('toast').className = 'top'; openLib().then(() => { if (far && LIB.b) goTo(h); }); }
catch (e) { $('boot').textContent = 'The library could not be opened. Reload the page to try again.'; console.error(e); }

(async () => {
  if (!window.claude?.use) return;
  claude.use('tts').then(t => { if (t) { voice = t; paint(); } }).catch(() => { });
  const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]).catch(() => []); if (!d) return; db = d; uidv = await u?.id() ?? null; editor = await u?.canEdit() ?? false;
  const extra = () => { rebuild(); layout = null; if (tab === 'profile' && editor && !$('ef')?.contains(document.activeElement)) profile(); if (tab === 'explore') explore(); };
  db.collection('hidden').onSnapshot(s => { HID = new Set(s.docs.map(x => x.id)); extra(); }, () => { });
  db.collection('posts').onSnapshot(s => { EXTRA = s.docs.flatMap(x => { try { const p = JSON.parse(x.data().j); return D[p.d] && F[p.f] && ST[p.st] && Array.isArray(p.src) && Array.isArray(p.rel) && Array.isArray(p.read) && Array.isArray(p.who) && p.q?.[1]?.length > 1 ? [{ ...p, id: x.id }] : []; } catch { return []; } }); extra(); }, () => { });
  db.collection('index').onSnapshot(s => { SHARDS = new Map(s.docs.map(x => { try { return [x.id, JSON.parse(x.data().j).filter(p => D[p.d] && F[p.f] && Array.isArray(p.rel)).map(wrapLite)]; } catch { return [x.id, []]; } })); extra(); }, () => { });
  claude.use('sample').then(async a => { if (!a) return; ask = a; try { web = !!(await a.limits())?.webSearch; } catch { } if (tab === 'profile') profile(); if (tab === 'explore') explore(); tend(); }).catch(() => { });
  if (!uidv) return; const c = db.collection('data/users/' + uidv); let first = true;
  c.onSnapshot(s => {
    const seen = new Map(s.docs.map(x => [x.id, x.data()])); let ch = false;
    for (const [k, v] of seen) { const l = docOf(k); if (dirty.has(k) || busy.has(k) || (l?.t || 0) >= (v.t || 0)) continue; const o = JSON.parse(JSON.stringify(v)); ch = true; if (k === '_prefs') S.prefs = { ...S.prefs, ...o }; else if (k === '_days') { for (const [q, a] of Object.entries(S.days.d)) if (!o.d[q]) o.d[q] = a; S.days = o; } else S.items[k] = o; }
    if (!s.metadata.fromCache && first) { first = false; col = c; ready = true; setSync('synced'); for (const k of ['_prefs', '_days', ...Object.keys(S.items)]) if ((docOf(k)?.t || 0) > (seen.get(k)?.t || 0)) dirty.add(k); flush(); setTimeout(tend, 500); }
    if (ch) { mode(); local(); paint(); if (tab === 'library') library(); if (tab === 'profile' && !$('ef')?.contains(document.activeElement)) profile(); }
  }, () => setSync('refused'));
})();
