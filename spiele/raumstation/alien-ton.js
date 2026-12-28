// Stimmen der Kreaturen, komplett gerechnet: Klicklaute, Atmen, Knurren, Schreie und nachgeahmte Menschenstimmen.
const RATE = 22050, z = (a, b) => a + Math.random() * (b - a);

/** Schwingfilter, Kern aller Laute: hebt ein Band (Formant) heraus */
function band() { let a = 0, b = 0; return (x, f, q) => { const g = Math.min(1.4, 2 * Math.sin(Math.PI * f / RATE)); a += g * b; const h = x - a - b / q; b += g * h; return b; }; }
const kurve = (p, t) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const [a, x] = p[i - 1], [b, y] = p[i]; return x + (y - x) * (t - a) / (b - a || 1); } return p[p.length - 1][1]; };
function fertig(d, laut = .9) { let m = 1e-6; for (const x of d) m = Math.max(m, Math.abs(x)); const n = d.length, r = Math.min(400, n >> 3); for (let i = 0; i < n; i++) d[i] = d[i] / m * laut * Math.min(1, i / 60, (n - i) / r); return d; }
const neu = s => new Float32Array(Math.round(s * RATE));

function klicken() {           // Echolot aus Kehle und Knochen
  const d = neu(z(.8, 1.5)); let t = .02; const enger = Math.random() < .5; let ab = z(.07, .13);
  while (t < d.length / RATE - .06) { const o = t * RATE | 0, f = z(900, 2300), g = z(.5, 1), k = z(260, 520); for (let i = 0; i < 1300 && o + i < d.length; i++) { const s = i / RATE; d[o + i] += g * (Math.sin(6.283 * f * s) * Math.exp(-s * 420) + .8 * Math.sin(6.283 * k * s) * Math.exp(-s * 130) + (Math.random() - .5) * Math.exp(-s * 900)); } t += ab * z(.8, 1.2); ab = Math.max(.02, ab * (enger ? .90 : z(.9, 1.12))); }
  return fertig(d, .8);
}
function atmen() {             // rasselndes Ein und Aus
  const d = neu(2.6), a = band(), b = band(), c = band(); let blase = 0;
  for (let i = 0; i < d.length; i++) { const t = i / RATE, ein = Math.sin(Math.min(1, t / 1.05) * Math.PI), aus = t > 1.2 ? Math.sin(Math.min(1, (t - 1.2) / 1.35) * Math.PI) : 0, r = Math.random() * 2 - 1; if (Math.random() < .0035 * (1 + aus * 3)) blase = 1; blase *= .985;
    d[i] = ein * .55 * (a(r, 1500 + t * 700, 4) + .5 * b(r, 3100, 6)) + aus * (c(r, 620 - (t - 1.2) * 180, 3) * 1.1 + r * blase * .5) * (.75 + .25 * Math.sin(t * 6.283 * 27)); }
  return fertig(d, .6);
}
/** Kehle: unruhige Pulse durch bewegliche Formanten. Tiefe Unterschwingungen machen den Laut tierisch */
function kehle(dauer, ton, form, { rau = .3, unter = .5, hauch = .2, verzerr = 2.5, huell, stimmen = 1 }) {
  const d = neu(dauer), F = form.map(() => band()), ph = Array.from({ length: stimmen }, () => Math.random()), ab = ph.map((_, i) => i ? z(.94, 1.07) : 1); let wack = 0, u = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / RATE, r = Math.random() * 2 - 1; wack += (r - wack) * .006; const f = kurve(ton, t) * (1 + wack * rau * 9); let s = 0; u = (u + f * .5 / RATE) % 1;
    for (let j = 0; j < stimmen; j++) { ph[j] = (ph[j] + f * ab[j] / RATE) % 1; const p = ph[j]; s += (p < .62 ? Math.sin(p / .62 * Math.PI) ** 2 : 0) - .3; } s = s / stimmen * (1 - unter * (u < .5 ? 1 : 0)) + r * hauch;
    let y = 0; for (let j = 0; j < form.length; j++) y += F[j](s, kurve(form[j].f, t), form[j].q || 7) * (form[j].g ?? 1); d[i] = Math.tanh(y * verzerr) * kurve(huell, t);
  }
  return fertig(d);
}
const schrei = () => { const l = z(1.7, 2.3), h = z(.9, 1.15); return kehle(l, [[0, 240 * h], [.18, 620 * h], [.5, 980 * h], [l * .7, 760 * h], [l, 210]], [{ f: [[0, 600], [.3, 1500], [l, 700]], q: 6 }, { f: [[0, 1700], [.4, 2900], [l, 1500]], q: 9, g: .9 }, { f: [[0, 260], [l, 180]], q: 4, g: .7 }], { rau: .75, unter: .6, hauch: .75, verzerr: 4.5, stimmen: 3, huell: [[0, 0], [.07, .8], [.4, 1], [l * .75, .8], [l, 0]] }); };
const quieken = () => { const l = z(.45, .75), h = z(1.1, 1.6); return kehle(l, [[0, 700 * h], [.1, 1250 * h], [l, 380 * h]], [{ f: [[0, 1400], [.15, 3000], [l, 1300]], q: 6 }, { f: [[0, 700], [l, 500]], q: 5, g: .6 }], { rau: .9, unter: .45, hauch: .8, verzerr: 5, stimmen: 2, huell: [[0, 0], [.02, 1], [l * .6, .7], [l, 0]] }); };
const knurren = () => { const l = z(1.3, 2.4), g = z(38, 56); return kehle(l, [[0, g], [l * .5, g * 1.4], [l, g * .8]], [{ f: [[0, 240], [l * .5, 430], [l, 220]], q: 4 }, { f: [[0, 780], [l * .5, 1150], [l, 700]], q: 7, g: .5 }, { f: [[0, 2300], [l, 1900]], q: 8, g: .16 }], { rau: .6, unter: .55, hauch: .5, verzerr: 3.5, huell: [[0, 0], [.2, .8], [l * .6, 1], [l, 0]] }); };
const roecheln = () => { const l = 2.6; return kehle(l, [[0, 420], [.3, 260], [1.2, 90], [l, 34]], [{ f: [[0, 1100], [1, 500], [l, 260]], q: 5 }, { f: [[0, 2300], [l, 900]], q: 7, g: .5 }], { rau: .9, unter: .6, hauch: .8, verzerr: 4, huell: [[0, 0], [.05, 1], [.5, .8], [1.6, .45], [l, 0]] }); };
function nass(l = .4) { const d = neu(l), a = band(), b = band(); let g = 0, f = 700; for (let i = 0; i < d.length; i++) { if (Math.random() < .004) { g = z(.4, 1); f = z(300, 1600); } g *= .9965; f *= 1.00006; const r = Math.random() * 2 - 1; d[i] = (a(r, f, 7) + .5 * b(r, f * 2.3, 5)) * g + r * .12 * Math.exp(-i / RATE * 14); } return fertig(d, .8); }
function knacken() { const d = neu(.5); for (let k = 0; k < 9; k++) { const o = z(0, .3) * RATE | 0, f = z(500, 2600), g = z(.3, 1); for (let i = 0; i < 900 && o + i < d.length; i++) { const s = i / RATE; d[o + i] += g * (Math.random() * 2 - 1 + Math.sin(6.283 * f * s)) * Math.exp(-s * z(240, 260)); } } return fertig(d, .8); }
function schlag() { const d = neu(.5), a = band(); for (let i = 0; i < d.length; i++) { const t = i / RATE, r = Math.random() * 2 - 1; d[i] = Math.sin(6.283 * (70 * t - 45 * t * t)) * Math.exp(-t * 11) + a(r, 900 - t * 1200, 3) * Math.exp(-t * 24) * .7; } return fertig(d); }
function tapp() { const d = neu(.16), a = band(); for (let i = 0; i < d.length; i++) { const t = i / RATE, r = Math.random() * 2 - 1; d[i] = a(r, 420, 2.5) * Math.exp(-t * 60) + r * .5 * Math.exp(-Math.abs(t - .012) * 900) + Math.sin(6.283 * 120 * t) * Math.exp(-t * 50) * .6; } return fertig(d, .7); }
function beben() { const d = neu(2.2), a = band(), b = band(); for (let i = 0; i < d.length; i++) { const t = i / RATE, r = Math.random() * 2 - 1, h = Math.sin(Math.min(1, t / 1.2) * Math.PI / 2) * Math.min(1, (2.2 - t) / .8); d[i] = (a(r, 70 + t * 40, 3) * 2 + b(r, 900, 9) * .3 * (Math.random() < .02 ? 6 : .2)) * h; } return fertig(d); }

