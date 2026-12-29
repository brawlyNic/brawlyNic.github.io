// Lädt einen Raum (Geometrie, vorberechnetes Licht, Türen, Lichtproben), nimmt seine Spiegelung auf und räumt ihn wieder weg.
import * as T from './three.min.js';
import { allgemein, stationMaterial, kleberMaterial, schirmMaterial, blattMaterial } from './material.js';
import { naturMaterial } from './natur.js';
import { offen, lichtOffen } from './eiswelt/licht.js';

const GEMEINSAM = { kleber: 'kleber.webp', schirme: 'schirme.webp', planet: 'planet.webp' }, RAUM = { raum: 'raum.bin', licht0: 'licht0.webp', licht1: 'licht1.webp' };
for (const k of ['lack', 'metall', 'boden', 'weich']) for (const e of ['n', 'm']) GEMEINSAM[k + '_' + e] = `${k}_${e}.webp`;
const ARTEN = { u2: Uint16Array, i2: Int16Array, i1: Int8Array, u1: Uint8Array }, NAME = { pos: 'position', nrm: 'normal', uv: 'duv' };
const NATUR = { fels: 'nyx/fels.webp', schnee: 'nyx/schnee.webp', eis: 'nyx/eis.webp', wolken: 'nyx/wolken.webp' };
const KACHEL = { lack: 1.6, metall: 1.1, boden: .62, weich: .5 }, STAERKE = { lack: .9, metall: .7, boden: 1, weich: .8 };

