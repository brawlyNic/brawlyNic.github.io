// Die Kreaturen im Spiel: Gehör, Wege, Angriffe, Treffer und Tod. Körper: wesen.js, Laute: alien-ton.js, Spuren: alien-effekte.js, Spieler: leben.js
// Sie sind blind. Rennen, Schüsse und Granaten hören sie weit, Gehen nur aus der Nähe, Stehen fast gar nicht.
import * as T from './three.min.js';
import { vorlage, KLASSEN, klemme } from './wesen.js';
import { alienTon } from './alien-ton.js';
import { alienEffekte } from './alien-effekte.js';
import { lebenspunkte } from './leben.js';
import { tiere, TIERE, KERN_LEBEN as KERNE, tiereIn } from './planet-aliens.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), zf = (a, b) => a + Math.random() * (b - a), abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), HOCH = V(0, 1, 0);
export const WERTE = {
  kriecher: { leben: 45, radius: .30, gehen: 1.1, laufen: 4.7, wenden: 9, ohr: 1, hoch: .35, tod: 'Sie waren schneller als du.' },
  jaeger: { leben: 220, radius: .42, gehen: 1.05, laufen: 5.4, wenden: 5, ohr: 1.15, hoch: 1.25, tod: 'Es hat dich gehört.' },
  ...TIERE,      // Nyx IV: planet-aliens.js
  brutmutter: { leben: 2000, radius: 1.5, gehen: 0, laufen: 0, wenden: 0, ohr: 3, hoch: 2.4, tod: 'Der Chor kennt jetzt auch deine Stimme.' },
};
const ZONE = { kopf: 2, rumpf: 1, glied: .6, kern: 3, panzer: .25 }, KERN_LEBEN = 420, BRAND = 14;      // BRAND: Schaden je Sekunde, solange es brennt

// ---------- Wege: Raster über den Raum, von einem Ziel aus gefüllt ----------
class Wege {
  constructor(raum, radius) {
    const [x0, x1, z0, z1] = raum.wegBereich || raum.grenzen; this.x0 = x0; this.z0 = z0; this.g = Math.max(.3, Math.sqrt((x1 - x0) * (z1 - z0) / 26000)); this.b = Math.max(1, Math.ceil((x1 - x0) / this.g)); this.h = Math.max(1, Math.ceil((z1 - z0) / this.g)); this.zu = new Uint8Array(this.b * this.h); this.radius = radius; this.raum = raum; this.neu();
  }
  neu() {
    const { g, b, h, x0, z0, radius: r } = this; this.zu.fill(0); this.stand = this.merkmal();
    for (let i = 0; i < b; i++) for (let j = 0; j < h; j++) if ((i + .5) * g < r || (j + .5) * g < r || (b - i - .5) * g < r || (h - j - .5) * g < r) this.zu[j * b + i] = 1;
    for (const [cx, cz, hx, hz, w = 0, hoch = 9, an] of this.raum.kollision) {
      if (an === false || hoch < .3) continue; const c = Math.cos(w), s = Math.sin(w), R = Math.hypot(hx, hz) + r;
      for (let j = Math.max(0, Math.floor((cz - R - z0) / g)); j <= Math.min(h - 1, (cz + R - z0) / g); j++) for (let i = Math.max(0, Math.floor((cx - R - x0) / g)); i <= Math.min(b - 1, (cx + R - x0) / g); i++) {
        const dx = x0 + (i + .5) * g - cx, dz = z0 + (j + .5) * g - cz, lx = Math.abs(dx * c - dz * s) - hx, lz = Math.abs(dx * s + dz * c) - hz; if (Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) < r) this.zu[j * b + i] = 1;
      }
    }
  }
  merkmal() { let n = 0; for (let i = 0; i < this.raum.kollision.length; i++) if (this.raum.kollision[i][6] === false) n = (n * 31 + i + 1) | 0; return n; }
  zelle(x, z) { return klemme(Math.floor((z - this.z0) / this.g), 0, this.h - 1) * this.b + klemme(Math.floor((x - this.x0) / this.g), 0, this.b - 1); }
  ort(c, aus = V()) { return aus.set(this.x0 + (c % this.b + .5) * this.g, 0, this.z0 + ((c / this.b | 0) + .5) * this.g); }
  /** nächste freie Zelle */
  offen(x, z, weit = 14) { const c = this.zelle(x, z); if (!this.zu[c]) return c; const i = c % this.b, j = c / this.b | 0; for (let r = 1; r < weit; r++) { let best = -1, bd = 1e9; for (let a = -r; a <= r; a++) for (const [p, q] of [[a, -r], [a, r], [-r, a], [r, a]]) { const u = i + p, v = j + q; if (u < 0 || v < 0 || u >= this.b || v >= this.h || this.zu[v * this.b + u]) continue; const d = p * p + q * q; if (d < bd) { bd = d; best = v * this.b + u; } } if (best >= 0) return best; } return -1; }
  feld(x, z) {
    const F = new Uint16Array(this.zu.length).fill(65535), s = this.offen(x, z), Q = new Int32Array(this.zu.length); if (s < 0) return F; let a = 0, e = 0; Q[e++] = s; F[s] = 0;
    while (a < e) { const c = Q[a++], i = c % this.b, d = F[c] + 1; for (const [n, ok] of [[c - 1, i > 0], [c + 1, i < this.b - 1], [c - this.b, c >= this.b], [c + this.b, c < F.length - this.b]]) if (ok && !this.zu[n] && F[n] > d) { F[n] = d; Q[e++] = n; } }
    return F;
  }
  frei(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / this.g * 2.2); for (let i = 1; i <= n; i++) if (this.zu[this.zelle(ax + (bx - ax) * i / n, az + (bz - az) * i / n)]) return false; return true; }
  /** nächster Wegpunkt: so weit den Weg hinab, wie man geradeaus kommt */
  schritt(F, x, z, aus) {
    let c = this.offen(x, z), letzte = -1; if (c < 0 || F[c] === 65535) return false; const start = c; for (let n = 0; n < 16 && F[c] > 0; n++) { let m = c; const i = c % this.b; for (const [q, ok] of [[c - 1, i > 0], [c + 1, i < this.b - 1], [c - this.b, c >= this.b], [c + this.b, c < F.length - this.b]]) if (ok && F[q] < F[m]) m = q; if (m === c) break; c = m; this.ort(c, aus); if (n > 1 && !this.frei(x, z, aus.x, aus.z)) break; letzte = c; }
    this.ort(letzte < 0 ? start : letzte, aus); return true;
  }
}

