// Erebos – Raum 1: das verlassene Beobachtungsdeck. Geometrie und Licht entstehen in werkzeug/raumstation.
import * as T from './three.min.js';
import { allgemein, stationMaterial, kleberMaterial, schirmMaterial } from './material.js';
import { weltall, fensterglas, hologramm, staub, dampf, funken, Nachbearbeitung } from './effekte.js';
import { steuerung } from './steuerung.js';
import { ton } from './ton.js';

const $ = id => document.getElementById(id), canvas = $('c');
const amHandy = matchMedia('(pointer: coarse)').matches;
$('hilfe').textContent = amHandy ? 'Linker Daumen: laufen. Rechter Daumen: umschauen.' : 'WASD: laufen. Maus: umschauen. Umschalt: rennen. Esc: Pause.';
const merken = (k, v) => { try { if (v === undefined) return localStorage.getItem('erebos:' + k); localStorage.setItem('erebos:' + k, v); } catch { return null; } };

let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch { $('los').textContent = 'Dein Browser zeigt kein 3D (WebGL 2)'; throw new Error('WebGL 2 fehlt'); }
renderer.toneMapping = T.NoToneMapping;
renderer.outputColorSpace = T.LinearSRGBColorSpace;     // Farbumwandlung macht die Nachbearbeitung

// ---------- Laden ----------
const DATEIEN = { raum: 'raum.bin', licht0: 'licht0.webp', licht1: 'licht1.webp', kleber: 'kleber.webp', schirme: 'schirme.webp', planet: 'planet.webp' };
for (const k of ['lack', 'metall', 'boden', 'weich']) for (const e of ['n', 'm']) DATEIEN[k + '_' + e] = `${k}_${e}.webp`;
async function laden() {
  const namen = Object.keys(DATEIEN), da = {}; let bytes = 0;
  await Promise.all(namen.map(async n => {
    const a = await fetch('daten/' + DATEIEN[n]); if (!a.ok) throw new Error(DATEIEN[n]);
    const l = a.body.getReader(), teile = [];
    for (;;) { const { done, value } = await l.read(); if (done) break; teile.push(value); bytes += value.length; $('balken').firstElementChild.style.width = Math.min(96, bytes / GESAMT * 100) + '%'; }
    da[n] = new Blob(teile);
  }));
  return da;
}
const GESAMT = 5.35e6;
async function textur(blob, o = {}) {
  const bild = await createImageBitmap(blob, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const t = new T.Texture(bild); t.flipY = false; t.generateMipmaps = !o.glatt; t.minFilter = o.glatt ? T.LinearFilter : T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
  if (o.kachel) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = o.glatt ? 1 : Math.min(amHandy ? 4 : 8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
}
async function entpacken(blob) {
  const p = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(p).getUint32(0, true);
  return [JSON.parse(new TextDecoder().decode(new Uint8Array(p, 4, l))), p, 4 + l];
}
const ARTEN = { u2: Uint16Array, i2: Int16Array, i1: Int8Array, u1: Uint8Array }, NAME = { pos: 'position', nrm: 'normal', uv: 'duv' };
function netz(kopf, puffer, ab, teil, material) {
  const g = new T.BufferGeometry(), d = new Int32Array(puffer, ab + teil.index, teil.anzahl), ix = new Uint32Array(d.length);
  for (let i = 0, s = 0; i < d.length; i++) ix[i] = s += d[i];
  g.setIndex(new T.BufferAttribute(ix, 1));
  for (const [f, [o, art, n]] of Object.entries(teil.felder)) g.setAttribute(NAME[f] || f, new T.BufferAttribute(new ARTEN[art](puffer, ab + o, teil.ecken * n), n, f !== 'uv'));
  const m = new T.Mesh(g, material); m.scale.setScalar(kopf.spanne); m.position.fromArray(kopf.ursprung); m.frustumCulled = false; m.updateMatrixWorld(); m.matrixAutoUpdate = false; return m;
}

const szene = new T.Scene(), kamera = new T.PerspectiveCamera(72, 1, .06, 900); kamera.rotation.order = 'YXZ';
const klang = ton(), post = new Nachbearbeitung(renderer);
let kopf, ich, all, holo, funke, helm, warn, warnZiel;

async function aufbauen() {
  const da = await laden(), [k, puffer, ab] = await entpacken(da.raum); kopf = k;
  const t = {}; await Promise.all(Object.keys(DATEIEN).filter(n => n !== 'raum').map(async n => { t[n] = await textur(da[n], { glatt: n.startsWith('licht'), kachel: /_/.test(n) || n === 'planet' }); }));
  allgemein.licht0.value = t.licht0; allgemein.licht1.value = t.licht1; allgemein.lichtMax.value.fromArray(kopf.lichtMax);
  const KACHEL = { lack: 1.6, metall: 1.1, boden: .62, weich: .5 }, stoffe = [];
  for (const teil of kopf.teile) {
    let m;
    if (teil.name === 'schirm') m = schirmMaterial(t.schirme);
    else if (teil.name === 'kleber') { m = kleberMaterial(t.kleber); stoffe.push(m); }
    else { m = stationMaterial(t[teil.name + '_n'], t[teil.name + '_m'], { lack: .9, metall: .7, boden: 1, weich: .8 }[teil.name]); m.defines.KACHEL = (1 / 1024 / KACHEL[teil.name]).toFixed(8); stoffe.push(m); }
    const n = netz(kopf, puffer, ab, teil, m); if (teil.name === 'kleber') n.renderOrder = 1; szene.add(n);
  }
  all = weltall(t.planet); szene.add(all.gruppe);
  const glas = fensterglas(); glas.renderOrder = 2; szene.add(glas);
  holo = hologramm(); holo.gruppe.position.fromArray(kopf.punkte.holo); szene.add(holo.gruppe);
  funke = funken(kopf.punkte.funken);
  const beweglich = [staub(), dampf(kopf.punkte.dampf), funke.mesh]; beweglich.forEach(b => { b.renderOrder = 3; szene.add(b); });

  helm = new T.SpotLight('#dcebff', 9, 13, .62, .85, 1.6); szene.add(helm, helm.target);
  warn = new T.SpotLight('#ff2410', 34, 14, .7, .8, 1.5); warn.position.fromArray(kopf.punkte.warnlicht); warnZiel = warn.target; szene.add(warn, warnZiel);

  // Umgebung einmal aufnehmen: daraus entstehen die Spiegelungen auf Boden und Metall
  const wuerfel = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType }), auge = new T.CubeCamera(.1, 900, wuerfel);
  auge.position.copy(allgemein.sondenOrt.value); szene.add(auge); [holo.gruppe, helm, warn, ...beweglich].forEach(o => { o.visible = false; });
  all.takt(0); allgemein.spiegel.value = 0; auge.update(renderer, szene);
  const pm = new T.PMREMGenerator(renderer), umgebung = pm.fromCubemap(wuerfel.texture).texture; pm.dispose(); wuerfel.dispose(); szene.remove(auge);
  stoffe.forEach(m => { m.envMap = umgebung; m.needsUpdate = true; }); allgemein.spiegel.value = 1;
  [holo.gruppe, helm, warn, ...beweglich].forEach(o => { o.visible = true; });

  ich = steuerung(canvas, kopf.kollision, kopf.punkte.start); ich.schritt = klang.schritt; ich.sperren = sperren;
  ich.tempo = +(merken('tempo') || 1);
}