// ---------- Tiere von Nyx: keine Stimme, nur Luft, Panzer, Eis und Schnee ----------
function rausch(l, f, q, huell, rest = .1) { const d = neu(l), a = band(), b = band(); for (let i = 0; i < d.length; i++) { const t = i / RATE, r = Math.random() * 2 - 1; d[i] = (a(r, kurve(f, t), q) + .35 * b(r, Math.min(9500, kurve(f, t) * 2.3), q) + r * rest) * kurve(huell, t); } return fertig(d); }
const zischen = () => { const l = z(.6, 1.1); return rausch(l, [[0, 3200], [l * .3, 5200], [l, 2400]], 2.2, [[0, 0], [.04, 1], [l * .5, .6], [l, 0]], .25); };
const dampf = () => rausch(1.5, [[0, 900], [.3, 2100], [1.5, 700]], 1.6, [[0, 0], [.12, 1], [.7, .5], [1.5, 0]], .2);
const spucken = () => { const d = rausch(.55, [[0, 500], [.08, 1900], [.55, 300]], 2.5, [[0, 0], [.015, 1], [.16, .6], [.55, 0]], .15); for (let i = 0; i < d.length; i++) { const t = i / RATE; d[i] += Math.sin(6.283 * (150 * t - 110 * t * t)) * Math.exp(-t * 13) * .8; } return fertig(d); };
/** viele kurze Brüche: Eis, Schnee oder klappernde Schuppen */
function koerner(l, n, tief, hoch, kurz, huell) { const d = neu(l); for (let k = 0; k < n; k++) { const t0 = z(0, l * .9), o = t0 * RATE | 0, f = z(tief, hoch), g = z(.2, 1) * kurve(huell, t0), q = kurz * z(.6, 1.6); for (let i = 0; i < RATE * 5 / q && o + i < d.length; i++) { const s = i / RATE; d[o + i] += g * (Math.random() * 1.2 - .6 + Math.sin(6.283 * f * s)) * Math.exp(-s * q); } } return fertig(d, .8); }
const eis = () => { const d = koerner(.9, 26, 700, 5200, 210, [[0, 1], [.12, .5], [.9, .12]]); for (let i = 0; i < d.length; i++) { const t = i / RATE; d[i] = d[i] * .8 + Math.sin(6.283 * (1500 * t - 420 * t * t)) * Math.exp(-t * 9) * .22; } return fertig(d); };
const schnee = () => koerner(.2, 34, 900, 3400, 520, [[0, .3], [.05, 1], [.2, .1]]), rasseln = () => koerner(.95, 46, 1300, 3000, 330, [[0, .2], [.3, 1], [.95, .1]]), schnappen = () => koerner(.12, 5, 900, 2300, 170, [[0, 1], [.03, .5], [.12, 0]]);
function wuehlen() { const d = neu(1.6), a = band(), b = band(); let g = 0; for (let i = 0; i < d.length; i++) { const t = i / RATE, r = Math.random() * 2 - 1; if (Math.random() < .002) g = z(.3, 1); g *= .9985; d[i] = (a(r, 95 + 30 * Math.sin(t * 11), 3) * 2.2 + b(r, 1500, 2) * g * .5) * Math.sin(Math.min(1, t / 1.6) * Math.PI) ** .5; } return fertig(d); }
function stampf() { const d = neu(.9), a = band(); for (let i = 0; i < d.length; i++) { const t = i / RATE, r = Math.random() * 2 - 1; d[i] = Math.sin(6.283 * (52 * t - 22 * t * t)) * Math.exp(-t * 6) * 1.2 + a(r, 320 - t * 220, 2) * Math.exp(-t * 11) + r * .25 * Math.exp(-t * 26); } return fertig(d); }

