// Copies EB Garamond out of npm and writes its stylesheet.
import fs from 'node:fs';
const nm = 'node_modules/', put = (a, b) => { if (!fs.existsSync(a)) throw Error(`Missing ${a}. Run npm install first.`); fs.copyFileSync(a, b); };
export function fonts(to) {
  fs.mkdirSync(to, { recursive: true });
  const range = { latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD', 'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1EFF', greek: 'U+0370-03FF', cyrillic: 'U+0400-045F,U+0490-0491' };
  let css = '';
  for (const [set, u] of Object.entries(range)) for (const [w, s] of [[400, 'normal'], [500, 'normal'], [700, 'normal'], [400, 'italic'], [500, 'italic']]) {
    const f = `eb-garamond-${set}-${w}-${s}.woff2`; put(`${nm}@fontsource/eb-garamond/files/${f}`, `${to}/${f}`);
    css += `@font-face{font-family:"EB Garamond";font-weight:${w};font-style:${s};font-display:block;src:url(${f}) format("woff2");unicode-range:${u}}\n`;
  }
  fs.writeFileSync(`${to}/fonts.css`, css);
}
