// Growing the library: choosing a topic, asking Claude to write it up from web sources, and checking what comes back.
// Pure functions only. app.js does the asking and the saving.
import { signal, words, check, dayKey } from './rec.js';

const norm = s => words(String(s)).sort().join(' ') || String(s).toLowerCase().trim();
export const slug = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 56);
export const known = posts => { const s = new Set(); for (const p of posts) { s.add(norm(p.t)); if (p.topic) s.add(norm(p.topic)); for (const x of p.src || []) if (/^Wikipedia: /.test(x[0])) s.add(norm(x[0].slice(11))); } return s; };

// Three in four topics follow the reader: threads left open by ideas they enjoyed, then their favourite fields. The fourth goes to the thinnest field.
export function pickTopic(posts, items, taste, topics, mute = [], tried = new Set(), n = 0, rnd = Math.random) {
  const have = known(posts), ok = t => t && !have.has(norm(t)) && !tried.has(norm(t)), M = new Set(mute), D = Object.keys(topics).filter(d => !M.has(d)); if (!D.length) return null;
  const open = d => topics[d].filter(ok);
  if (n % 4 !== 3) {
    const th = posts.filter(p => p.nx?.length && !M.has(p.d) && signal(p, items[p.id]) > .9).sort((a, b) => (items[b.id].t || 0) - (items[a.id].t || 0)).slice(0, 12).flatMap(p => p.nx.filter(ok).map(t => ({ t, d: p.d })));
    if (th.length && rnd() < .55) return th[rnd() * th.length | 0];
    const w = D.filter(d => open(d).length).map(d => [d, Math.exp(2 * Math.tanh(taste.d[d] || 0))]), sum = w.reduce((s, x) => s + x[1], 0); let r = rnd() * sum;
    for (const [d, x] of w) if ((r -= x) <= 0) { const l = open(d); return { t: l[rnd() * l.length | 0], d }; }
  }
  const c = {}; for (const p of posts) c[p.d] = (c[p.d] || 0) + 1;
  const d = [...D].sort((a, b) => (c[a] || 0) - (c[b] || 0)).find(d => open(d).length); if (d) { const l = open(d); return { t: l[rnd() * l.length | 0], d }; }
  // every listed topic is used up: let the writer choose something new in a random field
  return { t: '', d: D[rnd() * D.length | 0] };
}

export function prompt(topic, d, names, formats, statuses, near, avoid = [], web = true) {
  return `Write one entry for Noesis, a reference magazine of ideas for curious, intelligent adults.

Topic: ${topic ? JSON.stringify(topic) : `choose a real, specific and lesser-known topic in ${names[d]} that is not one of these: ${avoid.slice(0, 150).join('; ')}`}
Field: ${names[d]}

${web ? 'Search the web first. Use an encyclopedia, a university, a museum, a journal or another reputable reference. Every fact, name, date and number must be supported by what you find or be common knowledge among specialists. If sources disagree, say so.' : 'You have no web access. Include only what you are certain of, and leave out any date, number or name you are not sure about.'}
Never invent quotations, studies, books or people. Write everything in your own words. If the topic is not real, or you cannot support it, answer only {"skip":"reason"}.

Style: plain, exact, a little dry, British spelling. Concrete before abstract. Vary sentence length. No rhetorical "it is not X, it is Y", no exclamation marks, no lists, no clichés, no flattery. Give the strongest objection its due.

Answer with one JSON object and nothing else:
{"t": title, at most 7 words, specific, sentence case, with no colon and no subtitle,
"f": one of ${Object.keys(formats).join(', ')} (${Object.entries(formats).map(([k, v]) => k + '=' + v).join(', ')}),
"st": one of ${statuses.map(s => JSON.stringify(s)).join(', ')}, describing the main claim,
"lv": difficulty 1 to 4,
"big": the single most telling word, figure or date, at most 18 characters,
"cap": what that figure is, at most 10 words,
"hook": 10 to 28 words that make a reader want the rest,
"body": 55 to 85 words explaining the idea,
"ctx": 35 to 60 words: who, when, how it came about,
"why": one sentence on why it matters,
"deep": one or two sentences on wider implications,
"adv": 40 to 70 words of scholarly notes with technical terms and the main objection,
"q": [question that tests understanding, correct answer, wrong answer, wrong answer, one-sentence explanation],
"who": up to 3 real people central to it,
"read": up to 2 real books as [author, title, year], or [] if you are not certain,
"rel": 2 or 3 of the entries below that truly connect, as [id, reason in at most 10 words],
"nx": 3 further real topics a reader could go to next, each at most 6 words,
"urls": the web addresses you relied on}

Entries you may connect to:
${near.map(p => p.id + ': ' + p.t).join('\n')}`;
}

