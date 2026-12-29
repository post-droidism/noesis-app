// Pure logic: recommendations, spaced repetition, graph, statistics. No DOM, so tests/run.mjs can check it.
export const DAY = 864e5;
export const GAPS = [1, 3, 7, 16, 35, 80];          // days until a question returns, by box
const TARGET = [0, 1, 2, 2.6, 3.4, 4];              // reader level -> preferred difficulty of a post

export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const seconds = p => Math.round((p.hook + ' ' + p.body).split(/\s+/).length / 230 * 60);

// Undirected graph: id -> Map(neighbour -> reason)
export function graph(posts) {
  const g = new Map(posts.map(p => [p.id, new Map()]));
  for (const p of posts) for (const [r, why] of p.rel) if (g.has(r)) {
    g.get(p.id).set(r, why);
    if (!g.get(r).has(p.id)) g.get(r).set(p.id, why);
  }
  return g;
}

// How one encounter with a post counts. Reading beyond the expected time adds nothing: time alone is not the goal.
export function signal(p, it) {
  if (!it) return 0;
  // o: the cover was opened. A cover merely looked at says little; one flicked past in under two seconds counts against.
  const d = it.d || 0; let v = it.o || it.x ? Math.min(1, d / seconds(p)) + (it.o ? .4 : 0) : !it.s ? 0 : d < 2 ? -.4 : .2 + .3 * Math.min(1, (d - 2) / 6);
  v += (it.l || 0) * (it.l < 0 ? 2.5 : 1.5) + (it.v ? 1.5 : 0) + (it.r ? .8 : 0) + (it.n ? .8 : 0) + (it.m ? .5 : 0);
  return v;
}

// ---- What each post is about, as weighted words (TF-IDF), worked out once per library
const STOP = new Set(`the a an and or but if of to in on at by for from with without as is are was were be been being it its this that these those there here he she they them his her their him who whom whose which what when where why how not no nor so than then too very can could would should will shall may might must do does did done have has had having i you we us our your my me one two three first second own same other others another such only also just even still more most much many few some any all each every both either neither between into onto over under about after before during through again against out up down off because while until upon within among like made make makes say says said seem seems thing things something nothing anything people person call called calls way ways take takes took taken give gives gave given come comes came goes went gone get gets got put puts know known knew think thinks thought see sees saw seen find finds found use used uses using now new old year years century later early time times work works book books paper wrote written write story idea ideas question answer case cases part place long good well far less least rather yet ever never always often almost perhaps whether since himself itself themselves nobody everyone someone world life man men woman women day kind left right set turn turned turns became become becomes began begin show shows showed shown ask asks asked argued argues argue published around once however though although around several usually mostly likely`.split(/\s+/));
export const words = s => (s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{4,}/g) || []).map(w => w.length > 5 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 4 && w.endsWith('s') && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w).filter(w => !STOP.has(w));
const cache = new WeakMap();
export function model(posts) {
  let m = cache.get(posts); if (m) return m; const df = {}, raw = posts.map(p => { const c = {}; const add = (t, w) => { for (const x of words(t)) c[x] = (c[x] || 0) + w; }; add(p.t, 3); add((p.who || []).join(' '), 2); add([p.hook, p.body, p.why, p.deep].join(' '), 1); add(p.ctx || '', .6); return c; });
  for (const c of raw) for (const k in c) df[k] = (df[k] || 0) + 1;
  // Names of people and places say little about themes, so only the thinkers' own surnames are kept
  const low = new Set(), keep = new Set(); for (const p of posts) { for (const w of [p.hook, p.body, p.ctx || '', p.why, p.deep, p.adv].join(' ').match(/\b[a-zà-ÿ]{4,}/g) || []) for (const x of words(w)) low.add(x); for (const h of p.who || []) for (const x of words(h.split(' ').at(-1))) keep.add(x); }
  for (const c of raw) for (const k in c) if (!low.has(k) && !keep.has(k)) delete c[k];
  const vec = new Map(); posts.forEach((p, i) => { const e = Object.entries(raw[i]).filter(([k]) => df[k] > 1 && df[k] < posts.length * .18).map(([k, n]) => [k, (1 + Math.log(n + .4)) * Math.log(posts.length / df[k])]).sort((a, b) => b[1] - a[1]).slice(0, 45), l = Math.hypot(...e.map(x => x[1])) || 1; vec.set(p.id, Object.fromEntries(e.map(([k, v]) => [k, v / l]))); });
  m = { vec, g: graph(posts), by: Object.fromEntries(posts.map(p => [p.id, p])) }; cache.set(posts, m); return m;
}
export const cosine = (a, b) => { let s = 0; for (const k in a) if (b[k]) s += a[k] * b[k]; return s; };

