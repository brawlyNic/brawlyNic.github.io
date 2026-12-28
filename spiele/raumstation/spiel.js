// Erebos – Hauptprogramm: lädt Räume, führt Bild, Eingabe und die Teile des Spiels zusammen. Aufbau und Schnittstellen: SCHNITTSTELLEN.md
import * as T from './three.min.js';
import { allgemein } from './material.js';
import { staub, Nachbearbeitung } from './effekte.js';
import { steuerung } from './steuerung.js';
import { ton } from './ton.js';
import { lader, tueren, probenlicht } from './raum.js';
import { RAEUME, START, TUEREN } from './raeume/karte.js';
import { TEILE } from './teile.js';
import { geraet } from './geraet.js';
import { KAPITEL } from './geschichte.js';

const $ = id => document.getElementById(id), canvas = $('c');
const HILFE = { true: 'Linker Daumen: laufen. Rechter Daumen: umschauen. Knöpfe rechts unten: schießen, zielen, nachladen, Granate.', false: 'WASD: laufen. Maus: umschauen. Umschalt: rennen. E: benutzen. Linksklick: schießen. Rechtsklick: zielen. R: nachladen. G: Granate. Esc: Pause.' };
const hilfeZeigen = () => { $('hilfe').textContent = HILFE[geraet.touch]; $('version').textContent = geraet.name + '-Version'; };
hilfeZeigen();
const merken = (k, v) => { try { if (v === undefined) return localStorage.getItem('erebos:' + k); localStorage.setItem('erebos:' + k, v); } catch { return null; } };

let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch { $('los').textContent = 'Dein Browser zeigt kein 3D (WebGL 2)'; throw new Error('WebGL 2 fehlt'); }
renderer.toneMapping = T.NoToneMapping;
renderer.outputColorSpace = T.LinearSRGBColorSpace;     // Farbumwandlung macht die Nachbearbeitung

const szene = new T.Scene(), kamera = new T.PerspectiveCamera(72, 1, .06, 900); kamera.rotation.order = 'YXZ'; szene.add(kamera);
const klang = ton(), post = new Nachbearbeitung(renderer), lade = lader(renderer, geraet.feinheit), ich = steuerung(canvas);
const helm = new T.SpotLight('#dcebff', 9, 13, .62, .85, 1.6); szene.add(helm, helm.target);
const warnlampe = new T.SpotLight('#ff2410', 0, 14, .7, .8, 1.5); szene.add(warnlampe, warnlampe.target);

