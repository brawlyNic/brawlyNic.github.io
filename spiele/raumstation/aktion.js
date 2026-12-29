// Hände, die tun, was der Knopf sagt: greifen, öffnen, schalten, drehen, suchen, lesen. Beschreibung und Beispiele: SCHNITTSTELLEN.md, Abschnitt Handbewegungen.
// ablauf.js zählt, wie lange gehalten wird. Hier wird daraus ein Bild: Der Spieler tritt heran, steckt die Waffe weg, die Hände gehen zum Griff und folgen ihm.
import * as T from './three.min.js';
import { haende, HALTUNG as H, richtung, nahlicht } from './haende.js';
import { ding as baue, blatt, DINGE } from './dinge.js';
import { raumstoff } from './film/leute.js';
import { STATION } from './griffe.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sanft = (x, a = 0, b = 1) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const HIN = .38, ZURUECK = .42;          // Sekunden, bis die Hand am Griff und wieder weg ist

/** Dauer in Sekunden für alles, was in geschichte.js keine eigene hat, und ob ein Druck reicht */
const DAUER = { taste: 1.1, tippen: 1.8, schalter: 1.1, hebel: 1.4, rad: 3, kurbel: 3, drehen: 1.6, wenden: 1.8, oeffnen: 1.6, nehmen: 1.4, einsetzen: 1.5, suchen: 2.2, lesen: 1.5, schieben: 2, halten: 1.5, wischen: 1.5, hammer: 2, abdichten: 2.5, kiste: 2.2, schublade: 2.2, klappe: 2.2 };

/** Aus dem Knopftext auf die Bewegung schließen, falls nichts angegeben ist */
const WORTE = [[/zettel|brief|blatt|lesen|notiz|buch/i, 'lesen'], [/einschlag|hämmer/i, 'hammer'], [/kurbel/i, 'kurbel'], [/schieben|drücken gegen/i, 'schieben'], [/einsetz|einleg|einsteck|einbau|einfüll|anschließ/i, 'einsetzen'], [/nehmen|aufheben|einsammeln|mitnehmen/i, 'nehmen'],
  [/durchsuch|suchen|öffnen|kiste|tasche|untersuch/i, 'suchen'], [/hebel|umleg|ziehen/i, 'hebel'], [/abdicht|flicken|reparier/i, 'abdichten'], [/drehen|ventil|lösen/i, 'drehen'], [/eingeb|sichern|starten|kurs|programm|funk/i, 'tippen'], [/schalt|anlassen|zünd/i, 'schalter'], [/abspiel|aufnahme/i, 'taste']];
const dingAus = (text, gib) => /zelle|batterie/i.test(text) ? 'zelle' : /schlüssel/i.test(text) ? 'schluessel' : /probe/i.test(text) ? 'probe' : /sicherung/i.test(text) ? 'sicherung' : /band|kassette|rekorder/i.test(text) ? 'kassette' : gib ? 'munition' : null;

// Drehung der Hand um eine Stange: Finger zeigen nach f, der Daumen möglichst nach oben oder innen. rechts der Figur ist r
const STANGE = (seite, achse, f, r, hochkant = 1) => { const x = achse.clone().normalize(), d = -x.dot(V(0, 1, 0)) * seite * hochkant + x.dot(r) * .5; if (d < 0) x.negate(); const z = f.clone().negate(); z.addScaledVector(x, -z.dot(x)).normalize(); const y = V().crossVectors(z, x); return richtung(z.negate(), y.negate()); };

// ---------- Bewegungen ----------
// Jede bekommt den Fortschritt k (0 bis 1) und den Zustand c und liefert je Hand { p, q, h, an }: Ort der Greifstelle in der Welt, Drehung, Fingerhaltung, Greifstelle der Hand.
// c.o(x, y, z): Ort neben dem Griff, x rechts, y hoch, z zum Spieler. c.r(x, y, z): Richtung in denselben Achsen. c.s(x, y, z): Ort vor den Augen
const fest = (c, marke, seite, haltung, f = [0, .15, -1], an = 'griff') => { const p = V(), a = c.r(1, 0, 0); if (marke?.isObject3D) { marke.updateWorldMatrix(true, false); p.setFromMatrixPosition(marke.matrixWorld); a.copy(marke.userData.achse || V(1, 0, 0)).transformDirection(marke.matrixWorld); } else p.copy(marke ? c.o(...marke) : c.o(0, 0, 0)); return { p, q: STANGE(seite, a, c.r(...f), c.r(1, 0, 0)), h: haltung, an }; };
const flach = (c, x, y, z, f, p, h = H.flach, an = 'ballen') => ({ p: c.o(x, y, z), q: richtung(c.r(...f), c.r(...p)), h, an });
const tasche = c => ({ p: c.s(.16, -.52, -.16), q: richtung(c.k(-.3, -.5, -.8), c.k(-.9, -.3, 0)), h: H.umfasst, an: 'griff' });