// The reader's taste: themes, disciplines, kinds and thinkers, each weighted by how much a post was enjoyed and how recently.
// Half of a memory fades in about three weeks. What happened in the last hour or two counts double, so a session has its own mood.
export function taste(posts, items, prefs = {}, now = Date.now()) {
  const m = model(posts), T = { w: {}, d: {}, f: {}, who: {}, liked: [], n: 0, lv: 0 }; let lw = 0, ls = 0, dn = 0, ds = 0; const nd = {}, nf = {}, no = new Set(prefs.no || []);
  for (const p of posts) { const it = items[p.id]; if (!it || !(it.s || it.l || it.v)) continue; const v = signal(p, it), age = Math.max(0, now - (it.t || now)) / DAY, k = .5 ** (age / 21) * (1 + .5 ** (age * 24 / 1.5)); T.n++;
    const c = (v - .45) * k; for (const x in m.vec.get(p.id)) if (!no.has(x)) T.w[x] = (T.w[x] || 0) + c * m.vec.get(p.id)[x];
    T.d[p.d] = (T.d[p.d] || 0) + c; nd[p.d] = (nd[p.d] || 0) + k; T.f[p.f] = (T.f[p.f] || 0) + c; nf[p.f] = (nf[p.f] || 0) + k; for (const h of p.who || []) T.who[h] = (T.who[h] || 0) + c;
    if (v > .9) { T.liked.push([v * k, p.id]); ls += p.lv * v * k; lw += v * k; } if (it.k === 'd') { dn++; ds += v; } }
  for (const x in T.d) T.d[x] /= nd[x] + 1; for (const x in T.f) T.f[x] /= nf[x] + 1.5; const l = Math.hypot(...Object.values(T.w)); T.strength = Math.min(1, l / 2.5); if (l) for (const x in T.w) T.w[x] /= l;
  T.liked.sort((a, b) => b[0] - a[0]); T.level = lw > 2 ? ls / lw : null; T.detour = dn > 2 ? ds / dn : null; return T;
}
export const affinity = (posts, items) => taste(posts, items).d;
export const surpriseEvery = (bal, detour = null) => { const b = bal >= 80 ? 2 : bal >= 60 ? 3 : bal >= 40 ? 4 : bal >= 20 ? 6 : 9; return detour === null ? b : Math.max(2, b + (detour < .3 ? 2 : detour > 1.2 ? -1 : 0)); };
// Difficulty: starts from the chosen level, then leans toward what is enjoyed and answered correctly
export function target(posts, items, prefs, T) { let t = TARGET[prefs.lv || 2]; if (T.level) t += Math.max(-.6, Math.min(.6, (T.level - t) * .5)); let r = 0, w = 0; for (const p of posts) { r += (items[p.id] || {}).r || 0; w += (items[p.id] || {}).w || 0; } if (r + w >= 5) t += r / (r + w) > .8 ? .25 : r / (r + w) < .45 ? -.3 : 0; return Math.max(1, Math.min(4, t)); }

