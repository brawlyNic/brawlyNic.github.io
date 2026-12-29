// Welche Handbewegung zu welcher Stelle der Raumstation gehört, und was sich dabei bewegt. Räume des Planeten legen raum.griffe selbst an.
// Feste Einrichtung wird mit schneiden() aus dem gebackenen Raum gelöst, das Licht bleibt dabei erhalten. Maße der Möbel: werkzeug/raumstation/bauteile.py
import * as T from './three.min.js';
import { Bau } from './film/bau.js';
import { gelenk, schneiden, innenraum } from './raumteile.js';
import { aufstellen } from './moebel.js';

const W = Math.PI / 2, weich = k => k * k * (3 - 2 * k), { cos, sin } = Math;
/** Wandfeld: Mitte am Boden, winkel = Richtung aus der Wand heraus. at(x nach rechts, y hoch, z aus der Wand) */
const feld = (x, z, winkel, y0 = 0) => ({ winkel, x, z, at: (a, b, c = 0) => [x + a * cos(winkel) + c * sin(winkel), y0 + b, z - a * sin(winkel) + c * cos(winkel)] });
const marke = (eltern, x, y, z, achse) => { const m = new T.Object3D(); m.position.set(x, y, z); m.userData.achse = new T.Vector3(...achse); eltern.add(m); return m; };
const hinein = (raum, o, ort, winkel = 0, neigung = 0, dreh) => { o.position.set(...ort); o.rotation.set(-neigung, winkel, 0, 'YXZ'); if (dreh) o.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(...dreh))); raum.gruppe.add(o); return o; };

/** Tür eines Spinds (bauteile.py feld_spinde), x: Mitte des Schranks im Feld */
function spindtuer(raum, z, F, x, inhalt) {
  const g = gelenk(raum, F.at(x - .3, 1.62, .335), F.winkel), ort = F.at(x, 1.62, 0), w = F.winkel;
  schneiden(raum, [{ ort, winkel: w, von: [-.316, -1.075, .322], bis: [.316, 1.075, .43], ziel: g }]);
  const i = z.licht(innenraum(z.stoff, .6, 2.08, .24, { f: '#4b5459' })); hinein(raum, i, F.at(x, 1.62, .322), w); const brett = z.licht(innenraumbrett(z, .58, .22)); hinein(raum, brett, F.at(x, 1.40, .205), w);
  for (const [n, a, b, c, d] of inhalt) hinein(raum, z.ding(n), F.at(x + a, 1.407 + b, .205 + c), w, 0, d);
  return { art: 'klappe', ort: F.at(x + .22, 1.64, .40), winkel: w, abstand: .74, seitlich: .10, marke: g.marke(.52, .02, .072, [0, 1, 0]), stelle: k => { g.dreh.rotation.y = -2.5 * weich(k); }, innen: { versatz: [-.22, -.12, -.17], breite: .36, tief: 0 } };
}
const innenraumbrett = (z, b, t) => { const a = new Bau(); a.stil({ f: '#59646a', tafel: 0, rau: .5, met: .4 }); a.kasten(0, 0, 0, b, .014, t, .002); return a.netz(z.stoff); };

/** Deckel einer Frachtkiste (bauteile.py kiste). ort: Mitte am Boden der Kiste, w: Drehung */
function kistendeckel(raum, z, ort, w, b, h, t, inhalt) {
  const F = feld(ort[0], ort[2], w, ort[1]), g = gelenk(raum, F.at(0, h * .97, -t * .47), w), oben = h * .975;
  schneiden(raum, [{ ort: F.at(0, 0, 0), winkel: w, von: [-b * .487, oben - .012, -t * .482], bis: [b * .487, h + .004, t * .482], ziel: g }]);
  const i = z.licht(innenraum(z.stoff, b * .93, t * .92, h * .55, { f: '#454d52', boden: '#2e3438' })); hinein(raum, i, F.at(0, h * .955, 0), w, W);
  const a = new Bau(); a.stil({ f: '#59646a', tafel: 0, rau: .55, met: .3 }); a.kasten(0, -.012, t * .47, b * .92, .016, t * .9, .003); a.stil({ f: '#1c2023', tafel: 0, rau: .5, met: .4 }); a.leitung([[-.06, .02, t * .75], [-.055, .05, t * .75], [.055, .05, t * .75], [.06, .02, t * .75]], .007, 8); const u = z.licht(a.netz(z.stoff)); g.dreh.add(u);
  for (const [n, x, y, q, d] of inhalt) hinein(raum, z.ding(n), F.at(x, h * .42 + y, q), w, 0, d);
  return { art: 'kiste', ort: F.at(0, h + .03, t * .28), winkel: w, abstand: t * .22 + .42, hoeher: .55, marke: g.marke(0, .055, t * .75), stelle: k => { g.dreh.rotation.x = -1.85 * weich(k); }, innen: { versatz: [0, -h * .30, -t * .16], breite: b * .55, tief: 0 } };
}
const FUND = [['munition', -.16, .03, .03], ['stoff', .15, .05, -.02], ['dose', 0, .05, .08]];
/** Tastenfeld: nur Hände, nichts bewegt sich außer den Fingern. An schrägen Pulten ist neigung die Lage der Platte */
const tasten = (ort, winkel, neigung, mehr) => ({ art: 'tippen', ort, winkel, neigung, abstand: .44, hoeher: .5, breite: .5, hoehe: .16, ...mehr });

