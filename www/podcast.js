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
export const minutes = (s, rate = 1) => Math.max(1, Math.round(s.reduce((n, x) => n + x.t.split(/\s+/).length, 0) / 155 / rate));