// Choose the next post. Returns {id, why, k} where why is a sentence shown to the reader and k marks a detour.
export function next(posts, items, prefs, recent, slot, names, rnd = Math.random, now = Date.now()) {
  const m = model(posts), T = taste(posts, items, prefs, now), mute = new Set(prefs.mute || []), used = new Set(recent), { g, by } = m;
  let pool = posts.filter(p => !mute.has(p.d) && !used.has(p.id) && !((items[p.id] || {}).l < 0));
  if (!pool.length) pool = posts.filter(p => !mute.has(p.d) && p.id !== recent.at(-1));
  if (!pool.length) return null;
  const fresh = pool.filter(p => !(items[p.id] || {}).s); if (fresh.length) pool = fresh;
  const last = recent.slice(-2).map(i => by[i]?.d), tg = target(posts, items, prefs, T);
  const seen = {}; for (const p of posts) if ((items[p.id] || {}).s || used.has(p.id)) seen[p.d] = (seen[p.d] || 0) + 1;
  const near = p => -.4 * Math.abs(p.lv - tg), fit = p => cosine(m.vec.get(p.id), T.w);
  const pick = (list, f) => list.map(p => [f(p) + rnd() * .35, p]).sort((x, y) => y[0] - x[0])[0]?.[1];
  const varied = l => { const v = l.filter(p => !last.includes(p.d)); return v.length ? v : l; };
  if (slot % 7 === 6) { // argues, on ground the reader cares about
    const p = pick(varied(pool.filter(p => p.f === 'debate' || p.f === 'contra')), p => near(p) + fit(p) * 1.5); if (p) return { id: p.id, k: '', why: 'A counterpoint. Every so often you get an argument with two sides, whatever you usually read.' };
  }
  const every = surpriseEvery(prefs.bal ?? 50, T.detour);
  if (slot % every === every - 1) { const min = Math.min(...pool.map(p => seen[p.d] || 0)), p = pick(varied(pool.filter(p => (seen[p.d] || 0) === min)), near); if (p) return { id: p.id, k: 'd', why: `A detour. You have read ${min ? 'little' : 'nothing'} in ${names[p.d]} yet.` }; }
  const wrong = new Set(posts.filter(q => (items[q.id] || {}).w > ((items[q.id] || {}).r || 0)).map(q => q.d)), liked = T.liked.slice(0, 12).map(x => x[1]);
  let best = null, bs = -1e9;
  for (const p of varied(pool)) {
    const link = liked.find(q => g.get(q).has(p.id)), th = fit(p), who = (p.who || []).find(h => T.who[h] > .5);
    const s = th * 3.2 * T.strength + Math.tanh(T.d[p.d] || 0) * .8 + Math.tanh(T.f[p.f] || 0) * .45 + (link ? .45 : 0) + (who ? .35 : 0) + (wrong.has(p.d) ? .2 : 0) + near(p) + (p.gen && now - p.gen < 3 * DAY ? .4 : 0) + rnd() * .4;
    if (s > bs) { bs = s; let why = 'Close to the level you chose.';
      if (link) why = `Because you enjoyed ${by[link].t}. ${g.get(link).get(p.id)}.`; else if (who) why = `You have enjoyed ${who} before.`;
      else if (liked.length && th > .08) { const n = liked.map(q => [cosine(m.vec.get(q), m.vec.get(p.id)), q]).sort((a, b) => b[0] - a[0])[0]; why = n[0] > .05 ? `It shares ground with ${by[n[1]].t}, which you enjoyed.` : `You have been enjoying ${names[p.d]}.`; }
      else if ((T.d[p.d] || 0) > .25) why = `You have been enjoying ${names[p.d]}.`; else if (p.gen && now - p.gen < 3 * DAY) why = 'New in the library.'; else if (wrong.has(p.d)) why = `A question in ${names[p.d]} caught you out, so here is more on it.`;
      best = { id: p.id, k: '', why }; }
  }
  return best;
}

