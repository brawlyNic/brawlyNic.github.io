// Spielt Zwischenszenen in Echtzeit: Einstellungen mit Kamerafahrten, Ton, Untertitel, Balken, Überspringen.
//
// spiel.film('s02_anflug') liefert ein Promise: true am Ende oder nach dem Überspringen, false wenn es die Szene (noch) nicht gibt. spiel.film.hat(id), spiel.film.laeuft().
//
// Eine Szene ist { id, texte: ['s02_1', …], vorbereiten(f), einstellungen: [...], zeilen: [[Sekunde, Textkennung], …], toene: [[Sekunde, ton => …], …], ende(f) }.
// Zusätzlich möglich: stimmen: [Textkennung, …] (nur Ton ohne Untertitel, abspielen mit ton.stimme(ton.puffer.s06_2)), warten: [[Sekunde, async f => …], …].
// Mit buehne: true gelten die Kamerapunkte in den Koordinaten von f.b (siehe ort.js).
// Eine Einstellung: { dauer, ort: 'draussen' | 'raum', mm, kam: [[Zeit 0..1, von, ziel, {mm, fokus, rolle}], …], wackeln, blende, weich, bild(f, t, k) }. breit: true zeigt hochkant die volle Breite des Querformats, etwa für Schrift.
// bild() wird jedes Bild gerufen und setzt alles absolut aus der Zeit, deshalb kann jede Szene an jede Stelle springen (film.zeige(id, Sekunde) für Standbilder).
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { Optik } from './optik.js';
import { filmton } from './filmton.js';
import { TEXTE, NAMEN } from './texte.js';

const STIL = `
#film{position:fixed;inset:0;pointer-events:none;z-index:5}
#film .balken{position:absolute;left:0;right:0;height:0;background:#000;transition:height .6s cubic-bezier(.3,0,.2,1)}
#film .balken.o{top:0}#film .balken.u{bottom:0}
#film .text{position:absolute;left:50%;transform:translateX(-50%);width:min(92vw,46em);text-align:center;font-size:clamp(17px,2.5vh + 6px,27px);line-height:1.3;text-shadow:0 0 6px #000,0 1px 3px #000,0 0 18px #000;opacity:0;transition:opacity .18s;text-wrap:balance}
#film .text.an{opacity:1}#film .text b{font-weight:600;color:#ff9458;margin-right:.45em}#film .text.kaja b{color:#8fdcf2}
#film .titel{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-weight:600;font-size:clamp(54px,13vw,170px);line-height:1;letter-spacing:.16em;text-indent:.16em;opacity:0}
#film .weiter{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));min-width:48px;min-height:44px;padding:0 16px;background:#0a1014a6;color:#dfe8e6;font-size:17px;pointer-events:auto;opacity:0;transition:opacity .3s}
#film .weiter.an{opacity:.85}#film .weiter:hover{opacity:1}
body.film #ort,body.film #hinweis,body.film #ring{visibility:hidden}`;
const stufe = x => x * x * (3 - 2 * x), klemme = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Rampe: 0 vor a, 1 nach b, dazwischen weich */
export const rampe = (t, a, b) => stufe(klemme((t - a) / (b - a)));
const spline = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