export function lader(renderer, feinheit) {
  const geholt = new Map(), bilder = {}, stoffe = {}, geteilt = {}; let spiegelbild = null;
  let fertig = 0, gesamt = 0, melde = () => {};
  async function hole(pfad) {
    const a = await fetch('daten/' + pfad); if (!a.ok) throw new Error(pfad);
    gesamt += +a.headers.get('content-length') || 6e5; const l = a.body.getReader(), teile = [];
    for (;;) { const { done, value } = await l.read(); if (done) break; teile.push(value); fertig += value.length; melde(Math.min(1, fertig / gesamt)); }
    return new Blob(teile);
  }
  const holeAlle = (liste, ordner = '') => Promise.all(Object.entries(liste).map(async ([n, d]) => [n, await hole(ordner + d)])).then(Object.fromEntries);
  /** Dateien eines Raums schon einmal holen, damit der Wechsel schnell geht */
  function vorladen(name) {
    if (name === 'welt') return import('./eiswelt/welt.js').then(() => naturLaden());
    if (!geholt.has(name)) { const p = holeAlle(RAUM, name + '/'); geholt.set(name, p); p.catch(() => geholt.delete(name)); }
    return geholt.get(name);
  }
  async function textur(blob, o = {}) {
    const bild = await createImageBitmap(blob, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new T.Texture(bild); t.flipY = false; t.generateMipmaps = !o.glatt; t.minFilter = o.glatt ? T.LinearFilter : T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
    if (o.kachel) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = o.glatt ? 1 : Math.min(feinheit, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
  }
  async function gemeinsames() {
    const da = await holeAlle(GEMEINSAM);
    await Promise.all(Object.keys(da).map(async n => { bilder[n] = await textur(da[n], { kachel: /_/.test(n) || n === 'planet' }); }));
    for (const k in KACHEL) { const m = stoffe[k] = stationMaterial(bilder[k + '_n'], bilder[k + '_m'], STAERKE[k]); m.defines.KACHEL = (1 / 1024 / KACHEL[k]).toFixed(8); }
    stoffe.kleber = kleberMaterial(bilder.kleber); stoffe.schirm = schirmMaterial(bilder.schirme); stoffe.blatt = blattMaterial();
  }

  /** Oberflächen des Planeten, erst beim ersten Gebiet draußen */
  let naturHolen = null;
  const naturLaden = () => naturHolen ||= (async () => {
    const da = await holeAlle(NATUR); await Promise.all(Object.keys(da).map(async n => { bilder[n] = await textur(da[n], { kachel: true }); })); stoffe.natur = naturMaterial(bilder, feinheit < 8);
  })().catch(f => { naturHolen = null; throw f; });

  /** Offene Welt: stand sagt, wo und zu welcher Tageszeit es weitergeht */
  async function welt(stand) { await naturLaden(); const { weltraum } = await import('./eiswelt/welt.js'), r = await weltraum({ bilder, stoffe, leicht: feinheit < 8, bauwerk: name => laden(name, null, true) }, stand); await r.vorbereiten(); return r; }
  /** Stoffe eines Gebäudes draußen: eigene Lightmap als Umgebungsverdeckung und Lampenlicht, dazu echte Sonne */
  function aussenstoffe(kopf, licht0, licht1, tafel) {
    const o = { licht: lichtOffen('min(1.3, dot(l0 * l0 * l0, vec3(.333)) * lichtMax.x)', '+ l1 * l1 * l1 * lichtMax.y * flackern * lampen').replace('vec3 nw', 'vec3 l0 = texture2D(licht0, vLm).rgb, l1 = texture2D(licht1, vLm).rgb; vec3 nw'), uniforms: { himmelslicht: offen.himmelslicht, bodenlicht: offen.bodenlicht, lampen: offen.lampen, strom: { value: 1 }, licht0: { value: licht0 }, licht1: { value: licht1 }, lichtMax: { value: new T.Vector2(...kopf.lichtMax) }, schnee: { value: kopf.schnee || 0 } } }, aus = {};
    for (const k in KACHEL) { aus[k] = stationMaterial(bilder[k + '_n'], bilder[k + '_m'], STAERKE[k], o); aus[k].defines.KACHEL = (1 / 1024 / KACHEL[k]).toFixed(8); } aus.kleber = kleberMaterial(tafel || bilder.kleber, o); aus.schirm = stoffe.schirm; return aus;
  }

  async function laden(name, stand, draussen) {
    if (name === 'welt') return welt(stand);
    const da = await vorladen(name); geholt.delete(name);
    const p = await new Response(da.raum.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(p).getUint32(0, true), ab = 4 + l;
    const kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(p, 4, l))), [licht0, licht1] = await Promise.all([textur(da.licht0, { glatt: 1 }), textur(da.licht1, { glatt: 1 })]);
    const r = { name, kopf, punkte: kopf.punkte, gruppe: new T.Group(), meshes: [], kollision: kopf.kollision, grenzen: kopf.grenzen, licht0, licht1, lichtMax: kopf.lichtMax, tueren: {}, beweglich: {}, kasten: {}, tafeln: {}, umgebung: null };
    if (kopf.teile.some(t => t.name === 'natur')) await naturLaden();
    for (const [n, i] of Object.entries(kopf.kasten || {})) r.kasten[n] = kopf.kollision[i];
    for (const n of kopf.tafeln || []) r.tafeln[n] = kopf.tafelort ? await (geteilt[kopf.tafelort + n] ||= hole(`${kopf.tafelort}/${n}.webp`).then(b => textur(b))) : await textur(await hole(`${name}/${n}.webp`));
    const st = draussen ? aussenstoffe(kopf, licht0, licht1, r.tafeln.kleber) : stoffe;
    for (const [n, schub] of Object.entries(kopf.beweglich || {})) {
      // lage stellt die Achsen des Bauteils her, kern nimmt sie wieder zurück: dreh.rotation gilt so an jeder Wand gleich
      const [sx, sy, sz, x, y, z, w = 0] = schub, g = r.beweglich[n] = new T.Group(), lage = new T.Group(), dreh = g.userData.dreh = new T.Group(), kern = g.userData.kern = new T.Group(); g.userData.schub = new T.Vector3(sx, sy, sz);
      lage.position.set(x, y, z); lage.rotation.y = w; kern.rotation.y = -w; kern.position.set(-x, -y, -z).applyAxisAngle(new T.Vector3(0, 1, 0), -w); g.add(lage.add(dreh.add(kern))); r.gruppe.add(g);
    }
    for (const teil of kopf.teile) {
      const g = new T.BufferGeometry(), d = new Int32Array(p, ab + teil.index, teil.anzahl), ix = teil.ecken > 65535 ? new Uint32Array(d.length) : new Uint16Array(d.length);
      for (let i = 0, s = 0; i < d.length; i++) ix[i] = s += d[i];
      g.setIndex(new T.BufferAttribute(ix, 1));
      for (const [f, [o, art, n]] of Object.entries(teil.felder)) g.setAttribute(NAME[f] || f, new T.BufferAttribute(new ARTEN[art](p, ab + o, teil.ecken * n), n, f !== 'uv'));
      const m = new T.Mesh(g, st[teil.name]); m.scale.setScalar(kopf.spanne); m.position.fromArray(kopf.ursprung); m.frustumCulled = false; m.name = teil.name; if (draussen) { m.frustumCulled = true; g.computeBoundingSphere(); g.boundingSphere.radius += 60 / kopf.spanne; if (!m.material.envMap) m.material.envMap = spiegelbild; }
      if (teil.name === 'kleber') m.renderOrder = 1;
      (teil.an ? r.beweglich[teil.an].userData.kern : r.gruppe).add(m); if (teil.name !== 'blatt') r.meshes.push(m);
    }
    if (draussen) { r.stoffe = st; return r; }
    const feld = kopf.hoehen && gelaende(kopf.hoehen); r.boden = bodenhoehe(kopf.boden || [], feld); r.draussen = !!feld;
    r.untergrund = (x, z) => { for (const [x0, x1, z0, z1, art] of kopf.punkte.fest || []) if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return art || 'platte'; return feld ? feld.art(x, z) : 'platte'; }; r.probe = lichtproben(kopf.proben);
    r.entsorgen = () => {
      r.gruppe.traverse(o => { o.geometry?.dispose(); if (o.material && !Object.values(stoffe).includes(o.material)) for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); } });
      r.gruppe.removeFromParent(); licht0.dispose(); licht1.dispose(); if (!kopf.tafelort) Object.values(r.tafeln).forEach(t => t.dispose()); r.spiegelZiel?.dispose();
    };
    return r;
  }

  /** Licht, Spiegelung und Lichtsäulen auf diesen Raum einstellen. Danach darf gezeichnet werden. */
  function einsetzen(r, szene, post) {
    const k = r.kopf, a = allgemein;
    a.licht0.value = r.licht0; a.licht1.value = r.licht1; a.lichtMax.value.fromArray(k.lichtMax); a.flackern.value = 1; a.strom.value = a.abnutzung.value = 1; a.draussen.value = a.grau.value = 0; a.ton.value.set(1, 1, 1);
    a.sondenOrt.value.fromArray(k.sonde); a.spiegelMin.value.fromArray(k.spiegel[0]); a.spiegelMax.value.fromArray(k.spiegel[1]); a.leitlicht.value.fromArray(k.leitlicht).normalize();
    stoffe.kleber.userData.tafel.value = r.tafeln.kleber || bilder.kleber; stoffe.schirm.userData.tafel.value = r.tafeln.schirme || bilder.schirme;
    post.raum(k); szene.add(r.gruppe); r.gruppe.updateMatrixWorld(true);
    a.schnee.value = k.schnee || 0; spiegeln(r, szene);
  }
  /** Umgebung einmal aufnehmen: daraus entstehen die Spiegelungen auf Boden und Metall. Noch einmal nötig, wenn sich das Wetter ändert */
  function spiegeln(r, szene) {
    const a = allgemein; r.spiegelZiel?.dispose();
    const wuerfel = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType }), auge = new T.CubeCamera(.1, 900, wuerfel), weg = [];
    szene.traverse(o => { if (o.visible && (o.userData.ohneSpiegel || o.isLight || o.parent === szene && o !== r.gruppe)) { o.visible = false; weg.push(o); } });
    auge.position.copy(a.sondenOrt.value); szene.add(auge); a.spiegel.value = 0; auge.update(renderer, szene); a.spiegel.value = 1; szene.remove(auge);
    const pm = new T.PMREMGenerator(renderer); r.spiegelZiel = pm.fromCubemap(wuerfel.texture); r.umgebung = r.spiegelZiel.texture; pm.dispose(); wuerfel.dispose();
    weg.forEach(o => { o.visible = true; });
    for (const n in stoffe) if (n !== 'schirm') { const m = stoffe[n]; if (!m.envMap) m.needsUpdate = true; m.envMap = r.umgebung; }
    spiegelbild = r.umgebung; for (const b of r.haus?.alle || []) for (const m of Object.values(b.bau?.stoffe || {})) if (m.isMeshStandardMaterial) { m.envMap = r.umgebung; m.needsUpdate = true; }
  }
  return { gemeinsames, laden, vorladen, einsetzen, spiegeln, bilder, set fortschritt(f) { melde = f; } };
}

