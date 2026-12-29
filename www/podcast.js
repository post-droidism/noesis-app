// Turns an idea into a short two-voice episode. The words are the essay's own; only the host's links are added, so nothing new is claimed.
const pick = (l, h) => l[h % l.length], stop = s => /[.?!…]["”’)]*$/.test(s) ? s : s + '.';
// Answers a list of { t: what is said, w: 0 for the host, 1 for the guest }
export function script(p, o) { // o: { hash, field, status, notes, options in the order to read them, next: [title, reason] }
  const h = o.hash, A = t => ({ t, w: 0 }), B = t => ({ t, w: 1 }), opts = p.q[1];
  return [
    A(`${pick(['This is Noesis.', 'Welcome to Noesis.', 'You are listening to Noesis.'], h)} ${o.field}. ${stop(p.t)}`), A(stop(p.hook)),
    A(pick(['Where do we begin?', 'Take us through it.', 'So what is the idea?'], h >>> 2)), B(stop(p.body)),
    ...(p.ctx ? [A(pick(['What is the story behind it?', 'And the background?', 'Tell me how this came about.'], h >>> 4)), B(stop(p.ctx))] : []),
    A(pick(['Why does it matter?', 'Why should anyone care?', 'What hangs on it?'], h >>> 6)), B(`${stop(p.why)} ${stop(p.deep || '')}`.replace(/ \.$/, '')),
    A('How settled is this?'), B(`${stop(p.st)} ${o.status}`), ...(o.notes && p.adv ? [A('And for those who want the detail?'), B(stop(p.adv))] : []),
    A(`Now a question for you at home. ${p.q[0]}`), B((o.options || opts).map((t, i) => `${i === opts.length - 1 ? 'Or' : ['One', 'Two', 'Three', 'Four'][i]}: ${stop(t)}`).join(' ')), A('Have a think.'), B(`The answer is: ${stop(opts[p.q[2]])} ${stop(p.q[3] || '')}`.replace(/ \.$/, '')),
    ...(o.next ? [A(`If you liked this, look up ${stop(o.next[0])} ${stop(o.next[1])}`)] : []), A('This episode was read by your device from an essay written with AI. The sources are in Noesis.')
  ];
}
// One stop of a rabbit hole: shorter than an episode, and joined to the stop before it.
// o: { hash, n: 0 for the first stop, field, status, notes, from: title before this one, link: reason, said: 1 if the reason was written about the stop before, back: 1 if the show has turned back to an earlier stop }
export function stopScript(p, o) {
  const h = o.hash, A = t => ({ t, w: 0 }), B = t => ({ t, w: 1 }), cap = s => s[0].toUpperCase() + s.slice(1);
  // "This" in a reason means the idea it was written for, so that idea has to be the one named last
  const into = !o.n ? [A(`This is Noesis, and we are going down a rabbit hole. It is read by your device from essays written with AI, and the sources are in the app. We start with ${stop(p.t)}`)]
    : [...(o.back ? [A(`Let us go back to ${stop(o.from)}`)] : []), ...(!o.link ? [A(`${pick(['Next', 'Further down', 'Deeper'], h)}: ${stop(p.t)}`)] : o.said ? [B(cap(stop(o.link))), A(`${pick(['Which takes us to', 'And that leads down to', 'So, on to'], h)} ${stop(p.t)}`)] : [A(`${pick(['Which takes us to', 'And that leads down to', 'So, on to'], h)} ${stop(p.t)}`), B(cap(stop(o.link)))])];
  return [...into, A(stop(p.hook)), A(pick(['Go on.', 'Take us through it.', 'So what is the idea?', 'Explain that.'], h >>> 2)), B(stop(p.body)),
    ...(p.ctx ? [A(pick(['What is the story behind it?', 'And the background?', 'How did this come about?'], h >>> 4)), B(stop(p.ctx))] : []),
    A(pick(['Why does it matter?', 'Why should anyone care?', 'What hangs on it?'], h >>> 6)), B(stop(p.why)),
    ...(o.notes && p.adv ? [A('And for those who want the detail?'), B(stop(p.adv))] : []),
    ...(p.st === 'Established' ? [] : [A(pick(['Does everyone accept that?', 'How settled is this?', 'Is that the last word?'], h >>> 8)), B(o.status)])];
}
export const ending = n => [{ t: `That is the bottom of this one. We made ${n} ${n === 1 ? 'stop' : 'stops'}. Pick another idea on the map to start again.`, w: 0 }];
export const minutes = (s, rate = 1) => Math.max(1, Math.round(s.reduce((n, x) => n + x.t.split(/\s+/).length, 0) / 155 / rate));
