// Frachtraum B: flackernde Hallenlampe, drehendes Warnlicht am Tor, der Kran hebt den Container vom Ausgang.
import { allgemein } from '../material.js';
import { dampf, funken } from '../effekte.js';

let funke, warn, hub = 0, hebt = false, zeit = 0, naechstes = 3, stoerung = 0;
export default {
  titel: 'Frachtraum B', untertitel: 'Zwischendeck, Druck stabil',
  aufbauen(spiel, raum) {
    const p = raum.punkte; funke = funken(p.lampe); const d = dampf(p.dampf);
    for (const o of [funke.mesh, d]) { o.renderOrder = 3; o.userData.ohneSpiegel = true; raum.gruppe.add(o); }
    warn = spiel.warnlampe; warn.position.fromArray(p.warnlicht); warn.intensity = 26; hub = 0; hebt = false;
    /** Kran einschalten: Container hebt ab, das Tor wird frei. Liefert ein Promise, sobald der Weg offen ist */
    raum.kranHeben = () => new Promise(f => { hebt = f; });
    if (spiel.merker.lies('fracht.kran')) { hub = 1; hebt = () => {}; }
  },
  takt(dt, spiel, raum) {
    zeit += dt;
    if (zeit > naechstes) { stoerung = .15 + Math.random() * .8; naechstes = zeit + stoerung + 1 + Math.random() * 5; if (Math.random() < .5) { funke.zuenden(); if (spiel.laeuft) spiel.klang.funke(); } }
    stoerung -= dt; allgemein.flackern.value = stoerung > 0 ? (Math.sin(zeit * 71) * Math.sin(zeit * 43.7) > 0 ? .85 : .05) : .95; funke.takt(dt);
    const w = zeit * 2.2; warn.target.position.set(warn.position.x + Math.sin(w) * 4, 1.4, warn.position.z + 3 + Math.cos(w) * 4); warn.target.updateMatrixWorld();
    const s = raum.beweglich.sperre;
    if (hebt) {
      const vor = hub; hub = Math.min(1, hub + dt / 9); const e = hub * hub * (3 - 2 * hub);
      s.position.y = s.userData.schub.y * e; s.rotation.z = Math.sin(zeit * 1.1) * .008 * Math.sin(hub * Math.PI); raum.kasten.sperre[6] = hub < .82;
      if (vor < .82 && hub >= .82) { spiel.merker.setze('fracht.kran', true); hebt(); }
      if (spiel.laeuft && hub < 1 && Math.floor(vor * 18) !== Math.floor(hub * 18)) spiel.klang.stoss(70 + Math.random() * 30, 'lowpass', 2, .5, .5, .9);
    }
  },
};
