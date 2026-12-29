// Waffenlager der Wache: Tresortür, zwei Vitrinen, Schießstand.
import { allgemein } from '../material.js';

let leer = {}, zeit = 0, auf = 0, soll = 0, stoerung = 0, naechste = 2;
export default {
  titel: 'Waffenlager der Wache', untertitel: 'Zutritt nur mit drei Marken',
  aufbauen(spiel, raum) {
    const b = raum.beweglich; zeit = auf = soll = 0; naechste = 2; leer = {};
    raum.sicherung = k => { b.sicherung.userData.dreh.rotation.x = k * 1.5; };
    raum.marke = (n, k) => { b['marke' + n].visible = k < 1; };
    raum.tresor = k => { soll = k >= 1 ? 1 : 0; if (zeit < .5) auf = soll; };
    /** Glas n fährt hoch, danach ist die Waffe weg */
    raum.vitrine = (n, k) => { b['glas' + n].position.y = 1.1 * Math.min(1, k * 1.6); leer[n] = k >= 1; const w = raum.ausstellung?.[n - 1]; if (w) w.visible = k < 1; };
    raum.tresor(0);
  },
  // Beim allerersten Laden gibt es spiel.waffen noch nicht, deshalb erst im Takt
  ausstellen(spiel, raum) { try { raum.ausstellung = ['salve', 'schiene'].map((art, i) => { const w = spiel.waffen?.schaustueck?.(art); if (!w) return null; w.position.fromArray(raum.punkte['waffe' + (i + 1)]); w.rotation.set(0, i ? 1.2 : 1.9, 0); w.visible = !leer[i + 1]; raum.gruppe.add(w); return w; }); } catch (f) { console.warn('Vitrine', f); } },
  takt(dt, spiel, raum) {
    if (!raum.ausstellung && spiel.waffen) { this.ausstellen(spiel, raum); }
    zeit += dt; const vor = auf; auf += Math.max(-dt * .4, Math.min(dt * .4, soll - auf)); if (soll && vor === 0 && auf > 0) { spiel.klang.stoss(70, 'lowpass', 1, 1.6, 1.8, .9); spiel.klang.stoss(420, 'bandpass', 3, .5, 1.2, .8); }
    raum.beweglich.tresor.userData.dreh.rotation.y = 1.85 * auf * auf * (3 - 2 * auf); raum.kasten.tresor[6] = auf < .7;
    for (const n of [1, 2, 3]) raum.beweglich['scheibe' + n].userData.dreh.rotation.x = .05 * Math.sin(zeit * (1.1 + n * .13) + n);
    if (zeit > naechste) { stoerung = .2 + Math.random() * .9; naechste = zeit + stoerung + Math.random() * 5; } stoerung -= dt; allgemein.flackern.value = stoerung > 0 ? (Math.sin(zeit * 67) * Math.sin(zeit * 39) > 0 ? .8 : .1) : .9;
  },
};
