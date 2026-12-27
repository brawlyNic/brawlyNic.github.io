// Beobachtungsdeck C-07: Weltall vor dem Fenster, Hologramm der Station, Dampf, Funken, drehendes Warnlicht.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { weltall, fensterglas, hologramm, dampf, funken } from '../effekte.js';

let all, holo, funke, warn, zeit = 0, naechstes = 5, stoerung = 0;
export default {
  titel: 'Beobachtungsdeck C-07', untertitel: 'Orbitalstation Erebos, Tag 214',
  tueren: { quartiertuer: 'Durch den Spalt zwängen' },
  untergrund: (x, z) => Math.abs(x) < 1.1 && z > -3.7 && Math.hypot(x, z) > 1.7 ? 'gitter' : 'platte',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe;
    all = weltall(spiel.bilder.planet); g.add(all.gruppe);
    const glas = fensterglas(); glas.renderOrder = 2; glas.userData.fest = 'glas'; g.add(glas);
    holo = hologramm(); holo.gruppe.position.fromArray(p.holo);
    funke = funken(p.funken); const d = dampf(p.dampf); d.renderOrder = funke.mesh.renderOrder = 3;
    warn = spiel.warnlampe; warn.position.fromArray(p.warnlicht); warn.intensity = 34;
    for (const o of [holo.gruppe, funke.mesh, d]) { o.userData.ohneSpiegel = true; g.add(o); }
    all.takt(0);
  },
  takt(dt, spiel) {
    zeit += dt;
    // Hängende Lampe: meist an, dann kurze Aussetzer mit Funken
    if (zeit > naechstes) { stoerung = .25 + Math.random() * 1.1; naechstes = zeit + stoerung + 2 + Math.random() * 6; if (Math.random() < .7) { funke.zuenden(); if (spiel.laeuft) spiel.klang.funke(); } }
    stoerung -= dt; const z = Math.sin(zeit * 71) * Math.sin(zeit * 43.7) + Math.sin(zeit * 19.3) * .5;
    allgemein.flackern.value = stoerung > 0 ? (z > .1 ? .9 : .06) : .94 + .06 * Math.sin(zeit * 50);
    const w = zeit * 2.5; warn.target.position.set(warn.position.x + Math.sin(w) * 4, 1.7, warn.position.z - 2.6 + Math.cos(w) * 4); warn.target.updateMatrixWorld();
    all.takt(zeit); holo.takt(zeit); funke.takt(dt);
  },
};
