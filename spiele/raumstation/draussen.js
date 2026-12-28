// Gerüst der Gebiete auf Nyx IV: Himmel, Schneetreiben, Triebschnee, Feuer und die Fassungen (Tag, Nacht, Sturm).
import * as T from './three.min.js';
import { allgemein } from './material.js';
import { himmel, schneetreiben, schwaden, feuer, rauch, tag, WETTER } from './himmel.js';
import { dampf } from './effekte.js';

/** Eine Fassung: himmel (siehe WETTER), dunst [r, g, b, Dichte], ton und grau färben das vorberechnete Tageslicht um, schnee (0 bis 1), wind [x, z],
 *  wehen (Dichte des Triebschnees), luft (Helligkeit von Schnee und Rauch), laut (Wind), lampen (Stärke der Lichtgruppe 1), weite, belichtung */
const TAG = { ton: [1, 1, 1], grau: 0, schnee: .12, wind: [-1.5, -.9], wehen: .13, luft: 1, laut: 1, lampen: 1 };

/** g: { titel, untertitel, berge, fassungen: { '': {...}, nacht: {...} }, brennt: true (Feuer flackert), aufbauen, betreten, takt, verlassen, fassung(name, spiel, raum) } */
export function gebiet(g) {
  let H, schnee, wehen, brand, ab, f, zeit = 0;
  const setze = (u, w) => { if (u.value?.isVector3) u.value.fromArray(w); else u.value = w; };
  function wettern(name, spiel, raum) {
    f = { ...TAG, ...g.fassungen[''], ...g.fassungen[name] }; const w = { ...WETTER, ...f.himmel }, k = raum.kopf, a = allgemein;
    for (const n in w) if (n === 'sonne') H.uniforms.sonne.value.fromArray(w.sonne).normalize(); else if (n !== 'blitz' && H.uniforms[n]) setze(H.uniforms[n], w[n]);
    H.wetter.blitz = w.blitz; H.uniforms.schein.value = f.schein ?? 1;
    a.draussen.value = 1; a.ton.value.fromArray(f.ton); a.grau.value = f.grau; tag.value = f.luft; a.leitlicht.value.fromArray(f.leitlicht || k.leitlicht).normalize();
    schnee.uniforms.staerke.value = f.schnee; schnee.wind.fromArray(f.wind); wehen.uniforms.dichte.value = f.wehen; wehen.wind[0] = f.wind[0] * 1.1; wehen.wind[1] = f.wind[1] * 1.1;
    spiel.post.raum({ ...k, dunst: f.dunst || k.dunst, weite: f.weite || k.weite, belichtung: f.belichtung || k.belichtung }); spiel.klang.umgebung('draussen', f.laut);
    raum.fassung = name; g.fassung?.(name, spiel, raum); if (name || raum.gewettert) spiel.spiegeln(); raum.gewettert = true;
  }
  return {
    titel: g.titel, untertitel: g.untertitel,
    aufbauen(spiel, raum) {
      const p = raum.punkte, n = raum.gruppe; H = himmel(spiel.bilder, g.fassungen[''].himmel, g.berge); schnee = schneetreiben({ zahl: spiel.geraet?.leicht ? 2200 : 6000 });
      (p.dach || []).forEach((d, i) => schnee.uniforms.dach.value[i]?.fromArray(d));
      wehen = schwaden({ bereich: raum.grenzen, boden: raum.boden, dach: p.dach }); n.add(H.gruppe, schnee.mesh, wehen.mesh);
      if (p.feuer) { brand = feuer(p.feuer); n.add(brand.mesh); } if (p.rauch) n.add(rauch(p.rauch, { hoch: 24, wind: [-9, -6] }));
      if (p.dampf) { const d = dampf(p.dampf); d.renderOrder = 6; d.userData.ohneSpiegel = true; n.add(d); }
      raum.wetter = { himmel: H, schnee, wehen, brand }; g.aufbauen?.(spiel, raum);
    },
    async betreten(spiel, raum) {
      raum.gewettert = false; const wunsch = new URLSearchParams(location.search).get('variante'); wettern(g.fassungen[wunsch] ? wunsch : '', spiel, raum); await g.betreten?.(spiel, raum);
      ab = spiel.an('variante', v => { if (spiel.raum === raum && (v || '') !== raum.fassung) wettern(g.fassungen[v] ? v : '', spiel, raum); });
    },
    takt(dt, spiel, raum) {
      zeit += dt; H.takt(zeit, dt); schnee.takt(dt); wehen.takt(dt);
      allgemein.flackern.value = f.lampen * (g.brennt ? .78 + .16 * Math.sin(zeit * 9.1) * Math.sin(zeit * 5.3) + .12 * Math.sin(zeit * 21.7) * Math.sin(zeit * 3.1) : 1);
      if (H.wetter.blitz) allgemein.ton.value.fromArray(f.ton).multiplyScalar(1 + H.uniforms.blitz.value * 1.6);
      g.takt?.(dt, spiel, raum, zeit);
    },
    verlassen(spiel, raum) { ab?.(); tag.value = 1; g.verlassen?.(spiel, raum); },
  };
}

/** Nacht auf Nyx: Polarlicht, Sterne, blaues Restlicht. Für alle Gebiete gleich */
export const NACHT = {
  himmel: { sonne: [-.3, .5, -.8], sonnenfarbe: [.05, .07, .10], horizont: [.020, .032, .048], zenit: [.004, .008, .020], glut: [0, 0, 0], wolken: .32, wolkenfarbe: [.010, .014, .020], sterne: 1, ring: .55, polar: .30 },
  dunst: [.012, .019, .029, .010], ton: [.045, .068, .105], grau: .9, schein: 0, schnee: .16, wehen: .09, luft: .13, laut: 1.2, leitlicht: [-.3, 1, -.4], belichtung: 2.3,
};