// ---------- Bildgröße und Qualität ----------
let guete = merken('grafik') || 'auto', faktor = 1, langsam = 0, schnell = 0;
function groesse() {
  const b = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, guete === 'sparsam' ? 1.1 : 2) * (guete === 'auto' ? faktor : 1);
  const px = Math.max(320, Math.round(b * dpr)), py = Math.max(200, Math.round(h * dpr));
  renderer.setPixelRatio(1); renderer.setSize(px, py, false);
  post.groesse(px, py, guete === 'sparsam' ? 0 : 4);
  const hoch = h > b; kamera.aspect = b / h; kamera.fov = hoch ? 78 : b / h > 1.9 ? 62 : 68; kamera.updateProjectionMatrix();
  allgemein.punkt.value = py / Math.tan(kamera.fov * Math.PI / 360) * .5;
}
let warten; addEventListener('resize', () => { clearTimeout(warten); warten = setTimeout(groesse, 80); });
function anpassen(dt) {        // Automatik: Auflösung folgt der Geschwindigkeit des Geräts
  if (guete !== 'auto' || dt > .25) return;
  langsam = dt > 1 / 42 ? langsam + dt : Math.max(0, langsam - dt * .7); schnell = dt < 1 / 56 ? schnell + dt : 0;
  if (langsam > 1.2 && faktor > .5) { faktor = Math.max(.5, faktor * .84); langsam = schnell = 0; groesse(); }
  else if (schnell > 12 && faktor < 1) { faktor = Math.min(1, faktor * 1.1); schnell = -30; groesse(); }
}