// Nachgeahmte Sprache: Vokale und Zischlaute aus denselben Bausteinen wie eine echte Stimme, falsch betont und leicht verstimmt
const LAUT = { a: [760, 1220, 2550], e: [440, 1950, 2600], i: [300, 2200, 3000], o: [470, 830, 2500], u: [330, 760, 2300], n: [260, 1150, 2300, .45], m: [240, 950, 2200, .4], r: [420, 1200, 1700, .6], l: [350, 1050, 2600, .55], w: [320, 700, 2300, .5], j: [290, 2150, 2900, .6], h: 'h', s: 's', t: 't', k: 'k', d: 't', f: 's', '-': ' ' };
const SAETZE = ['ist-da-jemant', 'komm-nicht-her', 'hilf-mir', 'bitte-ofnen', 'ich-bin-hier', 'jona', 'nicht-sprechen', 'wo-bist-du'];
export function sprechen(satz = SAETZE[Math.random() * SAETZE.length | 0], hoch = Math.random() < .5 ? z(105, 135) : z(180, 225), zug = z(1.15, 1.6)) {
  const L = [...satz].filter(c => LAUT[c]).map(c => ({ c, w: LAUT[c], l: (c === '-' ? .09 : 'aeiou'.includes(c) ? z(.12, .19) : c === 't' || c === 'k' || c === 'd' ? .06 : .085) * zug })), dauer = L.reduce((s, x) => s + x.l, .25), d = neu(dauer), F = [band(), band(), band(), band()], G = [500, 1500, 2500]; let o = 0, p = 0, st = 0, zi = 0, wack = 0;
  const drift = z(-.25, .2); for (const x of L) { const n = x.l * RATE | 0; for (let i = 0; i < n && o < d.length; i++, o++) {
    const r = Math.random() * 2 - 1, t = o / RATE, k = Array.isArray(x.w); wack += (r - wack) * .004; p = (p + hoch * (1 + drift * t / dauer + .06 * Math.sin(t * 9) + wack * 1.4) / RATE) % 1; st += ((k ? x.w[3] || 1 : 0) - st) * .006; zi += ((x.w === 's' ? .5 : x.w === 'h' ? .22 : (x.w === 't' || x.w === 'k') && i > n * .55 ? .8 : 0) - zi) * .02;
    if (k) for (let j = 0; j < 3; j++) G[j] += (x.w[j] * .93 - G[j]) * .0022; const q = (p < .6 ? Math.sin(p / .6 * Math.PI) ** 2 : 0) - .3 + r * .10; d[o] = Math.tanh(1.8 * (F[0](q, G[0], 8) + .65 * F[1](q, G[1], 10) + .35 * F[2](q, G[2], 11))) * st + F[3](r, x.w === 'k' ? 1900 : x.w === 'h' ? 1300 : 5200, 1.6) * zi * .5; } }
  // Kehlkopf eines Tieres schimmert durch
  for (let i = 0; i < d.length; i++) d[i] *= .82 + .18 * Math.sin(i / RATE * 6.283 * 31); return fertig(d, .8);
}
function chor() { const d = neu(4.2); for (let k = 0; k < 11; k++) { const s = sprechen(undefined, z(80, 260), z(1.1, 2.1)), o = z(0, 1.4) * RATE | 0, g = z(.3, .8); for (let i = 0; i < s.length && o + i < d.length; i++) d[o + i] += s[i] * g; } return fertig(d); }

