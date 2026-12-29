// Reads an idea aloud with the voices already on the reader's device. Nothing is sent anywhere by Noesis.
// Text goes out a sentence at a time: browsers cut long passages short, and many cannot truly pause, so a pause here stops and remembers the sentence.
const synth = window.speechSynthesis;
export const can = !!synth && 'SpeechSynthesisUtterance' in window;
// Apple lists joke voices among the real ones
const JOKES = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|Deranged|Hysterical|Pipe Organ)\b/;
// Best first. Devices mix newer, natural voices with old robotic ones, and usually say which is which in the name.
const grade = v => (/natural|neural|premium/i.test(v.name) ? 6 : /enhanced|siri/i.test(v.name) ? 5 : /^google/i.test(v.name) ? 3 : 0) - (/compact|espeak|eloquence|^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i.test(v.name) ? 5 : 0) + (/en.(GB|AU|IE|ZA|NZ)/i.test(v.lang) ? 1 : 0) + (v.default ? .5 : 0);
export const voices = () => can ? synth.getVoices().filter(v => /^en\b/i.test(v.lang.replace('_', '-')) && !JOKES.test(v.name)).sort((a, b) => grade(b) - grade(a)) : [];
export const natural = () => voices().some(v => grade(v) >= 3);
// The second speaker in an episode: the reader's choice, or another voice, preferring one that works offline
export function second(o) { const V = voices(), one = V.find(v => v.name === o.v) || V[0], rest = V.filter(v => v !== one); return [one, V.find(v => v.name === o.v2 && v !== one) || rest.find(v => grade(v) >= grade(one) - 2 && v.lang !== one?.lang) || rest[0]]; }

// Phones allow a voice only straight after a tap. Called first thing in the tap itself, this keeps the permission while an essay is still being fetched.
let woken = false;
export function wake() {
  if (!can) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // asks an iPhone to treat this as listening, like music
  synth.resume(); if (woken) return; woken = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u);
}