// ---------- Ablauf ----------
let zeit = 0, naechstes = 5, stoerung = 0, laeuft = false, vorher = 0;
const nachVorn = new T.Vector3();
export function takt(dt) {
  zeit += dt; allgemein.zeit.value = zeit;
  // Hängende Lampe: meist an, dann kurze Aussetzer mit Funken
  if (zeit > naechstes) { stoerung = .25 + Math.random() * 1.1; naechstes = zeit + stoerung + 2 + Math.random() * 6; if (Math.random() < .7) { funke.zuenden(); if (laeuft) klang.funke(); } }
  stoerung -= dt; const z = Math.sin(zeit * 71) * Math.sin(zeit * 43.7) + Math.sin(zeit * 19.3) * .5;
  allgemein.flackern.value = stoerung > 0 ? (z > .1 ? .9 : .06) : .94 + .06 * Math.sin(zeit * 50);
  const w = zeit * 2.5; warnZiel.position.set(warn.position.x + Math.sin(w) * 4, 1.7, warn.position.z - 2.6 + Math.cos(w) * 4); warnZiel.updateMatrixWorld();
  all.takt(zeit); holo.takt(zeit); funke.takt(dt); ich.takt(dt, kamera); kamera.updateMatrixWorld();
  helm.position.copy(kamera.position); helm.position.y += .12; kamera.getWorldDirection(nachVorn); helm.target.position.copy(kamera.position).addScaledVector(nachVorn, 5); helm.target.updateMatrixWorld();
  klang.takt(kamera, kopf.punkte.dampf);
}
export const zeichne = () => post.zeichne(szene, kamera);
function schleife(jetzt) {
  requestAnimationFrame(schleife);
  const dt = (jetzt - vorher) / 1000; vorher = jetzt; if (document.hidden) return;
  if (!$('pause').hidden) return;                 // in der Pause steht das Bild
  takt(Math.min(dt, .05)); zeichne(); if (laeuft) anpassen(dt);
}

function sperren() { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* geht auch ohne */ } }
function spielen(erstes) {
  $('start').classList.add('weg'); $('pause').hidden = true; $('menue').hidden = false; laeuft = ich.aktiv = true; klang.starten(); klang.lautstaerke(+(merken('laut') ?? .8));
  if (amHandy) { if (erstes) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } else sperren();
  if (erstes) { setTimeout(() => $('ort').classList.add('an'), 900); setTimeout(() => $('ort').classList.remove('an'), 6500); }
}
function pause() { if (!laeuft) return; laeuft = ich.aktiv = false; ich.loslassen(); $('pause').hidden = false; $('menue').hidden = true; klang.pause(); document.exitPointerLock?.(); }
$('los').onclick = () => spielen(true); $('weiter').onclick = () => spielen(false); $('menue').onclick = pause;
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') pause(); });
$('tempo').oninput = e => { ich.tempo = +e.target.value; merken('tempo', e.target.value); };
$('laut').oninput = e => { klang.lautstaerke(+e.target.value); merken('laut', e.target.value); };
const grafikZeigen = () => { for (const b of $('grafik').children) b.setAttribute('aria-pressed', b.dataset.g === guete); };
$('grafik').onclick = e => { const g = e.target.dataset.g; if (!g) return; guete = g; faktor = 1; merken('grafik', g); grafikZeigen(); groesse(); zeichne(); };
$('tempo').value = merken('tempo') || 1; $('laut').value = merken('laut') ?? .8; grafikZeigen();
canvas.addEventListener('webglcontextlost', () => {
  pause(); $('pause').hidden = true; $('start').classList.remove('weg'); $('hilfe').textContent = 'Die Grafik wurde vom Gerät unterbrochen.';
  $('los').textContent = 'Neu laden'; $('los').onclick = () => location.reload();
});

aufbauen().then(() => {
  groesse(); takt(.016); zeichne();
  $('balken').hidden = true; $('los').disabled = false; $('los').textContent = 'Betreten';
  window.erebos = { ich, takt, zeichne, kamera, renderer };
  if (location.hash !== '#standbild') requestAnimationFrame(t => { vorher = t; schleife(t); });
}).catch(f => { console.error(f); $('los').textContent = 'Laden fehlgeschlagen, bitte neu laden'; });