/** Flächen und Rampen: [x0, x1, z0, z1, Höhe bei x0/z0, Höhe bei x1/z1, 'x' oder 'z'] */
const bodenhoehe = (liste, feld) => (x, z) => {
  let h = feld ? feld.hoehe(x, z) : -Infinity;
  for (const [x0, x1, z0, z1, a, b = a, achse] of liste) if (x >= x0 && x <= x1 && z >= z0 && z <= z1) h = Math.max(h, a + (b - a) * (achse === 'x' ? (x - x0) / (x1 - x0) : achse === 'z' ? (z - z0) / (z1 - z0) : 0));
  return h === -Infinity ? 0 : h;                 // auch Gruben: Höhe unter 0
};

/** Höhenfeld draußen: Höhe und Untergrund ('schnee', 'eis', 'fels') an jeder Stelle */
function gelaende(k) {
  const roh = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), h = new Uint16Array(roh(k.werte).buffer), art = roh(k.art), f = (k.bis - k.von) / 65535, NAMEN = ['schnee', 'eis', 'fels'];
  return {
    hoehe(x, z) {
      const u = Math.max(0, Math.min(k.nx - 1.001, (x - k.x0) / k.schritt)), v = Math.max(0, Math.min(k.nz - 1.001, (z - k.z0) / k.schritt)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * k.nx + i;
      return k.von + f * ((h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + k.nx] * (1 - a) + h[o + k.nx + 1] * a) * b);
    },
    art: (x, z) => NAMEN[art[Math.max(0, Math.min(k.nz - 1, Math.round((z - k.z0) / k.schritt))) * k.nx + Math.max(0, Math.min(k.nx - 1, Math.round((x - k.x0) / k.schritt)))]],
  };
}