// ---------- Was alle Teile benutzen ----------
let stand = {}; try { stand = JSON.parse(merken('stand')) || {}; } catch { /* beschädigt: von vorn */ }
const horcher = {}, beleuchtet = new Set(), da = name => RAEUME.includes(name);
let code = {}, wechsel = null, benutzen = null, hinweisUhr;
const spiel = window.erebos = {
  szene, kamera, renderer, post, klang, ich, helm, warnlampe, geraet, get amHandy() { return geraet.touch; }, allgemein, raum: null, laeuft: false, zeit: 0, kameraFuehrung: null,
  hud: $('hud'), bilder: lade.bilder, raeume: RAEUME,
  an(e, f) { (horcher[e] ||= new Set()).add(f); if (e === 'raum' && spiel.raum) f(spiel.raum); return () => horcher[e].delete(f); },
  melde(e, ...w) { for (const f of horcher[e] || []) try { f(...w); } catch (x) { console.error(e, x); } },
  hinweis(text, dauer = 3.2) { const h = $('hinweis'); clearTimeout(hinweisUhr); h.textContent = text; h.classList.add('an'); hinweisUhr = setTimeout(() => h.classList.remove('an'), dauer * 1000); },
  get benutzen() { return benutzen; },
  set benutzen(b) { benutzen = b; $('benutzen').hidden = !b; if (b) $('benutzen').textContent = geraet.touch ? b.text : 'E: ' + b.text; },
  merker: { lies: k => stand[k], setze(k, v) { stand[k] = v; merken('stand', JSON.stringify(stand)); }, leeren() { stand = {}; merken('stand', '{}'); } },
  /** Licht und Spiegelung des Raums auf bewegliche Dinge legen. anker: Objekt, an dessen Stelle das Licht gemessen wird; hoehe: Meter darüber */
  beleuchte(objekt, { anker = objekt, hoehe = .8 } = {}) {
    const p = probenlicht(), stoffe = new Map(), ort = new T.Vector3();
    objekt.traverse(o => {
      if (!o.material) return; const neu = [o.material].flat().map(m => {
        if (!m.isMeshStandardMaterial) return m; if (stoffe.has(m)) return stoffe.get(m);
        const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; k.customProgramCacheKey = m.customProgramCacheKey; k.envMap = spiel.raum?.umgebung || null; stoffe.set(m, p.stoff(k)); return k;
      }); o.material = Array.isArray(o.material) ? neu : neu[0];
    });
    const b = { raum(r) { p.neu(); for (const m of stoffe.values()) { if (!m.envMap) m.needsUpdate = true; m.envMap = r.umgebung; } }, takt(dt) { if (!objekt.visible) return; anker.getWorldPosition(ort); ort.y += hoehe; p.setze(spiel.raum, ort, dt); } };
    beleuchtet.add(b); return () => { beleuchtet.delete(b); stoffe.forEach(m => m.dispose()); };
  },
  blende(ziel, dauer = .4) {
    return new Promise(fertig => {
      const von = post.blende, t0 = performance.now();
      const schritt = () => { const k = Math.min(1, dauer ? (performance.now() - t0) / 1000 / dauer : 1); post.blende = von + (ziel - von) * k; if (k < 1) setTimeout(schritt, 16); else fertig(); }; schritt();
    });
  },
  /** Spiegelungen neu aufnehmen, wenn sich Himmel oder Licht des Raums geändert haben */
  spiegeln() { lade.spiegeln(spiel.raum, szene); beleuchtet.forEach(b => b.raum(spiel.raum)); },
  wechseln(name, tuer) {
    if (wechsel) return wechsel;
    if (!da(name)) return Promise.reject(new Error('Raum fehlt: ' + name));
    return wechsel = (async () => {
      ich.gesperrt = true;
      try {
        lade.vorladen(name).catch(() => {}); await spiel.blende(0, .45); await einziehen(name, tuer);
        ich.gesperrt = false; if (spiel.laeuft) ortZeigen(); await spiel.blende(1, .7);
      } catch (f) { console.error(f); spiel.hinweis('Der nächste Raum konnte nicht geladen werden.', 6); await spiel.blende(1, .3); throw f; }
      finally { wechsel = null; ich.gesperrt = false; }
    })();
  },
};
geraet.beiWechsel(() => { hilfeZeigen(); spiel.benutzen = benutzen; if (geraet.touch) document.exitPointerLock?.(); });
ich.schritt = k => klang.schritt(k, code.untergrund?.(ich.x, ich.z) || spiel.raum.untergrund(ich.x, ich.z));
ich.sperren = sperren; ich.tempo = +(merken('tempo') || 1);

