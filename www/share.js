// Prints an idea as a picture for sharing: the painting or the big type above, the title and hook below, on the discipline's ink.
export const SHAPES = { post: [1080, 1350], story: [1080, 1920] };
const FACE = '"EB Garamond",Garamond,Georgia,serif', M = 72;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function lines(c, text, w) {
  const out = ['']; for (const x of text.split(/\s+/)) { const t = (out.at(-1) + ' ' + x).trim(); if (out.at(-1) && c.measureText(t).width > w) out.push(x); else out[out.length - 1] = t; }
  return out;
}
function balanced(c, text, w) { // the narrowest measure that keeps the same number of lines
  const n = lines(c, text, w).length; let a = w / 2, b = w; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (lines(c, text, m).length > n || lines(c, text, m).some(l => c.measureText(l).width > w)) a = m; else b = m; } return lines(c, text, b);
}
function fit(c, text, w, style, big, small, max) { for (let s = big; ; s -= 4) { c.font = `${style} ${s}px ${FACE}`; const l = balanced(c, text, w); if (s <= small || (l.length <= max && l.every(x => c.measureText(x).width <= w))) return [s, l]; } }

// o: { shape, ink, field, img, credit, pos, big, under, dark, link }
export async function picture(p, o) {
  const [W, H] = SHAPES[o.shape], story = o.shape === 'story', cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  await Promise.all(['500 80px', 'italic 400 40px', '400 40px'].map(f => document.fonts.load(`${f} "EB Garamond"`, p.t + p.hook + (o.big || '')).catch(() => { })));
  const img = o.img ? await load(o.img).catch(() => null) : null, w = W - 2 * M, foot = story ? 250 : 64; // a story keeps its foot clear of the reply box
  c.fillStyle = o.ink; c.fillRect(0, 0, W, H); c.textBaseline = 'alphabetic';

  const [ts, tl] = fit(c, p.t, w, '500', story ? 116 : 104, 60, 3), [hs, hl] = fit(c, p.hook, w, '400', story ? 52 : 47, 36, 5);
  const textH = 58 + 40 + tl.length * ts * .98 + 26 + hl.length * hs * 1.24 + 54 + 60, top = H - foot - textH; // everything above `top` is art
  if (img) {
    const cap = o.credit ? 50 : 0, h = top - cap, s = Math.max(W / img.width, h / img.height), [px, py] = (o.pos || '50% 50%').split(' ').map(x => parseFloat(x) / 100);
    c.save(); c.beginPath(); c.rect(0, 0, W, h); c.clip(); c.drawImage(img, (W - img.width * s) * px, (h - img.height * s) * py, img.width * s, img.height * s); c.restore();
    if (cap) { c.fillStyle = '#111'; c.font = `italic 400 30px ${FACE}`; let t = o.credit; while (c.measureText(t).width > w && t.length > 9) t = t.slice(0, -2).trimEnd() + '…'; c.fillText(t, M, h + 42); }
  } else {
    const face = o.dark ? o.ink : '#111'; if (o.dark) { c.fillStyle = '#111'; c.fillRect(0, 0, W, top); } else { c.fillStyle = '#111'; c.fillRect(M, top, w, 2); }
    c.fillStyle = face; c.letterSpacing = '-0.03em'; const [bs, bl] = fit(c, o.big, w, '500', story ? 400 : 340, 80, o.big.length > 14 ? 3 : 1); c.letterSpacing = '0px';
    c.font = `400 40px ${FACE}`; const ul = o.under ? lines(c, o.under, w) : []; let y = top - 56 - Math.max(0, ul.length - 1) * 50; ul.forEach((t, k) => c.fillText(t, M, y + k * 50));
    y -= ul.length ? 74 : bs * .14; /* room for the tail of a y or g */ c.font = `500 ${bs}px ${FACE}`; c.letterSpacing = '-0.03em'; bl.forEach((t, k) => c.fillText(t, M - bs * .03, y - (bl.length - 1 - k) * bs * .94)); c.letterSpacing = '0px';
  }
  c.fillStyle = '#111'; let y = top + 58; c.font = `italic 400 36px ${FACE}`; c.fillText(o.field, M, y); y += 40 + ts * .72;
  c.font = `500 ${ts}px ${FACE}`; tl.forEach((t, k) => c.fillText(t, M, y + k * ts * .98)); y += (tl.length - 1) * ts * .98 + ts * .28 + 26 + hs * .72;
  c.font = `400 ${hs}px ${FACE}`; hl.forEach((t, k) => c.fillText(t, M, y + k * hs * 1.24));
  c.font = `500 46px ${FACE}`; c.fillText('Noesis', M, H - foot); if (o.link) { c.font = `400 30px ${FACE}`; c.textAlign = 'right'; c.fillText(o.link, W - M, H - foot); }
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(Error('picture')), 'image/jpeg', .93));
}