const ART = {
  /** Mit dem Zeigefinger drücken. g.tasten: [[x, y], …] neben dem Griff, sonst dreimal dieselbe */
  taste(k, c, g) { const l = g.tasten || [[0, 0]], u = k * l.length * .999, i = Math.floor(u), t = u - i, a = l[i], b = l[Math.min(i + 1, l.length - 1)], w = sanft(t, .7, 1), druck = sanft(t, .22, .42) * (1 - sanft(t, .5, .68)); return { r: { p: c.o(a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, .055 * (1 - druck)), q: richtung(c.r(-.18, -.22, -1), c.r(-.45, -1, .2)), h: H.zeigt, an: 'spitze' } }; },
  /** Beide Hände auf Tasten: g.breite, g.hoehe des Feldes */
  tippen(k, c, g) {
    const n = Math.max(3, Math.round(c.dauer * 3.4)), b = (g.breite ?? .26) / 2, h = (g.hoehe ?? .1) / 2, eine = s => { const u = k * n + (s > 0 ? 0 : .5), i = Math.floor(u), t = u - i, ort = j => [s * b * (.35 + .6 * c.z(j * 2 + s)), h * (2 * c.z(j * 3 + s + 9) - 1)], [x0, y0] = ort(i), [x1, y1] = ort(i + 1), w = sanft(t, .5, .95), druck = sanft(t, .1, .25) * (1 - sanft(t, .32, .5)); return { p: c.o(x0 + (x1 - x0) * w, y0 + (y1 - y0) * w, .035 * (1 - druck) + .012), q: richtung(c.r(-.16 * s, -.12, -1), c.r(-.2 * s, -1, .15)), h: H.zeigt, an: 'spitze' }; };
    return { r: eine(1), l: eine(-1) };
  },
  /** Kippschalter oder Drehknopf zwischen Daumen und Zeigefinger */
  schalter(k, c, g) { const w = sanft(k, .35, .7); return { r: g.marke ? fest(c, g.marke, 1, H.zange, [-.05, -.1, -1], 'zange') : { p: c.o(0, .02 - .04 * w, .03), q: richtung(c.r(-.1, -.25 - .3 * w, -1), c.r(-.3, -1, .2)), h: H.zange, an: 'zange' } }; },
  /** Griff fassen und mitgehen: Hebel, Schubladengriff, Tür. g.marke bewegt sich mit, g.beide: zweite Hand an g.marke2 */
  hebel(k, c, g) {
    const zug = V(0, -.16 * sanft(k, .1, 1), .05 * Math.sin(k * 3.1)), m = g.marke || [zug.x, zug.y, zug.z + .03], r = fest(c, m, 1, g.haltung ? H[g.haltung] : H.greif, g.finger); return { [g.links ? 'l' : 'r']: g.links ? fest(c, m, -1, r.h, g.finger) : r, ...(g.marke2 && { l: fest(c, g.marke2, -1, r.h, g.finger) }) };
  },
  /** Rad drehen und dabei umgreifen. g.marke: Mitte des Rads, Achse zum Spieler; g.radius, g.umdrehung im Bogenmaß (Vorzeichen wie im Uhrzeigersinn) */
  rad(k, c, g) {
    const R = g.radius ?? .2, bogen = 1.25, dreh = (g.umdrehung ?? 9) * k, sinn = Math.sign(g.umdrehung ?? 1), u = Math.abs(dreh) / bogen, m = V(); if (g.marke?.isObject3D) { g.marke.updateWorldMatrix(true, false); m.setFromMatrixPosition(g.marke.matrixWorld); } else m.copy(c.o(0, 0, .03));
    const eine = s => {
      // Eine Hand hält einen Bogen lang fest, dann holt sie aus, während die andere hält
      const v = u / 2 + (s > 0 ? 0 : .5) + .12, t = v - Math.floor(v), haelt = t < .56, w = haelt ? t / .56 : 1 - sanft((t - .56) / .44), a = (s > 0 ? 1.57 : -1.57) + sinn * (w - .5) * bogen * 1.12, ab = haelt ? 0 : Math.sin((t - .56) / .44 * Math.PI);
      const e = c.r(Math.sin(a), Math.cos(a), 0), quer = c.r(Math.cos(a), -Math.sin(a), 0), p = m.clone().addScaledVector(e, R + ab * .03).addScaledVector(c.r(0, 0, 1), .07 * ab);
      return { p, q: STANGE(s, quer, c.r(-.25 * s, .1, -1), c.r(1, 0, 0)), h: c.mische(H.greif, H.offen, Math.min(1, ab * 1.6)), an: 'griff' };
    }; return { r: eine(1), l: g.eine ? null : eine(-1) };
  },
  /** Kurbel: Der Griff läuft im Kreis, die Hand bleibt dran */
  kurbel(k, c, g) { const a = (g.umdrehung ?? 18) * k, R = g.radius ?? .13, m = g.marke || [Math.sin(a) * R, Math.cos(a) * R, .06]; return { r: { ...fest(c, m, 1, H.greif, [-.7, -.1, -.6]), q: richtung(c.r(-1, -.1, -.25), c.r(0, -.2, -1)) } }; },
  /** Knopf oder kleines Rad mit einer Hand drehen, mehrmals nachfassen */
  drehen(k, c, g) { const n = g.mal ?? Math.max(2, Math.round(c.dauer / .9)), u = k * n * .999, t = u - Math.floor(u), haelt = t < .6, w = haelt ? sanft(t / .6) : 1 - sanft((t - .6) / .4), ab = haelt ? 0 : Math.sin((t - .6) / .4 * Math.PI), a = (.7 - 1.4 * w) * (g.sinn ?? 1), p = c.o(0, 0, (g.tiefe ?? .03) + .03 * ab); if (g.marke?.isObject3D) { g.marke.updateWorldMatrix(true, false); p.setFromMatrixPosition(g.marke.matrixWorld); g.marke2?.updateWorldMatrix(true, false); } const r = { p, q: richtung(c.r(-.12, -.18, -1), c.r(-Math.sin(a + .5), -Math.cos(a + .5), .1)), h: c.mische(H[g.haltung || 'zange'], H.offen, ab * .8), an: g.haltung ? 'griff' : 'zange' }; if (!g.marke2) return { r }; const l = { ...r, p: V().setFromMatrixPosition(g.marke2.matrixWorld), q: richtung(c.r(.12, -.18, -1), c.r(Math.sin(.5 - a), -Math.cos(.5 - a), .1)) }; return { r, l }; },
  /** Etwas Rundes mit beiden Händen um die Hochachse drehen, ort ist die Mitte. g.radius */
  wenden(k, c, g) { const n = g.mal ?? 3, u = k * n * .999, t = u - Math.floor(u), haelt = t < .7, w = haelt ? t / .7 : 1 - sanft((t - .7) / .3), ab = haelt ? 0 : Math.sin((t - .7) / .3 * Math.PI) * .06, a = (w - .5) * 1.1, R = (g.radius ?? .16) + ab, eine = s => { const x = Math.cos(a) * s, z = -Math.sin(a) * s; return { p: c.o(x * R, -.02, z * R + .02), q: richtung(c.r(-.15 * s, .45, -1), c.r(-x, 0, -z)), h: c.mische(H.offen, H.flach, .5), an: 'ballen' }; }; return { r: eine(1), l: eine(-1) }; },
  /** Etwas greifen und einstecken */
  nehmen(k, c, g) { const p = c.griffAn(g), w = sanft(k, .42, .95); c.haelt = k > .3; const a = { ...p, h: c.mische(H.offen, p.h, sanft(k, .08, .3)) }; a.p = p.p.clone().addScaledVector(c.r(0, 0, 1), .05 * (1 - sanft(k, 0, .22))); const b = tasche(c), m = { p: c.s(.06, -.15, -.42), q: p.q, h: p.h, an: p.an }; return { r: k < .32 ? a : k < .7 ? c.zwischen(p, m, sanft(k, .32, .62)) : c.zwischen(m, { ...b, h: p.h, an: p.an }, sanft(k, .72, 1)), ding: k < .97, w }; },
  /** Etwas aus der Tasche holen und hineinstecken, dann nachdrücken */
  einsetzen(k, c, g) { const p = c.griffAn(g), rein = g.rein || [0, 0, .12], vor = { ...p, p: p.p.clone().add(c.r(...rein)) }, b = { ...tasche(c), h: p.h, an: p.an, q: p.q }; c.haelt = k < .72; const nach = { ...p, h: H.offen, p: p.p.clone().addScaledVector(c.r(0, 0, 1), .05) }; return { r: k < .38 ? c.zwischen(b, vor, sanft(k, 0, .38)) : k < .68 ? c.zwischen(vor, p, sanft(k, .42, .66)) : k < .74 ? p : c.zwischen(p, nach, sanft(k, .74, .92)), ding: true }; },
  /** Mit beiden Händen wühlen. g.breite, g.tiefe des Fachs, g.liegt: Fach liegt waagerecht (von oben hinein) */
  suchen(k, c, g) {
    const b = (g.breite ?? .3) / 2, t = k * c.dauer * 1.15, liegt = g.liegt ?? c.neigung > .8, tief = g.tief ?? .05;
    const eine = s => { const w = t * 2.9 + (s > 0 ? 0 : 1.7), x = s * b * .58 + Math.sin(w) * b * .34, y = Math.sin(w * .73 + 1) * .035, z = Math.sin(w * 1.31) * .03 - tief, h = c.mische(H.offen, H.zange, .5 + .5 * Math.sin(w * 1.9)); return liegt ? { p: c.o(x, y * 1.4, z), q: richtung(c.r(-.25 * s + .15 * Math.cos(w), .75, -.75), c.r(-.15 * s, -.7, -.7)), h, an: 'ballen', schulter: g.schulter ?? -.16 } : { p: c.o(x, y, z), q: richtung(c.r(-.2 * s + .15 * Math.cos(w), -.25, -1), c.r(-.3 * s, -1, .1)), h, an: 'ballen' }; };
    return { r: eine(1), l: eine(-1) };
  },
  /** Blatt nehmen und vor die Augen halten (g.zeilen), oder ohne Blatt mit dem Finger die Zeilen entlang */
  lesen(k, c, g) {
    if (!g.blatt) { const n = g.zeilenzahl ?? 3, u = k * n * .999, i = Math.floor(u), t = u - i, b = (g.breite ?? .3), h = g.hoehe ?? .14, w = sanft(t, 0, .8), rueck = sanft(t, .84, 1); return { r: { p: c.o(-b / 2 + b * (w * (1 - rueck)), h / 2 - h * (i + rueck) / n, .012 + .02 * Math.sin(rueck * 3.14)), q: richtung(c.r(-.25, .35, -1), c.r(-.35, -1, -.2)), h: H.zeigt, an: 'spitze' } }; }
    const p = c.griffAn(g), hoch = sanft(k, .22, .5), wieg = Math.sin(c.t * 1.4) * .004; c.blattLage = hoch; const ecke = s => ({ p: c.s(s * .070, -.115 + wieg, -.335), q: richtung(c.k(-.55 * s, .8, -.35), c.k(-.75 * s, -.1, -.65)), h: H.zange, an: 'zange' });
    return { r: k < .2 ? { ...p, h: c.mische(H.offen, p.h, sanft(k, .05, .18)) } : c.zwischen(p, ecke(1), hoch), l: hoch > .25 ? c.zwischen({ ...tasche(c), p: c.s(-.2, -.45, -.2) }, ecke(-1), sanft(hoch, .25, .95)) : null, ding: true };
  },
  /** Mit beiden Handflächen schieben. g.marke geht mit */
  schieben(k, c, g) { const ruck = .012 * Math.sin(k * c.dauer * 5), m = V(); if (g.marke?.isObject3D) { g.marke.updateWorldMatrix(true, false); m.setFromMatrixPosition(g.marke.matrixWorld); } else m.copy(c.o(0, 0, 0)); const eine = s => ({ p: m.clone().add(c.r((g.breite ?? .36) / 2 * s, ruck * s, .022)), q: richtung(c.r(.12 * -s, 1, -.12), c.r(0, .1, -1)), h: H.flach, an: 'ballen' }); return { r: eine(1), l: eine(-1) }; },
  /** Hand auflegen oder etwas davorhalten */
  halten(k, c, g) { if (c.ding) { const p = c.griffAn(g); return { r: { ...p, p: p.p.clone().add(c.r(0, .004 * Math.sin(c.t * 2), .06 - .05 * sanft(k, 0, .3))) }, ding: true }; } return { r: flach(c, 0, 0, .022, [.0, 1, -.1], [0, 0, -1]) }; },
  wischen(k, c, g) { const w = k * c.dauer * 5, b = (g.breite ?? .3) / 2; return { r: { ...flach(c, Math.sin(w) * b, .05 * Math.cos(w * .5), .022, [-.15 + .2 * Math.cos(w), 1, -.1], [0, 0, -1]) } }; },
  /** Mit dem Hammer schlagen */
  hammer(k, c, g) { const n = g.mal ?? Math.max(2, Math.round(c.dauer / .85)), u = k * n, t = u - Math.floor(u), aus = t < .55 ? sanft(t, 0, .55) : 1 - klemm((t - .55) / .16) ** 2, w = 1.15 * aus, stiel = .15; const dreh = c.r(0, Math.sin(w - .1), -Math.cos(w - .1)), p = c.o(.02, -.02 + .16 * aus, stiel * 1.1 + .06 + .05 * aus); return { r: { p, q: richtung(dreh.clone().multiplyScalar(-1).add(c.r(-1.2, 0, 0)), c.r(0, -1, -.1)), h: H.greif, an: 'griff' }, ding: true, dingY: dreh.negate() }; },
  /** Band um ein Rohr wickeln: links hält, rechts läuft */
  abdichten(k, c, g) { const w = k * c.dauer * 4.2, x = -.04 + .08 * k, R = g.radius ?? .065; return { r: { p: c.o(x, Math.cos(w) * R, Math.max(-.01, Math.sin(w) * R) + .03), q: richtung(c.r(-.35, -.5 * Math.cos(w), -.8), c.r(-.2, -Math.max(.2, Math.cos(w)), -.4)), h: H.umfasst, an: 'griff' }, l: { p: c.o(-.13, .03, .035), q: STANGE(-1, c.r(1, 0, 0), c.r(.1, .3, -1), c.r(1, 0, 0)), h: H.umfasst, an: 'griff' }, ding: true }; },
};
// Mehrteiliges: Öffnen, dann hineingreifen. teile: [[Anteil, Art, Eigenschaften], …]
const FOLGE = { oeffnen: g => g.teile || [[1, 'hebel', {}]], schublade: g => [[.4, 'hebel', { haltung: 'haken' }], [1, 'suchen', { liegt: true, ...g.innen }]], klappe: g => [[.42, 'hebel', {}], [1, 'suchen', { ...g.innen }]], kiste: g => [[.42, 'hebel', { haltung: 'haken' }], [1, 'suchen', { liegt: true, ...g.innen }]] };

