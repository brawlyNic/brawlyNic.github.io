// Die Tiere von Nyx IV: Körper und Bewegung. Aufbau wie wesen.js, Verhalten in planet-aliens.js.
// Modelle: werkzeug/raumstation/aliens/formen_planet.py
import { Wesen, Tritt, KLASSEN, V, Q, dreh, welle, klemme, misch, weich, X, Z } from './wesen.js';

const a = V(), b = V(), c = V(), d = V(), e = V(), q = Q(), HOCH = V(0, 1, 0), huelle = (t, an, auf, ab, aus) => weich(an, auf, t) * (1 - weich(ab, aus, t));
/** Hals: die Drehung des Kopfes verteilt sich auf die Glieder davor */
function hals(r, rumpf, glieder, kopfQ) {
  const n = glieder.length; glieder.forEach((g, i) => { const k = r.nr[g], el = r.k[k].e; r.p[k].copy(r.rel[k]).multiplyScalar(r.gr[el]).applyQuaternion(r.q[el]).add(r.p[el]); r.q[k].copy(r.q[r.nr[rumpf]]).slerp(kopfQ, i === n - 1 ? 1 : (i + 1) / n * .86); });
}

// ---------- Läufer: Rudeljäger auf Stelzen ----------
export class Laeufer extends Wesen {
  weite = 1.9; licht = 1; schatten = 1.15; sohle = .16; akte = { bruellen: 1.5, schlag: .85, sprung: .95, satz: .42, wittern: 1.8, taumeln: 1.1, sterben: 1e9 };
  constructor(v, szene, spiel) { super(v, szene, spiel); this.flug = 0; this.hocke = this.hockeIst = 0; this.rennt = 0; this.tritte = [['v', 'L', 0], ['v', 'R', .5], ['h', 'L', .75], ['h', 'R', .25]].map(([t, s, p]) => { const z = s === 'L' ? 1 : -1, x = new Tritt(p, V(z * (t === 'v' ? .35 : .32), 0, t === 'v' ? .36 : -.56)); x.n = t + s; x.vorn = t === 'v'; x.z = z; x.gang = p; x.galopp = { vL: 0, vR: .12, hL: .52, hR: .62 }[t + s]; return x; }); }
  zone(n) { return /kopf|kiefer|hals2/.test(n) ? 'kopf' : /ober|unter|fuss|schwanz/.test(n) ? 'glied' : 'rumpf'; }
  takt(dt) {
    this.rahmen(dt); const r = this.rig, t = this.zeit, A = this.akt, n = A?.name, at = A ? A.t : 0, S = A?.seite || 1, i = x => r.nr[x], atm = Math.sin(this.atem); let kiefer = this.kieferIst, auf = 0, tief = 0, hieb = 0, sprung = 0, schlaff = 0, droh = 0;
    this.hockeIst += (this.hocke - this.hockeIst) * (1 - Math.exp(-dt * 4)); this.rennt += (weich(2, 4.5, this.tempo) - this.rennt) * (1 - Math.exp(-dt * 6)); const v = this.rennt, ph = this.phase * Math.PI * 2, geh = klemme(this.tempo / 1.2);
    if (n === 'bruellen') { droh = huelle(at, 0, .35, 1.1, 1.5); tief = droh * .22; kiefer = Math.max(kiefer, droh * 1.15); }
    if (n === 'schlag') { auf = huelle(at, 0, .26, .5, .85); hieb = at < .3 ? -weich(0, .28, at) : misch(-1, 1, weich(.30, .44, at)) * (1 - weich(.55, .85, at)); kiefer = Math.max(kiefer, auf); }
    if (n === 'sprung') { tief = huelle(at, 0, .2, .22, .32) * .34; sprung = huelle(at, .22, .4, .72, .92); kiefer = Math.max(kiefer, weich(.15, .35, at) * (1 - weich(.62, .74, at)) * 1.25); }
    if (n === 'satz') tief = Math.sin(klemme(at / .42) * Math.PI) * .16; if (n === 'taumeln') { tief = huelle(at, 0, .15, .6, 1.1) * .32; kiefer = tief * 2.6; }
    if (n === 'wittern') { this.neigen = Math.sin(at * 3.2) * huelle(at, 0, .3, 1.4, 1.8) * 1.8; kiefer = Math.max(kiefer, .10); } else this.neigen *= Math.exp(-dt * 5);
    if (n === 'sterben') { schlaff = weich(0, .7, at); kiefer = .9 * weich(0, .25, at); this.rollen += (1.36 * S - this.rollen) * (1 - Math.exp(-dt * 4.2)); if (at < 2.4) this.zuckV.x += (Math.random() - .5) * 1.8; }
    // Rumpf: beim Rennen dicht am Boden, der Rücken federt
    const hoch = misch(misch(1.10, .94, v), .30, this.hockeIst * (1 - v)) - tief + atm * .008 + Math.cos(ph * 2) * .016 * geh * (1 - v) + Math.sin(ph) * .055 * v - schlaff * .15 + sprung * .08, B = i('becken');
    r.p[B].set(Math.sin(ph) * .02 * geh, hoch, -.46 - tief * .3); dreh(r.q[B], -auf * .42 - sprung * .18 + Math.sin(ph + .6) * .13 * v + tief * .15 + droh * .12, Math.sin(ph) * .07 * geh * (1 - v) + this.zuck.y * .4, Math.sin(ph) * .05 * geh);
    r.lok('lende', -auf * .10 - Math.sin(ph + .6) * .16 * v + this.zuck.x * .4, -Math.sin(ph) * .08 * geh, 0); r.lok('brust', -auf * .06 - Math.sin(ph + .9) * .12 * v + atm * .012 + droh * .10 + this.zuck.x * .5, -Math.sin(ph) * .06 * geh + hieb * .22 * S + this.zuck.y, welle(t * .5, this.saat) * .03 + this.zuck.z); r.folgeN('lende', 'brust');
    this.matrix(); for (const x of this.tritte) if (x.gang !== undefined) x.phase = misch(x.gang, x.galopp, v); r.l[i('hals1')].identity(); r.folgeN('hals1'); if (n === 'sterben') this.kopfQ.slerp(dreh(q, .5, -.45 * S, .3), 1 - Math.exp(-dt * 3)); else this.nimmKopf(dt, r.p[i('hals1')], 1.35, .8, this.erregt > .5 ? 12 : 5);
    if (droh) this.kopfQ.multiply(dreh(q, 0, Math.sin(t * 29) * .06 * droh, Math.sin(t * 24) * .07 * droh)); hals(r, 'brust', ['hals1', 'hals2', 'kopf'], this.kopfQ); r.lok('kiefer', .05 + kiefer * .72 + Math.max(0, Math.sin(t * 2.3 + this.saat)) * .04 + (this.erregt > .6 ? Math.max(0, Math.sin(t * 21)) * .03 : 0)); r.folgeN('kiefer');
    for (let j = 0; j < 4; j++) r.lok('schwanz' + j, (j ? .05 : -.10 + v * .22 + droh * .55 - schlaff * .1) + Math.sin(ph - j * .8) * .08 * v - auf * .12, Math.sin(t * (1.5 + this.erregt * 1.6) - j * .85 + this.saat) * (.16 + .10 * this.erregt), 0); r.folgeN('schwanz0', 'schwanz1', 'schwanz2', 'schwanz3');
    this.u.glut.value = this.tot ? this.u.glut.value * Math.exp(-dt * .9) : (this.blind > 0 ? .15 + .3 * Math.random() : 1.1 + .7 * this.erregt);
    // Beine
    if (!this.flug && !schlaff) this.schreiten(dt, misch(1.15, 3.1, v), misch(.66, .36, v), misch(.13, .24, v), misch(.40, .85, v), .09);
    for (const x of this.tritte) {
      const f = this.innen(x.ort, a); if (this.flug || schlaff) { b.set(x.z * (x.vorn ? .30 : .26), x.vorn ? hoch + .10 : hoch - .62, x.vorn ? 1.05 : -1.25); if (schlaff) b.set(x.z * .24 + S * .10, hoch - (.52 + .12 * (x.z > 0)), x.vorn ? .52 : -.72); x.frei ||= V().copy(f); x.frei.lerp(b, 1 - Math.exp(-dt * (schlaff ? 5 : 12))); f.copy(x.frei); this.welt(f, x.ort); if (!schlaff) x.neu = true; } else x.frei = null;
      let sichel = 0; if (x.vorn && auf > .02) { const w = x.z === S ? hieb : hieb * .75; f.lerp(b.set(x.z * misch(.62, -.12, w * .5 + .5), misch(1.62, .62, w * .5 + .5), .62 + .45 * Math.sin((w * .5 + .5) * Math.PI)), auf); sichel = auf; }
      const u = x.t < 1 ? Math.sin(x.t * Math.PI) : 0, F = i('fuss' + x.n); b.set(x.z * -.045, misch(.47, .40, u), (x.vorn ? -.02 : -.08) - u * (x.vorn ? .16 : .24)); if (sichel) b.lerp(c.set(x.z * .05, .10, -.44), sichel); if (this.flug || schlaff) b.set(0, x.vorn ? -.10 : .30, x.vorn ? -.45 : .34);
      r.greife('ober' + x.n, 'unter' + x.n, 'fuss' + x.n, c.copy(f).add(b), d.set(x.z * (.75 + this.hockeIst * .8), .25 + this.hockeIst * .7, x.vorn ? -1 : 1)); r.richte(F, e.copy(f).sub(r.p[F]), X);
    }
    r.fertig(this.M);
  }
}