export const STATION = {
  deck(r, z) {
    const G = r.griffe, server = feld(-5.5, 4.5, W), spinde = feld(-5.5, 7.5, W), konsole = feld(-5.5, 1.5, W), tanks = feld(5.5, -1.5, -W), kisten = feld(5.5, 7.5, -W), ost = feld(1.98, -6.98, -24 / 57.2958, .45), mitte = feld(0, -7.35, 0, .45);
    const kasten = (name, F, x, y, t, sicherung) => aufstellen(z.spiel, r, 'schaltkasten', { name, ort: F.at(x, y, t), winkel: F.winkel, stoff: z.stoff, sicherung });
    const s = kasten('sicherung', server, -1.0, 1.06, .28, true).griff, h = kasten(null, server, -.72, 1.06, .28).griff; h.stelle(0);
    // Im letzten Kapitel legt man daneben die Notschaltung um
    s.not = { ...h, ding: null, rein: null }; kasten('server', server, .72, 1.3, .28); kasten('tanks', tanks, 0, 1.42, .60);
    G.spinde = spindtuer(r, z, spinde, -.32, FUND);
    G.kiste = kistendeckel(r, z, kisten.at(-.5, .72, .66), kisten.winkel - 11 / 57.2958, 1.05 * .92, .7 * .92, .7 * .92, FUND); G.kiste.innen.versatz[1] = -.07; G.kiste.innen.schulter = -.06;
    G.logbuch = tasten(konsole.at(.76, 1.13, .36), konsole.winkel, 1.117); G.pult = tasten(mitte.at(.52, .895, .20), 0, 1.318); G.kurs = tasten(ost.at(-.5, .895, .20), ost.winkel, 1.318, { breite: .55 });
    G.quartiertuer = { art: 'halten', ort: [5.18, 1.42, 5.35], winkel: -W };
    G.schleuse2 = { art: 'lesen', breite: .5, hoehe: .2 };
  },

  gang(r, z) {
    const G = r.griffe, spinde = feld(1.6, 13.7, -W), tisch = feld(2.35, -10.6, 0), brandt = feld(-2.95, 2.05, 0), wilk = feld(-1.6, 13.7, W), aushang = feld(6.8, 11.1, -W);
    G.spind = spindtuer(r, z, spinde, -.96, FUND);
    for (const n of [1, 2, 3]) G['schott' + n] = rad(r, `schott${n}_rad`, .17, 12, .09);
    G.schott3.seitlich = -.16;
    // Unter Lenas Tisch steht ein Rollcontainer, auf Wilks Kiste eine zweite mit losem Deckel
    aufstellen(z.spiel, r, 'schubladen', { name: 'kabine_brandt', ort: brandt.at(.22, 0, .02), winkel: 0, sperrt: false, stoff: z.stoff, b: .5, t: .52, hoehe: .70, zahl: 3, inhalt: [['stoff', -.10, .06, -.05], ['munition', .11, .03, .08], ['dose', .06, .035, -.12, [0, 0, W]]] });
    const k = wilk.at(-.88, .55, -1.1); r.punkte.kabine_wilk = [k[0] - .1, .95, k[2] - .45]; G.kabine_wilk = kistendeckel(r, z, k, W + 84 / 57.2958, .6, .4, .42, FUND);
    const rek = gelenk(r, tisch.at(.05, .80, .36), -14 / 57.2958), o = rek.gruppe; schneiden(r, [{ ort: tisch.at(.05, .80, .36), winkel: -14 / 57.2958, von: [-.14, -.034, -.09], bis: [.14, .07, .09], ziel: rek }]);
    G.rekorder = { art: 'nehmen', ding: o, ort: tisch.at(.05, .80, .36), winkel: -14 / 57.2958, griffbei: [.09, .0, .05], fasst: { achse: [1, 0, -.3], finger: [-.2, -.55, -1], haltung: 'umfasst', an: 'griff' }, abstand: .5, stelle: k => { o.visible = k < 1; } };
    G.sprachschloss = { art: 'halten', ding: o, ort: [5.17, 1.33, -13.94], winkel: 0, liegt3: { ort: [0, 0, .06], dreh: [1.2, 0, 0] }, griffbei: [.09, -.03, .06], fasst: { achse: [1, .4, 0], finger: [-.2, .3, -1], haltung: 'umfasst', an: 'griff' }, abstand: .52 };
    G.messe = zettel(r, z, aushang.at(-.05, 1.80, .13), -W, 0, -.05, 1); G.waschraum = { art: 'wischen', ort: [9.25, 1.52, -3.705], winkel: 0, breite: .42, abstand: .62, hoeher: .12 };
  },

  fracht(r, z) {
    const G = r.griffe, S = z.spiel, pult = feld(4.45, -8.6, -28 / 57.2958), P = 64.5 / 57.2958;
    G.frachtbuch = { art: 'lesen', wand: true, ort: feld(9, 12, -W).at(-.62, 2.14, .10), winkel: -W, breite: .8, hoehe: .28, abstand: .55, hoeher: -.25 };
    // Verriegelung: Stange samt Hebel am rechten Türblatt, dreht sich um sich selbst
    for (const [n, x, q, w] of [[1, -5.1, .6, 1], [2, 7, -7.1, 0], [3, -1.9, -3.4, 88]]) {
      const C = feld(x, q, w / 57.2958), a = .06 + .53 - .22, t = 2.84 + .075, g = gelenk(r, C.at(a, 1.02, t), C.winkel); schneiden(r, [{ ort: C.at(a, 1.02, t), winkel: C.winkel, von: [-.035, -.85, -.022], bis: [.215, 1.32, .06], stoffe: ['metall'], ziel: g }]);
      G['container' + n] = { art: 'hebel', ort: C.at(a + .14, 1.02, t + .03), winkel: C.winkel, marke: g.marke(.15, 0, .012), abstand: .52, dauer: 1.6, stelle: k => { g.dreh.rotation.y = -1.9 * weich(k); } };
    }
    // Energiezellen stehen auf Transportkisten, neben dem Kranpult ist der Halter dafür
    for (const [n, x, y, q, w, b] of [[1, -7.0, 0, 9.4, W, .62], [2, 7.4, 0, 1.2, -W, .62], [3, 4.86, .13, -.95, W, .5]]) {
      const m = aufstellen(S, r, 'truhe', { ort: [x - Math.sin(w) * .2, y, q], winkel: w, stoff: z.stoff, b, t: .4, hoehe: y ? .36 : .46 }), h = m.masse[2], o = z.licht(z.ding('zelle')); hinein(r, o, [x, y + h + .14, q], w);
      G['zelle' + n] = { art: 'nehmen', ding: o, ort: [x, y + h + .14, q], winkel: w, abstand: .5, hoeher: .45, stelle: k => { o.visible = k < 1; } };
    }
    const H = feld(...(([a, , c]) => [a, c])(pult.at(-1.02, 0, .02)), pult.winkel), halter = new Bau(); halter.stil({ f: '#23292d', tafel: 0, rau: .55, met: .3 }); halter.kasten(0, .37, 0, .62, .74, .30, .02); halter.stil({ f: '#b8862a', tafel: 0, rau: .5, met: .1 }); halter.kasten(0, .70, .152, .56, .05, .006, .002); halter.stil({ f: '#8d9290', tafel: 0, rau: .3, met: .9 });
    for (const x of [-.19, 0, .19]) halter.bei(x, .74, 0, 0, 0, 0, b => b.dreh([[.062, 0], [.062, .035], [.046, .035], [.046, .004]], 26)); hinein(r, z.licht(halter.netz(z.stoff)), H.at(0, 0, 0), H.winkel); r.kollision.push([H.x, H.z, .31, .15, H.winkel]);
    const zellen = [-.19, 0, .19].map(x => { const o = z.licht(z.ding('zelle')); o.visible = false; return hinein(r, o, H.at(x, .885, 0), H.winkel); });
    const st = [-1, 1].map(s => { const x = .31 + .11 * s, g = gelenk(r, pult.at(x, 1.02 + .02 * Math.sin(P), .11 + .02 * Math.cos(P)), pult.winkel, P); schneiden(r, [{ ort: pult.at(x, 1.02, .11), winkel: pult.winkel, neigung: P, von: [-.075, -.075, .006], bis: [.075, .075, .27], ziel: g }]); return g; });
    G.kran = { art: 'hebel', ort: pult.at(.31, 1.16, .20), winkel: pult.winkel, neigung: .5, marke: st[1].marke(0, 0, .19, [0, 0, 1]), marke2: st[0].marke(0, 0, .19, [0, 0, 1]), finger: [0, -.1, -1], abstand: .46, hoeher: .5, dauer: 3, klang: { takt: .5, mal: 'schwer' }, stelle: k => { const w = Math.min(1, k * 8, (1 - k) * 8); st[0].dreh.rotation.x = .32 * Math.sin(k * 9) * w; st[1].dreh.rotation.set(-.3 * Math.sin(k * 13) * w, .25 * Math.sin(k * 7) * w, 0); },
      gefuellt: n => zellen.forEach((o, i) => { o.visible = i < n; }), get zu() { return { art: 'einsetzen', ding: 'zelle', ort: H.at([-.19, 0, .19][Math.min(2, G.kran.zahl || 0)], .885, 0), winkel: H.winkel, neigung: 0, rein: [0, .2, 0], abstand: .46, hoeher: .62, dauer: 1.6, stelle: null, marke: null, marke2: null, klang: null }; } };
    aufstellen(S, r, 'truhe', { name: 'container', ort: [6.16, .13, .25], winkel: -W - 14 / 57.2958, stoff: z.stoff, b: .7, t: .42, hoehe: .42 });
    aufstellen(S, r, 'truhe', { name: 'granaten', ort: [-7.86, 0, -4.4], winkel: W, stoff: z.stoff, b: .78, t: .46, hoehe: .5, inhalt: [['stoff', -.12, .06, .02], ['stoff', .14, .06, .0, [0, 1.2, 0]], ['munition', -.2, .17, .04], ['munition', -.07, .16, .05, [0, .3, 0]], ['dose', .06, .18, .06], ['dose', .15, .18, .05], ['dose', .24, .18, .06]] });
    const T = feld(10.7, 10.6, Math.PI), brett = gelenk(r, T.at(.55, .80, .34), Math.PI - 20 / 57.2958, W); schneiden(r, [{ ort: T.at(.55, .80, .34), winkel: Math.PI - 20 / 57.2958, neigung: W, von: [-.125, -.165, -.025], bis: [.125, .165, .02], ziel: brett }]); const seite = z.blatt([], { b: .2, h: .27, saat: 9 }); seite.position.set(0, -.01, .012); brett.dreh.add(seite); brett.gruppe.userData.blatt = true;
    G.buero = { art: 'lesen', ding: brett.gruppe, ort: T.at(.55, .80, .34), winkel: Math.PI - 20 / 57.2958, neigung: W, griffbei: [.09, -.1, 0], abstand: .5 };
  },

  garten(r, z) {
    const G = r.griffe, S = z.spiel, laut = feld(-11, 3, W), pumpe = feld(-12.35, -10.5, Math.PI), kuehl = feld(11, 9, -W);
    for (const n of [1, 2, 3]) G['ventil' + n] = rad(r, 'ventil' + n, .24, 9, 0);
    for (const [n, x, y, q] of [[1, 3.55, 1.75, 2], [2, -3.3, 1.55, 2.5], [3, -3.6, 1.9, -1.9], [4, 2.4, 1.6, -3.7]]) {
      // Der Helm hängt schräg unter dem Ast: beim Drehen gleicht die Verschiebung aus, dass der Drehpunkt woanders liegt
      const d = r.beweglich['helm' + n].userData.dreh, o = d.parent.position, a = x - o.x, b = q - o.z;
      G['helm' + n] = { art: 'wenden', ort: [x, y, q], radius: .17, mal: 4, abstand: .55, hoeher: .02, dauer: 2.2, stelle: k => { const w = k * Math.PI; d.position.set(a - a * cos(w) - b * sin(w), 0, b + a * sin(w) - b * cos(w)); } };
    }
    G.lautsprecher = { art: 'oeffnen', ding: 'kassette', ort: laut.at(0, 1.6, .285), winkel: W, abstand: .5, teile: [[.68, 'einsetzen', { rein: [0, 0, .14] }], [1, 'taste', { versatz: [-.18, -.27, 0] }]], liegt3: { ort: [0, 0, .004], dreh: [0, 0, 0] }, stelle() {} };
    for (const [n, x, q, w] of [[1, 5, 6.6, 180], [2, -3.85, -3.2, 90], [3, 3.85, -4.6, -90]]) G['nest' + n] = { art: 'drehen', ort: feld(x, q, w / 57.2958).at(.75, 1.02, .75), haltung: 'greif', abstand: .5, hoeher: .5 };
    G.pumpenhaus = { art: 'taste', ort: pumpe.at(-.07, 1.34, .225), winkel: Math.PI, tasten: [[-.14, 0], [.14, 0]], abstand: .5 };
    // Kühlfach: die linke Glastür (vom Spieler aus rechts) geht auf, dahinter ist ein echtes Fach
    const g = gelenk(r, kuehl.at(1.16, 1.45, .59), -W); schneiden(r, [{ ort: kuehl.at(.62, 1.45, 0), winkel: -W, von: [-.56, -.98, .565], bis: [.56, .98, .76], ziel: g }, { ort: kuehl.at(.62, 1.5, .64), winkel: -W, von: [-.54, -.28, -.04], bis: [-.44, .28, .04], ziel: g }]);
    schneiden(r, [{ ort: kuehl.at(0, 1.35, 0), winkel: -W, von: [-1.27, -1.33, .54], bis: [1.27, 1.33, .585], stoffe: ['metall', 'lack'] }]); const wand = new Bau(); wand.stil({ f: '#8d938f', tafel: 0, rau: .55, met: .15 }); for (const [x, y, b, h] of [[-.59, 1.35, 1.32, 2.6], [.65, .26, 1.18, .42], [.65, 2.53, 1.18, .24], [1.21, 1.45, .08, 1.94]]) wand.kasten(x, y, .565, b, h, .03, .002);
    hinein(r, z.licht(wand.netz(z.stoff)), kuehl.at(0, 0, 0), -W); hinein(r, z.licht(innenraum(z.stoff, 1.08, 1.92, .42, { f: '#9aa39f' })), kuehl.at(.62, 1.45, .575), -W);
    const boeden = new Bau(); boeden.stil({ f: '#6d757a', tafel: 0, rau: .4, met: .7 }); for (const y of [.95, 1.27, 1.62, 1.97]) { boeden.kasten(.62, y, .37, 1.06, .014, .36, .001); } boeden.stil({ f: '#9fe8ff', em: 2.2, tafel: 0 }); for (const y of [.95, 1.27, 1.62, 1.97]) boeden.kasten(.62, y, .552, 1.04, .010, .004, .001); hinein(r, z.licht(boeden.netz(z.stoff)), kuehl.at(0, 0, 0), -W);
    for (const [n, x, y, c] of [['probe', .28, 1.335, .42], ['probe', .36, 1.335, .38], ['probe', .45, 1.335, .43], ['munition', .66, 1.31, .42], ['dose', .86, 1.325, .40], ['probe', .30, 1.685, .38], ['probe', .55, 1.685, .42], ['probe', .92, 1.685, .36], ['probe', .4, 1.015, .4], ['probe', .8, 1.015, .42]]) hinein(r, z.ding(n), kuehl.at(x, y, c), -W);
    G.proben = { art: 'klappe', ort: kuehl.at(.11, 1.5, .67), winkel: -W, marke: g.marke(-1.05, .05, .065, [0, 1, 0]), abstand: .62, stelle: k => { g.dreh.rotation.y = 1.7 * weich(k); }, innen: { versatz: [.42, -.14, -.22], breite: .5, tief: 0 } };
    G.beet = { art: 'suchen', ort: [0, .60, 2.62], winkel: 0, neigung: 1.3, liegt: true, breite: .5, tief: 0, abstand: .55, hoeher: .85 };
  },

  labor(r, z) {
    const G = r.griffe, gen = feld(3.42, 6.5, Math.PI), an = feld(2.5, -3.3, 0), kalt = feld(9.1, 1.3, -W), funk = feld(-7.225, -6.5, 0);
    const knopf = gelenk(r, gen.at(.53, 1.02, .905), Math.PI); schneiden(r, [{ ort: gen.at(.53, 1.02, .91), winkel: Math.PI, von: [-.055, -.055, -.025], bis: [.055, .055, .03], ziel: knopf }]);
    G.generator = { art: 'drehen', ort: gen.at(.53, 1.02, .93), winkel: Math.PI, mal: 3, abstand: .48, hoeher: .42, stelle: (k, g) => { knopf.dreh.rotation.z = -.5 * Math.max(0, Math.sin(g * 18.8)) * (g < 1 ? 1 : 0) - (g >= 1 ? .8 : 0); } };
    const kalt2 = feld(7.15, 3.9, Math.PI); for (const [n, ort, w] of [[1, [.1, 1.19, .74], 0], [2, kalt2.at(-.2, 1.175, .36), Math.PI], [3, [4.72, .945, -2.6], -W]]) { const o = z.licht(z.ding('probe')); hinein(r, o, ort, w); G['probe' + n] = { art: 'nehmen', ding: o, ort, winkel: w, abstand: .5, hoeher: .36, griffbei: [0, .045, 0], fasst: GLAS, stelle: k => { o.visible = k < 1; } }; }
    const gestell = [0, 1, 2].map(k => { const o = z.licht(z.ding('probe')); o.visible = false; return hinein(r, o, an.at(-.16 + k * .065, 1.0, .33), 0); });
    G.analyse = { art: 'tippen', ort: an.at(.5, .985, .24), winkel: 0, neigung: 1.2, gefuellt: n => gestell.forEach((o, i) => { o.visible = i < n; }), zu: { art: 'einsetzen', ding: 'probe', ort: an.at(-.5, 1.12, .31), neigung: 0, rein: [0, 0, .16], liegt3: { dreh: [W, 0, 0] }, griffbei: [0, 0, .045], fasst: GLAS, abstand: .5 } };
    // Das große Fach rechts unten war zu, bis man es aufzieht
    const fach = gelenk(r, kalt.at(1.01, .55, .1), -W); schneiden(r, [{ ort: kalt.at(1.01, .55, 0), winkel: -W, von: [-.43, -.36, .098], bis: [.43, .36, .97], ziel: fach }]);
    G.kuehlraum = { art: 'hebel', ort: kalt.at(1.01, .69, .22), winkel: -W, marke: fach.marke(0, .14, .80), folgt: true, haltung: 'haken', abstand: .6, hoeher: .55, dauer: 2, klang: { bei: [[.04, 'greifen'], [.2, 'gleiten'], [.55, 'gleiten'], [.95, 'schwer']] }, stelle: k => { fach.dreh.position.z = -.72 * (1 - weich(k)); } }; G.kuehlraum.stelle(0);
    const drei = { art: 'taste', tasten: [[-.16, 0], [.02, .03], [.16, -.01]], abstand: .55, hoeher: .2 }; G.akte1 = { ...drei, ort: [-3.4, 1.56, -6.35], winkel: 0 }; G.akte2 = { ...drei, ort: [-5.08, 1.72, 2.6], winkel: W }; G.akte3 = { ...drei, ort: funk.at(-.62, 1.02, .35), winkel: 0, hoeher: .4 };
    G.bett = zettel(r, z, [-4.15, .672, .1], W, W, .15, 2); G.schleuse = { art: 'hebel', ...am(r, 'hebel', [0, .34, .21]), abstand: .5, folgt: true };
  },

  schacht(r, z) {
    const G = r.griffe; G.lager = { art: 'lesen', wand: true, ort: [-6.60, 1.30, -.95], winkel: W, breite: .9, hoehe: .36, zeilenzahl: 3, abstand: .62, hoeher: .1 };
    for (const n of [1, 2, 3]) G['klappe' + n] = { art: 'hebel', ...am(r, 'klappe' + n, [.12, 1.10, .11]), marke2: am(r, 'klappe' + n, [-.12, 1.10, .11]).marke, haltung: 'haken', finger: [0, .5, -1], abstand: .5, hoeher: .3, folgt: true };
    // Erst den Schraubenschlüssel ins Rad stecken, dann den ganzen Einsatz aufdrücken
    for (const n of [1, 2]) { const e = am(r, 'luefter' + n, [1.25, .05, .09]); G['luefter' + n] = { ...e, art: 'oeffnen', ding: 'schrauber', abstand: .52, liegt3: { dreh: [.5, 0, -.5] }, teile: [[.6, 'einsetzen', { rein: [0, 0, .16] }], [1, 'schieben', { breite: .3 }]], dauer: 3.2 }; }
    G.nische2 = { art: 'suchen', ort: feld(-.45, -4.85, 74 / 57.2958).at(0, .36, .02), winkel: 74 / 57.2958, neigung: W, liegt: true, breite: .34, tief: .02, abstand: .45, hoeher: .7 };
  },

  zentrale(r, z) {
    const G = r.griffe, B = r.beweglich; G.kartentisch = tasten([.565, .965, -1.32], Math.PI / 6, 1.35, { breite: .26, hoehe: .09 }); G.stuhl = { art: 'halten', ort: [0, 1.32, 1.06], winkel: Math.PI, abstand: .5, hoeher: .12 };
    for (const [n, w] of [[1, 0], [2, -W]]) { const e = am(r, 'fund' + n, [0, 0, .0]); G['schluessel' + n] = { art: 'nehmen', ding: B['fund' + n], ort: e.ort, winkel: w, abstand: n > 1 ? .72 : .48, hoeher: .3, fasst: GLAS }; }
    const l = am(r, 'schluessel_l', [0, 0, .035]), q = am(r, 'schluessel_r', [0, 0, .035]);
    G.schluesselpult = { art: 'drehen', ort: [0, 1.05, 4.92], winkel: Math.PI, marke: B.schluessel_l.userData.dreh.getWorldPosition(new T.Vector3()).x < 0 ? l.marke : q.marke, abstand: .42, hoeher: .5, mal: .6, dauer: 1.6, get zu() { const s = B.schluessel_l.visible ? q : l; return { art: 'einsetzen', ding: 'schluessel', ort: s.ort, winkel: Math.PI, rein: [0, 0, .1], abstand: .5, hoeher: .45, marke: null, marke2: null }; } }; G.schluesselpult.marke2 = G.schluesselpult.marke === l.marke ? q.marke : l.marke;
    r.punkte.barrikade = [5.3, 1, -4.15]; G.barrikade = { art: 'schieben', folgt: true, ...am(r, 'barrikade', [5.72, 1.2, -3.78], Math.PI), abstand: .55, breite: .34, dauer: 3 };
    const schieb = r.barrikade; r.barrikade = k => { schieb(k); r.kasten.barrikade[6] = k < .12; };      // sonst steht der Spieler vor dem leeren Platz an
    G.tresor = zettel(r, z, feld(2.6, 7.8, Math.PI).at(-.78, 1.13, -2.13), Math.PI, 0, .03, 3);
  },

  reaktor(r, z) {
    const G = r.griffe, S = r.beweglich, pult = feld(0, 3.75, 0), P = 74 / 57.2958, bank = feld(-10.4, 3.9, W), X = [-.42, 0, .42];
    for (const n of [1, 2, 3]) { const e = am(r, 'kuehlung' + n, [0, .56, .17]); G['kuehlung' + n] = { art: 'hebel', ...e, folgt: true, abstand: .6, hoeher: .16, bolzen: { art: 'hammer', folgt: false, ding: 'hammer', ort: feld(e.ort[0], e.ort[2], e.winkel).at(0, 1.45, .02), marke: null, dauer: 2.6, abstand: .62 } }; }
    r.stab = (n, k) => { const s = S['stab' + n]; s.position.y = .34 * weich(k); s.visible = k < 1; };
    for (const n of [1, 2, 3]) G['stab' + n] = { art: 'hebel', ...am(r, 'stab' + n, [0, 1.76, 0]), haltung: 'greif', folgt: true, abstand: .62, hoeher: .1, dauer: 1.6, klang: { bei: [[.05, 'greifen'], [.3, 'gleiten']] } };
    const plaetze = X.map(x => { const o = z.licht(z.ding('stab')); o.visible = false; return hinein(r, o, pult.at(x, 1.10, .215), 0, 0, [.28, 0, 0]); });
    G.steuerstab = { art: 'hebel', folgt: true, ...am(r, 'steuerstab', [.13, .34, 0]), marke2: am(r, 'steuerstab', [-.13, .34, 0]).marke, abstand: .75, hoeher: .2, dauer: 2.4, gefuellt: n => plaetze.forEach((o, i) => { o.visible = i < n; }), get zu() { return { art: 'einsetzen', ding: 'stab', ort: pult.at(X[Math.min(2, G.steuerstab.zahl || 0)], 1.10, .215), neigung: 0, liegt3: { dreh: [.28, 0, 0] }, griffbei: [0, .27, .07], fasst: { achse: [1, 0, 0], finger: [0, -.2, -1], haltung: 'greif', an: 'griff' }, rein: [0, .32, .08], abstand: .5, hoeher: .45, marke: null, marke2: null, dauer: 1.8, klang: null }; } };
    const blatt = z.licht(z.blatt([], { saat: 5 })); blatt.userData.blatt = true; const e = lade(r, z, bank, .62, .66, .755, .9, .2, .55, blatt, [[-.3, 'schrauber', .01, 0, [W, 0, 1.2]], [.28, 'munition', .02, .02]]);
    G.werkbank = { ...e, art: 'oeffnen', ding: blatt, blattplatz: true, griffbei: [.06, -.08, 0], teile: [[.34, 'hebel', { haltung: 'haken' }], [1, 'lesen', {}]], abstand: .5, hoeher: .5 };
    G.scheibe = zettel(r, z, [6.56, 1.42, 0], -W, 0, .04, 4);
  },

  hangar(r, z) {
    const G = r.griffe, B = r.beweglich, pumpe = feld(-4.4, 1.6, 62 / 57.2958), funk = feld(9.6, 3.0, -W);
    // Die Hebel der Klammern sind im Sockel eingebaut, hier werden sie lose
    for (const [n, x, q, w] of [[1, -.7, -5.4, W], [2, 6.7, -10.2, -W]]) { const K = feld(x, q, w), g = gelenk(r, K.at(.62, .52, .3), w); schneiden(r, [{ ort: K.at(.62, .75, .3), winkel: w, von: [-.045, -.27, -.045], bis: [.045, .27, .045], ziel: g }]); r.punkte['klammer' + n] = K.at(.45, 1, .8); G['klammer' + n] = { art: 'hebel', ort: K.at(.62, .92, .3), winkel: w, marke: g.marke(0, .38, 0), finger: [0, -.2, -1], folgt: true, abstand: .5, hoeher: .55, dauer: 2, stelle: k => { g.dreh.rotation.x = 1.15 * weich(k); } }; }
    G.pumpe = { art: 'taste', ort: pumpe.at(.95, .755, .425), winkel: pumpe.winkel, tasten: [[-.12, 0], [0, 0], [.12, 0]], abstand: .5, hoeher: .4 };
    aufstellen(z.spiel, r, 'schaltkasten', { name: 'funk', ort: funk.at(0, 1.02, .72), winkel: -W, neigung: 1.31, stoff: z.stoff, griff: { finger: [0, -.2, -1], hoeher: .5, abstand: .46 } }); G.tor = { art: 'hebel', ...am(r, 'torhebel', [.09, .23, .21]), marke2: am(r, 'torhebel', [-.09, .23, .21]).marke, folgt: true, abstand: .66, hoeher: .34, klang: { takt: .5, mal: 'schwer' } };
    G.kuehlkreis = { art: 'abdichten', ort: [.9, 1.05, -8.2], radius: .15, abstand: .5 };
    aufstellen(z.spiel, r, 'truhe', { name: 'tankschlauch', ort: [-2.9, .0, -1.75], winkel: 0, stoff: z.stoff, b: .8, t: .46, hoehe: .5 });
  },

  training(r, z) {
    const G = r.griffe, p = r.punkte; G.terminal = { art: 'taste', ort: p.terminal, winkel: -W, neigung: .9, tasten: [[0, -.10]], abstand: .46, hoeher: .5, dauer: 1.3 }; for (const n of ['waffe', 'granaten']) G[n] = { art: 'nehmen', ding: null, ort: p[n], winkel: 0, neigung: 0, abstand: .5, hoeher: .42, griffbei: [n === 'waffe' ? 0 : .1, .03, .02], fasst: { achse: [1, 0, 0], finger: [-.1, -.6, -1], haltung: 'umfasst', an: 'griff' } };   // die Modelle hängt training.js an
  },
};
/** Schlanke Dinge zwischen Daumen und Zeigefinger */
const GLAS = { finger: [-.1, -.25, -1], flaeche: [-.35, -1, .1], haltung: 'zange', an: 'zange' };
/** Stelle auf einem beweglichen Teil (raum.beweglich): x, y, z in seinen Achsen vom Drehpunkt aus. Die Hand geht mit, bewegt wird es von handgriffe.js */
function am(r, name, [x, y, z], winkel, achse = [1, 0, 0]) { const g = r.beweglich[name], m = marke(g.userData.dreh, x, y, z, achse); g.updateWorldMatrix(true, true); const p = m.getWorldPosition(new T.Vector3()); return { ort: p.toArray(), winkel: winkel ?? g.children[0].rotation.y, marke: m }; }
/** Handrad unter den beweglichen Teilen: t = Abstand des Kranzes vor dem Drehpunkt, u = Umdrehung im Bogenmaß */
function rad(r, name, radius, u, t) { return { art: 'rad', ...am(r, name, [0, 0, t], undefined, [0, 0, 1]), radius, umdrehung: u, abstand: .55 }; }
/** Blatt Papier, das man abnimmt, liest und zurückhängt */
function zettel(r, z, ort, winkel, neigung, schief, saat) { const o = z.licht(z.blatt([], { saat })); o.userData.blatt = true; hinein(r, o, ort, winkel, neigung, [0, 0, schief]); return { art: 'lesen', ding: o, ort, winkel, neigung, griffbei: [.05, -.08, 0], abstand: .5 }; }
/** Schublade in einem Möbel aus vollen Kästen: Front ab zf wird lose, dahinter kommt ein echtes Fach. inhalt: [[x, Ding, hoch, vor, Drehung], …] */
function lade(r, z, F, x, y, zf, b, h, t, blatt, inhalt) {
  const g = gelenk(r, F.at(x, y, zf), F.winkel); schneiden(r, [{ ort: F.at(x, y, zf), winkel: F.winkel, von: [-b / 2 - .005, -h / 2 - .005, -.05], bis: [b / 2 + .005, h / 2 + .005, .08], ziel: g }]);
  hinein(r, z.licht(innenraum(z.stoff, b - .01, h - .01, t, { f: '#1c2023' })), F.at(x, y, zf - .03), F.winkel); const a = new Bau(), B = b - .06, H = h * .62; a.stil({ f: '#6d757a', tafel: 0, rau: .5, met: .5 }); for (const s of [-1, 1]) a.kasten(s * B / 2, -.02, -t / 2, .01, H, t - .04, .001); a.kasten(0, -.02, -t + .03, B, H, .01, .001); a.kasten(0, -.02 - H / 2, -t / 2, B, .008, t - .04, .001); a.kasten(0, 0, -.022, b - .02, h - .03, .012, .001); g.dreh.add(z.licht(a.netz(z.stoff)));
  const unten = -.015 - H / 2; for (const [i, n, hoch, vor, d] of inhalt) { const o = z.ding(n); o.position.set(i, unten + .02 + hoch, -t * .42 + vor); if (d) o.rotation.set(...d); g.dreh.add(z.licht(o)); }
  blatt.position.set(0, unten + .016, -t * .42); blatt.rotation.set(-W, 0, .12); g.dreh.add(blatt); g.gruppe.updateMatrixWorld(true);
  return { ort: F.at(x, y + .02, zf + .03), winkel: F.winkel, marke: g.marke(0, 0, .012), stelle: k => { g.dreh.position.z = weich(k) * t * .75; } };
}