// Töne: beim Erreichen von k. [k, Name] oder Abstand in Sekunden für Wiederholtes
const TOENE = {
  klick: q => { q.stoss(2600, 'bandpass', 3, .14, .03, .2); q.stoss(900, 'bandpass', 2, .10, .05, .3, .015); }, tick: q => q.stoss(3300 + Math.random() * 900, 'bandpass', 4, .05, .025, .15), schwer: q => { q.stoss(150, 'lowpass', 1.4, .55, .22, .5); q.stoss(1100, 'bandpass', 2, .16, .06, .5, .01); },
  gleiten: q => { q.stoss(620, 'bandpass', .8, .10, .38, .25); q.stoss(180, 'lowpass', 1, .12, .3, .3); }, rascheln: q => q.stoss(2100 + Math.random() * 1500, 'bandpass', .8, .055, .12 + Math.random() * .1, .08), papier: q => { q.stoss(4200, 'highpass', .5, .05, .16, .06); q.stoss(2600, 'bandpass', .7, .05, .1, .06, .09); }, greifen: q => q.stoss(420, 'bandpass', .9, .12, .07, .08),
  quietschen: q => { q.stoss(780 + Math.random() * 260, 'bandpass', 14, .22, .22, .7); q.stoss(160, 'lowpass', 1, .16, .2, .4); }, schlag: q => { q.stoss(210, 'lowpass', 1.2, .8, .16, .6); q.klang(1240, .05, .35, .8); q.stoss(2600, 'bandpass', 5, .2, .05, .7); }, einrasten: q => { q.stoss(320, 'bandpass', 1.5, .4, .09, .4); q.stoss(1900, 'bandpass', 3, .16, .04, .4, .05); }, schaben: q => q.stoss(260 + Math.random() * 120, 'bandpass', 1.2, .3, .35, .5),
};
const KLANG = { taste: { mal: 'klick', n: g => g.tasten?.length || 1, bei: .42 }, tippen: { takt: .16, mal: 'tick' }, schalter: { bei: [[.5, 'klick']] }, hebel: { bei: [[.04, 'greifen'], [.96, 'schwer']] }, rad: { takt: .55, mal: 'quietschen' }, kurbel: { takt: .5, mal: 'quietschen' }, drehen: { takt: .6, mal: 'quietschen' }, wenden: { takt: .5, mal: 'schaben' }, nehmen: { bei: [[.3, 'greifen']] }, einsetzen: { bei: [[.1, 'greifen'], [.66, 'einrasten']] }, suchen: { takt: .24, mal: 'rascheln' }, lesen: { bei: [[.2, 'papier'], [.45, 'papier']] }, schieben: { takt: .42, mal: 'schaben' }, halten: { bei: [[.25, 'klick']] }, wischen: { takt: .4, mal: 'rascheln' }, hammer: { mal: 'schlag', n: (g, c) => g.mal ?? Math.max(2, Math.round(c.dauer / .85)), bei: .71 }, abdichten: { takt: .3, mal: 'papier' } };