async function einziehen(name, tuer) {
  const [neu, modul] = await Promise.all([lade.laden(name), import(`./raeume/${name}.js`)]);
  if (spiel.raum) { spiel.melde('verlassen', spiel.raum); code.verlassen?.(spiel, spiel.raum); spiel.raum.entsorgen(); }
  spiel.benutzen = null; spiel.raum = neu; code = modul.default; warnlampe.intensity = 0;
  code.aufbauen?.(spiel, neu); tueren(spiel, neu, code, TUEREN, da);
  if (!neu.draussen) { const s = staub(neu.grenzen, neu.kopf.spiegel[1][1]); s.renderOrder = 3; s.userData.ohneSpiegel = true; neu.gruppe.add(s); }
  lade.einsetzen(neu, szene, post);
  const t = neu.kopf.tueren?.[tuer], p = neu.punkte;
  if (t) ich.betreten(neu, [t.ort[0] - t.raus[0] * .9, 0, t.ort[2] - t.raus[1] * .9], Math.atan2(t.raus[0], t.raus[1]) * 180 / Math.PI); else ich.betreten(neu, p.start, p.blick || 0);
  klang.umgebung(neu.draussen ? 'draussen' : 'station'); beleuchtet.forEach(b => b.raum(neu)); await code.betreten?.(spiel, neu); spiel.merker.setze('raum', name); spiel.melde('raum', neu);
  takt(.016); zeichne();
  for (const n of Object.keys(neu.tueren)) if (da(neu.tueren[n].ziel)) lade.vorladen(neu.tueren[n].ziel).catch(() => {});
}
function ortZeigen() { const o = $('ort'); o.children[0].textContent = code.titel || ''; o.children[1].textContent = code.untertitel || ''; o.classList.add('an'); clearTimeout(ortZeigen.uhr); ortZeigen.uhr = setTimeout(() => o.classList.remove('an'), 5600); }

// ---------- Bildgröße und Qualität ----------
let guete = merken('grafik') || 'auto', faktor = geraet.beginn, langsam = 0, schnell = 0;
function groesse() {
  const b = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, guete === 'sparsam' ? 1.1 : geraet.schaerfe) * (guete === 'auto' ? faktor : 1);
  const px = Math.max(320, Math.round(b * dpr)), py = Math.max(200, Math.round(h * dpr));
  renderer.setPixelRatio(1); renderer.setSize(px, py, false);
  post.groesse(px, py, guete === 'sparsam' ? 0 : guete === 'hoch' ? 4 : geraet.glaettung);
  const hoch = h > b; kamera.aspect = b / h; kamera.fov = hoch ? 78 : b / h > 1.9 ? 62 : 68; kamera.updateProjectionMatrix();
  allgemein.punkt.value = py / Math.tan(kamera.fov * Math.PI / 360) * .5;
}
let warten; addEventListener('resize', () => { clearTimeout(warten); warten = setTimeout(groesse, 80); });
function anpassen(dt) {        // Automatik: Auflösung folgt der Geschwindigkeit des Geräts
  if (guete !== 'auto' || dt > .25 || wechsel) return;
  langsam = dt > 1 / 42 ? langsam + dt : Math.max(0, langsam - dt * .7); schnell = dt < 1 / 56 ? schnell + dt : 0;
  if (langsam > 1.2 && faktor > .5) { faktor = Math.max(.5, faktor * .84); langsam = schnell = 0; groesse(); }
  else if (schnell > 12 && faktor < 1) { faktor = Math.min(1, faktor * 1.1); schnell = -30; groesse(); }
}

// ---------- Ablauf ----------
let vorher = 0, film = false;
const nachVorn = new T.Vector3();
function takt(dt) {
  spiel.zeit += dt; allgemein.zeit.value = spiel.zeit;
  for (const n in spiel.raum.tueren) spiel.raum.tueren[n].takt(dt);
  code.takt?.(dt, spiel, spiel.raum);
  if (spiel.kameraFuehrung) spiel.kameraFuehrung(dt, kamera); else ich.takt(dt, kamera);
  if (film !== !!spiel.kameraFuehrung) { film = !film; hudZeigen(); }
  kamera.updateMatrixWorld();
  helm.position.copy(kamera.position); helm.position.y += .12; kamera.getWorldDirection(nachVorn); helm.target.position.copy(kamera.position).addScaledVector(nachVorn, 5); helm.target.updateMatrixWorld();
  spiel.melde('takt', dt); beleuchtet.forEach(b => b.takt(dt));
  klang.takt(kamera, spiel.raum.punkte.dampf);
}
const zeichne = () => post.zeichne(szene, kamera);
Object.assign(spiel, { takt, zeichne, groesse });
function schleife(jetzt) {
  requestAnimationFrame(schleife);
  const dt = (jetzt - vorher) / 1000; vorher = jetzt; if (document.hidden || !spiel.raum) return;
  if (!$('pause').hidden) return;                 // in der Pause steht das Bild
  takt(Math.min(dt, .05)); zeichne(); if (spiel.laeuft) anpassen(dt);
}