export function extract(text) { // the JSON object inside a reply, tolerating fences and stray words
  const a = text.indexOf('{'), b = text.lastIndexOf('}'); if (a < 0 || b < a) throw Error('No entry came back.'); return JSON.parse(text.slice(a, b + 1));
}
const str = (x, n) => typeof x === 'string' ? x.replace(/<\/?[a-z]+>|‹\/?[a-z]+›/g, '').replace(/\s+/g, ' ').replace(/(^|[\s([“])'(?=\S)/g, '$1‘').replace(/'/g, '’').trim().slice(0, n) : '';
const GOOD = /wikipedia\.org|stanford\.edu|britannica\.com|iep\.utm\.edu|\.edu\b|\.ac\.|\.gov\b|\.museum|museum|jstor|nature\.com|arxiv|doi\.org|gutenberg|archive\.org|loc\.gov|oup\.com|cambridge\.org|philpapers/;
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

// Turns a reply into a post, or throws with a reason. Links are taken only from pages the search really returned, never from the text of the answer.
export function shape(o, topic, d, posts, vocab, sources = [], now = Date.now()) {
  if (!o || typeof o !== 'object') throw Error('No entry came back.'); if (o.skip) throw Error('Skipped: ' + str(o.skip, 160));
  const ids = new Set(posts.map(p => p.id)), t = str(o.t, 90), id = 'g-' + slug(t), said = new Set((Array.isArray(o.urls) ? o.urls : []).map(String));
  const seen = new Set(), S = sources.filter(s => /^https:\/\//.test(s?.url || '')).filter(s => !seen.has(s.url) && seen.add(s.url)).sort((a, b) => (said.has(b.url) - said.has(a.url)) * 2 + (GOOD.test(b.url) - GOOD.test(a.url))).slice(0, 5);
  const q = Array.isArray(o.q) ? o.q.map(x => str(x, 260)) : [];
  const p = { id, t, topic: str(topic || t, 90), d, f: vocab.formats[o.f] ? o.f : 'master', lv: Math.max(1, Math.min(4, Math.round(+o.lv) || 2)), st: vocab.statuses.includes(o.st) ? o.st : 'Contested', art: 'big:' + (str(o.big, 22).replace(/\|/g, ' ') || t) + '|' + str(o.cap, 90).replace(/\|/g, ' '),
    who: (Array.isArray(o.who) ? o.who : []).map(x => str(x, 60)).filter(Boolean).slice(0, 3), hook: str(o.hook, 320), body: str(o.body, 1100), ctx: str(o.ctx, 800), why: str(o.why, 400), deep: str(o.deep, 500), adv: str(o.adv, 1000),
    q: [q[0], [q[1], q[2], q[3]], 0, q[4]], rel: (Array.isArray(o.rel) ? o.rel : []).filter(r => Array.isArray(r) && ids.has(r[0]) && r[1]).map(r => [r[0], str(r[1], 110).replace(/\.$/, '')]).slice(0, 4),
    src: S.map(s => [str(s.title, 110) || host(s.url), s.url]), read: (Array.isArray(o.read) ? o.read : []).filter(r => Array.isArray(r) && r[0] && r[1]).map(r => [str(r[0], 80), str(r[1], 120), Number.isFinite(+r[2]) ? +r[2] : '']).slice(0, 2),
    nx: (Array.isArray(o.nx) ? o.nx : []).map(x => str(x, 60)).filter(Boolean).slice(0, 3), gen: now };
  if (!t || slug(t).length < 3) throw Error('It had no title.');
  if (ids.has(id) || known(posts).has(norm(t))) throw Error('That idea is already in the library.');
  const e = check({ ...p, src: [['x', 'https://en.wikipedia.org/wiki/X']] }, posts); // same editorial tests as a human editor's, apart from the list of hosts
  if (e.length) throw Error(e[0]);
  return p;
}

// What the index keeps for each idea. The full text stays in its own record until someone opens it.
export function lite(p) { const c = {}; for (const w of words(([p.body, p.why, p.deep, p.adv].join(' ').match(/(?<![A-Za-zÀ-ÿ])[a-zà-ÿ]{4,}/g) || []).join(' '))) c[w] = (c[w] || 0) + 1; return { id: p.id, t: p.t, topic: p.topic, d: p.d, f: p.f, lv: p.lv, st: p.st, art: p.art, who: p.who, hook: p.hook, rel: p.rel, read: p.read.slice(0, 1), nx: p.nx, gen: p.gen, k: Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0]).join(' ') }; }
export const fromLite = x => ({ why: '', deep: '', adv: '', ctx: '', body: '', src: [], read: [], who: [], rel: [], ...x, why: x.k || '', lite: 1 });
export const PER = 200; // ideas per index record, well under the store's limit of 256 KB per record
export function shardFor(shards) { // shards: Map id -> list. Returns the id of one with room.
  for (const [k, l] of shards) if (l.length < PER) return k; return 's' + String(shards.size).padStart(4, '0');
}
export const spent = days => (days[dayKey()] || {}).g || 0;
export function checkPrompt(p) { return `Check this encyclopedia-style entry against reliable web sources. Look for wrong dates, names, numbers, misattributed ideas and overstated claims.\n\n${JSON.stringify({ title: p.t, hook: p.hook, body: p.body, context: p.ctx, why: p.why, wider: p.deep, notes: p.adv })}\n\nAnswer in at most 110 words of plain prose, no markdown. Begin with exactly one of: "Holds up." or "Mostly holds up." or "Has errors." Then say what is wrong and what the sources say instead, or what you confirmed. Say plainly if you could not check something.`; }