export async function einrichten(spiel) {
  const { ich, kamera } = spiel, hand = await haende(spiel), stoff = nahlicht(raumstoff(), 2), vorrat = new Map(), aufraeumen = []; let a = null, seit = 0, letzter = null, anmeldungen = [];
  hand.gruppe.traverse(o => { o.renderOrder = 1; });

  const holeDing = (name, g) => { const k = name === 'blatt' ? 'blatt' + (g.zeilen || []).join('|') : name; if (!vorrat.has(k)) { const o = name === 'blatt' ? blatt(g.zeilen) : baue(name, stoff); o.traverse(q => { q.userData.ohneSpiegel = true; q.frustumCulled = false; }); o.visible = false; spiel.szene.add(o); spiel.beleuchte(o, { hoehe: .06 }); vorrat.set(k, o); } return vorrat.get(k); };
  const stationsgriff = name => name && (spiel.raum.griffe?.[name]);
  function artVon(ziel, g) { return ziel.art || g.art || WORTE.find(([w]) => w.test(ziel.text || ''))?.[1] || 'taste'; }

  // ---------- Beginn ----------
  /** ziel: Griff aus ablauf.js { p, text, ort, art, dauer, gib } */
  function beginne(ziel) {
    const g = { ...stationsgriff(ziel.ort) }; g.winkel ??= g.richtung; const bes = g[ziel.rolle] || g[ziel.art]; if (bes && typeof bes === 'object') Object.assign(g, bes); let art = artVon(ziel, g); if (!ART[art] && !FOLGE[art]) art = 'taste';
    const auge = V(ich.x, ich.hoehe + 1.6, ich.z), p = g.ort ? V(...g.ort) : V(...ziel.p); let winkel = g.winkel ?? Math.atan2(auge.x - p.x, auge.z - p.z), neigung = g.neigung ?? 0;
    if (!g.ort && spiel.welt?.strahl) {                 // Niemand hat gesagt, wo genau: die nächste Fläche in dieser Richtung nehmen
      const r = p.clone().sub(auge), l = r.length(), t = l > .1 && spiel.welt.strahl(auge, r.divideScalar(l), l + .45);
      if (t && t.abstand > l - .7) { p.copy(t.punkt); if (t.normale.y > .75) neigung = Math.PI / 2.4; else if (Math.abs(t.normale.y) < .6 && t.normale.dot(r) < -.5) winkel = Math.atan2(t.normale.x, t.normale.z); }
    }
    const q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), winkel).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -neigung)); let teile = FOLGE[art]?.(g) || [[1, art, {}]]; if (g.teile) teile = g.teile;
    let von = 0; teile = teile.map(([bis, n, mehr = {}]) => { const t = { von, bis, art: n, g: { ...g, ...mehr } }; von = bis; return t; });
    if (a) loesen(); let name = null; for (const t of teile) name ||= t.g.ding !== undefined ? t.g.ding : t.art === 'lesen' ? (t.g.zeilen || ziel.gib !== undefined && !t.g.wand ? 'blatt' : null) : t.art === 'hammer' ? 'hammer' : t.art === 'abdichten' ? 'band' : /nehmen|einsetzen/.test(t.art) ? dingAus(ziel.text || '', ziel.gib) || 'dose' : null;
    let o = null; if (typeof name === 'string' && (DINGE.includes(name) || name === 'blatt')) o = holeDing(name, g); else if (name?.isObject3D) o = name; for (const t of teile) if (t.art === 'lesen') t.g.blatt = name === 'blatt';
    const s = a = { ziel, g, teile, p, q, winkel, neigung, ding: o, eigen: typeof name === 'string', nameDing: name, an: 0, t: 0, k: 0, klang: {}, neigungVorher: ich.neigung, blick: g.blick, dauer: ziel.dauer || 1, will: ich.will, stand: ich.neigung };
    if (o?.userData.blatt) { s.nameDing = 'blatt'; for (const t of teile) t.g.blatt = true; }
    if (o && !s.eigen && !g.liegt3) { o.updateWorldMatrix(true, false); s.rest = { p: V().setFromMatrixPosition(o.matrixWorld), q: new T.Quaternion().setFromRotationMatrix(o.matrixWorld) }; }
    hand.rechts.gruppe.visible = hand.links.gruppe.visible = false; ich.beschaeftigt = true; ich.loslassenNichts?.();
  }
  const kontext = s => {
    const q = s.q, k = kamera.quaternion, c = s.c ||= { dauer: s.dauer, neigung: s.neigung, z: n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, mische: hand.mischen,
      v: V(), o: (x, y, z) => V(x, y, z).add(c.v).applyQuaternion(q).add(s.p), r: (x, y, z) => V(x, y, z).applyQuaternion(q), s: (x, y, z) => V(x, y, z).applyQuaternion(kamera.quaternion).add(kamera.position), k: (x, y, z) => V(x, y, z).applyQuaternion(kamera.quaternion),
      zwischen: (m, n, w) => ({ p: m.p.clone().lerp(n.p, w), q: m.q.clone().slerp(n.q, w), h: hand.mischen(m.h, n.h, w), an: n.an === m.an ? n.an : w < .5 ? m.an : n.an, schulter: n.schulter ?? m.schulter }),
      /** Wie die Hand den Gegenstand fasst, wenn er an seinem Platz ist. g.fasst: { achse, finger, haltung, an } */
      griffAn: g => { const f = g.fasst || (s.nameDing === 'blatt' ? { finger: [-.35, .1, -1], flaeche: [-.3, -1, -.1], haltung: 'zange', an: 'zange' } : /schluessel|sicherung|kassette|probe/.test(s.nameDing) ? { finger: [-.1, -.25, -1], flaeche: [-.35, -1, .1], haltung: 'zange', an: 'zange' } : { achse: s.neigung > .8 ? [1, 0, 0] : [0, 1, 0], finger: [-.25, -.15, -1], haltung: 'umfasst', an: 'griff' }); const p = c.o(...(g.griffbei || [0, 0, 0])), qq = f.achse ? STANGE(1, c.r(...f.achse), c.r(...f.finger), c.r(1, 0, 0)) : richtung(c.r(...f.finger), c.r(...f.flaeche)); return { p, q: qq, h: H[f.haltung || 'umfasst'], an: f.an || 'griff' }; },
    }; c.t = s.t; c.ding = s.ding; return c;
  };
  /** Ruhelage des Gegenstands: liegt.p und liegt.q gelten in den Achsen des Griffs */
  const ruhe = s => { if (s.rest) return s.rest; const l = s.g.liegt3 || {}, n = s.nameDing, q = new T.Quaternion().setFromEuler(new T.Euler(...(l.dreh || (n === 'blatt' ? [0, 0, .06] : n === 'schluessel' || n === 'sicherung' ? [Math.PI / 2, 0, 0] : [0, 0, 0])))); return { p: kontext(s).o(...(l.ort || [0, 0, n === 'blatt' ? .004 : 0])), q: s.q.clone().multiply(q) }; };

  // ---------- Bild für Bild ----------
  const lage = (s, k, c) => {
    const i = Math.max(0, s.teile.findIndex(t => k <= t.bis)), t = s.teile[i], u = klemm((k - t.von) / (t.bis - t.von)), versatz = t => { c.v.set(...(t.g.versatz || [0, 0, 0])); }; versatz(t); const l = ART[t.art](u, c, t.g); c.mitte = c.o(0, 0, 0); if (!i) return l;
    const vor = s.teile[i - 1], w = sanft(u, 0, .28); if (w >= 1) return l; versatz(vor); const v = ART[vor.art](1, c, vor.g); c.mitte.lerpVectors(c.o(0, 0, 0), c.mitte.clone(), w); versatz(t); for (const e of ['r', 'l']) if (l[e]) l[e] = c.zwischen(v[e] || abseits(e === 'r' ? 1 : -1, c), l[e], w); else if (v[e]) l[e] = c.zwischen(v[e], abseits(e === 'r' ? 1 : -1, c), w); return l;
  };
  const abseits = (s, c) => ({ p: c.s(.22 * s, -.50, -.12), q: richtung(c.k(-.15 * s, .15, -1), c.k(-.5 * s, -1, 0)), h: H.locker, an: 'griff' });
  function stelle(h, seite, z, w, c) {
    if (!z || w < .015) { h.gruppe.visible = false; return; } const ruh = abseits(seite, c), offen = hand.mischen(H.offen, z.h, .35), l = c.zwischen({ ...ruh, an: z.an }, { ...z, h: w > .7 ? hand.mischen(offen, z.h, sanft(w, .7, 1)) : hand.mischen(H.locker, offen, w / .7) }, w);
    l.p.addScaledVector(c.r(0, .6, 1), .05 * Math.sin(w * Math.PI)); const an = h.punkt(z.an, z.h); an.x *= seite; h.stelle(l.h); h.setze(l.p.clone().sub(an.applyQuaternion(l.q)), l.q, c.s(.20 * seite, z.schulter ?? -.27, .06)); h.gruppe.visible = true; h.lage = l;
  }
  const relativ = (s, c, k0) => { if (s.rel) return s.rel; const u = s.g, p = c.griffAn(u), r = ruhe(s), inv = p.q.clone().invert(); return s.rel = { p: r.p.clone().sub(p.p).applyQuaternion(inv), q: inv.multiply(r.q) }; };
  function dingStellen(s, l, c, w) {
    const o = s.ding; if (!o) return; const n = s.nameDing, h = hand.rechts.lage, art = s.teile.find(t => s.k <= t.bis)?.art || 'halten', setze = (p, q) => { if (o.parent !== spiel.szene) { o.parent.updateWorldMatrix(true, false); const m = new T.Matrix4().compose(p, q, V(1, 1, 1)).premultiply(o.parent.matrixWorld.clone().invert()); m.decompose(o.position, o.quaternion, V()); } else { o.position.copy(p); o.quaternion.copy(q); } };
    let da = !!l.ding && w > .05 || n === 'blatt' && !!s.rest; const r = ruhe(s);
    if (art === 'lesen' && n === 'blatt') { const b = c.blattLage || 0, q = kamera.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-.12, 0, .02))), p = c.s(0, -.055, -.335); if (s.aus && s.rest) setze(r.p.clone().lerp(p, w), r.q.clone().slerp(q, w)); else if (s.aus) { p.lerp(c.s(.05, -.6, -.2), 1 - w); setze(p, q); } else setze(r.p.clone().lerp(p, b), r.q.clone().slerp(q, b)); da = true; }
    else if (art === 'nehmen' && s.k < .3 && !s.aus) { setze(r.p, r.q); da = true; }
    else if (art === 'einsetzen' && s.k >= .66) { setze(r.p, r.q); da = true; }
    else if (art === 'hammer') { const y = l.dingY, p = l.r.p.clone(); setze(h ? h.p : p, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), y).multiply(new T.Quaternion())); }
    else if (h) { if (art === 'abdichten') setze(h.p, h.q.clone()); else { const e = relativ(s, c); setze(e.p.clone().applyQuaternion(h.q).add(h.p), h.q.clone().multiply(e.q)); } }
    o.visible = da && (s.eigen || true);
  }
  function toene(s) {
    if (!spiel.laeuft) return; const t = s.teile.find(q => s.k <= q.bis) || s.teile.at(-1), e = t.g.klang || KLANG[t.art]; if (!e) return; const u = (s.k - t.von) / (t.bis - t.von), z = s.klang[t.von] ||= { u: 0, t: 0 };
    if (u > z.u) { const spiele = n => { try { TOENE[n]?.(spiel.klang); } catch (f) { console.warn('Ton', f); } }; if (e.takt) { if (s.t > z.t) { z.t = s.t + e.takt * (.75 + Math.random() * .5); spiele(e.mal); } } else if (e.n) { const n = e.n(t.g, { dauer: s.dauer }); if (Math.floor(u * n - e.bei) > Math.floor(z.u * n - e.bei)) spiele(e.mal); } else for (const [k, n] of e.bei) if (z.u < k && u >= k) spiele(n); }
    z.u = u;
  }
  function loesen() { if (!a) return; if (!a.fertig && a.k > 0) { a.k = 0; raumteil(a.ziel.ort, 0, a); } if (a.helm !== undefined) spiel.helm.intensity = a.helm; if (a.ding && a.eigen) a.ding.visible = a.bleibt || false; else if (a.ding && a.fertig && a.teile.some(t => t.art === 'nehmen')) a.ding.visible = false; else if (a.ding && a.rest) { const s = a; s.k = 0; const o = s.ding; o.parent.updateWorldMatrix(true, false); new T.Matrix4().compose(s.rest.p, s.rest.q, V(1, 1, 1)).premultiply(o.parent.matrixWorld.clone().invert()).decompose(o.position, o.quaternion, V()); o.visible = true; } else if (a.ding) a.ding.visible = false;
    hand.rechts.gruppe.visible = hand.links.gruppe.visible = false; hand.rechts.lage = null; a = null; ich.beschaeftigt = false; if (spiel.waffen) spiel.waffen.ablage = 0; }

  /** Anteil, um den der Raum hinter der gehaltenen Zeit zurückbleibt: erst muss die Hand ankommen */
  const nach = (k, dauer) => { const v = Math.min(HIN / dauer, .4); return klemm((k - v) / (1 - v)); };
  const aktion = spiel.aktion = {
    /** Von ablauf.js in jedem Bild, solange gehalten wird oder der Griff zurückgeht. Liefert den Fortschritt für den Raum */
    zeige(ziel, k, vorwaerts = true) {
      if (spiel.kameraFuehrung) return nach(k, ziel.dauer || 1); if (!a || a.ziel.ort !== ziel.ort || a.ziel.text !== ziel.text || a.fertig) { if (!vorwaerts) return nach(k, ziel.dauer || 1); beginne(ziel); }
      a.k = nach(k, a.dauer); a.vor = vorwaerts; a.aus = !vorwaerts; seit = 0; raumteil(a.ziel.ort, a.k, a); return a.k;
    },
    fertig(ziel) { if (!a || a.ziel.ort !== ziel.ort) return; a.k = 1; toene(a); raumteil(ziel.ort, 1, a); a.fertig = a.aus = true; const g = stationsgriff(ziel.ort); if (ziel.rolle === 'zu' && g) g.gefuellt?.(g.zahl = (g.zahl || 0) + 1); },
    weg: loesen, get laeuft() { return !!a; }, get zustand() { return a; },
    /** Wie lange dauert dieser Griff, wenn die Handlung nichts vorgibt? */
    dauer(ziel) { const g = stationsgriff(ziel.ort) || {}; return g[ziel.rolle]?.dauer || (!ziel.rolle || typeof g[ziel.rolle] !== 'object' ? g.dauer : 0) || DAUER[(g[ziel.rolle] || g).art || artVon(ziel, g)] || 1.4; },
    /** Zustand herstellen ohne Hände, beim Laden */
    stand(ort, k, { anzahl, rolle } = {}) { const g = stationsgriff(ort); if (anzahl && g) g.gefuellt?.(g.zahl = k ? anzahl : 0); else raumteil(ort, k, null, rolle); },
    haende: hand, holeDing,
  };
  function raumteil(ort, k, s, rolle) { let g = stationsgriff(ort); if (g && s) g = s.g; else if (typeof g?.[rolle] === 'object') g = g[rolle]; if (!g?.stelle) return; const f = g.teile?.[0]?.[0] ?? (/^(schublade|kiste|klappe)$/.test(s ? artVon(s.ziel, g) : g.art) ? FOLGE[g.art]?.(g)[0][0] ?? 1 : 1); try { g.stelle(klemm(k / f), k); } catch (x) { console.warn('Griff', ort, x); } }

  spiel.an('takt', dt => {
    if (!a) return; const s = a; seit += dt; s.t += dt;
    if (spiel.kameraFuehrung || !spiel.laeuft && !spiel.standbildAktion || spiel.leben?.tot) { loesen(); return; } if (seit > .12) s.aus = true;
    s.an = klemm(s.an + (s.aus ? -dt / ZURUECK : dt / HIN)); if (s.aus && s.an <= 0) { loesen(); return; }
    const w = sanft(s.an), c = kontext(s); if (s.aus && !s.fertig || s.an < .45 && s.aus) ich.beschaeftigt = false; else if (!s.aus) ich.beschaeftigt = true; if (spiel.waffen) spiel.waffen.ablage = klemm(s.an * 1.9);
    // Herantreten: so nah, dass der Arm reicht. Wände und Möbel halten den Spieler wie beim Gehen auf
    const vorn = V(Math.sin(s.winkel), 0, Math.cos(s.winkel)), abstand = s.g.abstand ?? .52, zx = s.p.x + vorn.x * (abstand + .1), zz = s.p.z + vorn.z * (abstand + .1), dx = zx - ich.x, dz = zz - ich.z, dl = Math.hypot(dx, dz); if (!s.aus && dl > .05) { const t = Math.min(dl, dt * 2.6) / dl; ich.x += dx * t; ich.z += dz * t; }
    if (s.g.folgt && s.g.marke) { s.g.marke.updateWorldMatrix(true, false); s.p.setFromMatrixPosition(s.g.marke.matrixWorld); }
    // Kopf vorbeugen
    const kam = kamera.position, soll = s.p.clone().addScaledVector(vorn, abstand); soll.y = klemm(s.p.y + (s.g.hoeher ?? (s.neigung > .8 ? .5 : .24)), ich.hoehe + .62, ich.hoehe + 1.72); if (s.g.seitlich) soll.add(c.r(s.g.seitlich, 0, 0));
    const lehn = soll.sub(kam); let l = lehn.length(); if (l > .02) { lehn.divideScalar(l); l = Math.min(l, .95); const t = spiel.welt?.strahl?.(kam, lehn, l + .2); if (t) l = Math.max(0, Math.min(l, t.abstand - .2)); (s.lehnt ||= { l }).l += (l - s.lehnt.l) * (1 - Math.exp(-dt * 10)); kam.addScaledVector(lehn, Math.min(l, s.lehnt.l) * w); }
    // Blick zum Griff, beim Lesen auf das Blatt. Danach wieder dorthin, wo man vorher hinsah
    const lies = s.teile.find(t => s.k <= t.bis)?.art === 'lesen' && s.nameDing === 'blatt' && s.k > .22, ziel = lies ? kam.clone().addScaledVector(vorn, -1).add(V(0, -.12, 0)) : s.blick ? c.o(...s.blick) : (s.mitte ||= s.p.clone()).lerp(c.mitte || s.p, 1 - Math.exp(-dt * 6)).clone(), b = ziel.sub(kam), gier = Math.atan2(-b.x, -b.z), nick = klemm(Math.atan2(b.y + (lies ? 0 : .05), Math.hypot(b.x, b.z)), -1.25, 1), z = 1 - Math.exp(-dt * 8);
    if (!s.aus) { ich.drehung += Math.atan2(Math.sin(gier - ich.drehung), Math.cos(gier - ich.drehung)) * z; ich.neigung += (nick - ich.neigung) * z; } else ich.neigung += (s.neigungVorher - ich.neigung) * (1 - Math.exp(-dt * 5));
    kamera.rotation.set(ich.neigung, ich.drehung, kamera.rotation.z); kamera.updateMatrixWorld(); spiel.helm.intensity = (s.helm ??= spiel.helm.intensity) * (1 - .52 * w); spiel.helm.position.copy(kam); spiel.helm.position.y += .12; spiel.helm.target.position.copy(kam).add(V(0, 0, -5).applyQuaternion(kamera.quaternion)); spiel.helm.target.updateMatrixWorld();
    const h = lage(s, s.k, c); hand.gruppe.updateMatrixWorld(); stelle(hand.rechts, 1, h.r, w, c); stelle(hand.links, -1, h.l, w, c); dingStellen(s, h, c, w); if (!s.aus) toene(s);
  });

  // ---------- Räume ----------
  spiel.an('raum', r => {
    loesen(); for (const f of anmeldungen) f(); anmeldungen = []; r.griffe ||= {}; const bau = STATION[r.name], fertig = () => anmeldungen.push(...r.moebelAus || []); if (!bau) return fertig();
    const schon = new WeakSet(), licht = o => { if (!schon.has(o)) { schon.add(o); anmeldungen.push(spiel.beleuchte(o, { hoehe: .1 })); } return o; };
    try { bau(r, { spiel, stoff, licht, ding: n => licht(n === 'blatt' ? blatt() : baue(n, stoff)), blatt: z => licht(blatt(z)) }); r.gruppe.updateMatrixWorld(true); } catch (f) { console.error('Griffe', r.name, f); } fertig();
  });
  hand.gruppe.traverse(o => { if (o.isMesh) o.visible = true; }); const vis = [hand.rechts.gruppe, hand.links.gruppe]; vis.forEach(o => { o.visible = true; }); spiel.renderer.compile(spiel.szene, kamera); vis.forEach(o => { o.visible = false; });
}