export function abspieler(spiel, szenen) {
  const { kamera, post } = spiel, optik = post.optik = new Optik(spiel.renderer), wurzel = document.createElement('div'), stil = document.createElement('style');
  stil.textContent = STIL; document.head.append(stil); wurzel.id = 'film'; wurzel.hidden = true;
  wurzel.innerHTML = '<div class="balken o"></div><div class="balken u"></div><div class="titel"></div><div class="text" aria-live="polite"><b></b><span></span></div><button class="weiter"></button>'; document.body.append(wurzel);
  const beschriften = touch => { wurzel.lastElementChild.textContent = touch ? 'Überspringen' : 'Leertaste: Überspringen'; }; beschriften(spiel.geraet.touch); spiel.geraet.beiWechsel(beschriften);      // mit gesperrtem Mauszeiger ist der Knopf nicht klickbar
  const [oben, unten, titel, text, knopf] = wurzel.children, puffer = {}, ende = post.ende.uniforms;
  let lauf = null, dauern = null, belegt = false;
  const zeichneSonst = post.zeichne.bind(post); post.zeichne = (s, k) => zeichneSonst(lauf?.szene || s, k);
  addEventListener('keydown', e => { if (lauf && spiel.laeuft && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) ueberspringen(); } }, true);
  knopf.onclick = () => ueberspringen();
  wurzel.addEventListener('pointerdown', () => knopf.classList.add('an'));

  async function laden(def) {
    dauern ||= fetch('film/stimmen/dauer.json').then(a => a.json()).catch(() => ({})); const d = await dauern, c = spiel.klang.ctx;
    if (c) await Promise.all([...def.zeilen.map(z => z[1]), ...def.stimmen || []].map(async k => { try { puffer[k] ||= await c.decodeAudioData(await (await fetch(`film/stimmen/${k}.mp3`)).arrayBuffer()); } catch (f) { console.warn('Stimme fehlt', k, f); } }));
    return d;
  }
  // Bildausschnitt: quer 2,39:1, hochkant fast quadratisch. Das Objektiv gilt für die Breite des Querformats.
  function ausschnitt(mm, breit) {
    const b = innerWidth, h = innerHeight, a = b / h, film = a > 1.2 ? Math.max(a, 2.39) : Math.max(a, 1.15), hoch = b / film / h, quer = 18 / mm;
    const tan = quer / 2.39 * Math.pow(2.39 / film, breit ? 1 : .5) / hoch; kamera.fov = Math.atan(tan) * 360 / Math.PI; kamera.updateProjectionMatrix();
    allgemein.punkt.value = ende.b.value ? post.bild.height / tan * .5 : 400; const rand = Math.round((1 - hoch) / 2 * h); oben.style.height = unten.style.height = lauf.offen ? rand + 'px' : 0;
    text.style.bottom = Math.max(rand > 90 ? rand - 78 : rand + 14, 14) + 'px'; return hoch;
  }
  const auge = new T.Vector3(), blick = new T.Vector3();
  function fahre(e, k, t) {
    const S = e.buehne && lauf.b ? (lauf.fahrten ||= new Map()).get(e) || lauf.fahrten.set(e, lauf.b.fahrt(e.kam)).get(e) : e.kam, n = S.length; let i = 0; while (i < n - 2 && k >= S[i + 1][0]) i++; const A = S[i], B = S[Math.min(i + 1, n - 1)], O = S[Math.max(i - 1, 0)], U = S[Math.min(i + 2, n - 1)];
    let q = B[0] > A[0] ? klemme((k - A[0]) / (B[0] - A[0])) : 0; if (e.weich) q = stufe(q); const m = (f, j) => n > 2 ? spline(O[f][j], A[f][j], B[f][j], U[f][j], q) : A[f][j] + (B[f][j] - A[f][j]) * q;
    auge.set(m(1, 0), m(1, 1), m(1, 2)); blick.set(m(2, 0), m(2, 1), m(2, 2)); const wert = (n2, sonst) => { const a = A[3]?.[n2] ?? sonst, b = B[3]?.[n2] ?? a; return a + (b - a) * stufe(q); };
    const w = (e.wackeln ?? .3) * auge.distanceTo(blick) * .004, r = (f, p) => Math.sin(t * f + p) + .6 * Math.sin(t * f * 2.31 + p * 1.7) + .3 * Math.sin(t * f * 5.3 + p * 2.9);
    auge.x += r(.71, 1) * w * .3; auge.y += r(.83, 4) * w * .3; blick.x += r(.93, 2) * w; blick.y += r(1.13, 7) * w;
    const st = (lauf.stoss || 0); if (st) { const u = auge.distanceTo(blick) * .02 * st; blick.x += Math.sin(t * 61) * u; blick.y += Math.sin(t * 73 + 1) * u; auge.y += Math.sin(t * 47) * u * .25; }
    kamera.position.copy(auge); kamera.up.set(0, 1, 0); kamera.lookAt(blick); kamera.rotateZ(wert('rolle', 0) + r(.6, 3) * w * .05);
    const mm = wert('mm', e.mm || 35), fokus = A[3]?.fokus === undefined ? 0 : wert('fokus', 0); optik.an = !!e.blende; optik.blende = e.blende || 0; optik.fokus = fokus || auge.distanceTo(blick); ausschnitt(mm, e.breit); kamera.updateMatrixWorld();
  }
  function untertitel(k) { if (lauf.zeile === k) return; lauf.zeile = k; text.classList.toggle('an', !!k); if (k) { const [wer, was] = TEXTE[k]; text.className = 'text an ' + wer; text.children[0].textContent = NAMEN[wer]; text.children[1].textContent = was; } }

  function stelle(l, t, dt) {         // Bild zur Filmzeit t
    let i = 0, ab = 0; const E = l.def.einstellungen; while (i < E.length - 1 && t >= ab + E[i].dauer) ab += E[i++].dauer;
    const e = E[i], u = t - ab, schnitt = l.zuletzt !== e; l.zuletzt = e; optik.film = !l.standbild && !!dt && !spiel.geraet.leicht; if (schnitt || !dt) optik.zug = false; ende.film.value = 1; const k = klemme(u / e.dauer), aussen = e.ort !== 'raum';
    l.szene = aussen ? l.aussen.szene : null; kamera.near = aussen ? e.nah || .15 : .05; kamera.far = aussen ? 9000 : 900;
    ende.dunst.value.w = aussen ? 0 : l.vorher.dunst; ende.sfarbe.value.copy(l.vorher.sfarbe).multiplyScalar(aussen ? 0 : 1); ende.belichtung.value = aussen ? 2 : l.vorher.belichtung; allgemein.strom.value = 1;
    spiel.helm.intensity = 0; l.stoss = 0; l.schwarz = 1; l.titel = 0; if (aussen) { l.aussen.dunkel(); l.aussen.all.takt(t); }
    fahre(e, k, t); e.bild?.(l, u, k, dt); if (l.stoss) fahre(e, k, t); if (e.nachlauf) e.nachlauf(l, u, k);
    if (aussen) { l.aussen.lichter.fertig(); l.aussen.streifen.fertig(); } post.blende = l.schwarz; titel.style.opacity = l.titel; if (l.titel) titel.textContent = 'EREBOS';
    let z = null; for (const [ab2, n] of l.def.zeilen) if (t >= ab2 && t < ab2 + (l.dauern[n] || 2) + .7) z = n; untertitel(z);
  }
  function fuehrung(dt) {
    const l = lauf; if (!l || l.fest) { if (l?.bereit) stelle(l, l.t, 0); return; } if (l.wartet) { if (l.bereit) stelle(l, l.t, 0); post.blende = 0; return; }      // lädt noch: schwarz
    const alt = l.t; l.t += dt; const auf = l.def.warten?.find(([t]) => t > alt && t <= l.t);
    if (auf) { l.wartet = true; Promise.resolve(auf[1](l)).catch(f => console.error(f)).finally(() => { l.wartet = false; }); }
    if (l.ton) { for (const [t, tun] of l.def.toene) if (t > alt && t <= l.t) tun(l.ton); for (const [t, n] of l.def.zeilen) if (t > alt && t <= l.t && puffer[n]) l.ton.stimme(puffer[n], TEXTE[n][0] === 'kaja' ? { laut: .95, nass: .22 } : { laut: .9, nass: .06 }); l.pegel = l.ton.pegel(); }
    else { l.pegel = l.zeile ? .4 + .3 * Math.sin(l.t * 21) : 0; }
    if (l.t >= l.gesamt || l.raus !== undefined && (l.raus -= dt) <= 0) { l.fertig(); return; }
    stelle(l, l.t, dt); if (l.raus !== undefined) post.blende *= klemme(l.raus / .35);
  }
  function ueberspringen() { if (lauf && lauf.raus === undefined && !lauf.fest) { lauf.raus = .35; lauf.ton?.ende(.4); knopf.classList.remove('an'); } }

  async function beginnen(id) {
    const def = szenen[id]; if (!def) throw new Error('Szene fehlt: ' + id); if (lauf) throw new Error('Es läuft schon eine Szene');
    const l = lauf = { def, t: 0, spiel, kamera, vorher: { nah: kamera.near, fern: kamera.far, helm: spiel.helm.intensity, dunst: ende.dunst.value.w, sfarbe: ende.sfarbe.value.clone(), belichtung: ende.belichtung.value, blende: 1, strom: allgemein.strom.value, raum: spiel.raum }, gesamt: def.einstellungen.reduce((s, e) => s + e.dauer, 0), schwarz: 0, pegel: 0, dauern: {}, zeile: null };
    // Raumwechsel mitten im Film: neue Grundwerte übernehmen
    l.abmelden = spiel.an('raum', r => { l.vorher.dunst = ende.dunst.value.w; l.vorher.sfarbe = ende.sfarbe.value.clone(); l.vorher.belichtung = ende.belichtung.value; void r; });
    document.body.classList.add('film'); wurzel.hidden = false; post.blende = 0; l.wartet = true;
    if (def.einstellungen.some(e => e.ort !== 'raum')) { const { draussen } = await import('./draussen.js'); l.aussen = draussen(spiel.renderer, spiel.bilder.planet); }
    // Filmlicht: die Warnlampe des Raums wird für die Szene zum Scheinwerfer. Farbe linear, k ist die Lichtstärke.
    const w = spiel.warnlampe, merke = () => ({ p: w.position.clone(), z: w.target.position.clone(), c: w.color.clone(), k: w.intensity, a: w.angle, h: w.penumbra, d: w.distance }); let alt = null;
    l.scheinwerfer = (von, nach, farbe, k, winkel = .6) => { if (l.lampenraum !== spiel.raum) { l.lampenraum = spiel.raum; alt = merke(); } w.position.set(...von); w.target.position.set(...nach); w.target.updateMatrixWorld(); w.color.setRGB(...farbe); w.intensity = k; w.angle = winkel; w.penumbra = 1; w.distance = 0; l.lampeZurueck = () => { if (spiel.raum !== l.lampenraum) return; w.position.copy(alt.p); w.target.position.copy(alt.z); w.target.updateMatrixWorld(); w.color.copy(alt.c); w.intensity = alt.k; w.angle = alt.a; w.penumbra = alt.h; w.distance = alt.d; }; };
    l.dauern = await laden(def); await def.vorbereiten?.(l); l.bereit = true; return l;
  }
  async function aufraeumen(l) {
    l.abmelden(); l.lampeZurueck?.(); await l.def.ende?.(l); spiel.kameraFuehrung = null; lauf = null; l.aussen?.weg(); optik.ende(); optik.an = false; ende.film.value = 0; kamera.near = l.vorher.nah; kamera.far = l.vorher.fern; spiel.helm.intensity = l.vorher.helm;
    ende.dunst.value.w = l.vorher.dunst; ende.sfarbe.value.copy(l.vorher.sfarbe); ende.belichtung.value = l.vorher.belichtung; allgemein.strom.value = spiel.raum === l.vorher.raum ? l.vorher.strom : 1; titel.style.opacity = 0;
    text.classList.remove('an'); knopf.classList.remove('an'); oben.style.height = unten.style.height = 0; setTimeout(() => { if (!lauf) wurzel.hidden = true; }, 700); document.body.classList.remove('film'); spiel.groesse();
  }
  const film = async id => {
      if (!(id in szenen) || lauf || belegt) return false;
      belegt = true; spiel.stimme?.stopp(); try { return await abspielen(id); } finally { belegt = false; }
  };
  const abspielen = async id => {
      if (post.blende > 0 && spiel.laeuft) await spiel.blende(0, .5);
      let l; try { spiel.kameraFuehrung = fuehrung; l = await beginnen(id); } catch (f) { console.error('Zwischenszene', id, f); if (lauf) await aufraeumen(lauf); spiel.kameraFuehrung = null; await spiel.blende(1, .5); return false; }
      l.ton = filmton(spiel.klang); if (l.ton) l.ton.puffer = puffer; l.offen = true; const fertig = new Promise(r => { l.fertig = r; }); l.wartet = false; setTimeout(() => { if (lauf === l) knopf.classList.add('an'); }, 1200);
      await fertig; const hart = l.def.anschluss && l.raus === undefined; l.fest = true; l.ton?.ende(hart ? 2.5 : .5); if (!hart) post.blende = 0; await aufraeumen(l); if (!hart) await spiel.blende(1, .8); else post.blende = 1; return true;
  };
  return Object.assign(film, {
    spiele: film, liste: Object.keys(szenen), hat: id => id in szenen, laeuft: () => !!lauf,
    /** Standbild für Tests: erst zeige(id, t), dann spiel.zeichne(); zeige(null) räumt auf */
    async zeige(id, t) { if (lauf && lauf.def.id !== id) await aufraeumen(lauf); if (!id) return; if (!lauf) { spiel.kameraFuehrung = fuehrung; const l = await beginnen(id); l.offen = l.fest = true; for (const w of l.def.warten || []) await w[1](l); } lauf.t = t; stelle(lauf, t, 0); return lauf; },
  });
}
