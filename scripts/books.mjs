// Checks every free book against Project Gutenberg's own catalogue. A number that does not match its title is dropped,
// and the app then offers a search for the book instead of a link that might open the wrong one.
import fs from 'node:fs';
const CATALOGUE = 'https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv';
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function rows(text) { // CSV with quoted fields that may hold commas, quotes and line breaks
  const out = []; let r = [], v = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; } else if (c === '"') q = true; else if (c === ',') { r.push(v); v = ''; } else if (c === '\n') { r.push(v.replace(/\r$/, '')); out.push(r); r = []; v = ''; } else v += c; }
  if (v || r.length) { r.push(v); out.push(r); } return out;
}
export function judge(works, table) {
  const h = table[0].map(x => x.replace(/^\uFEFF/, '')), at = n => { const i = h.indexOf(n); if (i < 0) throw Error('no column ' + n); return i; }, [id, ti, au, la] = ['Text#', 'Title', 'Authors', 'Language'].map(at), all = new Map(table.slice(1).map(r => [r[id], r])), bad = [];
  for (const [k, w] of Object.entries(works)) {
    const r = all.get(String(w.g)), short = !w.m.some(m => m.length > 9), who = plain(w.a).split(' ').at(-1);
    if (!r || !/\ben\b/.test(r[la]) || !w.m.some(m => plain(r[ti]).includes(plain(m))) || (short && !['anonymous', 'various'].includes(who) && !plain(r[au]).includes(who))) { bad.push(`${k} (${w.g}): ${r ? r[ti].replace(/\s+/g, ' ') + ' / ' + r[au] : 'not in the catalogue'}`); delete w.g; }
  }
  return bad;
}
export async function checkBooks(file) {
  const b = JSON.parse(fs.readFileSync(file, 'utf8')), n = Object.keys(b.works).length;
  try { const r = await fetch(CATALOGUE, { signal: AbortSignal.timeout(90000) }); if (!r.ok) throw Error('HTTP ' + r.status); const bad = judge(b.works, rows(await r.text())); console.log(`Books: ${n - bad.length} of ${n} match Project Gutenberg's catalogue.${bad.length ? '\nThese will be offered as searches:\n  ' + bad.join('\n  ') : ''}`); }
  catch (e) { for (const w of Object.values(b.works)) if (!w.ok) delete w.g; console.log(`Books: the catalogue could not be read (${e.message}). Only links confirmed by hand are kept; the rest are offered as searches.`); }
  for (const w of Object.values(b.works)) { delete w.m; delete w.ok; } fs.writeFileSync(file, JSON.stringify(b));
}
