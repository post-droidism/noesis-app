// Friends: accounts, invitations and shared shelves, kept in a Supabase project (supabase/schema.sql).
// Without an address in config.js none of this appears and nothing is ever sent. The server decides who may see what; this file only asks.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const base = (SUPABASE_URL || '').replace(/\/+$/, ''), get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
export const ready = /^https?:\/\/.+/.test(base) && !!SUPABASE_KEY;
const codeIn = s => String(s).match(/(?:#friend-|^)([a-f0-9]{32})$/)?.[1] || null;
let mode = 'new', ses = ready ? get('noesis-acct') : null, renew = false, notice = '', code = ready ? get('noesis-invite') : null, landed = false;

// Links from emails and invitations arrive after the #. They are read before the feed starts, and taken out of the address bar.
export function arrive() {
  if (!ready) return false; const h = location.hash, q = new URLSearchParams(h.slice(1)), c = h.startsWith('#friend-') && codeIn(h); if (!c && !q.get('access_token') && !q.get('error_description')) return false;
  if (c) { code = c; put('noesis-invite', c); } else if (q.get('type') === 'recovery') { const a = q.get('access_token'); ses = { a, r: q.get('refresh_token'), e: Date.now() + 3e6, id: uidOf(a) }; renew = true; } // held only until the password is changed, so a link can never sign anyone in to somebody else’s account
  else if (q.get('access_token')) { mode = 'in'; notice = 'Your email address is confirmed. Now sign in.'; } else notice = 'That link has run out. Ask for a new one.';
  history.replaceState(null, '', location.pathname + location.search); return landed = true;
}
const uidOf = t => { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch { return null; } };
function keep(r) { ses = r && { a: r.access_token, r: r.refresh_token, e: Date.now() + (r.expires_in || 3600) * 1000, id: r.user?.id || uidOf(r.access_token) }; put('noesis-acct', ses); }

class Trouble extends Error { constructor(m, status) { super(m); this.status = status; } }
async function call(path, body, o = {}) {
  let r; try { r = await fetch(base + path, { method: o.method || (body === undefined ? 'GET' : 'POST'), headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', ...(o.open ? {} : { Authorization: 'Bearer ' + await token() }), ...o.headers }, body: body === undefined ? undefined : JSON.stringify(body) }); } catch (e) { throw e instanceof Trouble ? e : new Trouble('There is no connection just now.', 0); }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { } if (r.ok) return j;
  if (r.status === 401 && !o.open) { out(); throw new Trouble('You have been signed out. Sign in again.', 401); }
  const m = j?.error_code || j?.code, say = { invalid_credentials: 'That email and password do not match.', user_already_exists: 'There is already an account with that email. Sign in instead.', email_exists: 'There is already an account with that email. Sign in instead.', weak_password: 'Choose a longer password.', email_not_confirmed: 'Open the link in the email we sent you, then sign in.', over_email_send_rate_limit: 'Too many emails have been sent. Try again in an hour.', over_request_rate_limit: 'Too many tries. Wait a few minutes.', email_address_invalid: 'That email address does not look right.', same_password: 'That is your present password.', P0001: j?.message }[m];
  throw new Trouble(say || (r.status >= 500 ? 'The friends service is not answering. Try again later.' : 'That did not work. Try again.'), r.status);
}
let fresh = null;
async function token() { // renewed once, however many calls are waiting for it
  if (!ses) throw new Trouble('Sign in first.', 401); if (ses.e - Date.now() > 60e3) return ses.a;
  fresh ||= call('/auth/v1/token?grant_type=refresh_token', { refresh_token: ses.r }, { open: true }).then(keep, e => { if (e.status >= 400 && e.status < 500 && e.status !== 429) { out(); throw new Trouble('You have been signed out. Sign in again.', 401); } throw e; }).finally(() => fresh = null);
  await fresh; return ses.a;
}
const rest = (p, body, o) => call('/rest/v1/' + p, body, o), rpc = (f, a = {}) => rest('rpc/' + f, a);
function out() { keep(null); me = null; shares = null; folk = []; shelf = []; sent = null; loaded = false; put('noesis-sent', null); }

let me = null, shares = null, folk = [], shelf = [], sent = get('noesis-sent'), loaded = false, inviter = null, link = '', who = '', busy = false, timer, C; // C: what app.js lends this file
const DAY = 864e5, dayOf = t => C.R.dayKey(t), cut = n => n.length > 24 ? n.slice(0, 23) + '…' : n;

// ---------- What is sent: only what was chosen, as a day and never a time ----------
function rowFor(id) {
  const x = C.it0(id), t = x.lt || C.doneAt(x) || x.f || x.t || 0; if (!shares?.on || x.hd || !t) return null; const day = dayOf(t); if (shares.since && day < shares.since) return null;
  const done = !!(shares.done && x.x), liked = !!(shares.liked && x.l === 1), pct = shares.half && x.o && !x.x && !x.ur && x.pc > .05 ? Math.round(x.pc * 20) * 5 : null; return done || liked || pct !== null ? { owner: ses.id, idea: id, day, done, liked, pct } : null;
}
const linked = () => !!ses && get('noesis-own') === ses.id; // this device’s reading belongs to this account: said once, by turning sharing on here
const sig = r => `${r.day}|${+r.done}|${+r.liked}|${r.pct ?? ''}`;
let pushing = null, again = false;
async function push() {
  if (!ready || !ses || !shares?.on || !sent || !linked()) return; if (pushing) { again = true; return pushing; }
  pushing = (async () => {
    const up = [], gone = []; for (const id of Object.keys(C.S().items)) { const r = /^[a-z0-9-]{1,80}$/.test(id) && rowFor(id); if (r) { if (sent[id] !== sig(r)) up.push(r); } else if (sent[id]) gone.push(id); } // rows from another device are left alone
    for (let i = 0; i < gone.length; i += 50) { const l = gone.slice(i, i + 50); await rest(`shelf?owner=eq.${ses.id}&idea=in.(${l.join(',')})`, undefined, { method: 'DELETE' }); for (const id of l) delete sent[id]; put('noesis-sent', sent); }
    for (let i = 0; i < up.length; i += 300) { const l = up.slice(i, i + 300); await rest('shelf?on_conflict=owner,idea', l, { headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } }); for (const r of l) sent[r.idea] = sig(r); put('noesis-sent', sent); }
  })().finally(() => { pushing = null; if (again) { again = false; changed(); } }); return pushing;
}
export function changed() { if (!ready || !ses || !shares?.on) return; clearTimeout(timer); timer = setTimeout(() => push().catch(() => { }), 3000); }
async function load() { // names, choices and shelves
  if (!ses) return; const id = ses.id, from = dayOf(Date.now() - 120 * DAY);
  const [p, s, mine, f] = await Promise.all([rest('profiles?select=id,name'), rest('sharing?select=*'), rest(`shelf?select=idea,day,done,liked,pct&owner=eq.${id}&limit=1000&order=day.desc`), rest(`shelf?select=owner,idea,day,done,liked,pct&owner=neq.${id}&day=gte.${from}&order=day.desc,idea&limit=1000`)]);
  if (ses?.id !== id) return; me = p.find(x => x.id === id) || null; folk = p.filter(x => x.id !== id).sort((a, b) => a.name.localeCompare(b.name)); shares = s[0] || null; shelf = f; if (!sent || shares?.on) sent = Object.fromEntries(mine.map(r => [r.idea, sig(r)])); put('noesis-sent', sent); loaded = true; if (who && !folk.some(x => x.id === who)) who = '';
  if (code) { inviter = await rpc('who_invited', { c: code }).catch(() => null); if (!inviter) { notice = 'That invitation has been used, has run out, or is your own.'; code = null; put('noesis-invite', null); } }
}
async function choose(o) { if (o.on) put('noesis-own', ses.id); const v = { id: ses.id, ...(shares || { on: false, done: true, liked: true, half: false, since: dayOf(Date.now()) }), ...o }; const [r] = await rest('sharing?on_conflict=id', [v], { headers: { Prefer: 'resolution=merge-duplicates,return=representation' } }); shares = r; sent = r.on ? sent || {} : {}; if (r.on) { const m = await rest(`shelf?select=idea,day,done,liked,pct&owner=eq.${ses.id}&limit=1000`); sent = Object.fromEntries(m.map(x => [x.idea, sig(x)])); await push(); } put('noesis-sent', sent); }

// ---------- The page ----------
const field = (id, l, type, ac, x = '') => `<label for="${id}">${l}<input type="${type}" id="${id}" autocomplete="${ac}" ${x}></label>`;
const did = r => r.done ? `finished it${r.liked ? ' and liked it' : ''}` : r.liked ? 'liked it' : `is ${r.pct}% of the way through`;
function signedOut() {
  const { esc } = C; if (mode === 'sent') return `<p class="lead">Check your email.</p><p>${esc(notice)}</p><button class="ln" data-f="in" style="min-height:44px">Back to sign in</button>`;
  return `<p class="lead">${code ? 'A friend has invited you. Make an account, or sign in, to accept.' : 'See what your friends are reading, and show them what you choose.'}</p>
  <p class="sm">You need an account for this part only. Your friends see nothing until you turn sharing on.</p>
  <form id="ff" novalidate style="margin-top:18px">${mode === 'new' ? field('f-name', 'Name your friends will see', 'text', 'nickname', 'maxlength="30"') : ''}${field('f-mail', 'Email', 'email', 'email', 'autocapitalize="none"')}${mode === 'lost' ? '' : field('f-pass', mode === 'new' ? 'Password, at least 8 characters' : 'Password', 'password', mode === 'new' ? 'new-password' : 'current-password')}
  ${mode === 'new' ? `<label class="tick" for="f-age"><input type="checkbox" id="f-age"><span>I am 16 or older, and I have read <a href="privacy.html" target="_blank" rel="noopener">what is kept about me</a>.</span></label>` : ''}
  <div class="btns"><button class="btn on">${{ new: 'Make an account', in: 'Sign in', lost: 'Email me a link' }[mode]}</button>${mode === 'new' ? '<button type="button" class="ln" data-f="in">I have an account</button>' : `<button type="button" class="ln" data-f="new">Make an account</button>${mode === 'in' ? '<button type="button" class="ln" data-f="lost">Forgotten password</button>' : ''}`}</div></form>`;
}
function reading() {
  const { esc, NAMES, it0, row } = C, by = C.by(), L = shelf.filter(r => (!who || r.owner === who) && by[r.idea] && folk.some(f => f.id === r.owner)), name = id => esc(cut(folk.find(f => f.id === id)?.name || 'Someone'));
  if (!folk.length) return '<p class="lead">No friends here yet. Send someone an invitation and their reading will appear on this page.</p>';
  const chips = `<div class="chips">${folk.length > 1 || who ? `<button data-who="" class="${who ? '' : 'on'}">Everyone</button>` : ''}${folk.map(f => `<button data-who="${f.id}" class="${who === f.id ? 'on' : ''}">${esc(cut(f.name))}</button>`).join('')}</div>`;
  let top = ''; if (who) { const d = L.filter(r => r.done), both = d.filter(r => it0(r.idea).x).length, c = {}; for (const r of d) c[by[r.idea].d] = (c[by[r.idea].d] || 0) + 1; const m = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; top = `<p style="margin-top:8px">${d.length ? `${name(who)} has finished ${d.length === 1 ? 'one essay' : `${d.length} essays`} lately${m && m[1] > 1 ? `, most of them in ${NAMES[m[0]]}` : ''}. ${both ? `You have read ${both === d.length ? (both === 1 ? 'it' : 'all of them') : both} too.` : 'You have not read any of them.'}` : `${name(who)} has not shared a finished essay lately.`}</p><button class="ln" data-f="drop" style="min-height:44px">Remove ${name(who)}</button>`; }
  const days = new Map(); for (const r of L.slice(0, 80)) (days.get(r.day) || days.set(r.day, []).get(r.day)).push(r); const now = dayOf(Date.now()), yes = dayOf(Date.now() - DAY);
  return chips + top + (L.length ? [...days].map(([d, l]) => { const g = new Map(); for (const r of l) (g.get(r.idea) || g.set(r.idea, []).get(r.idea)).push(r); const [y, m, q] = d.split('-'); return `<h4>${d === now ? 'Today' : d === yes ? 'Yesterday' : new Date(y, m - 1, q).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h4><div class="list">${[...g].map(([id, rs]) => row(by[id], `${rs.map(r => `${cut(folk.find(f => f.id === r.owner).name)} ${did(r)}.`).join(' ')}${it0(id).x ? ' You have read it.' : ''}`)).join('')}</div>`; }).join('') : `<p class="empty">${who ? 'Nothing shared.' : 'Your friends have not shared anything yet.'}</p>`);
}
function choices() {
  const s = shares || {}, box = (k, l) => `<label class="tick" for="s-${k}"><input type="checkbox" id="s-${k}" data-s="${k}" ${k === 'since' ? (s.since === null ? 'checked' : '') : s[k] ? 'checked' : ''}><span>${l}</span></label>`, n = Object.keys(sent || {}).length;
  return `<h3>What your friends see of you</h3>${s.on ? `${linked() ? '' : '<div class="ask"><p>This account is sharing, but nothing you read on this device is added to it.</p><div class="btns"><button class="btn" data-f="link">Add this device</button></div></div>'}<p class="sm">Friends can see ${n === 1 ? 'one essay' : `${n} essays`}. They see the day, never the time. Your notes, answers, saves and reading times are not sent.</p>${box('done', 'Essays I finish')}${box('liked', 'Essays I like')}${box('half', 'Essays I am part way through')}${box('since', `Include what I read before I turned this on`)}<p class="sm" style="margin:8px 0">To keep one essay to yourself, use “Hide from friends” at the foot of it.</p><button class="btn" data-f="off">Stop sharing</button>` : `<p class="sm">Nothing. If you turn sharing on, friends will see the essays you finish and like from today. What you read can say a lot about you, so you can hide any essay, or stop at any time and it is all taken off the server.</p><button class="btn on" data-f="on" style="margin-top:10px">Start sharing</button>`}`;
}
export function draw() {
  const { $, esc } = C, o = $('fo'); if (!ses) { o.innerHTML = `<h2>Friends</h2>${notice && mode !== 'sent' ? `<p role="alert" class="fnote">${esc(notice)}</p>` : ''}${signedOut()}`; return; }
  const note = notice ? `<p role="status" class="fnote">${esc(notice)}</p>` : '';
  if (renew) { o.innerHTML = `<h2>Friends</h2>${note}<form id="ff" novalidate>${field('f-pass', 'New password, at least 8 characters', 'password', 'new-password')}<div class="btns"><button class="btn on">Change it</button></div></form>`; return; }
  if (!loaded) { o.innerHTML = `<h2>Friends</h2>${note || '<p>Fetching…</p>'}${note ? '<button class="btn" data-f="retry">Try again</button>' : ''}`; return; }
  if (!me) { o.innerHTML = `<h2>Friends</h2>${note}<form id="ff" novalidate>${field('f-name', 'Name your friends will see', 'text', 'nickname', 'maxlength="30"')}<div class="btns"><button class="btn on">Save</button></div></form>`; return; }
  o.innerHTML = `<h2>Friends</h2>${note}${code && inviter ? `<div class="ask"><p><b>${esc(cut(inviter))}</b> has invited you. If you accept, you will each see what the other shares.</p><div class="btns"><button class="btn on" data-f="yes">Accept</button><button class="ln" data-f="no">No, thanks</button></div></div>` : ''}
  ${reading()}
  <h3>Invite a friend</h3>${link ? `<p class="sm">Send this to one person. It works once, and runs out in seven days.</p><input type="text" id="f-link" readonly aria-label="Invitation link" value="${esc(link)}"><div class="btns" style="margin-top:10px">${navigator.share ? '<button class="btn on" data-f="send">Send it</button>' : ''}<button class="btn" data-f="copy">Copy it</button></div>` : '<button class="btn" data-f="invite">Make an invitation link</button>'}
  <form id="fc" novalidate style="margin-top:16px"><label for="f-code">Been sent one? Paste it here<input type="text" id="f-code" autocomplete="off" autocapitalize="none"></label><div class="btns"><button class="btn">Open it</button></div></form>
  ${choices()}
  <h3>Your account</h3><p class="sm">Friends know you as ${esc(me.name)}.</p><div class="btns"><button class="ln" data-f="name">Change your name</button><button class="ln" data-f="out">Sign out</button><button class="ln" data-f="end">Delete your account</button><a href="privacy.html" target="_blank" rel="noopener">What is kept about you</a></div>`;
}
async function run(f) { if (busy) return; busy = true; notice = ''; C.$('fo').setAttribute('aria-busy', 'true'); try { await f(); } catch (e) { notice = e instanceof Trouble ? e.message : 'Something went wrong. Try again.'; if (!(e instanceof Trouble)) console.error(e); } busy = false; C.$('fo').removeAttribute('aria-busy'); const v = C.$('friends').scrollTop, typed = [...C.$('fo').querySelectorAll('input[id^=f-]:not([readonly])')].map(i => [i.id, i.type === 'checkbox' ? i.checked : i.value]); draw(); if (notice) { for (const [i, x] of typed) { const e = C.$(i); if (e) e.type === 'checkbox' ? e.checked = x : e.value = x; } C.$('friends').scrollTop = 0; } else C.$('friends').scrollTop = v; }
let looked = 0;
export async function look(force) { // while the page is open it refreshes itself once a minute
  if (!ses || renew || busy || (!force && Date.now() - looked < 50e3)) return; looked = Date.now(); const a = document.activeElement, typing = a?.matches?.('#fo input') && a.type !== 'checkbox';
  try { await load(); if (shares?.on) push().catch(() => { }); } catch (e) { if (!loaded) notice = e.message; } if (!typing && !C.$('friends').hidden) { const v = C.$('friends').scrollTop; draw(); C.$('friends').scrollTop = v; }
}
export async function wiped() { if (!ready || !linked()) return; clearTimeout(timer); await pushing?.catch(() => { }); await rest(`shelf?owner=eq.${ses.id}`, undefined, { method: 'DELETE' }); sent = {}; put('noesis-sent', sent); } // the reader erased their history
export function hidden(id) { return ready && shares?.on && linked() ? ` <button class="ln" data-hd="${id}">${C.it0(id).hd ? 'Show to friends' : 'Hide from friends'}</button>` : ''; }
export function opened() { draw(); look(true); }
export function init(c) {
  C = c; if (!ready) return; const { $ } = C; setInterval(() => { if (!document.hidden && !$('friends').hidden) look(); }, 15e3);
  if (ses && !renew) load().then(() => { C.redo(); return push(); }).catch(() => { }); // so that sharing carries on without opening this page
  $('friends').addEventListener('submit', e => { e.preventDefault(); const v = i => $(i)?.value.trim() || '';
    if (e.target.id === 'fc') return run(async () => { const c = codeIn(v('f-code')); if (!c) throw new Trouble('That is not an invitation link.'); code = c; put('noesis-invite', c); await load(); $('friends').scrollTop = 0; });
    run(async () => {
      const name = v('f-name'), email = v('f-mail'), password = $('f-pass')?.value || '', site = '?redirect_to=' + encodeURIComponent(location.origin + location.pathname);
      if ($('f-name') && !name) throw new Trouble('Choose a name for your friends to see.'); if ($('f-mail') && !/^\S+@\S+\.\S+$/.test(email)) throw new Trouble('Enter your email address.'); if ($('f-pass') && password.length < (mode === 'in' && !renew ? 1 : 8)) throw new Trouble(mode === 'in' && !renew ? 'Enter your password.' : 'The password needs at least 8 characters.');
      if (ses && renew) { await call('/auth/v1/user', { password }, { method: 'PUT' }); renew = false; out(); mode = 'in'; notice = 'Your password is changed. Sign in with it.'; return; }
      if (ses) { await rest('profiles?on_conflict=id', [{ id: ses.id, name }], { headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } }); return load(); }
      if (mode === 'lost') { await call('/auth/v1/recover' + site, { email }, { open: true }); mode = 'sent'; notice = 'If there is an account for that address, a link to change its password is on its way.'; return; }
      if (mode === 'new' && !$('f-age').checked) throw new Trouble('Tick the box if you are 16 or older. Accounts are not open to anyone younger.');
      const r = await call(mode === 'new' ? '/auth/v1/signup' + site : '/auth/v1/token?grant_type=password', { email, password, ...(mode === 'new' ? { data: { name } } : {}) }, { open: true });
      if (!r?.access_token) { mode = 'sent'; notice = 'Open the link we have sent you to finish making your account.'; return; }
      sent = null; keep(r); const n = name || r.user?.user_metadata?.name; await load(); if (!me && n) { await rest('profiles?on_conflict=id', [{ id: ses.id, name: String(n).slice(0, 30) }], { headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } }); await load(); } C.redo();
    });
  });
  $('friends').addEventListener('change', e => { const k = e.target.dataset.s; if (k) run(() => choose(k === 'since' ? { since: e.target.checked ? null : dayOf(Date.now()) } : { [k]: e.target.checked })); });
  $('friends').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.id) return C.goTo(b.dataset.id); if ('who' in b.dataset) { who = b.dataset.who; notice = ''; return draw(); }
    const f = b.dataset.f, sure = (h, p, yes, go) => C.dialog(`<h3>${h}</h3><p>${p}</p><div class="btns"><button class="btn" data-yes>${yes}</button><button class="btn" data-x>Cancel</button></div>`, x => { if (x.target.closest('[data-yes]')) { $('dlg').close(); run(go); } });
    if (f === 'in' || f === 'new' || f === 'lost') { mode = f; notice = ''; draw(); $('ff')?.querySelector('input')?.focus(); }
    if (f === 'retry') run(load); if (f === 'on') run(async () => { await choose({ on: true, since: dayOf(Date.now()) }); C.redo(); }); if (f === 'link') run(async () => { put('noesis-own', ses.id); await push(); C.redo(); }); if (f === 'off') run(async () => { await pushing?.catch(() => { }); await choose({ on: false }); C.redo(); });
    if (f === 'yes') run(async () => { try { await rpc('accept_invite', { c: code }); } finally { code = null; inviter = null; put('noesis-invite', null); } await load(); }); if (f === 'no') { code = null; inviter = null; put('noesis-invite', null); draw(); }
    if (f === 'invite') run(async () => { link = C.site() + '#friend-' + await rpc('make_invite'); });
    if (f === 'send') navigator.share({ title: 'Noesis', text: 'See what I am reading on Noesis.', url: link }).then(() => { link = ''; draw(); }, () => { }); if (f === 'copy') navigator.clipboard.writeText(link).then(() => C.toast('Copied.'), () => { $('f-link').select(); C.toast('Press and hold the link to copy it.'); });
    if (f === 'drop') { const id = who, n = C.esc(cut(folk.find(x => x.id === id)?.name || '')); sure(`Remove ${n}?`, 'You will stop seeing each other’s reading. They are not told.', 'Remove', async () => { await rest(`friends?or=(a.eq.${id},b.eq.${id})`, undefined, { method: 'DELETE' }); who = ''; await load(); }); }
    if (f === 'out') run(async () => { clearTimeout(timer); await pushing?.catch(() => { }); await call('/auth/v1/logout?scope=local', {}).catch(() => { }); out(); mode = 'in'; C.redo(); });
    if (f === 'end') sure('Delete your account?', 'Your name, email, friends and everything you have shared are erased from the server for good. Your reading record on this device stays.', 'Delete it', async () => { clearTimeout(timer); await pushing?.catch(() => { }); await rpc('delete_me'); out(); mode = 'new'; C.redo(); notice = 'Your account is gone.'; });
    if (f === 'name') { C.dialog(`<h3>Change your name</h3><label for="f-new">Name your friends will see</label><input type="text" id="f-new" maxlength="30" value="${C.esc(me.name)}"><div class="btns"><button class="btn" data-yes>Save</button><button class="btn" data-x>Cancel</button></div>`, x => { if (!x.target.closest('[data-yes]')) return; const name = $('f-new').value.trim(); if (!name) return; $('dlg').close(); run(async () => { await rest(`profiles?id=eq.${ses.id}`, { name }, { method: 'PATCH', headers: { Prefer: 'return=minimal' } }); await load(); }); }); }
  });
  return landed;
}