const VIELE = { klicken: [klicken, 4], atmen: [atmen, 2], schrei: [schrei, 2], quieken: [quieken, 4], knurren: [knurren, 3], roecheln: [roecheln, 2], nass: [nass, 4], knacken: [knacken, 2], schlag: [schlag, 2], tapp: [tapp, 3], beben: [beben, 1], stimme: [sprechen, 6], chor: [chor, 2], zischen: [zischen, 3], dampf: [dampf, 2], spucken: [spucken, 2], eis: [eis, 3], schnee: [schnee, 4], rasseln: [rasseln, 3], schnappen: [schnappen, 3], wuehlen: [wuehlen, 2], stampf: [stampf, 2] };
export function alienTon(spiel) {
  const daten = {}, puffer = {}; let bereit = null, offen = 0;
  /** Rechnet die Laute in kleinen Häppchen vor, damit kein Bild stockt */
  function vorbereiten() { return bereit ||= (async () => { for (const [n, [f, zahl]] of Object.entries(VIELE)) { daten[n] = []; for (let i = 0; i < zahl; i++) { daten[n].push(f()); await new Promise(r => setTimeout(r, 12)); } } })(); }
  const ohr = { x: 0, z: 0, w: 0 };
  return {
    vorbereiten, takt(k) { ohr.x = k.position.x; ohr.z = k.position.z; ohr.w = k.rotation.y; },
    /** Laut an einem Ort. laut: 1 = aus 1 m Entfernung voll, hoehe: Abspieltempo */
    spiele(n, ort, { laut = 1, hoehe = 1, hall = .5, weit = 5 } = {}) {
      const ctx = spiel.klang.ctx; if (!ctx || ctx.state !== 'running' || !daten[n]?.length || offen > 18) return; const i = Math.random() * daten[n].length | 0, p = (puffer[n] ||= [])[i] ||= (() => { const b = ctx.createBuffer(1, daten[n][i].length, RATE); b.copyToChannel(daten[n][i], 0); return b; })();
      const dx = ort ? ort.x - ohr.x : 0, dz = ort ? ort.z - ohr.z : 0, d = Math.hypot(dx, dz), g = laut / (1 + (d / weit) ** 2); if (g < .004) return;
      const s = ctx.createBufferSource(), a = ctx.createGain(), f = ctx.createBiquadFilter(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(), n2 = ctx.createGain(); s.buffer = p; s.playbackRate.value = hoehe * z(.94, 1.06); a.gain.value = g; f.type = 'lowpass'; f.frequency.value = Math.max(500, 15000 / (1 + d * .16));
      if (pan.pan) pan.pan.value = Math.max(-1, Math.min(1, (dx * Math.cos(ohr.w) - dz * Math.sin(ohr.w)) / (d + .4))) * .85; n2.gain.value = hall * Math.min(1.6, .4 + d * .1); s.connect(f).connect(a).connect(pan).connect(spiel.klang.ausgang); a.connect(n2).connect(spiel.klang.hall); offen++; s.onended = () => { offen--; pan.disconnect(); n2.disconnect(); }; s.start(); return { stopp() { try { a.gain.setTargetAtTime(0, ctx.currentTime, .05); s.stop(ctx.currentTime + .3); } catch { /* schon zu Ende */ } } };
    },
  };
}
export const PRUEFUNG = VIELE, ABTASTUNG = RATE;