function hudZeigen() { $('hud').hidden = !spiel.laeuft || film; $('benutzen').style.visibility = spiel.laeuft && !film ? '' : 'hidden'; }
// Sonst geht am Handy während einer Zwischenszene der Bildschirm aus
let wach = null;
function wachhalten() { navigator.wakeLock?.request('screen').then(w => { wach?.release().catch(() => {}); wach = w; }).catch(() => {}); }
function sperren() { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* geht auch ohne */ } }
function spielen(erstes) {
  $('start').classList.add('weg'); $('pause').hidden = true; $('menue').hidden = false; spiel.laeuft = ich.aktiv = true; hudZeigen(); klang.starten(); klang.lautstaerke(+(merken('laut') ?? .8));
  wachhalten(); if (geraet.touch) { if (erstes) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } else sperren();
  if (erstes) setTimeout(ortZeigen, 900);
  spiel.melde(erstes ? 'start' : 'weiter');
}
function pause() { if (!spiel.laeuft) return; spiel.laeuft = ich.aktiv = false; ich.loslassen(); hudZeigen(); $('pause').hidden = false; $('menue').hidden = true; klang.pause(); wach?.release().catch(() => {}); wach = null; document.exitPointerLock?.(); spiel.melde('pause'); }
const tun = () => { if (spiel.laeuft && benutzen && !spiel.kameraFuehrung && !wechsel) benutzen.tun(); };
$('benutzen').onclick = tun; $('weiter').onclick = () => spielen(false); $('menue').onclick = pause;
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && !geraet.touch) pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') pause(); else if (e.code === 'KeyE' && !e.repeat) tun(); });
$('tempo').oninput = e => { ich.tempo = +e.target.value; merken('tempo', e.target.value); };
$('laut').oninput = e => { klang.lautstaerke(+e.target.value); merken('laut', e.target.value); };
const grafikZeigen = () => { for (const b of $('grafik').children) b.setAttribute('aria-pressed', b.dataset.g === guete); };
$('grafik').onclick = e => { const g = e.target.dataset.g; if (!g) return; guete = g; faktor = geraet.beginn; merken('grafik', g); grafikZeigen(); groesse(); zeichne(); };
$('tempo').value = merken('tempo') || 1; $('laut').value = merken('laut') ?? .8; grafikZeigen();
canvas.addEventListener('webglcontextlost', () => {
  pause(); $('pause').hidden = true; $('start').classList.remove('weg'); $('neu').hidden = true; $('hilfe').textContent = 'Die Grafik wurde vom Gerät unterbrochen.';
  $('los').textContent = 'Neu laden'; $('los').onclick = () => location.reload();
});

async function beginnen() {
  const wunsch = new URLSearchParams(location.search).get('raum'), alt = KAPITEL.find(k => k.id === spiel.merker.lies('handlung')?.kapitel)?.raum, weiter = !wunsch && da(alt), erster = da(wunsch) ? wunsch : weiter ? alt : START;
  lade.fortschritt = k => { $('balken').firstElementChild.style.width = k * 96 + '%'; };
  lade.vorladen(erster).catch(() => {}); await lade.gemeinsames(); groesse(); await einziehen(erster);
  for (const t of TEILE) try { await t.einrichten(spiel); } catch (f) { console.error('Teil', f); }
  takt(.016); zeichne();
  $('balken').hidden = true; $('los').disabled = false; $('los').textContent = weiter ? 'Weiterspielen' : 'Betreten'; $('neu').hidden = !weiter;
  $('los').onclick = () => spielen(true);
  $('neu').onclick = async () => { spiel.merker.leeren(); $('neu').disabled = $('los').disabled = true; await einziehen(START); spielen(true); };
  if (location.hash !== '#standbild') requestAnimationFrame(t => { vorher = t; schleife(t); });
}
beginnen().catch(f => { console.error(f); $('los').textContent = 'Laden fehlgeschlagen, bitte neu laden'; });