// ---------- Speier: Dreibein mit leuchtendem Kehlsack ----------
export class Speier extends Wesen {
  weite = 2.5; licht = 1.6; schatten = 1.5; sohle = .22; akte = { bruellen: 1.7, spucken: 1.55, schlag: 1.05, wittern: 2.2, taumeln: 1.4, sterben: 1e9 };
  constructor(v, szene, spiel) { super(v, szene, spiel); this.hocke = this.hockeIst = 0; this.sack = 1; this.pendel = V(); this.pendelV = V(); this.tritte = [.72, -.72, Math.PI].map((w, i) => { const x = new Tritt(i / 3, V(Math.sin(w) * .98, 0, -.05 + Math.cos(w) * .98)); x.r = V(Math.sin(w), 0, Math.cos(w)); x.i = i; return x; }); }
  zone(n) { return n === 'kern' ? 'kern' : /kopf|maul|hals3/.test(n) ? 'kopf' : /ober|unter|fuss|faden/.test(n) ? 'glied' : 'rumpf'; }
  trifft(n) { return !n.startsWith('faden') && (n !== 'kern' || this.sack > .4); }
  takt(dt) {
    this.rahmen(dt); const r = this.rig, t = this.zeit, A = this.akt, n = A?.name, at = A ? A.t : 0, S = A?.seite || 1, i = x => r.nr[x], atm = Math.sin(this.atem * .7), ph = this.phase * Math.PI * 2, geh = klemme(this.tempo / 1.5); let maul = this.maulIst, lade = 0, stoss = 0, tief = 0, schlaff = 0, tritt = 0;
    this.hockeIst += (this.hocke - this.hockeIst) * (1 - Math.exp(-dt * 3));
    if (n === 'spucken') { lade = huelle(at, 0, .80, .86, 1.02); stoss = huelle(at, .82, .92, 1.05, 1.5); maul = Math.max(maul, huelle(at, .55, .84, 1.1, 1.45)); }
    if (n === 'bruellen') { const h = huelle(at, 0, .35, 1.2, 1.7); maul = Math.max(maul, h); lade = h * .55; tief = -h * .18; } if (n === 'schlag') tritt = at < .42 ? -weich(0, .4, at) : misch(-1, 1, weich(.42, .54, at)) * (1 - weich(.7, 1.05, at));
    if (n === 'taumeln') { tief = huelle(at, 0, .2, .8, 1.4) * .5; maul = tief * 1.4; } if (n === 'wittern') this.neigen = Math.sin(at * 2.6) * huelle(at, 0, .4, 1.8, 2.2) * 1.6; else this.neigen *= Math.exp(-dt * 4);
    if (n === 'sterben') { schlaff = weich(0, 1.2, at); maul = .8 * weich(0, .3, at); }
    const R = i('rumpf'), hoch = misch(1.78 - tief - this.hockeIst * .72, .30, schlaff) + atm * .018 + Math.cos(ph * 3) * .025 * geh; r.p[R].set(welle(t * .5, this.saat) * .05, hoch, -.05 - lade * .10 + stoss * .16 - Math.abs(tritt) * .10); dreh(r.q[R], -lade * .16 + stoss * .22 + this.zuck.x - (tritt < 0 ? tritt * -.25 : 0) + schlaff * .25, Math.sin(ph) * .05 * geh + this.zuck.y, Math.sin(ph * 1.5) * .05 * geh + this.zuck.z + schlaff * .5 * S);
    this.matrix(); r.l[i('hals1')].identity(); r.folgeN('hals1'); if (schlaff) this.kopfQ.slerp(dreh(q, 1.2, .6 * S, .5), 1 - Math.exp(-dt * 3)); else this.nimmKopf(dt, r.p[i('hals1')], 1.5, .75, 6); if (lade) this.kopfQ.multiply(dreh(q, -lade * dt * 3, Math.sin(t * 33) * .03 * lade, 0)); if (stoss) this.kopfQ.multiply(dreh(q, stoss * dt * 4, 0, 0)); hals(r, 'rumpf', ['hals1', 'hals2', 'hals3', 'kopf'], this.kopfQ);
    maul = klemme(maul + .05 + .05 * Math.sin(t * 2.4 + this.saat), 0, 1.2); for (let j = 0; j < 4; j++) { const w = Math.PI / 4 + j * Math.PI / 2, m = i('maul' + j); r.l[m].setFromAxisAngle(a.set(-Math.sin(w), Math.cos(w), 0), maul * .95 + Math.sin(t * 6 + j * 1.7) * .04); r.folge(m); }
    // Der Sack pendelt nach und schwillt vor dem Spucken an
    this.pendelV.addScaledVector(this.pendel, -dt * 26).multiplyScalar(Math.exp(-dt * 1.8)); this.innen(b.copy(this.lauf).add(this.ort), a); this.pendelV.x -= a.z * dt * .9; this.pendelV.z += a.x * dt * .9; this.pendelV.x += this.zuckV.x * dt; this.pendel.addScaledVector(this.pendelV, dt); this.pendel.clampLength(0, .55);
    const K = i('kern'); r.lok('kern', this.pendel.x + lade * .15, 0, this.pendel.z); r.folge(K); r.gr[K] = (this.sack > .4 ? 1 + atm * .035 + lade * .32 - stoss * .28 : .42); this.u.glut.value = this.sack > .4 ? this.tot ? this.u.glut.value * Math.exp(-dt * .6) : .55 + .25 * Math.sin(t * 2.2 + this.saat) + lade * 2.4 + this.erregt * .3 : 0;
    for (let j = 0; j < 7; j++) { r.lok(`faden${j}a`, this.pendel.x * .9 + Math.sin(t * 1.3 + j * 2) * .10, 0, this.pendel.z * .9 + Math.sin(t * 1.1 + j * 3) * .10); r.lok(`faden${j}b`, this.pendel.x * .7 + Math.sin(t * 1.3 + j * 2 - .9) * .18, 0, this.pendel.z * .7 + Math.sin(t * 1.1 + j * 3 - .9) * .18); r.folgeN(`faden${j}a`, `faden${j}b`); }
    if (!schlaff) this.schreiten(dt, 1.9, .70, .34, .60, .20);
    for (const x of this.tritte) {
      const f = this.innen(x.ort, a); if (schlaff) { x.frei ||= V().copy(f); x.frei.lerp(b.copy(x.r).multiplyScalar(2.15).setY(.05), 1 - Math.exp(-dt * 2.5)); f.copy(x.frei); }
      if (tritt && x.i === (S > 0 ? 0 : 1)) { const k = Math.min(1, Math.abs(tritt) * 1.8); f.lerp(b.set(x.r.x * misch(.7, .1, tritt * .5 + .5), misch(1.5, .45, tritt * .5 + .5), misch(.7, 2.0, tritt * .5 + .5)), k); }
      r.greife(`ober${x.i}`, `unter${x.i}`, `fuss${x.i}`, c.copy(f).addScaledVector(x.r, misch(-.09, -.96, schlaff)).setY(f.y + misch(1, .08, schlaff) * misch(1.02, .85, x.t < 1 ? Math.sin(x.t * Math.PI) : 0)), d.copy(x.r).multiplyScalar(.9).setY(schlaff ? .9 : 1.5)); const F = i(`fuss${x.i}`); r.richte(F, e.copy(f).sub(r.p[F]), X);
    }
    r.fertig(this.M);
  }
}

