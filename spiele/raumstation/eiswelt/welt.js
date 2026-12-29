// Die offene Eiswelt als Raum: gleiche Schnittstelle wie die gebackenen Räume (SCHNITTSTELLEN.md), aber ohne Rand. Wer 12 288 m geradeaus geht, ist wieder da.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { himmel, schneetreiben, schwaden, tag } from '../himmel.js';
import { naturMaterial } from '../natur.js';
import { UMFANG, ORTE } from './orte.js';
import { hoehe, normale, untergrund, rausch, modulo, spanne, SEE } from './gelaende.js';
import { offen, lichtOffen, tageslicht, TAG } from './licht.js';
import { boden } from './boden.js';
import { streu } from './streu.js';
import { bauten } from './bauten.js';
import { schild } from './schild.js';
import { wegstangen } from './wege.js';

export const WERKE = ['nyx1', 'kraftwerk', 'mine', 'wrack', 'sternwarte'];
/** Gebäude, deren Außenansicht es gibt (daten/aussen_<id>) */
export const AUSSEN = ['werkstatt', 'nyx1', 'kraftwerk', 'mine', 'bunker', 'sternwarte', 'depot', 'wrack', 'absturz', 'hafen'];
const NAH = 95, leerbild = () => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; };

/** l: { bilder, stoffe, bauwerk(name), leicht } aus raum.js, stand: { x, z, blick, uhr } wo es weitergeht */
export async function weltraum(l, stand = {}) {
  const st = { x: ORTE.absturz.x + 14, z: ORTE.absturz.z - 20, blick: 0, uhr: .86, ...stand }, gruppe = new T.Group(), leicht = l.leicht;
  const uniforms = { himmelslicht: offen.himmelslicht, bodenlicht: offen.bodenlicht, lampen: offen.lampen }, stoff = l.stoffe.naturOffen ||= naturMaterial(l.bilder, leicht, { uniforms, licht: lichtOffen('1. - .35 * w.w') });
  const grund = boden(stoff, { weit: leicht ? 1050 : 1500, feinheit: leicht ? 1.15 : 1.6 }), haus = bauten(l.bauwerk, AUSSEN), frei = (x, z) => { for (const o of Object.values(ORTE)) if (Math.hypot(spanne(o.x, x), spanne(o.z, z)) < o.platz + 5) return false; return true; }, steine = streu(stoff, frei, { menge: leicht ? .6 : 1 }), stangen = wegstangen(l.stoffe, uniforms);
  const S = schild(WERKE.map(id => ({ id, x: ORTE[id].x, y: ORTE[id].y, z: ORTE[id].z })));
  const H = himmel(l.bilder, { berge: 0 }), schnee = schneetreiben({ zahl: leicht ? 2200 : 6000 }), sonne = new T.DirectionalLight('#fff', 1), wehen = schwaden({ bereich: [-34, 34, -34, 34], boden: (x, z) => hoehe(x + mitte.x, z + mitte.z), zahl: 24 }), mitte = { x: 0, z: 0 };
  sonne.castShadow = true; sonne.shadow.mapSize.setScalar(leicht ? 1024 : 2048); const SW = leicht ? 34 : 52; Object.assign(sonne.shadow.camera, { left: -SW, right: SW, top: SW, bottom: -SW, near: 1, far: 260 }); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .06; sonne.shadow.radius = 2;
  gruppe.add(H.gruppe, S.gruppe, grund.gruppe, steine.gruppe, stangen.gruppe, haus.gruppe, schnee.mesh, wehen.mesh, sonne, sonne.target);
  const kopf = { teile: [], kollision: [], boden: [], punkte: {}, tueren: {}, grenzen: [-1e9, 1e9, -1e9, 1e9], spanne: 1, ursprung: [0, 0, 0], lichtMax: [12, 6], sonde: [st.x, 6, st.z], spiegel: [[-1e5, -1e3, -1e5], [1e5, 1e4, 1e5]], leitlicht: [0, 1, 0], dunst: [.3, .36, .44, .001], belichtung: 2, weite: 2400, schnee: .62 };
  const nv = new T.Vector3(), r = {
    name: 'welt', kopf, gruppe, meshes: [], kollision: [], grenzen: kopf.grenzen, licht0: leerbild(), licht1: leerbild(), lichtMax: kopf.lichtMax, tueren: {}, beweglich: {}, kasten: {}, tafeln: {}, umgebung: null, draussen: true, offen: true, umfang: UMFANG,
    punkte: { start: [st.x, 0, st.z], blick: st.blick, wege: [] }, haus, schild: S, sonne, steine, uhr: st.uhr, sturm: 0, sturmSoll: null, wegBereich: null, wegStand: 0,
    boden(x, z) { return Math.max(hoehe(x, z), haus.boden(x, z)); },
    normale(x, z, aus = nv) { return aus.fromArray(normale(x, z)); },
    untergrund: (x, z) => haus.untergrund(x, z) || untergrund(x, z),
    nah: (x, z) => [r.auge.x + spanne(r.auge.x, x), r.auge.z + spanne(r.auge.z, z)], auge: { x: st.x, z: st.z },
    /** 1 = geht leicht, 0 = zu steil. dx, dz: Richtung */
    steigung(x, z, dx, dz) { const l = Math.hypot(dx, dz); if (l < .05) return 1; const e = .7, auf = (r.boden(x + dx / l * e, z + dz / l * e) - r.boden(x, z)) / e; return 1 - Math.max(0, Math.min(1, (auf - .75) / .55)) + 0; },
    probe(x, y, z, aus = new Float32Array(18)) { const o = offen.himmelslicht.value, u = offen.bodenlicht.value; for (let q = 0; q < 6; q++) { const k = q === 2 ? 1 : q === 3 ? 0 : .5; aus[q * 3] = u.x + (o.x - u.x) * k; aus[q * 3 + 1] = u.y + (o.y - u.y) * k; aus[q * 3 + 2] = u.z + (o.z - u.z) * k; } return aus; },
    netze: () => haus.netze(),
    /** Boden und Felsen für welt.strahl: { abstand, normale, stoff } */
    strahl(o, d, weite) {
      let best = weite, n = null, art = ''; let t = 0, vor = 0; const tief = (t) => o.y + d.y * t - hoehe(o.x + d.x * t, o.z + d.z * t); let h = tief(0);
      if (h > -.5) while (t < best) { vor = t; t += Math.max(.12, Math.min(9, h * (d.y > 0 ? 1.1 : .55))); if (d.y > 0 && o.y + d.y * t > 175) break; h = tief(t); if (h < 0) { let a = vor, b = t; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; tief(m) < 0 ? b = m : a = m; } if (b < best) { best = b; n = new T.Vector3().fromArray(normale(o.x + d.x * b, o.z + d.z * b)); art = 'natur'; } break; } }
      for (const k of nahe) { const s = k[7]; if (!s) continue; const nadel = s.a === 3 || s.a === 4, R = s.r * (nadel ? .3 : .86), cy = s.y + s.r * .32; if (nadel) { const a = d.x * d.x + d.z * d.z, ex = o.x - s.x, ez = o.z - s.z, b = ex * d.x + ez * d.z, q = b * b - a * (ex * ex + ez * ez - R * R); if (q < 0 || a < 1e-6) continue; const u = (-b - Math.sqrt(q)) / a, y = o.y + d.y * u; if (u > .01 && u < best && y > s.y && y < s.y + s.r * .85) { best = u; n = new T.Vector3(ex + d.x * u, .1, ez + d.z * u).normalize(); art = 'natur'; } continue; }
        const ex = o.x - s.x, ey = (o.y - cy) / (s.a === 5 ? .5 : 1), ez = o.z - s.z, dy = d.y / (s.a === 5 ? .5 : 1), a = d.x * d.x + dy * dy + d.z * d.z, b = ex * d.x + ey * dy + ez * d.z, q = b * b - a * (ex * ex + ey * ey + ez * ez - R * R); if (q < 0) continue; const u = (-b - Math.sqrt(q)) / a; if (u > .01 && u < best) { best = u; n = new T.Vector3(ex + d.x * u, ey + dy * u, ez + d.z * u).normalize(); art = 'natur'; } }
      return n && { abstand: best, normale: n, stoff: art };
    },
    entsorgen() { grund.entsorgen(); steine.entsorgen(); sonne.shadow.map?.dispose(); gruppe.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry?.dispose(); if (o.material && !Object.values(l.stoffe).includes(o.material)) [o.material].flat().forEach(m => m.dispose()); } }); gruppe.removeFromParent(); r.licht0.dispose(); r.licht1.dispose(); r.spiegelZiel?.dispose(); },
  };
  let nahe = [], kWo = [1e9, 1e9], wegWo = [1e9, 1e9], hell0 = 1, spiegelUhr = 0, gezaehlt = -1; const hell = v => v.x * .3 + v.y * .5 + v.z * .2, v = new T.Vector3(), achse = new T.Vector3(), seit = new T.Vector3(), hoch = new T.Vector3();
  /** Tageszeit (0 bis 1, 0,5 = Mittag) an einer Stelle: Wer nach Osten reist, reist in den Abend */
  r.tageszeit = (x = r.auge.x) => { const t = r.uhr + x / UMFANG; return t - Math.floor(t); };
  r.licht = (x, z) => tageslicht(r.tageszeit(x), r.sturm);
  function beleuchten(spiel) {
    const L = r.licht(r.auge.x), u = H.uniforms, a = allgemein; r.nacht = L.nacht; u.sonne.value.copy(L.richtung); u.sonnenfarbe.value.copy(L.sonne); u.zenit.value.copy(L.zenit); u.horizont.value.copy(L.horizont); u.glut.value.copy(L.glut); u.wolkenfarbe.value.copy(L.wolken); u.sterne.value = L.sterne; u.polar.value = L.polar; u.wolken.value = .5 + .45 * r.sturm; u.ring.value = .8 * (1 - r.sturm); u.schein.value = 1 - r.sturm;
    // nachts scheint der Ring des Planeten
    const e = L.richtung.y, mond = e < -.02, k = mond ? Math.min(1, (-.02 - e) * 6) : Math.min(1, (e + .02) * 7); v.copy(mond ? achse.set(-.35, .72, -.55).normalize() : L.richtung); if (!mond) v.y = Math.max(v.y, .06); v.normalize(); if (mond) sonne.color.setRGB(.055, .085, .13); else sonne.color.setRGB(L.sonne.x, L.sonne.y, L.sonne.z); sonne.intensity = Math.PI * .55 * k * (mond ? 1 - r.sturm * .8 : 1);
    offen.himmelslicht.value.copy(L.zenit).multiplyScalar(1.0).addScaledVector(L.horizont, .34).addScaledVector(L.glut, .06); offen.bodenlicht.value.copy(offen.himmelslicht.value).multiplyScalar(.52).addScaledVector(L.sonne, .055 * Math.max(0, e)); offen.lampen.value = .25 + .75 * Math.max(L.nacht, r.sturm);
    a.draussen.value = 1; a.ton.value.set(1, 1, 1); a.grau.value = 0; tag.value = Math.max(.12, Math.min(1, hell(L.horizont) / .42)); a.leitlicht.value.copy(v);
    // Schattenkarte folgt dem Spieler in ganzen Bildpunkten, sonst flimmern die Kanten
    const raster = 2 * SW / sonne.shadow.mapSize.x; seit.set(0, 1, 0).cross(v).normalize(); hoch.copy(v).cross(seit); const y = spiel.ich.hoehe || 0, p = achse.set(r.auge.x, y, r.auge.z), s = Math.round(p.dot(seit) / raster) * raster, h = Math.round(p.dot(hoch) / raster) * raster, t = p.dot(v); sonne.target.position.set(0, 0, 0).addScaledVector(seit, s).addScaledVector(hoch, h).addScaledVector(v, t); sonne.position.copy(sonne.target.position).addScaledVector(v, 130);
    const dicht = .00075 + .013 * r.sturm ** 2, D = spiel.post.ende.uniforms; D.dunst.value.set(L.horizont.x, L.horizont.y, L.horizont.z, dicht); D.belichtung.value = L.belichtung; r.jetzt = hell(offen.himmelslicht.value);
  }
  function kollision(x, z) {
    if (Math.hypot(x - kWo[0], z - kWo[1]) < 6 && gezaehlt === haus.alle.filter(b => b.bau).length) return; kWo = [x, z]; gezaehlt = haus.alle.filter(b => b.bau).length; nahe = steine.hindernisse(x, z, NAH, []); haus.kaesten(x, z, NAH, nahe); r.eigene?.forEach(k => nahe.push(k)); r.kollision.length = 0; r.kollision.push(...nahe);
    if (Math.hypot(x - wegWo[0], z - wegWo[1]) > 22) { wegWo = [x, z]; r.wegBereich = [x - 62, x + 62, z - 62, z + 62]; r.wegStand++; }
  }
  Object.assign(r, {
    vorort(x, z) { grund.sofort(x, z); steine.takt(x, z); },
    /** Platz vor der Tür eines Gebäudes, Blick vom Haus weg: { ort: [x, y, z], blick (Grad) } */
    async vorTuer(id) {
      const o = ORTE[id]; let [x, z] = r.nah(o.x, o.z); await haus.sofort(x, z); const p = haus.ort(id, 'tuer'); if (!p || !haus.hat(id)) { const [a, b] = [x + 14, z - 20]; return { ort: [a, 0, b], blick: 0 }; }
      const k = haus.kaesten(p[0], p[2], 9, []); let best = -1, w = 0; for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, qx = p[0] + Math.sin(a) * 2.2, qz = p[2] + Math.cos(a) * 2.2, d = Math.min(9, ...k.map(q => { const c = Math.cos(q[4]), s = Math.sin(q[4]), dx = qx - q[0], dz = qz - q[1]; return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - q[2]), Math.max(0, Math.abs(dx * s + dz * c) - q[3])); })); if (d > best) { best = d; w = a; } }
      return { ort: [p[0] + Math.sin(w) * 1.6, 0, p[2] + Math.cos(w) * 1.6], blick: (w + Math.PI) * 180 / Math.PI };
    },
    /** Freie Stelle im Umkreis, zum Beispiel für ein Fahrzeug: [x, z] */
    freierPlatz(x, z, weit) { const l = haus.kaesten(x, z, weit + 8, steine.hindernisse(x, z, weit + 8, [])); let best = null, gut = -1; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, qx = x + Math.sin(a) * weit, qz = z + Math.cos(a) * weit, d = Math.min(8, ...l.map(q => Math.hypot(q[0] - qx, q[1] - qz) - Math.hypot(q[2], q[3]))) - Math.abs(r.boden(qx, qz) - r.boden(x, z)); if (d > gut || !best) { gut = d; best = [qx, qz]; } } return best; },
    /** Spitze des Schildmasts eines Werks */
    mast(id) { const o = ORTE[id], p = haus.ort(id, 'mast'); if (p && haus.hat(id) && haus.punkt(id, 'mast')) return p; const [x, z] = r.nah(o.x, o.z); return [x, o.y + 12, z]; },
    async vorbereiten() { if (st.bei) { r.auge.x = ORTE[st.bei].x; r.auge.z = ORTE[st.bei].z; const p = await r.vorTuer(st.bei); st.x = r.auge.x = p.ort[0]; st.z = r.auge.z = p.ort[2]; r.punkte.start = p.ort; r.punkte.blick = p.blick; } await haus.sofort(st.x, st.z); grund.sofort(st.x, st.z); steine.takt(st.x, st.z); stangen.takt(st.x, st.z); kollision(st.x, st.z); },
    beginnen(spiel) { spiel.renderer.shadowMap.enabled = true; spiel.renderer.shadowMap.type = T.PCFShadowMap; spiel.kamera.far = 2600; spiel.kamera.updateProjectionMatrix(); r.auge.x = st.x; r.auge.z = st.z; r.takt(.001, spiel); hell0 = r.jetzt; },
    enden(spiel) { spiel.renderer.shadowMap.enabled = false; spiel.kamera.far = 900; spiel.kamera.updateProjectionMatrix(); allgemein.draussen.value = 0; tag.value = 1; },
    takt(dt, spiel) {
      const x = spiel.laeuft || spiel.raum === r ? spiel.ich.x : st.x, z = spiel.raum === r ? spiel.ich.z : st.z; r.auge.x = x; r.auge.z = z; r.uhr = (r.uhr + dt / (TAG * 60)) % 1;
      const w = Math.max(0, Math.min(1, (rausch(modulo(x + spiel.zeit * 9), z, 3072, 40) * .8 + rausch(modulo(x + spiel.zeit * 14), z, 1024, 41) * .5 - .34) * 3)); r.sturm += ((r.sturmSoll ?? w) - r.sturm) * Math.min(1, dt * .12);
      grund.takt(x, z, leicht ? 4 : 3); steine.takt(x, z); stangen.takt(x, z); haus.takt(x, z); kollision(x, z); S.takt(dt, r.mast); beleuchten(spiel); H.takt(spiel.zeit, dt);
      schnee.uniforms.staerke.value = .10 + .75 * r.sturm; schnee.wind.set(-1.6 - 2 * r.sturm, -.9); schnee.takt(dt); mitte.x = x; mitte.z = z; wehen.mesh.position.set(x, 0, z); wehen.uniforms.dichte.value = .10 + .22 * r.sturm; wehen.wind[0] = -1.8 - 6 * r.sturm; wehen.wind[1] = -1; wehen.takt(dt); spiel.klang.umgebung?.('draussen', .9 + 2 * r.sturm);
      // Spiegelungen: Helligkeit mitführen, selten neu aufnehmen
      spiegelUhr += dt; const v = r.jetzt / hell0; allgemein.spiegel.value = Math.min(2.5, v); if (spiegelUhr > 45 && (v < .45 || v > 2.2)) { spiegelUhr = 0; allgemein.sondenOrt.value.set(x, (spiel.ich.hoehe || 0) + 5, z); spiel.spiegeln(); hell0 = r.jetzt; }
    },
  });
  return r;
}
