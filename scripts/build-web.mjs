// Builds the web app into site/: www/ plus the typeface, icons, manifest and an offline copy.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { fonts } from './fonts.mjs'; import { checkBooks } from './books.mjs';
fs.rmSync('site', { recursive: true, force: true });
fs.cpSync('www', 'site', { recursive: true, filter: f => !/[\\/](vendor|fonts)$/.test(f) });
fonts('site/fonts'); fs.cpSync('web/icons', 'site/icons', { recursive: true }); fs.copyFileSync('web/manifest.webmanifest', 'site/manifest.webmanifest'); fs.writeFileSync('site/.nojekyll', '');
// No phone runtime here, so do not go looking for it
const rep = (f, a, b) => { const s = fs.readFileSync(f, 'utf8'); if (!s.includes(a)) throw Error(`${f}: could not find ${a}`); fs.writeFileSync(f, s.replace(a, () => b)); };
rep('site/native.js', "try { cap = await import('./vendor/capacitor.js'); } catch { }", '');
if (process.env.GITHUB_REPOSITORY) rep('site/config.js', "REPORT_URL = ''", `REPORT_URL = 'https://github.com/${process.env.GITHUB_REPOSITORY}/issues/new'`);
rep('site/index.html', '</title>', `</title>
<meta name="description" content="A feed of ideas from philosophy, science, history and the arts. Swipe, read, follow the links.">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/192.png"><link rel="apple-touch-icon" href="icons/180.png">
<meta name="theme-color" media="(prefers-color-scheme:light)" content="#fdfdfb"><meta name="theme-color" media="(prefers-color-scheme:dark)" content="#161616">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Noesis">`);
await checkBooks('site/books.json');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const list = walk('site').filter(f => !f.endsWith('.nojekyll')).sort(), h = createHash('sha256'); for (const f of list) h.update(f).update(fs.readFileSync(f));
const files = ['./', ...list.map(f => path.relative('site', f).split(path.sep).join('/')).filter(f => f !== 'index.html' && !/^rec\/.*\.mp3$/.test(f))]; // recordings are fetched when played;
let sw = fs.readFileSync('web/sw.js', 'utf8'); h.update(sw);
fs.writeFileSync('site/sw.js', sw.replace('__VERSION__', 'noesis-' + h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(files)));
console.log(`site/ is ready: ${files.length} files.`);