export async function einrichten(spiel) {
  const ton = alienTon(spiel), leben = spiel.leben = lebenspunkte(spiel, ton), fx = alienEffekte(spiel), ich = spiel.ich, da = [], darsteller = [], warten = [], vorlagen = {};
  let raum = null, wege = {}, felder = {}, feldUhr = 0, schrittLaerm = 0, stimmeUhr = 8, angreifer = 0; const spieler = V(), kopf = V(), p1 = V(), p2 = V(), p3 = V(), zuletzt = V();
  const hole = art => vorlagen[art] ? Promise.resolve(vorlagen[art]) : vorlage(art, spiel.renderer, spiel.geraet.leicht).then(v => {
    // Ein unsichtbares Wesen je Art hält Shader und Texturen bereit, sonst stockt das Bild beim ersten Auftritt
    const w = new KLASSEN[art](v, spiel.szene, spiel); w.netz.visible = false; for (const t of [v.f, v.e, v.n]) spiel.renderer.initTexture(t); try { spiel.renderer.compile(w.netz, spiel.kamera, spiel.szene); } catch { /* dann beim ersten Auftritt */ }
    vorlagen[art] = v; for (let i = warten.length - 1; i >= 0; i--) if (warten[i].art === art) { const [w] = warten.splice(i, 1); if (w.raum === raum) Object.assign(w.griff, { wesen: erschaffen(art, w.o) }); } return v; });
  // In der offenen Welt wandert das Raster mit dem Spieler, alte Wege gelten dann nicht mehr
  let wegStand = 0; const weg = r => { if (raum.wegStand && raum.wegStand !== wegStand) { wegStand = raum.wegStand; wege = {}; felder = {}; for (const w of da) w.F = null; } return wege[r] ||= new Wege(raum, r); }, sicht = (a, b) => spiel.welt?.frei ? spiel.welt.frei(a, b) : true;
  const hoeheUeber = (x, z) => { const b = raum.boden(x, z), t = spiel.welt?.strahl?.(p3.set(x, b + 1.9, z), HOCH, 12); return t ? t.punkt.y : null; };
  const imBild = o => { p3.copy(o).sub(kopf); const l = p3.length(); return l < 3 || (p3.dot(blickRichtung) / l > .55 && sicht(kopf, p2.copy(o).setY(o.y + .8))); }, blickRichtung = V(0, 0, -1);

  function koerper(art) { const w = new KLASSEN[art](vorlagen[art], spiel.szene, spiel); w.boden = (x, z) => raum.boden(x, z); w.beiTritt = () => { if (WERTE[art].tier) { if (!WERTE[art].gross) ton.spiele('schnee', w.ort, { laut: Math.min(.8, .22 + w.tempo * .09), hoehe: art === 'speier' ? .7 : 1.2, hall: .2 }); return; } if (w.anDecke ? Math.random() < .5 : w.tempo > .4) ton.spiele('tapp', w.ort, { laut: (art === 'jaeger' ? .5 : .26) * Math.min(1.3, .45 + w.tempo * .2), hoehe: art === 'jaeger' ? .7 : 1.25, hall: .5 }); }; return w; }

  // Verzögertes läuft in Spielzeit, damit es in der Pause steht
  const plan = []; const spaeter = (f, ms) => plan.push({ t: spiel.zeit + ms / 1000, f });

  // ---------- Erscheinen ----------
  function erschaffen(art, o) {
    const w = koerper(art), W = WERTE[art]; w.W = W; w.leben = w.max = o.leben || W.leben; w.zustand = 'lauert'; w.uhr = zf(0, 2); w.angriffAb = zf(.4, 1.6); w.lautAb = zf(.5, 4); w.wach = 0; w.ziel = null; w.gehoert = V(); w.fest = 0; w.los = 0; w.heimat = V(o.x, 0, o.z); w.eile = zf(.92, 1.08); w.jagtImmer = o.zustand === 'jagt'; w.kernLeben = art === 'brutmutter' || KERNE[art] ? Array(3).fill(KERNE[art] || KERN_LEBEN) : null; w.gestoert = W.tier ? a => tier.gestoert(w, a) : null;
    let x = o.x, z = o.z; if (art !== 'brutmutter') { const G = weg(W.radius), c = G.offen(x, z, 30); if (c >= 0 && G.zu[G.zelle(x, z)]) { G.ort(c, p1); x = p1.x; z = p1.z; } }
    w.setze(x, null, z, o.drehung ?? Math.atan2(ich.x - x, ich.z - z)); da.push(w); const zu = o.zustand || 'lauert';
    if (W.tier) { w.zustand = zu; w.sieht = false; w.still = zu === 'jagt' ? 0 : 99; w.zaehltNicht = zu === 'zieht'; if (zu === 'jagt') { w.wach = 1; w.gehoert.copy(spieler); } return w; }
    if (art === 'brutmutter') { w.zustand = zu === 'schlaeft' ? 'schlaeft' : 'kampf'; w.angriffAb = 4; if (w.zustand === 'kampf') { w.spiele('bruellen'); ton.spiele('chor', w.ort, { laut: 2.4, weit: 14, hall: 1 }); } return w; }
    if (zu === 'schlaeft') { w.zustand = 'schlaeft'; w.hocke = 1; w.vier = 1; }
    else if (zu === 'streift') { w.zustand = 'streift'; }
    else { const d = o.decke !== false ? hoeheUeber(x, z) : null, s = (raum.punkte.schaechte || []).find(q => Math.hypot(q[0] - x, q[2] - z) < 2.5); if (s) { x = s[0]; z = s[2]; w.setze(x, null, z); }
      if (d !== null && d - w.ort.y < 9 && d - w.ort.y > 2.3 && art === 'kriecher') { w.anDecke = true; w.deckeY = d - .02; w.ueber = Math.PI; w.ort.y = d - .02; w.zustand = zu === 'jagt' ? 'faellt' : 'decke'; w.uhr = zu === 'jagt' ? zf(.3, 1.8) : 0; for (const t of w.tritte) t.neu = true; }
      else if (d !== null && zu === 'jagt' && d - w.ort.y < 8 && d - w.ort.y > 2.9) { w.ort.y = d - .6; w.vy = 0; w.zustand = 'landet'; w.vier = 1; w.vierIst = 1; w.wach = 1; }
      else w.zustand = zu === 'jagt' ? 'jagt' : 'lauert'; w.hocke = zu === 'lauert' ? .7 : 0; if (zu === 'jagt') { w.wach = 1; w.gehoert.copy(spieler); } }
    return w;
  }

  // ---------- Hören ----------
  function wecken(w, ort, sicher) {
    if (w.W.tier) { tier.wecken(w, ort, sicher); return; }
    if (w.tot || w.zustand === 'taumelt' || w.taub > 0) return; w.gehoert.copy(ort); w.still = 0; w.blickAb = 0;
    if (w.art === 'brutmutter') { if (w.zustand === 'schlaeft') { w.zustand = 'kampf'; w.spiele('bruellen'); ton.spiele('chor', w.ort, { laut: 2.4, weit: 14, hall: 1 }); } return; }
    if (w.zustand === 'decke') { w.zustand = 'faellt'; w.uhr = zf(.1, .8); return; } if (w.zustand === 'faellt' || w.zustand === 'landet' || w.zustand === 'springt') return;
    if (sicher) { if (w.zustand !== 'jagt') { const neu = w.zustand !== 'sucht'; w.zustand = 'jagt'; w.wach = 1; w.hocke = 0; if (neu || Math.random() < .3) drohen(w); } } else if (w.zustand !== 'jagt') { w.zustand = 'sucht'; w.ziel = V().copy(ort); w.uhr = 0; w.F = null; w.hocke = 0; if (w.art === 'jaeger' && !w.akt) { w.spiele('wittern', { dauer: 1.1 }); ton.spiele('klicken', w.ort, { laut: .9 }); } }
  }
  function drohen(w) { if (w.akt || w.drohtBis > spiel.zeit) return; w.drohtBis = spiel.zeit + 14; w.spiele('bruellen'); w.lauf.set(0, 0, 0); ton.spiele(w.art === 'jaeger' ? 'schrei' : 'quieken', w.ort, { laut: w.art === 'jaeger' ? 1.7 : .8, weit: w.art === 'jaeger' ? 11 : 6, hall: .9, hoehe: w.art === 'jaeger' ? .92 : 1.2 }); if (w.art === 'jaeger' && abst(w.ort, spieler) < 9) spiel.waffen?.ruetteln?.(.25); }
  function laerm(ort, weite) { for (const w of da) { if (w.W.tier) { if (!w.tot) tier.laerm(w, ort, weite); continue; } const d = abst(w.ort, ort), r = weite * w.W.ohr; if (d < r) wecken(w, ort, abst(ort, spieler) < 2.5 && (d < r * .75 || w.wach > .5)); } }
  function lauschen(dt) {          // Schritte des Spielers
    const v = Math.hypot(ich.vx, ich.vz), weite = v > 3.2 ? 12 : v > 1.9 ? 3.4 : v > .4 ? 2.3 : .95; schrittLaerm = weite;
    for (const w of da) {
      if (w.tot || w.zustand === 'taumelt' || w.taub > 0 || w.W.tier && (!w.W.ohr || w.zustand === 'zieht')) continue; const d = abst(w.ort, spieler), r = weite * w.W.ohr * (w.zustand === 'schlaeft' ? .5 : w.zustand === 'jagt' ? 2.1 : w.zustand === 'sucht' ? 1.3 : 1);
      if (d < r) { w.wach = Math.min(1.2, w.wach + dt * (v > 3.2 ? 5 : .5 + 1.6 * (1 - d / r))); if (w.zustand === 'jagt') { w.gehoert.copy(spieler); w.still = 0; } else if (w.wach >= 1) wecken(w, spieler, true); else if (w.wach > .45 && w.zustand !== 'schlaeft' && w.zustand !== 'decke') { w.blickAb = 1.5; w.schau(kopf); if (w.art === 'jaeger' && !w.akt && Math.random() < dt * 1.5) { w.spiele('wittern', { dauer: 1.6 }); ton.spiele('klicken', w.ort, { laut: .8 }); } } }
      else if (w.zustand !== 'jagt') w.wach = Math.max(0, w.wach - dt * .16);
    }
  }

  // ---------- Bewegen ----------
  function gehen(w, ziel, F, tempo, dt) {
    const G = weg(w.W.radius); let ok = true; if (G.frei(w.ort.x, w.ort.z, ziel.x, ziel.z)) p1.copy(ziel); else ok = G.schritt(F(), w.ort.x, w.ort.z, p1);
    if (!ok) { w.fest += dt; w.lauf.multiplyScalar(Math.exp(-dt * 6)); return false; }
    p2.set(p1.x - w.ort.x, 0, p1.z - w.ort.z); const l = p2.length(); if (l > .01) p2.divideScalar(l); for (const o of da) if (o !== w && !o.tot && !o.anDecke) { const d = abst(o.ort, w.ort), r = o.W.radius + w.W.radius + .35; if (d < r && d > .01) { p2.x += (w.ort.x - o.ort.x) / d * (1 - d / r) * 1.6; p2.z += (w.ort.z - o.ort.z) / d * (1 - d / r) * 1.6; } }
    drehen(w, Math.atan2(p2.x, p2.z), dt); const vorn = Math.max(.15, Math.cos(w.drehung - Math.atan2(p2.x, p2.z))), v = tempo * vorn * Math.min(1, l / .5 + .3), k = 1 - Math.exp(-dt * 6); w.lauf.x += (p2.x * v - w.lauf.x) * k; w.lauf.z += (p2.z * v - w.lauf.z) * k; return true;
  }
  const drehen = (w, ziel, dt, f = 1) => { let d = (ziel - w.drehung) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; const m = w.W.wenden * f * dt; w.drehung += Math.max(-m, Math.min(m, d * Math.min(1, dt * 12))); };
  const steh = (w, dt) => w.lauf.multiplyScalar(Math.exp(-dt * 9));
  /** Feld zum Spieler teilen sich alle Kreaturen einer Größe */
  const spielerFeld = w => () => { const r = w.W.radius, f = felder[r]; if (f && f.t > spiel.zeit - .35) return f.F; felder[r] = { t: spiel.zeit, F: weg(r).feld(spieler.x, spieler.z) }; return felder[r].F; };
  const eigenesFeld = (w, z) => () => { if (!w.F || w.Fz?.distanceTo(z) > .6) { w.F = weg(w.W.radius).feld(z.x, z.z); w.Fz = z.clone(); } return w.F; };
  function halten(w) {            // nicht durch den Spieler laufen, nicht in Wände
    const d = abst(w.ort, spieler), r = w.W.radius + .32; if (!w.tot && !w.anDecke && !w.stuermt && d < r && d > .001 && w.ort.y < kopf.y) { const k = (r - d) / d; w.ort.x += (w.ort.x - spieler.x) * k; w.ort.z += (w.ort.z - spieler.z) * k; }
    if (!w.anDecke && !w.flug) for (const o of da) if (o !== w && !o.tot && !o.anDecke && o.art !== 'brutmutter') { const r2 = (o.W.radius + w.W.radius) * 1.15, e = abst(o.ort, w.ort); if (e < r2) { const a = e > .01 ? Math.atan2(w.ort.x - o.ort.x, w.ort.z - o.ort.z) : w.saat, k = (r2 - e) * .12; w.ort.x += Math.sin(a) * k; w.ort.z += Math.cos(a) * k; } }
    const G = weg(w.W.radius); if (G.zu[G.zelle(w.ort.x, w.ort.z)]) { const c = G.offen(w.ort.x, w.ort.z); if (c >= 0) { G.ort(c, p3); w.ort.x += (p3.x - w.ort.x) * .25; w.ort.z += (p3.z - w.ort.z) * .25; } }
  }
  function treffen(w, menge, weite, winkel = .9) { const d = abst(w.ort, spieler); if (d > weite) return false; let a = Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z) - w.drehung; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > winkel || !sicht(p1.copy(w.ort).setY(w.ort.y + w.W.hoch), kopf)) return false; leben.schaden(menge, w.ort, w.W.tod); return true; }

  /** Brennend oder erschreckt: weg vom Spieler, bis es wieder klar ist */
  function fliehen(w, dt) {
    if (w.akt || w.anDecke || ['springt', 'landet', 'faellt', 'decke', 'schlaeft'].includes(w.zustand)) return false; const G = weg(w.W.radius);
    if (!w.fluchtort || abst(w.ort, w.fluchtort) < .9) { w.fluchtort = null; let bw = -1e9; for (let i = 0; i < 10; i++) { const a = zf(0, 6.283), r = zf(4, 9), c = G.offen(w.ort.x + Math.sin(a) * r, w.ort.z + Math.cos(a) * r, 3); if (c < 0) continue; G.ort(c, p3); const g = abst(p3, spieler) - abst(p3, w.ort) * .3; if (g > bw) { bw = g; w.fluchtort = p3.clone(); } } }
    if (!w.fluchtort) return false; w.vier = 1; gehen(w, w.fluchtort, eigenesFeld(w, w.fluchtort), w.W.laufen * .85, dt); return true;
  }

  // ---------- Verhalten ----------
  function denken(w, dt) {
    if (w.brand > 0) { if (fliehen(w, dt)) { w.uhr += dt; w.ort.y += (raum.boden(w.ort.x, w.ort.z) - w.ort.y) * (1 - Math.exp(-dt * 12)); return; } } else w.fluchtort = null;
    const W = w.W, d = abst(w.ort, spieler), jg = w.art === 'jaeger'; w.uhr += dt; if (w.taub > 0) w.taub -= dt; w.angriffAb -= dt; w.lautAb -= dt; w.blickAb = (w.blickAb || 0) - dt; w.still = (w.still || 0) + dt; w.erregt += ((w.zustand === 'jagt' ? 1 : w.zustand === 'sucht' ? .45 : .1) - w.erregt) * dt * 2; if (w.zustand !== 'landet') w.ort.y = w.anDecke ? w.ort.y : w.ort.y + (raum.boden(w.ort.x, w.ort.z) - w.ort.y) * (1 - Math.exp(-dt * 12)) * (w.flug ? 0 : 1);
    if (w.lautAb < 0) { const j = w.zustand === 'jagt'; w.lautAb = j ? zf(1.2, 3) : zf(2.5, 6.5); if (w.zustand !== 'schlaeft') ton.spiele(j ? 'knurren' : jg ? (Math.random() < .55 ? 'klicken' : 'atmen') : Math.random() < .6 ? 'nass' : 'klicken', w.ort, { laut: (jg ? .95 : .4) * (j ? 1.1 : .8), hoehe: jg ? 1 : 1.55 }); else ton.spiele('atmen', w.ort, { laut: .5, hoehe: .8 }); }
    // Zuerst laufende Handlungen
    if (w.zustand === 'faellt') { w.schau(kopf); w.erregt = 1; if (w.uhr > 0) { w.anDecke = false; w.vy = 0; w.zustand = 'landet'; w.wach = 1; w.flug = true; ton.spiele('quieken', w.ort, { laut: .7 }); } return; }
    if (w.zustand === 'landet') { const b = raum.boden(w.ort.x, w.ort.z); w.vy -= 9.8 * dt; w.ort.y += w.vy * dt; w.ueber = (w.ueber || 0) * Math.exp(-dt * 9); w.flug = true; w.lauf.set(0, 0, 0); drehen(w, Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z), dt); if (w.ort.y <= b) { w.ort.y = b; w.flug = false; w.ueber = 0; w.zustand = 'jagt'; w.gehoert.copy(spieler); w.stoss(jg ? 3 : 2, 0, 0); for (const t of w.tritte) t.neu = true; ton.spiele('schlag', w.ort, { laut: jg ? 1.1 : .45, hoehe: jg ? .8 : 1.4 }); if (jg) { spiel.waffen?.ruetteln?.(klemme(.5 - d / 22)); w.drohtBis = 0; drohen(w); } } return; }
    if (w.zustand === 'springt') { const a = w.akt, t = a ? a.t : 9, [t0, t1] = jg ? [.24, .78] : [.22, .60], k = klemme((t - t0) / (t1 - t0)); if (t < t0) { steh(w, dt); drehen(w, Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z), dt, 1.5); w.sv.set(spieler.x - w.ort.x, 0, spieler.z - w.ort.z); const l = w.sv.length(); w.sv.multiplyScalar(Math.max(0, Math.min(l - .45, jg ? 6 : 3.8)) / l / (t1 - t0)); return; }
      const b = raum.boden(w.ort.x, w.ort.z), G = weg(W.radius); w.flug = k < 1; if (k < 1) { w.lauf.copy(w.sv); const n = G.zelle(w.ort.x + w.sv.x * dt * 2, w.ort.z + w.sv.z * dt * 2); if (G.zu[n]) w.sv.multiplyScalar(.2); w.ort.y = b + Math.sin(k * Math.PI) * (jg ? .75 : .95); if (!w.traf && k > .45 && abst(w.ort, spieler) < (jg ? 1.35 : .95)) { w.traf = true; leben.schaden(jg ? 28 : 10, w.ort, W.tod); ton.spiele('nass', w.ort, { laut: 1 }); w.sv.multiplyScalar(.15); } } else { w.ort.y = b; w.lauf.multiplyScalar(.3); w.zustand = 'jagt'; for (const q of w.tritte) q.neu = true; ton.spiele('schlag', w.ort, { laut: jg ? .8 : .3, hoehe: 1.2 }); } return; }
    if (w.akt && !['wittern', 'getroffen'].includes(w.akt.name)) {
      const a = w.akt; steh(w, dt); if (a.name === 'schlag') { drehen(w, Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z), dt, a.t < (jg ? .36 : .2) ? 1.2 : .15); if (!a.tat && a.t > (jg ? .44 : .27)) { a.tat = true; const h = jg ? treffen(w, 22, 2.35) : treffen(w, 7, 1.25); ton.spiele(h ? 'nass' : 'tapp', w.ort, { laut: h ? 1.1 : .5 }); } }
      if (a.name === 'umarmung') { drehen(w, Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z), dt, .5); if (a.t > .45 && a.t < .75 && d > 1.05) { w.lauf.set(Math.sin(w.drehung) * 3, 0, Math.cos(w.drehung) * 3); } if (!a.tat && a.t > .78) { a.tat = true; const h = treffen(w, 42, 1.75, .7); ton.spiele('knacken', w.ort, { laut: 1.3 }); if (h) ton.spiele('nass', w.ort, { laut: 1.3 }); } }
      if (a.name === 'bruellen') drehen(w, Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z), dt, .5); if (w.zustand === 'taumelt' && !w.akt) w.zustand = 'jagt'; return;
    }
    if (w.zustand === 'taumelt') { w.zustand = 'jagt'; w.maul = 0; }
    switch (w.zustand) {
      case 'schlaeft': steh(w, dt); w.schau(null); break;
      case 'lauert': steh(w, dt); w.hocke = .75; w.schau(w.wach > .3 || d < 6 ? kopf : null); break;
      case 'decke': {             // kopfüber heranschleichen und sich fallen lassen
        w.schau(kopf); if (d < 1.5 || w.uhr > 40) { w.zustand = 'faellt'; w.uhr = -.35; w.lauf.set(0, 0, 0); break; } if (d > 9) { steh(w, dt); w.uhr = Math.min(w.uhr, 20); break; } p2.set(spieler.x - w.ort.x, 0, spieler.z - w.ort.z).normalize(); const y = hoeheUeber(w.ort.x + p2.x * .5, w.ort.z + p2.z * .5), sprung = y === null || Math.abs(y - w.deckeY) > .45; if (sprung) { steh(w, dt); if (w.uhr > 6 && d < 5) { w.zustand = 'faellt'; w.uhr = -.35; } break; }
        w.deckeY += (y - .02 - w.deckeY) * Math.min(1, dt * 5); w.ort.y = w.deckeY; const v = .85 * (Math.sin(w.zeit * 1.1) > -.3 ? 1 : 0); w.lauf.lerp(p3.copy(p2).multiplyScalar(v), 1 - Math.exp(-dt * 7)); drehen(w, Math.atan2(p2.x, p2.z), dt, .4); break; }
      case 'streift': {
        w.hocke = .25; w.vier = 0; if (!w.ziel || abst(w.ort, w.ziel) < .7 || w.fest > 3) { w.fest = 0; if (w.ziel && !w.ruht) { w.ruht = zf(1.5, 4.5); w.spiele('wittern'); ton.spiele('klicken', w.ort, { laut: .9 }); } w.ruht = (w.ruht || 0) - dt; steh(w, dt); if (w.ruht <= 0) { w.ruht = 0; const n = raum.punkte.wege, G = weg(W.radius); let q = null; for (let i = 0; i < 8 && !q; i++) { const e = n?.length ? n[Math.random() * n.length | 0] : [w.heimat.x + zf(-7, 7), w.heimat.z + zf(-7, 7)], c = G.offen(e[0], e[1]); if (c >= 0) { q = G.ort(c); if (abst(q, w.ort) < 1.5) q = null; } } w.ziel = q; } break; }
        gehen(w, w.ziel, eigenesFeld(w, w.ziel), W.gehen, dt); if (w.blickAb < 0) w.schau(null); break; }
      case 'sucht': {
        w.vier = 0; w.hocke = .35; if (w.ziel && abst(w.ort, w.ziel) > .9 && w.fest < 3) { if (w.akt) { steh(w, dt); break; } gehen(w, w.ziel, eigenesFeld(w, w.ziel), jg ? 2 : 2.6, dt); if (w.blickAb < 0) w.schau(null); break; }
        steh(w, dt); w.fest = 0; w.suchen = (w.suchen || 0) + 1; w.spiele('wittern'); ton.spiele('klicken', w.ort, { laut: 1 }); if (w.suchen > 3) { w.suchen = 0; w.zustand = w.jagtImmer ? 'jagt' : 'streift'; if (w.jagtImmer) w.gehoert.copy(spieler); w.ziel = null; } else { const G = weg(W.radius), c = G.offen(w.ort.x + zf(-4, 4), w.ort.z + zf(-4, 4)); w.ziel = c >= 0 ? G.ort(c) : null; } break; }
      case 'jagt': {
        w.schau(kopf); w.hocke = 0; const sieht = weg(W.radius).frei(w.ort.x, w.ort.z, spieler.x, spieler.z) && sicht(p1.copy(w.ort).setY(w.ort.y + W.hoch), kopf); if (w.jagtImmer && w.still > 7) { w.gehoert.copy(spieler); w.still = 0; }
        if (leben.tot) { steh(w, dt); w.vier = 0; if (!w.akt && Math.random() < dt * .4) drohen(w); break; }
        const kennt = w.still < 1.5 || d < 2.2, dran = angreifer < 2;
        if (kennt && sieht && w.angriffAb < 0 && dran) {
          if (jg) { if (d < 1.55 && Math.random() < .38) { w.spiele('umarmung'); w.angriffAb = 2.6; ton.spiele('knurren', w.ort, { laut: 1.4, hoehe: 1.2 }); break; } if (d < 2.15) { w.spiele('schlag'); w.angriffAb = zf(1.1, 1.8); ton.spiele('knurren', w.ort, { laut: 1.1, hoehe: 1.4 }); break; } if (d > 3.4 && d < 6.4 && (w.sprungAb || 0) < spiel.zeit) { sprung(w); w.sprungAb = spiel.zeit + zf(6, 10); w.angriffAb = 1.4; break; } }
          else if (d < 1.05) { w.spiele('schlag'); w.angriffAb = zf(.8, 1.5); ton.spiele('quieken', w.ort, { laut: .4, hoehe: 1.3 }); break; } else if (d > 1.5 && d < 3.7) { sprung(w); w.angriffAb = zf(1.6, 3); break; }
        }
        if (!kennt && abst(w.ort, w.gehoert) < 1.2) { if (w.still > 3.5) { w.zustand = 'sucht'; w.ziel = null; w.suchen = 0; } steh(w, dt); break; }
        // Kriecher kreisen, wenn schon zwei angreifen; der Jäger wird nahe vor dem Opfer langsam und richtet sich auf
        const nahe = jg ? 1.5 : dran ? .8 : 2.6; w.vier = jg && (d > 3.6 || !sieht) ? 1 : jg ? 0 : 0; if (d < nahe && sieht) { steh(w, dt); drehen(w, Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z), dt); break; }
        const v = (jg ? (w.vier ? W.laufen : 2.7) : W.laufen * (dran || d > 5 ? 1 : .55)) * w.eile; if (kennt && !dran && !jg && d < 4.5 && sieht) { const a = Math.atan2(w.ort.x - spieler.x, w.ort.z - spieler.z) + (w.saat > 25 ? .9 : -.9); p3.set(spieler.x + Math.sin(a) * 2.9, 0, spieler.z + Math.cos(a) * 2.9); if (weg(W.radius).frei(w.ort.x, w.ort.z, p3.x, p3.z)) { gehen(w, zuletzt.copy(p3), spielerFeld(w), v, dt); break; } }
        if (kennt) gehen(w, spieler, spielerFeld(w), v, dt); else gehen(w, w.gehoert, eigenesFeld(w, w.gehoert), v * .8, dt);
      }
    }
    // Findet es keinen Weg, taucht es anderswo auf; so bleibt nie ein Kampf hängen
    if (w.zustand === 'jagt' && w.jagtImmer) { if (w.fest > 6 || (w.uhrFern = d > 4 && w.tempo < .15 && !w.akt ? (w.uhrFern || 0) + dt : 0) > 12) if (!imBild(w.ort)) versetzen(w); } if (w.tempo > .3) w.fest = 0;
  }
  function sprung(w) { w.zustand = 'springt'; w.traf = false; w.sv = V(); w.spiele('sprung'); ton.spiele(w.art === 'jaeger' ? 'schrei' : 'quieken', w.ort, { laut: w.art === 'jaeger' ? 1.2 : .75, hoehe: 1.25 }); }
  /** Auch ein Tier ohne Weg zum Spieler taucht anderswo auf */
  function haengt(w, dt) {
    if (w.tempo > .3) w.fest = 0; w.uhrFern = w.zustand === 'jagt' && w.jagtImmer && !w.sieht && !w.akt && w.tempo < .15 && abst(w.ort, spieler) > 4 ? (w.uhrFern || 0) + dt : 0;
    if (w.uhrFern > (w.W.gross ? 16 : 9) && !imBild(w.ort)) { versetzen(w); w.plan = null; w.ziel = null; }
  }
  function versetzen(w) {
    w.fest = w.uhrFern = 0; const G = weg(w.W.radius), F = spielerFeld(w)(), P = Object.entries(raum.punkte).filter(([n]) => /^brut\d/.test(n)).map(([, p]) => p.length > 2 ? [p[0], p[2]] : p).concat(raum.punkte.wege || [], (raum.punkte.schaechte || []).map(p => [p[0], p[2]])), gut = []; for (let i = 0; i < 24; i++) P.push([spieler.x + zf(-9, 9), spieler.z + zf(-9, 9)]);
    for (const [x, z] of P) { const c = G.offen(x, z, 3); if (c < 0 || F[c] === 65535) continue; const o = G.ort(c); o.y = raum.boden(o.x, o.z); if (w.art === 'graeber' && (raum.untergrund?.(o.x, o.z) || 'schnee') !== 'schnee') continue; if (abst(o, spieler) > 3.5 && !imBild(o)) gut.push(o); } if (!gut.length) return; const o = gut[Math.min(gut.length - 1, Math.random() * 3 | 0)]; w.setze(o.x, null, o.z); w.F = null; w.gehoert.copy(spieler); ton.spiele('tapp', o, { laut: 1 });
  }

  // ---------- Brutmutter ----------
  function brut(w, dt) {
    w.angriffAb -= dt; w.lautAb -= dt; const d = abst(w.ort, spieler); if (w.zustand === 'schlaeft') { w.schau(null); return; } w.schau(kopf); w.erregt = .4 + .6 * (1 - w.leben / w.max); const wut = w.kernLeben.filter(k => k <= 0).length;
    if (w.lautAb < 0) { w.lautAb = zf(3.5, 7) - wut; if (Math.random() < .6) for (let i = 0; i < 3; i++) spaeter(() => !w.fort && ton.spiele('stimme', w.ort, { laut: .8, weit: 12, hoehe: zf(.7, 1.3), hall: 1.2 }), i * zf(120, 500)); else ton.spiele('chor', w.ort, { laut: 1.4, weit: 14, hall: 1.2 }); }
    const a = w.akt; if (a) {
      if (a.name === 'schlag' && a.t < .7) a.ziel.lerp(spieler, 1 - Math.exp(-dt * 5)); if (a.name === 'schlag' && !a.tat && a.t > .92) { a.tat = true; const h = w.knochenOrt('hand0' + (a.seite > 0 ? 'L' : 'R'), V()), e = Math.min(abst(h, spieler), abst(a.ziel, spieler) + (d > 5 ? 9 : 0)); ton.spiele('schlag', a.ziel, { laut: 2, weit: 10, hoehe: .6 }); ton.spiele('beben', w.ort, { laut: 1 }); spiel.waffen?.ruetteln?.(klemme(.9 - e / 8)); if (e < 1.7) leben.schaden(34, h, w.W.tod); }
      if (a.name === 'wurzeln' && !a.tat && a.t > .55) { a.tat = true; const n = 2 + wut * 2; for (let i = 0; i < n; i++) { const o = V(spieler.x + ich.vx * .5 * i + (i ? zf(-1.6, 1.6) : 0), 0, spieler.z + ich.vz * .5 * i + (i ? zf(-1.6, 1.6) : 0)); spaeter(() => { if (w.tot || w.fort) return; ton.spiele('beben', o, { laut: .8 }); fx.stacheln(o.x, o.z, () => { ton.spiele('knacken', o, { laut: 1.5, hoehe: .7 }); ton.spiele('schlag', o, { laut: .9 }); if (abst(o, spieler) < .95) leben.schaden(24, o, w.W.tod); }); }, i * 330); } }
      if (a.name === 'rufen' && !a.tat && a.t > 1) { a.tat = true; const n = Math.min(3 + wut, 7 - da.filter(x => !x.tot).length); for (let i = 0; i < n; i++) { const q = i / n * 6.28, r = zf(3.4, 5.5); const G = weg(.3), c = G.offen(w.ort.x + Math.cos(q) * r, w.ort.z + Math.sin(q) * r); if (c >= 0) { G.ort(c, p1); erschaffen('kriecher', { x: p1.x, z: p1.z, zustand: 'jagt' }); } } }
      return;
    }
    if (w.angriffAb > 0 || leben.tot) return; const klein = da.filter(x => !x.tot && x.art === 'kriecher').length, r = Math.random();
    if (klein < 2 && r < .3 + wut * .06 && (w.rufAb || 0) < spiel.zeit) { w.spiele('rufen'); w.rufAb = spiel.zeit + 17; ton.spiele('chor', w.ort, { laut: 2.4, weit: 15, hall: 1.2, hoehe: 1.2 }); ton.spiele('schrei', w.ort, { laut: 1.6, weit: 15, hoehe: .55 }); w.angriffAb = 4; } else if (d < 5.2 && r < .8) { w.spiele('schlag', { ziel: spieler.clone(), seite: (spieler.x - w.ort.x) * Math.cos(w.drehung) - (spieler.z - w.ort.z) * Math.sin(w.drehung) > 0 ? 1 : -1 }); ton.spiele('knurren', w.ort, { laut: 1.9, hoehe: .6, weit: 12 }); w.angriffAb = zf(2.2, 3.4) - wut * .4; } else { w.spiele('wurzeln'); ton.spiele('knurren', w.ort, { laut: 1.8, hoehe: .5, weit: 12 }); w.angriffAb = zf(3, 4.4) - wut * .5; }
  }

  // ---------- Schaden ----------
  function verletzen(w, menge, zone, ort, richtung, art) {
    if (w.tot) return; let m = menge; if (w.art === 'brutmutter' && zone !== 'kern') m *= .35;
    w.leben -= m; w.u.wunde.value = Math.min(1, 1 - w.leben / w.max) * .9; const gross = w.W.stoss ?? (w.art === 'brutmutter' ? .25 : w.art === 'jaeger' ? .8 : 1.5); w.stoss(-(richtung.x * Math.sin(w.drehung) + richtung.z * Math.cos(w.drehung)) * -m * .05 * gross, zf(-1, 1) * m * .05 * gross, zf(-1, 1) * m * .04 * gross); w.gier = m;
    if (w.leben <= 0) { sterben(w, richtung, art, menge); return; }
    if (w.W.tier) { wecken(w, spieler, true); if (!w.W.gross && w.art !== 'graeber') w.lauf.addScaledVector(p3.set(richtung.x, 0, richtung.z), m * .012); if (art === 'brand') return; w.sammel = (w.sammel || 0) + m; if (w.sammel > w.W.taumel && !['springt', 'zieht'].includes(w.zustand)) { w.sammel = 0; w.zustand = 'taumelt'; w.spiele('taumeln'); w.plan = w.art === 'graeber' ? 'oben' : null; ton.spiele('rasseln', w.ort, { laut: 1.1, hoehe: w.W.stimme }); } else if (Math.random() < .5) ton.spiele('zischen', w.ort, { laut: .6, hoehe: w.W.stimme }); return; }
    if (w.art !== 'brutmutter') { wecken(w, spieler, true); w.lauf.addScaledVector(p3.set(richtung.x, 0, richtung.z), w.art === 'kriecher' ? m * .05 : m * .008); }
    w.sammel = (w.sammel || 0) + m * (zone === 'kern' ? 1.4 : 1); if (w.sammel > (w.art === 'jaeger' ? 75 : w.art === 'kriecher' ? 26 : 1e9) && w.zustand !== 'springt' && w.zustand !== 'landet' && w.zustand !== 'faellt') { w.sammel = 0; w.zustand = 'taumelt'; w.spiele('taumeln'); ton.spiele(w.art === 'jaeger' ? 'schrei' : 'quieken', w.ort, { laut: 1.1, hoehe: 1.3 }); } else if (Math.random() < .5) ton.spiele('quieken', w.ort, { laut: w.art === 'kriecher' ? .7 : .9, hoehe: w.art === 'jaeger' ? .62 : w.art === 'brutmutter' ? .4 : 1.1 });
    if (w.zustand === 'decke' || w.zustand === 'faellt') { w.zustand = 'faellt'; w.uhr = 1; }
  }
  function sterben(w, richtung) {
    w.tot = 1; w.leben = 0; w.zustand = 'tot'; w.anDecke = false; w.ueber = w.ueber || 0; w.akt = null; w.spiele('sterben'); w.schau(null); w.sterbeUhr = 0; w.vy = 0; w.lauf.set(richtung.x, 0, richtung.z).multiplyScalar(w.art === 'kriecher' ? 2.4 : w.art === 'jaeger' ? .8 : w.art === 'laeufer' ? 2.6 : 0); if (w.W.tier) tier.gestorben(w); else ton.spiele('roecheln', w.ort, { laut: w.art === 'kriecher' ? .7 : 1.4, hoehe: w.art === 'kriecher' ? 1.6 : w.art === 'brutmutter' ? .45 : .95, weit: w.art === 'brutmutter' ? 16 : 6 });
    if (w.art === 'brutmutter') { ton.spiele('chor', w.ort, { laut: 2.6, weit: 16, hall: 1.4, hoehe: .8 }); for (const o of [...da]) if (o !== w && !o.tot && o.art === 'kriecher') spaeter(() => !o.tot && !o.fort && sterben(o, V(0, 0, 0)), zf(400, 2600)); }
    spaeter(() => { if (!w.fort && raum) fx.lache(w.ort.x, w.ort.z, w.W.lache || (w.art === 'kriecher' ? 1.3 : w.art === 'jaeger' ? 2.3 : 7), 7, w.W.tier && w.art !== 'koloss_befallen'); }, w.W.tier ? 1300 : 700); spiel.melde('alientod', w); try { aliens.beiTod?.(w); } catch (f) { console.error(f); }
  }
  function verwesen(w, dt) {
    w.sterbeUhr += dt; const b = raum.boden(w.ort.x, w.ort.z); if (w.ort.y > b) { w.vy -= 9.8 * dt; w.ort.y = Math.max(b, w.ort.y + w.vy * dt); w.ueber = (w.ueber || 0) * Math.exp(-dt * 6); } else w.ort.y = b; w.lauf.multiplyScalar(Math.exp(-dt * 5)); const G = weg(w.W.radius); if (G.zu[G.zelle(w.ort.x + w.lauf.x * .1, w.ort.z + w.lauf.z * .1)]) w.lauf.set(0, 0, 0);
    const tote = da.filter(o => o.tot).length, lang = w.art === 'brutmutter' || w.W.gross ? 1e9 : tote > 5 ? 4 : 22; if (w.sterbeUhr > lang || w.geht) { w.geht = true; w.u.vergehen.value += dt / 3.2; if (w.u.vergehen.value > 1) return true; } return false;
  }

  // ---------- Schnittstelle ----------
  /** Alles Lebende in einem Kegel: Flamme und Druckwelle. wirkung: { art: 'feuer' | 'schall', brand, durchschlag, stoss, taub }. Liefert die Zahl der Getroffenen */
  function kegel(ort, richtung, weite, winkel, menge, wirkung = {}) {
    let n = 0; const mitte = V(), r = V(); for (const w of [...da]) {
      if (w.tot || w.fort) continue; mitte.copy(w.ort); mitte.y += w.W.hoch * (w.anDecke ? -.3 : .8); r.subVectors(mitte, ort); const d = r.length(), dick = w.W.radius + .15; if (d - dick > weite || d > dick && r.angleTo(richtung) - Math.atan(dick / d) > winkel || !sicht(ort, mitte)) continue;
      r.divideScalar(d || 1); const nah = 1 - .45 * klemme(d / weite); n++; w.gestoert?.(wirkung.art); if (wirkung.taub && w.art !== 'brutmutter') w.taub = Math.max(w.taub || 0, wirkung.taub);
      const punkt = mitte.clone().addScaledVector(r, -Math.min(d, dick)), knochen = Math.max(0, w.rig.k.findIndex(k => w.zone(k.n) === 'rumpf')); aliens.schaden({ wesen: w, abstand: d, punkt, normale: r.clone().negate(), knochen, zone: 'rumpf' }, menge * nah, r.clone(), wirkung); wirkung.getroffen?.push(w); if (w.tot || !wirkung.stoss) continue;
      const k = wirkung.stoss * nah; w.lauf.addScaledVector(p1.set(r.x, 0, r.z), k * (w.art === 'brutmutter' ? 0 : w.W.radius < .36 ? 9 : 4.5)); if (w.art !== 'brutmutter' && !['springt', 'landet', 'faellt', 'taumelt', 'schlaeft', 'decke'].includes(w.zustand)) { w.zustand = 'taumelt'; w.spiele('taumeln'); }
    } return n;
  }
  const entfernen = w => { const i = da.indexOf(w); if (i >= 0) da.splice(i, 1); w.weg(); };
  const aliens = spiel.aliens = {
    leben, WERTE, beiTod: null, get wesen() { return da.filter(w => !w.tot); },
    /** o: { x, z, drehung, zustand: 'schlaeft' | 'lauert' | 'streift' | 'jagt', leben? } */
    neu(art, o) { if (!WERTE[art]) throw new Error('Unbekannte Kreatur: ' + art); if (vorlagen[art]) return erschaffen(art, o); const w = { art, o, raum, griff: { art, wesen: null } }; warten.push(w); hole(art).catch(f => { console.error(f); warten.splice(warten.indexOf(w), 1); }); return w.griff; },
    anzahl: () => da.reduce((n, w) => n + (!w.tot && !w.zaehltNicht), 0) + warten.filter(w => w.o.zustand !== 'zieht').length,
    leeren() { warten.length = plan.length = 0; for (const w of [...da]) entfernen(w); fx.leeren(); tier.leeren(); if (leben.tot) leben.voll(); },
    strahl(o, d, weite = 90) { let best = null; for (const w of da) { if (w.tot) continue; const t = w.strahl(o, d, best ? best.abstand : weite); if (t) best = t; } return best; },
    /** wirkung (wahlweise): { art: 'bolzen' | 'feuer' | 'schall', durchschlag: 0 bis 1 gegen Panzer, brand: Sekunden Nachbrennen } */
    schaden(t, menge, richtung, wirkung) {
      const w = t.wesen; if (!w || w.tot) return; w.gerammt = !!wirkung?.gerammt; if (w.W.panzer && t.zone !== 'kern') t.zone = 'panzer'; if (wirkung?.brand) { w.brand = Math.max(w.brand || 0, wirkung.brand); w.brandAb ??= .5; } const n = w.rig.k[t.knochen]?.n || ''; const durch = wirkung?.durchschlag || 0, prallt = t.zone === 'panzer' && durch < .5; if (wirkung?.art !== 'feuer' && wirkung?.art !== 'schall') { if (prallt) { tier.effekte.schnee(t.punkt, 5, 1.6, .22); ton.spiele('schnappen', t.punkt, { laut: .8, hoehe: 1.6 }); } else { fx.blut(t.punkt, richtung, t.zone === 'kern' ? 1.6 : t.zone === 'kopf' ? 1.2 : .7, w.W.tier && w.art !== 'koloss_befallen'); ton.spiele('nass', t.punkt, { laut: .6, hoehe: 1.2 }); } } const f = ZONE[t.zone] || 1, m = menge * (f < 1 && t.zone === 'panzer' ? f + (1 - f) * durch : f) * (w.W[wirkung?.art] ?? 1);
      if (w.kernLeben && t.zone === 'kern') { const i = +n[4]; if (w.kernLeben[i] > 0 && (w.kernLeben[i] -= m) <= 0) { w.kerne[i] = 0; fx.blut(t.punkt, p1.copy(richtung).negate(), 4, w.art === 'koloss'); w.spiele('taumeln'); w.angriffAb = 3; ton.spiele(w.art === 'koloss' ? 'dampf' : 'schrei', w.ort, { laut: 2.2, weit: 16, hoehe: .6 }); if (w.art !== 'koloss') ton.spiele('chor', w.ort, { laut: 2, weit: 16, hoehe: 1.3 }); spiel.waffen?.ruetteln?.(.4); spiel.melde('kern', w, i); if (w.kernLeben.every(k => k <= 0)) w.leben = 0; } } if (w.art === 'speier' && t.zone === 'kern' && w.sack > .4 && (w.sackLeben = (w.sackLeben ?? 110) - m) <= 0) tier.platzen(w); verletzen(w, m, t.zone, t.punkt, richtung, 'kugel');
    },
    explosion(ort, radius, menge) {
      tier.blitz(ort);
      for (const w of [...da]) { if (w.tot || w.unten) continue; p1.copy(w.ort); p1.y += w.W.hoch * (w.anDecke ? -.3 : .8); const d = Math.max(0, p1.distanceTo(ort) - w.W.radius); if (d >= radius) continue; const wand = sicht(p2.copy(ort).setY(ort.y + .15), p1) ? 1 : .25, m = menge * (1 - d / radius) * wand, r = V(w.ort.x - ort.x, .4, w.ort.z - ort.z).normalize(); if (!w.W.panzer) fx.blut(p1, r, .5 + m / 70, w.W.tier); if (w.kernLeben && (w.klappeIst ?? 1) > .5) for (let i = 0; i < 3; i++) if (w.kernLeben[i] > 60 && w.knochenOrt('kern' + i, p3).distanceTo(ort) < radius * .7) w.kernLeben[i] = Math.max(25, w.kernLeben[i] - m); verletzen(w, m * (w.art === 'brutmutter' ? 2 : w.W.panzer ? .6 : 1), 'rumpf', p1, r, 'explosion'); }
      const d = kopf.distanceTo(ort); if (d < radius) leben.schaden(menge * .45 * (1 - d / radius) * (sicht(p2.copy(ort).setY(ort.y + .15), kopf) ? 1 : .25), ort, 'Deine eigene Granate.');
    },
    laerm, kegel, entfernen,
    /** Wesen ohne eigenen Willen für Zwischenszenen. Bewegt wird es über takt (läuft von selbst mit) */
    async darsteller(art) {
      await hole(art); const w = koerper(art); let ziel = null; w.W = WERTE[art]; const roh = w.takt.bind(w); darsteller.push(w);
      w.gehe = (x, z, tempo = 1) => { ziel = { x, z, tempo }; return w; }; w.halt = () => { ziel = null; w.lauf.set(0, 0, 0); return w; }; w.laut = (n, o = {}) => ton.spiele(n === 'schrei' && art === 'kriecher' ? 'quieken' : n, w.ort, { laut: 1.2, weit: 9, ...o }); const fort = w.weg.bind(w); w.weg = () => { const i = darsteller.indexOf(w); if (i >= 0) darsteller.splice(i, 1); if (!w.fort) fort(); };
      w.takt = dt => { if (ziel) { const dx = ziel.x - w.ort.x, dz = ziel.z - w.ort.z, l = Math.hypot(dx, dz), v = Math.min(ziel.tempo, l * 4); if (l < .06) { ziel = null; w.lauf.set(0, 0, 0); } else { drehen(w, Math.atan2(dx, dz), dt); w.lauf.lerp(p1.set(dx / l * v, 0, dz / l * v), 1 - Math.exp(-dt * 6)); } if (art === 'jaeger') w.vier = ziel && ziel.tempo > 3.2 ? 1 : 0; } if (!w.schwebt && w.folgtBoden) w.ort.y = raum.boden(w.ort.x, w.ort.z); roh(dt); }; w.folgtBoden = true; w.netz.visible = false; const setze = w.setze.bind(w); w.setze = (x, y, z, d) => { setze(x, y, z, d); w.folgtBoden = y === null || y === undefined || Math.abs(y - raum.boden(x, z)) < .05; w.netz.visible = true; return w; }; return w;
    },
    ton, takt,
  };

  /** Nachbrennen: alle halbe Sekunde ein Stück Schaden */
  function brennen(w, dt) { if (!(w.brand > 0)) return; w.brand -= dt; w.brandAb = (w.brandAb ?? .5) - dt; if (w.brandAb > 0) return; w.brandAb = .5; verletzen(w, BRAND * .5 * (w.W.feuer ?? 1), 'rumpf', w.ort, V(), 'brand'); }
  const tier = tiere({ spiel, ton, leben, fx, ich, da, spieler, kopf, weg, gehen, drehen, steh, sicht, treffen, spielerFeld, eigenesFeld, spaeter, imBild, erschaffen, entfernen, sterben, verletzen });
  function takt(dt) {
    if (!raum) return; for (let i = plan.length - 1; i >= 0; i--) if (spiel.zeit >= plan[i].t) plan.splice(i, 1)[0].f(); const film = !!spiel.kameraFuehrung && !leben.tot; ton.takt(spiel.kamera); spieler.set(ich.x, ich.hoehe || 0, ich.z); if (!film) kopf.set(ich.x, (ich.hoehe || 0) + 1.6, ich.z); spiel.kamera.getWorldDirection(blickRichtung);
    if (!film) { if (!leben.tot && spiel.laeuft !== false) lauschen(dt); feldUhr -= dt; if (feldUhr < 0) { feldUhr = 1; for (const r in wege) if (wege[r].merkmal() !== wege[r].stand) { wege[r].neu(); felder = {}; for (const w of da) w.F = null; } } angreifer = da.reduce((n, w) => n + (!w.tot && (w.zustand === 'springt' || ['schlag', 'umarmung'].includes(w.akt?.name))), 0); }
    for (const w of [...da]) { w.netz.visible = !film || w.bleibt === true; if (film) continue; if (w.tot) { if (verwesen(w, dt)) { entfernen(w); continue; } } else { brennen(w, dt); if (w.tot || w.fort) continue; w.art === 'brutmutter' ? brut(w, dt) : w.W.tier ? (tier.denken(w, dt), haengt(w, dt)) : denken(w, dt); if (w.fort) continue; if (w.art !== 'brutmutter' && w.zustand !== 'decke' && w.zustand !== 'zieht' && !w.unten) halten(w); } w.takt(dt); }
    if (!film) tier.takt(dt);
    for (const w of darsteller) w.takt(dt); fx.takt(dt, film ? darsteller : da.concat(darsteller));
    // Nachgeahmte Stimmen: nur wenn etwas in der Nähe lauert oder streift
    if (!film && (stimmeUhr -= dt) < 0) { stimmeUhr = zf(16, 34); const w = da.find(x => !x.tot && x.art === 'jaeger' && ['lauert', 'streift', 'sucht'].includes(x.zustand) && abst(x.ort, spieler) < 16); if (w) { ton.spiele('stimme', w.ort, { laut: 1, weit: 7, hall: .9 }); w.kiefer = .5; spaeter(() => { w.kiefer = 0; }, 1500); } }
  }

  spiel.an('raum', r => { for (const w of [...da]) entfernen(w); for (const w of [...darsteller]) w.weg(); fx.leeren(); tier.leeren(); warten.length = plan.length = 0; raum = r; wege = {}; felder = {}; if (r.name === 'hangar') hole('brutmutter').catch(console.error); for (const n of tiereIn(r.name)) hole(n).catch(console.error); });
  spiel.an('takt', takt); spiel.an('start', () => ton.vorbereiten()); const anmelden = () => spiel.waffen?.ziele?.add(aliens); if (spiel.waffen) anmelden(); else spiel.an('waffen', anmelden);
  await Promise.all([hole('kriecher'), hole('jaeger')]);
}