// ---------- Gräber: kommt aus dem Schnee ----------
const GLIEDER = 13, GLIED = .30;
export class Graeber extends Wesen {
  weite = 4.2; licht = 1.2; schatten = 0; akte = { bruellen: 1.4, schlag: 1.15, wittern: 1.6, taumeln: 1.6, sterben: 1e9 }; auf = 0; aufIst = 0;
  constructor(v, szene, spiel) { super(v, szene, spiel); this.kopfOrt = V(0, -1.4, 0); this.punkte = Array.from({ length: 25 }, () => V()); this.tritte = []; for (const [i, m] of [[0, 'maul0'], [1, 'maul1'], [2, 'maul2']]) { const w = Math.PI / 2 + i * 2 * Math.PI / 3; (this.achse ||= [])[i] = V(-Math.sin(w), Math.cos(w), 0); } }
  get unten() { return this.aufIst < .04; }
  zone(n) { return n === 'kern' ? 'kern' : /kopf|maul/.test(n) ? 'kopf' : n.startsWith('bein') ? 'glied' : 'panzer'; }
  trifft(n) { const offen = this.offen > .4; return n === 'kern' ? offen : !(offen && n.startsWith('maul')); }
  strahl(o, r, max) { return this.unten ? null : super.strahl(o, r, max); }
  offen = 0;
  takt(dt) {
    this.rahmen(dt); this.aufIst += (this.auf - this.aufIst) * (1 - Math.exp(-dt * (this.auf ? 7.5 : 3.6))); if (!this.auf && this.aufIst < .02) this.aufIst = 0; if (this.unten && !this.tot) { this.netz.visible = false; this.kopfOrt.set(0, -1.6, 0); this.matrix(); return; }
    const r = this.rig, t = this.zeit, A = this.akt, n = A?.name, at = A ? A.t : 0, S = A?.seite || 1, k = this.aufIst, i = x => r.nr[x]; let hoch = 1.95, vor = .55, seite = welle(t * .8, this.saat) * .30, maul = this.maulIst * .75 + .16 + .10 * Math.sin(t * 3 + this.saat), schlaff = 0, sx = 0;
    if (n === 'schlag') { const h = at < .48 ? -weich(0, .44, at) : misch(-1, 1, weich(.48, .62, at)) * (1 - weich(.8, 1.15, at)); hoch += h < 0 ? -h * .35 : -h * 1.05; vor += h < 0 ? h * .55 : h * 1.75; seite *= 1 - Math.abs(h); maul = Math.max(maul, at < .60 ? weich(.05, .4, at) * 1.1 : 1.1 * (1 - weich(.60, .70, at))); }
    if (n === 'bruellen') { const h = huelle(at, 0, .3, 1, 1.4); hoch += h * .4; vor -= h * .3; maul = Math.max(maul, h * 1.15); sx = Math.sin(t * 27) * .10 * h; } if (n === 'taumeln') { const h = huelle(at, 0, .2, 1, 1.6); hoch -= h * .5; vor += h * .3; seite += Math.sin(at * 7) * .5 * h; maul = Math.max(maul, h); }
    if (n === 'sterben') { schlaff = weich(.35, 1.4, at); hoch = misch(hoch + weich(0, .3, at) * .35, .26, schlaff); vor = misch(vor, 2.15, schlaff); seite = misch(seite, .75 * S, schlaff); maul = .85; }
    maul = klemme(maul, 0, 1.2); this.offen = maul; const H = this.kopfOrt; H.lerp(a.set(seite + sx, misch(-1.1, hoch, k), vor * k), 1 - Math.exp(-dt * (n === 'schlag' ? 24 : schlaff ? 40 : 9))); this.matrix();
    // Rücken: Bogen vom Kopf hinunter ins Loch, der Rest hängt senkrecht darunter
    const P = this.punkte, N = P.length - 1; b.set(H.x * .35, Math.max(H.y * 1.12, .1) * misch(1, 2.6, schlaff), misch(-.38, .55, schlaff)); c.set(0, -.25, -.05); for (let j = 0; j <= N; j++) { const u = j / N, v = 1 - u; P[j].set(v * v * H.x + 2 * u * v * b.x + u * u * c.x, v * v * H.y + 2 * u * v * b.y + u * u * c.y, v * v * H.z + 2 * u * v * b.z + u * u * c.z); }
    let j = 0, weg = 0; const Ko = i('kopf'); r.p[Ko].copy(P[0]); for (let g = GLIEDER - 1; g >= 0; g--) { let rest = GLIED; const vor = r.p[g + 1 < GLIEDER ? i('s' + (g + 1)) : Ko], ziel = r.p[i('s' + g)]; while (j < N && rest > 0) { const l = P[j].distanceTo(P[j + 1]) - weg; if (l > rest) { weg += rest; rest = 0; } else { rest -= l; j++; weg = 0; } } if (j < N) ziel.copy(P[j]).lerp(P[j + 1], weg / Math.max(1e-6, P[j].distanceTo(P[j + 1]))); else ziel.copy(vor).add(d.set(0, -GLIED, 0)); ziel.x += Math.sin(t * 2.2 + g * .7) * .02 * (1 - schlaff); r.richte(i('s' + g), d.copy(vor).sub(ziel), X); }
    // Kopf zeigt auf das Opfer, aber nie weit vom Hals weg
    r.richte(Ko, d.copy(P[0]).sub(P[2]), X); if (!schlaff) { const z = this.blick ? this.innen(this.blick, e) : e.set(0, 1, 5); q.copy(r.q[Ko]); r.richte(Ko, d.copy(z).sub(P[0]).normalize(), X); r.q[Ko].slerp(q, n === 'schlag' ? .15 : .35); }
    r.l[i('kern')].identity(); r.folgeN('kern'); r.gr[i('kern')] = 1 + maul * .15 + .06 * Math.sin(t * 7); for (let m = 0; m < 3; m++) { const x = i('maul' + m); r.l[x].setFromAxisAngle(this.achse[m], maul * .92 + Math.sin(t * 9 + m * 2) * .03 * maul); r.folge(x); }
    for (let g = 1; g < GLIEDER; g++) for (const [s, z] of [['L', 1], ['R', -1]]) { const x = `bein${g}${s}`; r.lok(x, 0, Math.sin(t * (this.tot ? 0 : 7) - g * .8) * .30, z * (.12 + .28 * Math.sin(t * (this.tot ? 0 : 7) - g * .8 + 1.2) - schlaff * .5)); r.folgeN(x); }
    this.u.glut.value = this.tot ? this.u.glut.value * Math.exp(-dt * .9) : .6 + maul * 1.6; r.fertig(this.M);
  }
}

