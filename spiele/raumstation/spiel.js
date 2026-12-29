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
import { spielstaende, SCHWERE } from './spielstand.js';
import { einstellungen } from './optionen.js';
import { menue } from './menue.js';
import { vollbild } from './vollbild.js';
import { filmton } from './film/filmton.js';

const $ = id => document.getElementById(id), canvas = $('c');
const merken = (k, v) => { try { if (v === undefined) return localStorage.getItem('erebos:' + k); localStorage.setItem('erebos:' + k, v); } catch { return null; } };

let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch { $('los').firstElementChild.textContent = 'Dein Browser zeigt kein 3D (WebGL 2)'; throw new Error('WebGL 2 fehlt'); }
renderer.toneMapping = T.NoToneMapping;
renderer.outputColorSpace = T.LinearSRGBColorSpace;     // Farbumwandlung macht die Nachbearbeitung

const szene = new T.Scene(), kamera = new T.PerspectiveCamera(72, 1, .06, 900); kamera.rotation.order = 'YXZ'; szene.add(kamera);
const klang = ton(), post = new Nachbearbeitung(renderer), lade = lader(renderer, geraet.feinheit), ich = steuerung(canvas);
const helm = new T.SpotLight('#dcebff', 9, 13, .62, .85, 1.6); szene.add(helm, helm.target);
const warnlampe = new T.SpotLight('#ff2410', 0, 14, .7, .8, 1.5); szene.add(warnlampe, warnlampe.target);