/** Umgebungslicht an einer Stelle: 18 Werte, je Richtung (+x −x +y −y +z −z) eine Farbe */
function lichtproben(k) {
  if (!k) return (x, y, z, aus = new Float32Array(18)) => aus.fill(.08);
  const roh = Uint8Array.from(atob(k.werte), c => c.charCodeAt(0)), [nx, ny, nz] = k.zahl, w = new Float32Array(roh.length);
  for (let i = 0; i < roh.length; i++) w[i] = (roh[i] / 255) ** 3 * k.max;
  const f = (v, n) => { const c = Math.max(0, Math.min(n - 1.001, v)), i = Math.floor(c); return [i, c - i]; };
  return (x, y, z, aus = new Float32Array(18)) => {
    const [i, a] = f((x - k.von[0]) / k.schritt[0], nx), [j, b] = f((y - k.von[1]) / k.schritt[1], ny), [l, c] = f((z - k.von[2]) / k.schritt[2], nz); aus.fill(0);
    for (let q = 0; q < 8; q++) {
      const g = (q & 1 ? a : 1 - a) * (q & 2 ? b : 1 - b) * (q & 4 ? c : 1 - c); if (g < 1e-4) continue;
      const o = ((Math.min(nz - 1, l + (q >> 2)) * ny + Math.min(ny - 1, j + (q >> 1 & 1))) * nx + Math.min(nx - 1, i + (q & 1))) * 18;
      for (let e = 0; e < 18; e++) aus[e] += w[o + e] * g;
    }
    return aus;
  };
}

