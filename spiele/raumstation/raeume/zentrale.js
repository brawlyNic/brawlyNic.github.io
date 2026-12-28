// Befehlsstand: Nyx IV füllt das Fenster, das Hologramm der Station über dem Kartentisch, zwei Tote, die Schlüssel und die Barrikade.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { weltall, hologramm, funken } from '../effekte.js';

let all, holo, funke, warn, zeit = 0, naechstes = 5, stoerung = 0, tote = [];
const weich = k => k * k * (3 - 2 * k);
/** Farben einer Figur aus dem Baukasten umrechnen: fn([r, g, b]) */
function faerben(gruppe, fn) { gruppe.traverse(o => { const a = o.geometry?.attributes.farbe; if (!a || a.schon) return; for (let i = 0; i < a.count; i++) { const c = fn([a.getX(i), a.getY(i), a.getZ(i)]); a.setXYZ(i, ...c); } a.schon = a.needsUpdate = true; }); }

export default {
  titel: 'Befehlsstand', untertitel: 'Brücke der Erebos, verriegelt von innen',
  untergrund: () => 'platte',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe, B = raum.beweglich, [x0, x1, u, o, z] = p.fenster;
    all = weltall(spiel.bilder.planet, { ort: [-14, -44, -96], radius: 60 }); g.add(all.gruppe); all.takt(0);
    const glas = new T.Mesh(new T.PlaneGeometry(x1 - x0, o - u), new T.MeshBasicMaterial({ color: '#9fd0e6', transparent: true, opacity: .045, depthWrite: false })); glas.position.set((x0 + x1) / 2, (u + o) / 2, z); glas.renderOrder = 2; glas.userData.fest = 'glas'; g.add(glas);
    holo = hologramm(); holo.gruppe.position.fromArray(p.holo); holo.gruppe.scale.setScalar(1.25); funke = funken(p.funken); funke.mesh.renderOrder = 3; for (const q of [holo.gruppe, funke.mesh]) { q.userData.ohneSpiegel = true; g.add(q); }
    warn = spiel.warnlampe; warn.position.set(p.ausgang[0] - .5, 3.6, p.ausgang[2]); warn.intensity = 30;
    /** Stationskarte über dem Tisch einschalten, k von 0 bis 1 */
    raum.karte = k => { holo.gruppe.visible = k > .02; holo.gruppe.scale.setScalar(.2 + 1.05 * weich(k)); };
    /** Befehlsschlüssel 1 (Navigator) oder 2 (Barrikade) an sich nehmen, k von 0 bis 1 */
    raum.fund = (n, k) => { B['fund' + n].visible = k < 1; };
    /** Schlüssel im Pult zeigen, bevor jemand sie dreht: 0, 1 oder 2 Stück */
    raum.eingesteckt = n => { B.schluessel_l.visible = n > 0; B.schluessel_r.visible = n > 1; };
    /** Beide Schlüssel drehen, k von 0 bis 1 */
    raum.schluessel = k => { if (k > 0) raum.eingesteckt(2); for (const s of ['l', 'r']) B['schluessel_' + s].userData.dreh.rotation.z = -weich(k) * Math.PI / 2; };
    /** Barrikade zur Seite schieben, k von 0 bis 1. Der Weg zur Tür ist erst bei 1 frei */
    raum.barrikade = k => { const b = B.barrikade; b.position.copy(b.userData.schub).multiplyScalar(weich(k)); b.position.y = k > 0 && k < 1 ? .006 * Math.abs(Math.sin(k * 70)) : 0; B.fund2.position.copy(b.position); raum.kasten.barrikade[6] = k < 1; raum.kasten.barrikade_weg[6] = k > .3; };
    raum.karte(1); raum.fund(1, 0); raum.fund(2, 0); raum.eingesteckt(0); raum.schluessel(0); raum.barrikade(0);
  },
  async betreten(spiel, raum) {
    // Okoye im Sessel, der Navigator über seinem Pult: Figuren der Zwischenszenen in anderer Uniform
    try {
      const { Figur, HALTUNG, raumstoff } = await import('../film/leute.js'); if (spiel.raum !== raum) return;
      const stoff = raumstoff(); if (stoff.userData.lid) stoff.userData.lid.value = 1;      // Augen zu
      HALTUNG.sinkt ||= { ...HALTUNG.sitzt, brust: [0, .80, .02], hals: [0, .97, .07] }; HALTUNG.pult ||= { ...HALTUNG.sitzt, brust: [0, .74, .21], hals: [0, .83, .36] };
      const setze = (haltung, ort, drehung, uniform, haut) => { const f = new Figur('edda', haltung, stoff); faerben(f.kopf, c => c.map((v, i) => v * haut[i])); faerben(f.gruppe, c => c[0] > c[2] * 1.45 ? c.map((v, i) => v * haut[i]) : c.map((v, i) => v * uniform[i])); f.gruppe.position.set(ort[0], ort[1], ort[2]); f.gruppe.rotation.y = drehung; f.gruppe.traverse(o => { if (o.isMesh) { o.userData.fest = 'weich'; o.frustumCulled = false; } }); raum.gruppe.add(f.gruppe); return f; };
      const okoye = setze('sinkt', [raum.punkte.sitz[0], .13, raum.punkte.sitz[2] + .1], Math.PI, [.42, .55, .95], [.34, .30, .28]); okoye.kopf.rotation.set(.5, .12, .16);
      okoye.greife(0, new T.Vector3(.40, .66, .30), { dreh: [-1.4, 0, 0] }); okoye.greife(1, new T.Vector3(-.40, .66, .28), { dreh: [-1.4, 0, 0] });
      const nav = setze('pult', [raum.punkte.navigator[0], .04, raum.punkte.navigator[2]], Math.PI, [.42, .55, .95], [.8, .72, .66]); nav.kopf.rotation.set(1.25, .5, .3);
      nav.greife(0, new T.Vector3(.30, .95, .60), { dreh: [-1.25, 0, .3] }); nav.greife(1, new T.Vector3(-.26, .95, .58), { dreh: [-1.25, 0, -.5] });
      tote = [spiel.beleuchte(okoye.gruppe), spiel.beleuchte(nav.gruppe)];
    } catch (f) { console.warn('Figuren fehlen', f); }
  },
  verlassen() { for (const f of tote) f?.(); tote = []; },
  takt(dt, spiel) {
    zeit += dt; all.takt(zeit); holo.takt(zeit); funke.takt(dt);
    if (zeit > naechstes) { stoerung = .2 + Math.random(); naechstes = zeit + stoerung + 3 + Math.random() * 7; funke.zuenden(); if (spiel.laeuft) spiel.klang.funke(); }
    stoerung -= dt; allgemein.flackern.value = stoerung > 0 ? (Math.sin(zeit * 69) * Math.sin(zeit * 41) > .1 ? .85 : .05) : .8 + .2 * Math.sin(zeit * 2.2);
    const w = zeit * 2.5; warn.target.position.set(warn.position.x - 3 + Math.cos(w) * 3, 1.4, warn.position.z + Math.sin(w) * 5); warn.target.updateMatrixWorld();
  },
};