// ---------- Was alle Teile benutzen ----------
const horcher = {}, beleuchtet = new Set(), da = name => RAEUME.includes(name), staende = spielstaende({ lies: merken, setze: merken }, KAPITEL, da);
let code = {}, wechsel = null, benutzen = null, hinweisUhr;
const spiel = window.erebos = {
  szene, kamera, renderer, post, klang, ich, helm, warnlampe, geraet, get amHandy() { return geraet.touch; }, allgemein, raum: null, laeuft: false, zeit: 0, kameraFuehrung: null,
  hud: $('hud'), bilder: lade.bilder, raeume: RAEUME,
  an(e, f) { (horcher[e] ||= new Set()).add(f); if (e === 'raum' && spiel.raum) f(spiel.raum); return () => horcher[e].delete(f); },
  melde(e, ...w) { for (const f of horcher[e] || []) try { f(...w); } catch (x) { console.error(e, x); } },
  hinweis(text, dauer = 3.2) { const h = $('hinweis'); clearTimeout(hinweisUhr); h.textContent = text; h.classList.add('an'); hinweisUhr = setTimeout(() => h.classList.remove('an'), dauer * 1000); },
  get benutzen() { return benutzen; },
  set benutzen(b) { benutzen = b; $('benutzen').hidden = !b; if (b) $('benutzen').textContent = geraet.touch ? b.text : 'E: ' + b.text; },
  merker: staende, probe: '', weltstand: () => staende.lies('welt') || {}, get schwere() { return SCHWERE[staende.schwere].schaden; },
  /** Zurück ins Hauptmenü. Alles Wichtige ist gespeichert, neu laden räumt den Rest auf. */
  titel() { location.reload(); },
  /** Licht und Spiegelung des Raums auf bewegliche Dinge legen. anker: Objekt, an dessen Stelle das Licht gemessen wird; hoehe: Meter darüber */
  beleuchte(objekt, { anker = objekt, hoehe = .8 } = {}) {
    const p = probenlicht(), stoffe = new Map(), ort = new T.Vector3();
    objekt.traverse(o => {
      if (!o.material) return; const neu = [o.material].flat().map(m => {
        if (!m.isMeshStandardMaterial) return m; if (stoffe.has(m)) return stoffe.get(m);
        const k = m.clone(); k.defines = { ...k.defines, RUND: 1 }; k.onBeforeCompile = m.onBeforeCompile; k.customProgramCacheKey = m.customProgramCacheKey; k.envMap = spiel.raum?.umgebung || null; stoffe.set(m, p.stoff(k)); return k;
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
geraet.beiWechsel(() => { spiel.benutzen = benutzen; if (geraet.touch) document.exitPointerLock?.(); });
ich.schritt = k => klang.schritt(k, code.untergrund?.(ich.x, ich.z) || spiel.raum.untergrund(ich.x, ich.z));
ich.sperren = sperren;

async function einziehen(name, tuer) {
  const [neu, modul] = await Promise.all([lade.laden(name, spiel.weltstand?.()), import(`./raeume/${name}.js`)]);
  if (spiel.raum) { spiel.melde('verlassen', spiel.raum); code.verlassen?.(spiel, spiel.raum); spiel.raum.entsorgen(); }
  spiel.benutzen = null; spiel.raum = neu; code = modul.default; warnlampe.intensity = 0;
  code.aufbauen?.(spiel, neu); tueren(spiel, neu, code, TUEREN, da);
  if (!neu.draussen) { const s = staub(neu.grenzen, neu.kopf.spiegel[1][1]); s.renderOrder = 3; s.userData.ohneSpiegel = true; neu.gruppe.add(s); }
  lade.einsetzen(neu, szene, post);
  const t = neu.kopf.tueren?.[tuer], p = neu.punkte;
  if (t) ich.betreten(neu, [t.ort[0] - t.raus[0] * .9, 0, t.ort[2] - t.raus[1] * .9], Math.atan2(t.raus[0], t.raus[1]) * 180 / Math.PI); else ich.betreten(neu, p.start, p.blick || 0);
  klang.umgebung(neu.draussen ? 'draussen' : 'station'); beleuchtet.forEach(b => b.raum(neu)); await code.betreten?.(spiel, neu); spiel.merker.setze('raum', name); spiel.melde('raum', neu);
  takt(.016); zeichne(); hintergrund?.bild(0);
  for (const n of Object.keys(neu.tueren)) if (da(neu.tueren[n].ziel)) lade.vorladen(neu.tueren[n].ziel).catch(() => {});
}
function ortZeigen() { const o = $('ort'); o.children[0].textContent = code.titel || ''; o.children[1].textContent = code.untertitel || ''; o.classList.add('an'); clearTimeout(ortZeigen.uhr); ortZeigen.uhr = setTimeout(() => o.classList.remove('an'), 5600); }

// ---------- Bildgröße und Qualität ----------
let guete = 'auto', faktor = geraet.beginn, langsam = 0, schnell = 0;
function groesse() {
  const b = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, guete === 'sparsam' ? 1.1 : geraet.schaerfe) * (guete === 'auto' ? faktor : 1);
  const px = Math.max(320, Math.round(b * dpr)), py = Math.max(200, Math.round(h * dpr));
  renderer.setPixelRatio(1); renderer.setSize(px, py, false);
  post.groesse(px, py, guete === 'sparsam' ? 0 : guete === 'hoch' ? 4 : geraet.glaettung);
  const hoch = h > b; kamera.aspect = b / h; kamera.fov = hoch ? 78 : b / h > 1.9 ? 62 : 68; kamera.updateProjectionMatrix();
  allgemein.punkt.value = py / Math.tan(kamera.fov * Math.PI / 360) * .5;
}
let warten; for (const n of ['resize', 'fullscreenchange', 'orientationchange']) addEventListener(n, () => { clearTimeout(warten); warten = setTimeout(() => { groesse(); if (!$('pause').hidden) neuZeichnen(); }, 80); });
function anpassen(dt) {        // Automatik: Auflösung folgt der Geschwindigkeit des Geräts
  if (guete !== 'auto' || dt > .25 || wechsel) return;
  langsam = dt > 1 / 42 ? langsam + dt : Math.max(0, langsam - dt * .7); schnell = dt < 1 / 56 ? schnell + dt : 0;
  if (langsam > 1.2 && faktor > .5) { faktor = Math.max(.5, faktor * .84); langsam = schnell = 0; groesse(); }
  else if (schnell > 12 && faktor < 1) { faktor = Math.min(1, faktor * 1.1); schnell = -30; groesse(); }
}

// ---------- Ablauf ----------
let vorher = 0, film = false, hintergrund = null, seit = 0;      // hintergrund: Bild hinter dem Hauptmenü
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
  const dt = (jetzt - vorher) / 1000; vorher = jetzt; if (document.hidden) return;
  // Hinter dem Menü reichen am Handy 30 Bilder je Sekunde
  if (hintergrund) { seit += Math.min(dt, .1); if (seit > (geraet.leicht ? .03 : 0)) { hintergrund.bild(seit); seit = 0; } return; }
  if (!spiel.raum || !$('laden').hidden && !spiel.laeuft) return;
  if (!$('pause').hidden) return;                 // in der Pause steht das Bild
  takt(Math.min(dt, .05)); zeichne(); if (spiel.laeuft) anpassen(dt);
}

function hudZeigen() { $('hud').hidden = !spiel.laeuft || film; $('benutzen').style.visibility = spiel.laeuft && !film ? '' : 'hidden'; }
// Sonst geht am Handy während einer Zwischenszene der Bildschirm aus
let wach = null;
function wachhalten() { navigator.wakeLock?.request('screen').then(w => { wach?.release().catch(() => {}); wach = w; }).catch(() => {}); }
function sperren() { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* geht auch ohne */ } }
function spielen(erstes) {
  musik?.ende(2.5); musik = null; $('pause').hidden = true; $('menue').hidden = false; spiel.laeuft = ich.aktiv = true; hudZeigen(); tonAn();
  wachhalten(); if (!geraet.touch) sperren(); vollbild.rein(); if (erstes) setTimeout(ortZeigen, 900);
  spiel.melde(erstes ? 'start' : 'weiter');
}
function pause() { if (!spiel.laeuft) return; spiel.laeuft = ich.aktiv = false; ich.loslassen(); hudZeigen(); $('pause').hidden = false; $('menue').hidden = true; klang.pause(); wach?.release().catch(() => {}); wach = null; document.exitPointerLock?.(); menu.pause(); spiel.melde('pause'); }
const tun = () => { if (spiel.laeuft && benutzen && !spiel.kameraFuehrung && !wechsel) benutzen.tun(); };
$('benutzen').onclick = tun; $('menue').onclick = pause;
// Der Wechsel ins Vollbild kann die Maus freigeben. Das ist keine Pause, sie wird gleich wieder gefangen
let umbau = 0; document.addEventListener('fullscreenchange', () => { if (vollbild.an) { umbau = performance.now(); if (spiel.laeuft && !geraet.touch && !document.pointerLockElement) sperren(); } });
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement || geraet.touch) return; if (vollbild.wechselt || vollbild.an && performance.now() - umbau < 1200) setTimeout(() => { if (spiel.laeuft) sperren(); }, 150); else pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); klang.pause(); } else if (musik) klang.starten(); });
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') pause(); else if (e.code === 'KeyM' && !e.repeat) spiel.karteZeigen(); else if (e.code === 'KeyE' && !e.repeat) tun(); });

