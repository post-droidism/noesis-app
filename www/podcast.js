// Writes the podcast for any idea, and for each stop of a rabbit hole. Both speakers tell the story, turn about; a claim that is argued over
// is argued over; and what an idea has in common with its neighbours is drawn out at the end.
// The substance is the essays' own words. Only the joining lines are added, so nothing new is claimed. The recorded episodes in rec/ were written by hand.
const pick = (l, h) => l[(h >>> 0) % l.length], stop = s => /[.?!…]["”’)]*$/.test(s) ? s : s + '.', cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const parts = t => 'Segmenter' in Intl ? [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(t)].map(s => s.segment.trim()).filter(Boolean) : (t.match(/[^.!?]+[.!?]+["”’)]*\s*/g) || [t]).map(s => s.trim());
const cut = t => { const S = parts(t), k = S.filter(s => !/^(Tap|Press|Drag|Slide|Move the|Move each) /.test(s)); return k.length ? k : S; }; // directions for the screen are no use to the ear
// Shares a passage between the two voices: a couple of sentences each, never a lone scrap at the end
function share(text, w) {
  const S = cut(stop(text.trim())), out = []; let b = []; for (const s of S) { b.push(s); if (b.join(' ').split(' ').length >= 24) { out.push(b.join(' ')); b = []; } }
  if (b.length) b.join(' ').split(' ').length < 9 && out.length ? out[out.length - 1] += ' ' + b.join(' ') : out.push(b.join(' ')); return out.map((t, i) => ({ t, w: (w + i) % 2 }));
}
const after = l => 1 - l.at(-1).w, say = (l, t, w = after(l)) => (l.push({ t: stop(t), w }), l), tell = (l, text, w = after(l)) => (l.push(...share(text, w)), l);
const argued = p => p.st !== 'Established' || p.f === 'debate' || p.f === 'contra';
// The objection, put by whoever did not finish the telling
function dispute(l, p, h, status, whole) {
  const [doubt, reply] = pick([['I am not sure I buy that.', 'You would not be the first. The case against goes like this.'], ['Hold on. That cannot be the whole of it.', 'It is not. Here is what the critics say.'], ['Let me take the other side for a moment.', 'Go on, then. Make the argument.'], ['Not everybody would let you get away with that.', 'No, they would not. So what do they say?']], h >>> 5);
  say(l, doubt);
  if (p.adv) { const told = /^(You|It)/.test(reply); say(l, reply); const S = cut(p.adv); tell(l, (whole ? S : S.slice(0, 3)).join(' '), told ? l.at(-1).w : after(l)); if (told) { const j = l.findIndex(x => x.t === stop(reply)); l[j].t += ' ' + l[j + 1].t; l.splice(j + 1, 1); } }
  if (status) say(l, `So where does that leave us? ${status}`); return l;
}
// Answers a list of { t: what is said, w: 0 or 1 for the speaker }
// o: { hash, status, near: [[idea, why the two are joined], …] with their full text }
export function script(p, o) {
  const h = o.hash, l = [{ t: stop(p.hook), w: 0 }]; say(l, `${pick(['This is Noesis.', 'You are listening to Noesis.'], h)} ${stop(p.t)}`); tell(l, p.body); if (p.ctx) tell(l, p.ctx);
  if (argued(p)) dispute(l, p, h, o.status, true);
  const N = (o.near || []).filter(x => x[0]?.body).slice(0, 2);
  if (N.length) {
    N.forEach(([q, why], i) => { say(l, `${i ? pick(['And then there is', 'I would add', 'Now bring in'], h >>> 3) : pick(['It makes me think of', 'Put that next to', 'Try it beside'], h >>> 3)} ${stop(q.t)}${why ? ` ${cap(stop(why))}` : ''}`); tell(l, cut(q.body).slice(0, 4).join(' ')); });
    say(l, pick([`So put the ${N.length + 1} together. What do we come away with?`, `Lay the ${N.length + 1} side by side, then. What do they say to each other?`], h >>> 6).replace('2', 'two').replace('3', 'three'));
    say(l, `${pick(['Take', 'Start with'], h)} ${/[?!]$/.test(p.t) ? `“${p.t}”` : stop(p.t)} ${stop(p.why)} ${p.deep ? stop(p.deep) : ''}`.trim()); for (const [q] of N) say(l, `${pick(['And from', 'Then, from'], h + l.length)} ${/[?!]$/.test(q.t) ? `“${q.t}”` : q.t}: ${stop(q.deep || q.why)}`);
  } else say(l, `${stop(p.why)} ${p.deep ? stop(p.deep) : ''}`.trim());
  if (p.q?.[1]) { say(l, `${pick(['Here is one to leave you with.', 'One question before we go.'], h >>> 9)} ${p.q[0]}`); say(l, `${stop(p.q[1][p.q[2]])} ${p.q[3] ? stop(p.q[3]) : ''}`.trim()); }
  return say(l, 'That was read by your device, from essays written with AI. The sources are in Noesis.');
}
// One stop of a rabbit hole, joined to the one before it. Every third stop, the last three are drawn together.
// o: { hash, n: 0 for the first stop, status, from: title before this one, link: reason, said: 1 if the reason was written about the stop before, back: 1 if the show has turned back to an earlier stop, trio: the last three ideas, or nothing }
export function stopScript(p, o) {
  const h = o.hash, l = [], on = `${pick(['Which takes us to', 'And that leads down to', 'So, on to'], h)} ${stop(p.t)}`; // "This" in a reason means the idea it was written for, so that idea has to be the one named last
  if (!o.n) l.push({ t: `This is Noesis, and we are going down a rabbit hole. We start with ${stop(p.t)}`, w: 0 });
  else { if (o.back) l.push({ t: `Let us go back to ${stop(o.from)}`, w: 0 }); const w = l.length ? 1 : h % 2; if (o.link && o.said) { l.push({ t: cap(stop(o.link)), w }); say(l, on); } else { l.push({ t: on, w }); if (o.link) say(l, cap(o.link)); } }
  say(l, p.hook); tell(l, p.body); if (p.ctx && !argued(p)) tell(l, p.ctx); if (argued(p)) dispute(l, p, h, '', false); say(l, `${stop(p.why)} ${!o.trio && p.deep ? stop(p.deep) : ''}`.trim());
  if (o.trio?.length === 3) {
    const [a, b, c] = o.trio; say(l, `${pick(['Let us stop here a moment.', 'Before we go any further down.'], h >>> 4)} We have had ${a.t.replace(/[.]$/, '')}, ${b.t.replace(/[.]$/, '')}, and now ${stop(c.t)} ${pick(['What do they add up to?', 'Is there a thread?', 'Do they agree with each other?'], h >>> 7)}`);
    say(l, a.deep || a.why); say(l, b.deep || b.why); say(l, c.deep || c.why); say(l, pick(['Hold those three together, and see whether the next one breaks them.', 'I would not say it is settled. Let us see what the next one does to it.', 'Keep that in mind on the way down.'], h >>> 10));
  }
  return l;
}
export const ending = n => [{ t: `That is the bottom of this one. We made ${n} ${n === 1 ? 'stop' : 'stops'}. Pick another idea on the map to start again.`, w: 0 }, { t: 'It was read by your device, from essays written with AI. The sources are in Noesis.', w: 1 }];
export const minutes = (s, rate = 1) => Math.max(1, Math.round(s.reduce((n, x) => n + x.t.split(/\s+/).length, 0) / 155 / rate));