export function sentences(text) { // no piece longer than about 220 characters
  const out = [], seg = 'Segmenter' in Intl ? [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)].map(s => s.segment) : text.match(/[^.!?]+[.!?]*["”’)]*\s*/g) || [text];
  for (let s of seg) { s = s.trim(); while (s.length > 220) { let c = Math.max(s.lastIndexOf(', ', 220), s.lastIndexOf('; ', 220), s.lastIndexOf(': ', 220)); if (c < 60) c = s.lastIndexOf(' ', 220); if (c < 1) c = 219; out.push(s.slice(0, c + 1).trim()); s = s.slice(c + 1).trim(); } if (s) out.push(s); }
  return out;
}

// on: { part(index of the paragraph), state(), end(), fail(), mute() }. mute is told when no voice has started after two tries. opts() gives { r: speed, v: voice name } each time, so changes apply at once.
export function player(on, opts) {
  let Q = [], i = 0, run = 0, playing = false, said = null, idle = 0, silent = 0, watch, heard = false, plain = false, dumb = 0; // heard: a voice has started at least once. plain: leave the choice of voice to the device
  const halt = () => { run++; clearInterval(watch); if (can && (synth.speaking || synth.pending)) { synth.cancel(); return true; } return false; };
  function fail() { halt(); playing = false; Q = []; on.fail(); }
  function speak() {
    const wait = halt(), me = run; if (i >= Q.length) { playing = false; Q = []; return on.end(); }
    const [t, k, w] = Q[i], o = opts(), duo = w === undefined ? null : second(o), u = said = new SpeechSynthesisUtterance(t), v = plain ? null : duo ? duo[w] || duo[0] : voices().find(x => x.name === o.v) || (natural() ? voices()[0] : null); // `said` keeps it from being collected mid-sentence
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB'; u.rate = o.r || 1; if (w && (plain || !duo[1])) u.pitch = .7; // one voice only: the guest speaks lower
    const next = () => { if (me !== run) return; i++; speak(); };
    u.onstart = () => { silent = 0; heard = true; }; u.onend = next; u.onerror = e => { if (me !== run) return; if (!plain && e.error !== 'not-allowed') { plain = true; return speak(); } fail(); }; // a voice that is listed but not downloaded fails here
    on.part(k); on.state(); idle = 0; let wait0 = 0;
    // Some browsers lose the end of a sentence. If the voice has gone quiet, move on; if it never speaks at all, say so.
    watch = setInterval(() => { if (!heard && ++wait0 === 5) { if (!plain) { plain = true; return speak(); } if (!dumb++) on.mute?.(); } if (synth.speaking || synth.pending) { idle = 0; return; } if (++idle > 2) { if (++silent > 2) fail(); else next(); } }, 1000);
    if (wait) setTimeout(() => { if (me === run) { synth.resume(); synth.speak(u); } }, 80); else { synth.resume(); synth.speak(u); }
  }
  // A recording: { url, title, parts: [[speaker, second it starts, words], …] }. If it cannot be fetched, the device reads the same words.
  let tape = null; const au = typeof Audio === 'undefined' ? null : new Audio(); if (au) au.preload = 'none';
  const at = () => { let k = 0; while (tape.parts[k + 1] && tape.parts[k + 1][1] <= au.currentTime + .05) k++; return k; };
  const lost = () => { const p = tape.parts.map(x => ({ t: x[2], w: x[0] })); tape = null; on.lost?.(); if (can) me.start(p); else { playing = false; on.fail(); } };
  if (au) { au.ontimeupdate = () => { if (tape) { on.part(at()); on.state(); } }; au.onended = () => { if (tape) { tape = null; playing = false; on.end(); } }; au.onerror = () => { if (tape) lost(); };
    au.onpause = () => { if (tape && !au.ended && playing) { playing = false; on.state(); } }; au.onplay = () => { if (tape && !playing) { playing = true; on.state(); } }; }
  const eject = () => { if (tape) { tape = null; au.pause(); au.removeAttribute('src'); au.load(); } };
  const me = {
    get tape() { return tape; }, get at() { return tape ? at() : -1; },
    play(t) { if (!au) { tape = t; return lost(); } halt(); eject(); Q = []; tape = t; playing = true; au.src = t.url; au.playbackRate = au.defaultPlaybackRate = opts().r || 1; const p = au.play(); on.part(0); on.state(); // straight from the tap, as phones require
      p?.catch(e => { if (tape === t && e.name === 'NotAllowedError') { playing = false; on.state(); } });
      if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: 'Noesis' }); navigator.mediaSession.setActionHandler('previoustrack', () => me.jump(-1)); navigator.mediaSession.setActionHandler('nexttrack', () => me.jump(1)); } catch { } },
    get playing() { return playing; }, get on() { return !!tape || Q.length > 0; }, get done() { return tape ? au.currentTime / (au.duration || tape.s || 1) : Q.length ? i / Q.length : 0; },
    start(parts) { eject(); wake(); halt(); dumb = 0; Q = parts.flatMap((x, k) => sentences(x.t ?? x).map(s => [s, k, x.w])); i = 0; silent = 0; playing = true; speak(); },
    toggle() { if (tape) { playing = !playing; playing ? au.play().catch(() => { }) : au.pause(); return on.state(); } if (!Q.length) return; playing = !playing; if (playing) speak(); else { halt(); on.state(); } },
    jump(d) { // a paragraph forward, or back to the start of this one, or the one before if it has only just begun
      if (tape) { const k = at(), T = tape.parts, to = d > 0 ? T[k + 1] : au.currentTime - T[k][1] > 2 ? T[k] : T[Math.max(0, k - 1)]; if (to) au.currentTime = to[1]; else au.currentTime = au.duration || 0; return on.state(); }
      if (!Q.length) return; const k = Q[i][1], first = x => Q.findIndex(q => q[1] === x);
      if (d > 0) { const n = Q.findIndex(q => q[1] > k); i = n < 0 ? Q.length : n; } else i = Math.max(0, i - first(k) > 0 ? first(k) : first(k - 1));
      playing = true; speak();
    },
    again() { if (tape) { au.playbackRate = opts().r || 1; return; } if (playing) speak(); },
    hush() { eject(); halt(); playing = false; Q = []; }, // quiet, but something else is about to start
    stop() { eject(); halt(); playing = false; Q = []; on.state(); }
  }; return me;
}
if (can) { synth.getVoices(); addEventListener('pagehide', () => synth.cancel()); }