/** Türen aus den Raumdaten: gehen vor dem Spieler auf und führen in den Zielraum */
export function tueren(spiel, raum, code, ziele, gibtEs) {
  const lampe = { gruen: new T.Color(.25, 2.2, .7), rot: new T.Color(3, .22, .1) };
  for (const [name, d] of Object.entries(raum.kopf.tueren || {})) {
    const wunsch = code.tueren?.[name], ziel = ziele[raum.name + '.' + name], t = raum.tueren[name] = {
      name, ort: d.ort, ziel, offen: 0, zu: !gibtEs(ziel), grund: 'Verriegelt', halten: false, blaetter: d.blaetter.map(b => raum.beweglich[b]),
      sperren(text = 'Verriegelt') { t.zu = true; t.grund = text; t.farbe(); }, freigeben() { if (gibtEs(ziel) || !ziel) t.zu = false; t.farbe(); return !t.zu; },
      farbe() { t.licht?.color.copy(t.zu ? lampe.rot : lampe.gruen); },
    };
    if (d.lampe) {
      t.licht = new T.MeshBasicMaterial(); const m = new T.Mesh(new T.BoxGeometry(.5, .035, .02), t.licht); m.position.fromArray(d.lampe); m.rotation.y = Math.atan2(-d.raus[0], -d.raus[1]); raum.gruppe.add(m); t.farbe();
    }
    let gemeldet = false, gesagt = false, frage = null;
    t.takt = dt => {
      const dx = spiel.ich.x - d.ort[0], dz = spiel.ich.z - d.ort[2], tief = dx * d.raus[0] + dz * d.raus[1], quer = Math.abs(dx * d.raus[1] - dz * d.raus[0]), nah = tief > -2.4 && quer < d.breite / 2 + .9 && !spiel.kameraFuehrung;
      if (wunsch) {                       // von Hand: Knopf statt Automatik
        const f = nah && !t.zu; if (f && !frage) spiel.benutzen = frage = { text: wunsch, tun: () => spiel.wechseln(ziel) }; else if (!f && frage) { if (spiel.benutzen === frage) spiel.benutzen = null; frage = null; }
      } else {
        const auf = t.halten || nah && !t.zu; t.offen = Math.max(0, Math.min(1, t.offen + (auf ? dt : -dt) / 1.1)); const e = t.offen * t.offen * (3 - 2 * t.offen);
        for (const b of t.blaetter) b.position.copy(b.userData.schub).multiplyScalar(e);
        for (const i of d.kaesten) raum.kollision[i][6] = t.offen < .7;
        if (auf && !gemeldet) { gemeldet = true; spiel.klang.tuer?.(); spiel.melde('tuer', t); } if (!auf && t.offen === 0) gemeldet = false;
        if (tief > d.tiefe * .55 && quer < d.breite / 2 && ziel && !t.zu) spiel.wechseln(ziel);
      }
      if (nah && t.zu && !gesagt && tief > -1.6) { gesagt = true; if (t.grund) spiel.hinweis(t.grund); } else if (!nah) gesagt = false;
    };
  }
}

// ---------- Licht für alles, was sich bewegt ----------
const PROBE_KOPF = `uniform vec3 probe[6]; uniform float strom, spiegel, draussen, grau; uniform vec3 ton;
vec3 probenLicht(vec3 n) { vec3 q = n * n, l = q.x * (n.x > 0. ? probe[0] : probe[1]) + q.y * (n.y > 0. ? probe[2] : probe[3]) + q.z * (n.z > 0. ? probe[4] : probe[5]); return mix(l, vec3(dot(l, vec3(.3, .5, .2))), grau) * ton * mix(strom, 1., draussen); }
#include <common>`;
const PROBE_LICHT = `{ vec3 nw = inverseTransformDirection(normal, viewMatrix); vec3 vor = probenLicht(nw); irradiance += vor * PI;
#if defined(ENVMAP_TYPE_PMREM) && defined(RE_IndirectSpecular)
vec3 r = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); float hell = dot(probenLicht(r) + vor, vec3(.15, .25, .1));
radiance += textureLod(envMap, envMapRotation * r, roughnessToMip(material.roughness)).rgb * spiegel * mix(.12, 1., smoothstep(0., .22, hell));
#endif
}`;
/** Eine Stelle, deren Licht mehrere Stoffe teilen */
export function probenlicht() {
  const werte = Array.from({ length: 6 }, () => new T.Vector3()), puffer = new Float32Array(18), zeiger = { value: werte }; let frisch = true;
  return {
    setze(raum, p, dt = 1) { raum.probe(p.x, p.y, p.z, puffer); const k = frisch ? 1 : 1 - Math.exp(-dt * 8); frisch = false; werte.forEach((w, i) => { w.x += (puffer[i * 3] - w.x) * k; w.y += (puffer[i * 3 + 1] - w.y) * k; w.z += (puffer[i * 3 + 2] - w.z) * k; }); },
    neu() { frisch = true; },
    stoff(m) {
      const vorher = m.onBeforeCompile, schluessel = m.customProgramCacheKey;
      m.onBeforeCompile = function (s, r) { vorher.call(this, s, r); s.uniforms.probe = zeiger; for (const u of ['strom', 'spiegel', 'draussen', 'grau', 'ton']) s.uniforms[u] = allgemein[u];
        s.fragmentShader = s.fragmentShader.replace('#include <common>', PROBE_KOPF).replace('#include <lights_fragment_maps>', PROBE_LICHT); };
      m.customProgramCacheKey = function () { return schluessel.call(this) + 'probe'; }; m.needsUpdate = true; return m;
    },
  };
}