// ---------- Koloss: gepanzerter Rammbock, auch befallen ----------
export class Koloss extends Wesen {
  weite = 4.4; licht = 2.2; schatten = 5.6; sohle = 1.0; akte = { bruellen: 3, schlag: 1.5, stampfer: 2, werfen: 2.1, scharren: 1.5, benommen: 5.2, wittern: 3.2, taumeln: 1.8, rufen: 2.8, sterben: 1e9 };
  constructor(v, szene, spiel) { super(v, szene, spiel); this.kerne = [1, 1, 1]; this.klappe = this.klappeIst = 0; this.stuermt = this.sturm = 0; this.hocke = this.hockeIst = 0; this.befallen = v.art === 'koloss_befallen'; this.tritte = [['v', 'L', 0], ['v', 'R', .5], ['h', 'L', .72], ['h', 'R', .22]].map(([t, s, p]) => { const z = s === 'L' ? 1 : -1, x = new Tritt(p, V(z * (t === 'v' ? 1.10 : .74), 0, t === 'v' ? .70 : -1.18)); x.n = t + s; x.vorn = t === 'v'; x.z = z; x.gang = p; x.galopp = { vL: 0, vR: .10, hL: .48, hR: .58 }[t + s]; return x; }); }
  zone(n) { return n.startsWith('kern') ? 'kern' : 'panzer'; }
  trifft(n) { return n.startsWith('kern') ? this.klappeIst > .5 && this.kerne[+n[4]] > 0 : !(n.startsWith('deckel') && this.klappeIst > .5); }
  takt(dt) {
    this.rahmen(dt); const r = this.rig, t = this.zeit, A = this.akt, n = A?.name, at = A ? A.t : 0, S = A?.seite || 1, i = x => r.nr[x], atm = Math.sin(this.atem * .5); let kiefer = this.kieferIst, auf = 0, hieb = 0, tief = 0, kopf = 0, schlaff = 0, schuettel = 0, scharr = 0, offen = this.klappe, chor = this.erregt * .5;
    this.sturm += (this.stuermt - this.sturm) * (1 - Math.exp(-dt * 4)); this.hockeIst += (this.hocke - this.hockeIst) * (1 - Math.exp(-dt * 2)); const v = this.sturm, ph = this.phase * Math.PI * 2, geh = klemme(this.tempo / 1.4);
    if (n === 'bruellen' || n === 'rufen') { const l = A.dauer, h = huelle(at, 0, .7, l - .9, l); auf = h * .28; kopf = -h * .5; kiefer = Math.max(kiefer, h * 1.1); schuettel = h; chor = 1; }
    if (n === 'stampfer') { auf = weich(0, .85, at) * (1 - weich(.98, 1.12, at)); tief = huelle(at, 1.08, 1.16, 1.4, 1.95) * .28; kiefer = auf * .8; } if (n === 'werfen') { auf = huelle(at, 0, .55, .8, 1) * .4; hieb = at < .8 ? -weich(.1, .7, at) : misch(-1, 1, weich(.8, .98, at)) * (1 - weich(1.4, 2.1, at)); }
    if (n === 'schlag') { hieb = at < .62 ? -weich(0, .58, at) : misch(-1, 1, weich(.62, .80, at)) * (1 - weich(1, 1.5, at)); kiefer = Math.max(kiefer, .6 * huelle(at, 0, .3, 1, 1.5)); } if (n === 'scharren') { scharr = huelle(at, .1, .3, 1.2, 1.5); tief = weich(0, .4, at) * .22; kopf = weich(0, .4, at) * .45; }
    if (n === 'benommen') { const l = A.dauer, h = huelle(at, 0, .3, l - .9, l); tief = h * .55; kopf = h * .35; offen = Math.max(offen, huelle(at, .15, .7, l - .9, l - .2)); schuettel = h * .35 * (1 - weich(.6, 1.4, at)); kiefer = h * .5; this.neigen = Math.sin(at * 2) * h * .7; } else if (n !== 'wittern') this.neigen *= Math.exp(-dt * 4);
    if (n === 'taumeln') { const h = huelle(at, 0, .2, 1, 1.8); tief = h * .3; kopf = -h * .4; kiefer = h; schuettel = h; chor = 1; } if (n === 'wittern') { this.neigen = Math.sin(at * 1.8) * huelle(at, 0, .5, 2.6, 3.2) * .8; kopf = -.15; } if (n === 'sterben') { schlaff = weich(.7, 2.6, at); auf = huelle(at, 0, .6, .8, 1.7) * .45; kiefer = .9; offen = 1; schuettel = 1 - weich(1, 2.4, at); chor = 1 - weich(1.5, 3.4, at); }
    this.klappeIst += (offen - this.klappeIst) * (1 - Math.exp(-dt * 7)); const kl = this.klappeIst;
    const B = i('becken'), hoch = misch(1.92 - tief * .8 - this.hockeIst * .75, .92, schlaff) + atm * .018 + Math.cos(ph * 2) * .05 * geh * (1 - v) + Math.sin(ph) * .16 * v; r.p[B].set(Math.sin(ph) * .06 * geh * (1 - v), hoch, -1.25 - auf * .35); dreh(r.q[B], -auf * .62 + tief * .20 + Math.sin(ph + .8) * .10 * v + v * .08 + schlaff * .04 + this.zuck.x * .2, Math.sin(ph) * .05 * geh, Math.sin(ph) * .035 * geh + schlaff * .30 * S);
    r.lok('lende', -auf * .14 - Math.sin(ph + .8) * .08 * v + atm * .008, -Math.sin(ph) * .05 * geh + hieb * .10 * S, 0); r.lok('brust', -auf * .10 + tief * .10 + atm * .014 + this.zuck.x * .25, -Math.sin(ph) * .04 * geh + hieb * .16 * S + this.zuck.y * .4, this.zuck.z * .4 + hieb * .06 * S); r.folgeN('lende', 'brust');
    for (const [j, x, z] of [[0, 1.05, 0], [1, 0, 1.25], [2, 0, -1.25]]) { r.lok('deckel' + j, x * kl + (x ? Math.sin(t * 31) * .02 * kl : 0), 0, z * kl); r.folgeN('deckel' + j); const m = i('kern' + j), p = Math.pow(Math.max(0, Math.sin(t * (1.6 + kl * 2.4) + j * .5)), 4); r.l[m].identity(); r.folge(m); r.gr[m] = this.kerne[j] > 0 ? 1 + kl * .14 + .09 * p : misch(r.gr[m], .5, 1 - Math.exp(-dt * 3)); }
    this.matrix(); for (const x of this.tritte) x.phase = misch(x.gang, x.galopp, v); r.l[i('hals')].identity(); r.folgeN('hals'); if (schlaff) this.kopfQ.slerp(dreh(q, .75, .35 * S, .35), 1 - Math.exp(-dt * 2.5 * schlaff)); else this.nimmKopf(dt, r.p[i('hals')], .85 * (1 - v * .7), .5, 4); q.identity(); if (!schlaff) { q.copy(this.kopfQ); this.kopfQ.multiply(dreh(this.kq ||= Q(), kopf * .6 + v * .42 + Math.sin(t * 17) * .03 * schuettel, Math.sin(t * 15) * .07 * schuettel, Math.sin(t * 19) * .05 * schuettel)); }
    hals(r, 'brust', ['hals', 'kopf'], this.kopfQ); if (!schlaff) this.kopfQ.copy(q); r.lok('kiefer', .03 + kiefer * .55 + Math.max(0, atm) * .03); r.folgeN('kiefer');
    for (let j = 0; j < 2; j++) r.lok('schwanz' + j, (j ? .08 : .02) + auf * .45 + v * -.10, Math.sin(t * .9 - j + this.saat) * .20 - Math.sin(ph) * .08 * geh, 0); r.folgeN('schwanz0', 'schwanz1');
    if (this.befallen) for (let j = 0; j < 6; j++) { const m = i('mund' + j), red = Math.max(0, Math.sin(t * (5 + j * .7) + j * 4) * Math.sin(t * 1.3 + j * 2.3)); r.lok('mund' + j, .06 + (.55 * red + .12 * Math.sin(t * 30 + j)) * chor + .10 * red); r.folge(m); }
    this.u.glut.value = this.tot ? this.u.glut.value * Math.exp(-dt * .6) : .55 + kl * 1.5 + v * .4 + .35 * Math.sin(t * 2);
    if (!schlaff) this.schreiten(dt, misch(2.7, 5.2, v), misch(.70, .40, v), misch(.36, .55, v), misch(.75, 1.5, v), .16);
    for (const x of this.tritte) {
      const f = this.innen(x.ort, a); if (schlaff) { x.frei ||= V().copy(f); x.frei.lerp(b.set(x.z * (x.vorn ? 1.75 : 1.35), .02, x.vorn ? 1.35 : -1.5), 1 - Math.exp(-dt * 2.2 * schlaff)); f.copy(x.frei); }
      let kipp = 0; if (x.vorn) { if (auf > .02 && !schlaff) f.lerp(b.set(x.z * 1.05, 1.55, 1.35), klemme(auf * 1.25)); if (hieb && x.z === S) { const h = hieb * .5 + .5; f.lerp(b.set(x.z * misch(1.95, -.35, h), misch(1.65, .55, h), misch(.35, 2.05, Math.sin(h * Math.PI * .75))), Math.min(1, Math.abs(hieb) * 1.9)); kipp = Math.abs(hieb); } if (scharr && x.z === S) { f.z += Math.sin(at * 8) * .42 * scharr; f.y += Math.max(0, Math.cos(at * 8)) * .28 * scharr; } }
      const u = x.t < 1 ? Math.sin(x.t * Math.PI) : 0, F = i('fuss' + x.n); if (x.vorn) b.set(0, .80, -.07 - u * .25 - kipp * .35); else b.set(x.z * -.04, .55, -.16 - u * .12); r.greife('ober' + x.n, 'unter' + x.n, 'fuss' + x.n, c.copy(f).add(b), d.set(x.z * (.8 + tief), .1, x.vorn ? -1 : 1)); r.richte(F, e.copy(f).sub(r.p[F]), X);
    }
    r.fertig(this.M);
  }
}
Object.assign(KLASSEN, { laeufer: Laeufer, speier: Speier, graeber: Graeber, koloss: Koloss, koloss_befallen: Koloss });