// ---------- Menü ----------
const optionen = einstellungen(merken, {
  tempo: w => { ich.tempo = w; }, umkehren: w => { ich.umkehren = w === '1'; }, bewegung: w => { ich.bewegung = +w; }, laut: w => klang.lautstaerke(w), schrift: w => document.documentElement.classList.toggle('grosseschrift', w === 'gross'),
  vollbild: w => { vollbild.setze(w === '1'); },
  hell: w => { post.ende.uniforms.hell.value = w; neuZeichnen(); },
  grafik: w => { guete = w; faktor = geraet.beginn; if (post.bild) { groesse(); neuZeichnen(); } },
});
const neuZeichnen = () => { if (hintergrund) hintergrund.bild(0); else if (spiel.raum) zeichne(); };      // in der Pause steht das Bild sonst
const tonAn = () => { klang.lautstaerke(optionen.lies('laut')); klang.starten(); };
// Menümusik: tiefe Flächen und ab und zu ein fernes Stöhnen im Metall. Browser erlauben Ton erst nach dem ersten Klick.
let musik = null;
function musikAn() {
  if (musik || spiel.laeuft || !$('laden').hidden) return; tonAn(); const m = musik = filmton(klang); if (!m) return; let n = 0;
  const FOLGE = [[36.7, 55, 73.4, 110], [36.7, 58.3, 73.4, 116.5], [32.7, 49, 77.8, 98], [34.6, 51.9, 69.3, 103.8]];
  const satz = () => { if (musik !== m) return; m.flaeche(FOLGE[n % 4], 17, { laut: .13, ein: 5, weg: 7, hell: [140, 420, 180] }); if (n % 2) m.metall(.05, 70 + Math.random() * 60, 5, Math.random() * 1.6 - .8); if (n % 4 === 2) m.flaeche([440, 466.2], 12, { laut: .008, ein: 5, weg: 6, hell: [600, 1500, 500], art: 'triangle' }); n++; setTimeout(satz, 11000); }; satz();
}
const menu = menue(spiel, staende, optionen, {
  weiter: () => { menu.schliessen(); spielen(false); }, titel: () => spiel.titel(), klang: () => { if (hintergrund || !spiel.raum) musikAn(); }, starten,
  speicherpunkt() { spielen(false); spiel.handlung.laden(); },
});
spiel.karteZeigen = () => { if (spiel.laeuft && !spiel.kameraFuehrung && spiel.eiswelt?.offen) { pause(); menu.zeigen('karte'); } };
/** vorbereiten() stellt den Spielstand ein und nennt den Raum, null heißt ganz von vorn */
async function starten(vorbereiten) {
  const raum = vorbereiten() || START, k = spiel.probe ? null : staende.info()?.kapitel || KAPITEL[0]; menu.laden(k); tonAn();
  if (!geraet.touch) sperren(); vollbild.rein();      // beides nur direkt nach dem Klick erlaubt, die Maus zuerst: das Vollbild verbraucht ihn
  try {
    lade.vorladen(raum).catch(() => {}); await bereit; hintergrund?.weg(); hintergrund = null; if (spiel.raum.name !== raum) await einziehen(raum); spielen(true); menu.fertig();
  } catch (f) { scheitern(f); }
}
function scheitern(f) { console.error(f); document.exitPointerLock?.(); menu.fehler('Das Laden ist fehlgeschlagen. Prüf deine Internetverbindung.'); }
canvas.addEventListener('webglcontextlost', () => { pause(); hintergrund = null; menu.fehler('Die Grafik wurde vom Gerät unterbrochen. Dein Spielstand ist gespeichert.'); });