// Leitner boxes. A correct answer moves the question further away, a wrong one brings it back tomorrow.
export function grade(it, right, now = Date.now()) {
  const b = right ? Math.min((it.b ?? -1) + 1, GAPS.length - 1) : 0;
  return { ...it, b, u: now + GAPS[b] * DAY, r: (it.r || 0) + (right ? 1 : 0), w: (it.w || 0) + (right ? 0 : 1), a: 1 };
}
export const due = (posts, items, now = Date.now()) => posts.filter(p => (items[p.id] || {}).a && items[p.id].u <= now).sort((x, y) => items[x.id].u - items[y.id].u);
// Mastery counts only what was recalled again after a gap.
export function mastery(posts, items) {
  const m = {}; for (const p of posts) { const o = m[p.d] ??= { n: 0, met: 0, kept: 0 }, it = items[p.id] || {}; o.n++; if (it.x) o.met++; if ((it.b || 0) >= 1 && it.r >= 2) o.kept++; } return m;
}
export const gaps = (posts, items) => posts.filter(p => { const i = items[p.id] || {}; return i.w && (i.b || 0) < 1; });
export function week(days, now = Date.now()) {
  const l = []; for (let i = 6; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); const k = dayKey(d); l.push([k, days[k] || {}]); } return l;
}
export function search(posts, q, names) {
  const w = q.toLowerCase().replace(/’/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean); if (!w.length) return [];
  const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'");
  return posts.map(p => { const t = n(p.t), h = n(p.who.join(' ') + ' ' + names[p.d]), r = n(p.read.map(x => x.join(' ')).join(' ')), b = n([p.hook, p.body, p.ctx, p.why, p.deep, p.adv].join(' ')); let s = 0;
    for (const x of w) { const v = (t.includes(x) ? 8 : 0) + (h.includes(x) ? 5 : 0) + (r.includes(x) ? 3 : 0) + (b.includes(x) ? 1 : 0); if (!v) return [0, p]; s += v; } return [s, p]; })
    .filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
// Shortest path between two ideas
export function path(g, a, b) {
  const from = new Map([[a, null]]), q = [a];
  while (q.length) { const x = q.shift(); if (x === b) { const r = []; for (let y = b; y; y = from.get(y)) r.unshift(y); return r; } for (const y of g.get(x)?.keys() || []) if (!from.has(y)) { from.set(y, x); q.push(y); } }
  return null;
}
// Editorial checks a new post must pass before it can be published
const HOSTS = /(^|\.)(wikipedia\.org|wikidata\.org|plato\.stanford\.edu|iep\.utm\.edu|gutenberg\.org|archive\.org|openlibrary\.org|arxiv\.org|doi\.org|jstor\.org|ncbi\.nlm\.nih\.gov|loc\.gov|britishmuseum\.org)$|\.(edu|gov)$|\.ac\.[a-z]{2}$/;
export function check(p, posts) {
  const e = [], n = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
  if (!/^[a-z0-9-]{3,60}$/.test(p.id || '')) e.push('The title needs at least three letters or digits.');
  if (posts.some(q => q.id === p.id)) e.push('A post with this title already exists.');
  if (n(p.t) > 12) e.push('Keep the title under 12 words.');
  if (n(p.hook) < 5 || n(p.hook) > 35) e.push(`The hook should be 5 to 35 words. It has ${n(p.hook)}.`);
  if (n(p.body) < 40 || n(p.body) > 110) e.push(`The explanation should be 40 to 110 words. It has ${n(p.body)}.`);
  for (const [k, l] of [['ctx', 'the backstory'], ['why', 'why it matters'], ['deep', 'the wider implications'], ['adv', 'the scholarly notes']]) if (n(p[k]) < 8) e.push(`Write at least a sentence for ${l}.`);
  if (!p.q?.[0] || (p.q[1] || []).filter(Boolean).length < 3 || !p.q[3]) e.push('The question needs three options and an explanation.');
  if (!p.src?.length) e.push('Add at least one source.');
  for (const [, u] of p.src || []) { let h = ''; try { const x = new URL(u); if (x.protocol !== 'https:') e.push(`Use an https link: ${u}`); h = x.hostname; } catch { e.push(`This is not a valid link: ${u}`); continue; } if (!HOSTS.test(h)) e.push(`${h} is not on the list of accepted sources.`); }
  if (!(p.rel || []).some(r => posts.some(q => q.id === r[0]))) e.push('Connect it to at least one existing concept.');
  if ((p.rel || []).some(r => !r[1])) e.push('Say in a few words why each connection holds.');
  if (/["“][^"”]{60,}["”]/.test(p.body + p.adv)) e.push('There is a long quotation. Summarise it in your own words.');
  return e;
}
