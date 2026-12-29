// Die drei Waffen von Nyx IV: Bolzenwerfer, Schneidbrenner, Schallwerfer. waffen.js hält sie in der Hand und ruft sie auf, hier steht, was sie tun.
// Modelle und Texturen: SATZ=planet python werkzeug/raumstation/waffen.py. Schnittstelle für die anderen Teile: SCHNITTSTELLEN.md, Abschnitt Waffen.
import * as T from './three.min.js';
import { flamme, druckwelle } from './waffen-effekte.js';
import { WACHE, wachewaffen } from './waffen-wache.js';

/** magazin und max: was in die Waffe und in die Tasche passt. mengen: Feldname in gib. hand: Haltegriff vorn. greif: wo die linke Hand beim Nachladen zufasst, dazu die Drehung um x. huefte, anschlag: Lage im Bild. */
export const PLANET = {
  bolzen: { name: 'Bolzenwerfer', magazin: 4, max: 24, menge: 'bolzen', folge: .95, laden: 1.9, hand: [0, -.034, -.205], greif: [-.04, .006, -.05, 0], huefte: [.1, -.146, -.31], anschlag: [0, -.074, -.19], zoom: .6, streu: .004, schirm: [0, .033, .0782], muendung: [0, .046, -.4], knapp: 1 },
  brenner: { name: 'Schneidbrenner', magazin: 100, max: 300, menge: 'gas', folge: 0, laden: 2.1, hand: [0, -.034, -.2], greif: [-.05, .012, -.03, -.35], huefte: [.112, -.15, -.32], anschlag: [.066, -.132, -.29], zoom: .08, streu: .012, pult: [0, .0735, .0304], muendung: [0, .04, -.4], knapp: 25 },
  schall: { name: 'Schallwerfer', magazin: 3, max: 12, menge: 'zellen', folge: .8, laden: 1.8, hand: [0, -.044, -.118], greif: [-.044, .014, -.03, 0], huefte: [.12, -.155, -.32], anschlag: [.066, -.138, -.29], zoom: .1, streu: .012, pult: [0, .0795, .0184], muendung: [0, .04, -.27], knapp: 1 },
  ...WACHE,
};
export const FLAMME = { weite: 6.5, winkel: .2, menge: 4.5, takt: .1, verbrauch: 13 };       // verbrauch: Prozent einer Flasche je Sekunde
export const SCHALL = { weite: 11, winkel: .5, kurz: .3, voll: 1.35, menge: [30, 90] };
const BOLZEN = { schaden: 110, tempo: 62, fall: 5, liegt: 1.15 };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), zf = (a, b) => a + Math.random() * (b - a), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sanft = (x, a = 0, b = 1) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** g: was waffen.js bereitstellt (siehe dort). Liefert je Waffe { gruppe, druecken, loslassen, takt, bewegen, nachladen } */
export function planetwaffen(g) {
  const { spiel, mod, klang, b, funken, narben, stoss, blick, waffen } = g, { kamera, ich } = spiel, p1 = V(), p2 = V(), p3 = V(), HOCH = V(0, 1, 0), VORN = V(0, 0, -1), q1 = new T.Quaternion();
  const teil = (name, g_) => { const m = mod.netz(name, true); g_.add(m); return m; };
  const bau = (...namen) => { const gruppe = new T.Group(), t = {}; for (const n of namen) t[n] = teil(n, gruppe); gruppe.visible = false; return { gruppe, t }; };
  const mitte = () => [kamera.getWorldPosition(V()), kamera.getWorldDirection(V())];
  const muendung = (art, vor = 0) => { const m = PLANET[art].muendung; return g.sichtbar(m[0], m[1], m[2] - vor); };
  const jedesZiel = f => { for (const z of [...waffen().ziele]) f(z); };

  // ---------- Bolzenwerfer ----------
  const bo = bau('bo_koerper', 'bo_spanner', 'bo_halter', 'bo_abzug'), aufSchiene = teil('bolzen', bo.gruppe), vorrat = [0, 1, 2, 3].map(() => teil('bolzen', bo.gruppe));
  aufSchiene.position.set(0, .046, -.262); vorrat.forEach((o, i) => { o.position.set(-.026, .047 - i * .009, -.056); });
  const fliegt = Array.from({ length: 14 }, () => { const o = mod.netz('bolzen', false); o.visible = false; o.scale.multiplyScalar(1.15); g.draussen.add(o); return { o, p: V(), v: V(), versatz: V(), alter: 0, zustand: 'aus' }; }); let naechster = 0, hinweisAb = 0;
  function bolzenSchuss() {
    const [o, d] = mitte(), s = fliegt[naechster++ % fliegt.length]; g.streuen(d); const daumen = g.daumen(o, d); if (daumen) d.copy(daumen.richtung); b.bolzenMagazin--; g.zahlen(); g.geschossen(); klang.bolzen();
    // Der Flug beginnt am Auge, damit der Punkt im Visier stimmt. Gezeigt wird er anfangs von der Mündung aus
    s.p.copy(o); s.v.copy(d).multiplyScalar(BOLZEN.tempo); s.versatz.copy(muendung('bolzen')).sub(o).addScaledVector(d, -.35); s.alter = 0; s.zustand = 'fliegt'; s.o.visible = true; s.o.position.copy(o).add(s.versatz); s.o.quaternion.setFromUnitVectors(VORN, d);
    for (let i = 0; i < 5; i++) funken.setze(muendung('bolzen'), p1.copy(d).multiplyScalar(zf(.6, 2.6)).add(p2.set(zf(-.4, .4), zf(-.2, .4), zf(-.4, .4))), -9, 1, .03, zf(.16, .3), zf(.25, .6), g.umgebung(o, .9), .2);
    stoss.z += 1.1; stoss.x += 3.2; stoss.r += zf(-1, 1); blick.v += .5; g.laerm(o, 6); g.melde('schuss', { ort: o, richtung: d, art: 'bolzen' });
  }
  function hinlegen(s, d) { s.p.y = g.boden(s.p) + .012; s.zustand = 'liegt'; s.alter = 0; s.o.position.copy(s.p); s.o.quaternion.setFromUnitVectors(VORN, p1.set(d.x + zf(-.5, .5), 0, d.z + zf(-.5, .5)).normalize()); }
  function bolzenTakt(dt) {
    for (const s of fliegt) {
      if (s.zustand === 'aus') continue; s.alter += dt;
      if (s.zustand === 'fliegt') {
        s.v.y -= BOLZEN.fall * dt; const l = s.v.length(), d = p1.copy(s.v).divideScalar(l), weg = l * dt, wand = spiel.welt.strahl(s.p, d, weg), t = g.zielStrahl(s.p, d, wand ? wand.abstand : weg);
        if (t) { const r = d.clone(); s.p.copy(t.treffer.punkt); t.ziel.schaden?.(t.treffer, BOLZEN.schaden, r, { art: 'bolzen', durchschlag: 1 }); g.getroffen(t, 'bolzen'); klang.bolzenTrifft(s.p, kamera, 'weich'); if (Math.random() < .7) { s.p.addScaledVector(r, .3); if (spiel.welt.strahl(t.treffer.punkt, r, .35)) s.p.copy(t.treffer.punkt).addScaledVector(r, -.1); hinlegen(s, r); } else { s.zustand = 'aus'; s.o.visible = false; } continue; }
        if (wand) { const r = d.clone(); g.einschlag(wand, r, 'bolzen'); klang.bolzenTrifft(wand.punkt, kamera, wand.stoff); s.p.copy(wand.punkt);
          if (wand.stoff === 'glas' || Math.abs(r.dot(wand.normale)) < .3) { s.p.addScaledVector(wand.normale, .08); hinlegen(s, wand.normale); } else { s.zustand = 'steckt'; s.alter = 0; s.o.position.copy(wand.punkt).addScaledVector(r, -.045); s.o.quaternion.setFromUnitVectors(VORN, r); } continue; }
        s.p.addScaledVector(d, weg); const k = Math.exp(-s.alter * 22); s.o.position.copy(s.p).addScaledVector(s.versatz, k); s.o.quaternion.setFromUnitVectors(VORN, d); if (s.alter > 3) { s.zustand = 'aus'; s.o.visible = false; }
      } else {
        // Steckende und liegende Bolzen nimmt man im Vorbeigehen wieder mit
        const dx = s.o.position.x - ich.x, dz = s.o.position.z - ich.z, h = s.o.position.y - (ich.hoehe || 0); if (s.alter > .4 && dx * dx + dz * dz < BOLZEN.liegt ** 2 && h > -.7 && h < 2.4 && b.bolzen && b.bolzenVorrat < PLANET.bolzen.max && spiel.laeuft && !spiel.kameraFuehrung) { s.zustand = 'aus'; s.o.visible = false; b.bolzenVorrat++; g.zahlen(); klang.bolzenNehmen(); if (hinweisAb < spiel.zeit) { hinweisAb = spiel.zeit + 60; spiel.hinweis('Bolzen eingesammelt'); } }
      }
    }
  }
  const bolzen = {
    ...bo, druecken: bolzenSchuss, loslassen() {}, takt: bolzenTakt, leeren() { for (const s of fliegt) { s.zustand = 'aus'; s.o.visible = false; } },
    bewegen(z) {
      const s = z.seitSchuss, leer = !b.bolzenMagazin, lad = z.laden, spann = s < .9 && z.warSchuss ? sanft(s, .3, .5) * (1 - sanft(s, .62, .82)) : 0;
      bo.t.bo_abzug.position.z = .0045 * (s < .12 ? 1 - sanft(s, .05, .12) : 0); bo.t.bo_spanner.position.z = .085 * Math.max(spann, lad ? sanft(lad.t, 1.45, 1.58) * (1 - sanft(lad.t, 1.62, 1.75)) : 0);
      if (z.warSchuss && !leer && s > .3 && !z.gespannt) { z.gespannt = true; klang.spannen(); stoss.x -= .7; }
      aufSchiene.visible = !leer && (!z.warSchuss || s > .6); aufSchiene.position.z = -.262 + .05 * (1 - (z.warSchuss ? sanft(s, .62, .82) : 1));
      const raus = lad ? sanft(lad.t, .25, .5) * (1 - sanft(lad.t, .8, 1.15)) : 0, n = lad && lad.t > .6 && lad.t < 1.3 ? 4 : Math.max(0, b.bolzenMagazin - (z.warSchuss && s < .6 ? 0 : 1)); bo.t.bo_halter.position.set(-.16 * raus, -.2 * raus, .03 * raus);
      vorrat.forEach((o, i) => { o.visible = i < n; o.position.set(-.026 - .16 * raus, .047 - i * .009 - .2 * raus, -.056 + .03 * raus); }); return bo.t.bo_halter.position;
    },
    ladeweg: t => [-.045, -.02, -.06, sanft(t, .02, .22) * (1 - sanft(t, 1.35, 1.6))],
    ladestufen: [[.25, () => klang.magazinRaus()], [1.1, () => { klang.magazinRein(); g.nachfuellen(); }], [1.46, () => { klang.spannen(); stoss.x -= .8; }]],
  };

  // ---------- Schneidbrenner ----------
  const br = bau('br_koerper', 'br_flasche', 'br_abzug'), zuend = flamme(mod.projektion, mod.sicht), eis = new Set(); zuend.mesh.position.set(0, .06, -.4); br.gruppe.add(zuend.mesh);
  let brennt = false, brennUhr = 0, brennLang = 0, feuerRest = 0, rest = 0, hitze = 0, brandAb = 0; const brennende = new Set();
  function flammeAus() { if (!brennt) return; brennt = false; klang.flamme(false); g.melde('flamme', { an: false }); }
  /** Flammen auf Wesen, die noch brennen (w.brand in Sekunden, zählt aliens.js herunter) */
  function nachbrennen(dt) {
    if (!brennende.size) { feuerRest = 0; return; } feuerRest += dt * 34; const n = Math.floor(feuerRest); feuerRest -= n;
    for (const w of brennende) { if (!(w.brand > 0) || w.fort) { brennende.delete(w); continue; } const r = w.W.radius, h = w.W.hoch; for (let i = 0; i < n; i++) funken.setze(p2.set(w.ort.x + zf(-r, r), w.ort.y + zf(.1, 1.3) * h, w.ort.z + zf(-r, r)), p1.set(zf(-.5, .5), zf(.8, 2.4), zf(-.5, .5)), w.ort.y, 2, .12, zf(.3, .5) + r * .5, zf(.35, .7), [1, .5, .2], zf(.3, .55)); }
  }
  function brennerTakt(dt, aktiv) {
    nachbrennen(dt);
    hitze += ((brennt ? 1 : 0) - hitze) * (1 - Math.exp(-dt * (brennt ? 1.6 : .55))); mod.glut.value = .05 + hitze * 1.5; zuend.takt(dt, aktiv && b.brennerMagazin > 0 ? 1 + hitze : 0);
    if (!brennt) return; if (!aktiv || !g.frei() || b.brennerMagazin <= 0) { flammeAus(); if (b.brennerMagazin <= 0) { b.brennerMagazin = 0; g.zahlen(); if (b.brennerVorrat) g.nachladen(); else spiel.hinweis('Kein Gas mehr'); } return; }
    brennLang += dt; const alt = Math.ceil(b.brennerMagazin); b.brennerMagazin = Math.max(0, b.brennerMagazin - FLAMME.verbrauch * dt); if (Math.ceil(b.brennerMagazin) !== alt) g.zahlen(); g.geschossen(true);
    const [o, d] = mitte(), wand = spiel.welt.strahl(o, d, FLAMME.weite), weit = Math.min(FLAMME.weite * sanft(brennLang, -.12, .3), wand ? wand.abstand : 99), m = muendung('brenner'), ziel = p3.copy(o).addScaledVector(d, weit).sub(m), l = ziel.length(), unten = spiel.raum.boden(m.x, m.z);
    // Teilchen bremsen mit exp(-5 t): die Anfangsgeschwindigkeit ist also Weite mal fünf
    for (rest += dt * (spiel.geraet.leicht ? 62 : 95); rest > 0; rest--) { const a = zf(.72, 1.12), v = p1.copy(ziel).multiplyScalar(5.2 * a).add(p2.set(zf(-1, 1), zf(-.8, 1), zf(-1, 1)).multiplyScalar(l * .42)); funken.setze(p2.copy(m).addScaledVector(d, zf(0, .12)), v, unten, 2, zf(.04, .09), zf(.75, 1.35) * (.3 + .7 * l / FLAMME.weite), zf(.3, .55), [1, .5, .2], zf(.3, .62)); }
    if (Math.random() < dt * 26) funken.setze(m, p1.copy(ziel).multiplyScalar(zf(1.2, 2.4)).add(p2.set(zf(-1, 1), zf(0, 1.6), zf(-1, 1))), unten, 0, zf(.006, .013), .002, zf(.4, .9), [10, 4.2, 1.2], 1);
    if (Math.random() < dt * 9) funken.setze(p2.copy(m).addScaledVector(ziel, zf(.6, 1)), p1.set(zf(-.4, .4), zf(.8, 1.9), zf(-.4, .4)), unten, 1, .25, zf(.9, 1.6), zf(.9, 1.9), [.02, .019, .018], .5);
    g.leuchte(p2.copy(m).addScaledVector(ziel, .55), '#ff8a3c', 34 * zf(.8, 1.15), .16); stoss.x += dt * 9 * zf(-.3, 1); stoss.r += zf(-1, 1) * dt * 14; stoss.z += dt * 2.4;
    if (wand && (brandAb -= dt) < 0) { brandAb = .22; if (wand.stoff !== 'glas') narben.setze(2, wand.punkt, wand.normale, zf(.5, .9), .1); for (let i = 0; i < 4; i++) funken.setze(p2.copy(wand.punkt).addScaledVector(wand.normale, .1), p1.copy(wand.normale).multiplyScalar(zf(.2, .8)).add(p3.set(zf(-1, 1), zf(.5, 1.8), zf(-1, 1))), unten, 2, .12, zf(.35, .7), zf(.35, .8), [1, .5, .2], .5); }
    if ((brennUhr -= dt) > 0) return; brennUhr = FLAMME.takt;
    const wirkung = { art: 'feuer', brand: 3, durchschlag: .5, getroffen: [] }; let traf = 0; jedesZiel(z => { traf += z.kegel?.(o, d, weit + .3, FLAMME.winkel, FLAMME.menge, wirkung) || 0; }); for (const w of wirkung.getroffen) brennende.add(w); if (traf) g.zeigeTreffer(.35); g.laerm(o, 14); g.melde('flamme', { an: true, ort: o, richtung: d, weite: weit, treffer: traf });
    for (const e of [...eis]) { const v = p1.copy(e.mitte).sub(o), a = v.dot(d); if (a < 0 || a > FLAMME.weite + e.radius || v.addScaledVector(d, -a).length() > e.radius) continue; schmelzen(e, FLAMME.takt / e.sekunden, wand); if (e.k >= 1) break; }
  }
  function schmelzen(e, k, wand) {
    e.k = Math.min(1, e.k + k); try { e.schmilzt?.(e.k); } catch (f) { console.error('schmelzbar', f); } const w = wand?.punkt || e.mitte;
    for (let i = 0; i < 2; i++) funken.setze(p2.copy(w).add(p3.set(zf(-.4, .4), zf(-.3, .4), zf(-.4, .4))), p1.set(zf(-.5, .5), zf(.6, 1.8), zf(-.5, .5)), -9, 1, .2, zf(.9, 1.7), zf(1.1, 2.2), [.3, .33, .36], .5);
    if (Math.random() < .3) klang.zischen(w, kamera); if (e.k >= 1) { eis.delete(e); spiel.melde('geschmolzen', e.name); g.melde('geschmolzen', { name: e.name }); }
  }
  const brenner = {
    ...br, druecken() { if (brennt) return; brennt = true; brennLang = 0; brennUhr = .08; klang.flamme(true); }, loslassen: flammeAus, takt: brennerTakt, leeren() { flammeAus(); brennende.clear(); }, get laeuft() { return brennt; },
    bewegen(z) { br.t.br_abzug.position.z = brennt ? .0045 : 0; const raus = z.laden ? sanft(z.laden.t, .3, .65) * (1 - sanft(z.laden.t, .95, 1.4)) : 0; br.t.br_flasche.position.set(-.14 * raus, -.3 * raus, .1 * raus); br.t.br_flasche.rotation.z = .5 * raus; return br.t.br_flasche.position; },
    ladeweg: t => [-.045, 0, .02, sanft(t, .02, .26) * (1 - sanft(t, 1.55, 1.85))],
    ladestufen: [[.28, () => klang.ventil()], [.42, () => klang.magazinRaus()], [1.38, () => { klang.magazinRein(); g.nachfuellen(); }], [1.6, () => klang.zuenden()]],
  };
  /** Hindernis aus Eis, das der Brenner wegschmilzt */
  spiel.an('verlassen', () => eis.clear());          // nicht erst bei 'raum': Da hat der neue Raum sein Eis schon angemeldet
  function schmelzbar({ name, ort, radius = 1, sekunden = 4, schmilzt }) { const e = { name, mitte: V(...(Array.isArray(ort) ? ort : [ort.x, ort.y, ort.z])), radius, sekunden, schmilzt, k: 0 }; eis.add(e); return () => eis.delete(e); }

  // ---------- Schallwerfer ----------
  const sc = bau('sc_koerper', 'sc_ring1', 'sc_ring2', 'sc_ring3', 'sc_abzug', 'sc_zelle'), wellen = Array.from({ length: 2 }, () => { const w = druckwelle(); spiel.szene.add(w.mesh); return w; });
  let ladung = -1, puls = 0, wellenNr = 0, dreh = 0;
  function schallAus() { if (ladung < 0) return; ladung = -1; klang.aufladen(false); }
  function entladen() {
    const k = klemm((ladung - SCHALL.kurz) / (SCHALL.voll - SCHALL.kurz)); schallAus(); const [o, d] = mitte(), m = muendung('schall'), wand = spiel.welt.strahl(o, d, SCHALL.weite), weit = wand ? Math.min(SCHALL.weite, wand.abstand + 1) : SCHALL.weite; b.schallMagazin--; puls = 1; g.zahlen(); g.geschossen(); klang.schall(k);
    wellen[wellenNr++ % wellen.length].start(m, d, weit, SCHALL.winkel, .55 + .45 * k); g.leuchte(p2.copy(m).addScaledVector(d, .5), '#6fd2ff', 26 + 40 * k, .3); g.ruetteln(.28 + .34 * k); stoss.z += 1.4 + k; stoss.x += 4 + 3 * k; blick.v += .7 + .5 * k;
    // Staub wirbelt am Boden auf
    const hell = g.umgebung(o), n = spiel.geraet.leicht ? 16 : 30; for (let i = 0; i < n; i++) { const a = zf(-SCHALL.winkel, SCHALL.winkel) * .9, r = zf(1, weit), c = Math.cos(a), s = Math.sin(a), l = Math.hypot(d.x, d.z) || 1, x = (d.x * c - d.z * s) / l, z = (d.x * s + d.z * c) / l, y = spiel.raum.boden(o.x + x * r, o.z + z * r); if (wand && r > wand.abstand) continue; funken.setze(p2.set(o.x + x * r, y + .08, o.z + z * r), p1.set(x * zf(3, 8), zf(.3, 1.4), z * zf(3, 8)), y, 1, .2, zf(.7, 1.5), zf(.8, 1.8), hell.map(q => q * .5 + .006), .42, r / 34); }
    const menge = SCHALL.menge[0] + (SCHALL.menge[1] - SCHALL.menge[0]) * k, wirkung = { art: 'schall', stoss: .55 + .45 * k, taub: 3 + 3 * k, durchschlag: 1 }; let traf = 0; jedesZiel(z => { traf += z.kegel?.(o, d, SCHALL.weite, SCHALL.winkel, menge, wirkung) || 0; }); if (traf) g.zeigeTreffer();
    g.laerm(o, 45); g.melde('schuss', { ort: o, richtung: d, art: 'schall', ladung: k, treffer: traf });
  }
  const schall = {
    ...sc, druecken() { if (ladung < 0) { ladung = 0; klang.aufladen(true); } }, loslassen() { if (ladung < 0) return; if (ladung < SCHALL.kurz) { schallAus(); klang.leer(); } else entladen(); }, abbrechen: schallAus, leeren() { schallAus(); wellen.forEach(w => { w.mesh.visible = false; }); },
    get ladung() { return ladung < 0 ? 0 : klemm(ladung / SCHALL.voll); },
    takt(dt, aktiv) { wellen.forEach(w => w.takt(dt)); puls = Math.max(0, puls - dt * 2.2); if (ladung >= 0) { if (!aktiv || !g.frei()) schallAus(); else { const alt = Math.ceil(schall.ladung * 12); ladung += dt; if (Math.ceil(schall.ladung * 12) !== alt) g.zahlen(); if (ladung > SCHALL.voll + 2.5) entladen(); } } const k = schall.ladung; dreh += dt * (.4 + k * 11); mod.kalt.value = b.schallMagazin || ladung >= 0 ? .4 + k * 2.4 * (.85 + .15 * Math.sin(spiel.zeit * 40)) + puls * 4 : .06; },
    bewegen(z) {
      const k = sanft(schall.ladung), zit = k * .0012; sc.t.sc_abzug.position.z = ladung >= 0 ? .0045 : 0; ['sc_ring1', 'sc_ring2', 'sc_ring3'].forEach((n, i) => { const r = sc.t[n]; const w = r.rotation.z = dreh * (i % 2 ? -1 : 1) * .6; r.position.set(.04 * Math.sin(w) + zf(-zit, zit), .04 - .04 * Math.cos(w) + zf(-zit, zit), .012 * k * (i + 1) - .02 * puls * (i + 1) / 2); });    // drehen um die Achse der Ringe, 4 cm über dem Griff
      const raus = z.laden ? sanft(z.laden.t, .25, .5) * (1 - sanft(z.laden.t, .8, 1.15)) : 0; sc.t.sc_zelle.position.set(-.16 * raus, -.24 * raus, .06 * raus); sc.t.sc_zelle.rotation.z = .4 * raus; return sc.t.sc_zelle.position;
    },
    ladeweg: t => [-.03, -.002, -.03, sanft(t, .02, .22) * (1 - sanft(t, 1.3, 1.6))],
    ladestufen: [[.25, () => klang.magazinRaus()], [1.12, () => { klang.magazinRein(); g.nachfuellen(); }], [1.34, () => { klang.hochfahren(); puls = .5; }]],
  };
  return { waffen: { bolzen, brenner, schall, ...wachewaffen({ ...g, bau, mitte, muendung }) }, schmelzbar };
}