async function beginnen() {
  const suche = new URLSearchParams(location.search), wunsch = suche.get('raum'), still = location.hash === '#standbild';
  if (da(wunsch) || suche.has('film')) { spiel.probe = da(wunsch) ? wunsch : 'Film'; staende.nurProbe(); }
  const wo = staende.info(), erster = da(wunsch) ? wunsch : wo?.kapitel?.raum || START; if (spiel.probe === 'Film') spiel.probe = erster;
  optionen.anwenden(); menu.start(); lade.fortschritt = k => { $('balken').firstElementChild.style.width = k * 96 + '%'; };
  await lade.gemeinsames(); groesse();
  // Hintergrund zuerst, der Raum lädt dahinter weiter. Klappt er nicht, bleibt das Menü dunkel und bedienbar.
  if (!da(wunsch) && !still && $('laden').hidden) try { const { kulisse, lageVon } = await import('./kulisse.js'); const lage = wo?.durch && !wo.kapitel ? 'planet' : lageVon(wo?.kapitel, wo?.nummer); if ((lage !== 'bild' || !await menu.hintergrundbild(wo.kapitel.raum)) && $('laden').hidden) hintergrund = kulisse(spiel, lage === 'bild' ? 'planet' : lage); } catch (f) { console.error('Hintergrund', f); }
  if (!still) requestAnimationFrame(t => { vorher = t; schleife(t); });
  await new Promise(f => setTimeout(f, 60)); await einziehen(erster);
  for (const t of TEILE) try { await t.einrichten(spiel); } catch (f) { console.error('Teil', f); }
  takt(.016); zeichne(); hintergrund?.bild(0);
}
const bereit = beginnen(); bereit.catch(scheitern);
