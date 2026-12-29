// Motorrad und Jeep im Spiel: hinstellen, aufsteigen, fahren, Kamera, Bedienung, Speichern. Fahrverhalten: fahrphysik.js, Aussehen: fahrzeug-modelle.js
import * as T from './three.min.js';
import { fahrwerk, absteigeplatz, WERTE } from './fahrphysik.js';
import { modell, fahrzeugstoff, AUGE } from './fahrzeug-modelle.js';
import { fahrzeugton } from './fahrzeug-ton.js';
import { bodenschatten, reifenspuren, schneestaub } from './fahrzeug-effekte.js';

export const BEDIENUNG = [
  { id: 'hand', name: 'Handbremse', taste: 'Leertaste', touch: 'Großer Knopf rechts' },
  { id: 'sicht', name: 'Ansicht wechseln', taste: 'C', touch: 'Knopf mit der Kamera' },
  { id: 'licht', name: 'Scheinwerfer', taste: 'L', touch: 'Knopf mit der Lampe' },
  { id: 'raus', name: 'Absteigen', taste: 'E', touch: 'Knopf mit dem Pfeil' },
  { id: 'rufen', name: 'Zu sich rufen', taste: 'H', touch: 'Knopf mit dem Lenkrad, erscheint weit weg vom Fahrzeug' },
];
const BILD = {
  hand: '<circle cx="12" cy="12" r="6.5"/><path d="M12 8.5v4M12 15.3v.2M4 6a10 10 0 0 0 0 12M20 6a10 10 0 0 1 0 12"/>', sicht: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>', licht: '<path d="M11 5c-5 0-8 3-8 7s3 7 8 7z"/><path d="M14 7l7-2M14 12h7M14 17l7 2"/>',
  raus: '<path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/>', rufen: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M3.4 11h6.2M14.4 11h6.2M12 14.4V21"/>',
};
const CSS = `
#fz-tempo{position:absolute;right:max(28px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));text-align:right;text-shadow:0 1px 6px #000c;font-variant-numeric:tabular-nums}
#fz-tempo b{font-size:46px;line-height:.9;font-weight:600}#fz-tempo span{margin-left:7px;color:#ffb38a}
.fz-knopf{position:absolute;width:58px;height:58px;border-radius:50%;padding:0;background:#0a101480;color:#eef3f2;border:2px solid #ffffff4d;display:grid;place-items:center;pointer-events:auto;touch-action:none}
.fz-knopf svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.fz-knopf.an{background:#e2682a;color:#140a05;border-color:#ff9458}
#fz-hand{width:88px;height:88px;right:calc(max(20px,env(safe-area-inset-right)) + 30px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 40px)}#fz-hand svg{width:42px;height:42px}
#fz-raus{right:calc(max(20px,env(safe-area-inset-right)) + 136px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 18px)}
#fz-sicht{right:calc(max(20px,env(safe-area-inset-right)) + 122px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 104px)}
#fz-licht{right:calc(max(20px,env(safe-area-inset-right)) + 45px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 146px)}
#fz-rufen{left:max(24px,env(safe-area-inset-left));top:calc(max(16px,env(safe-area-inset-top)) + 84px)}
.touch #fz-tempo{bottom:auto;top:max(16px,env(safe-area-inset-top));right:calc(max(12px,env(safe-area-inset-right)) + 66px)}.touch #fz-tempo b{font-size:32px}`;

const klemme = (x, a, b) => Math.max(a, Math.min(b, x)), nach = (dt, k) => 1 - Math.exp(-dt * k), kurz = w => Math.atan2(Math.sin(w), Math.cos(w)), sanft = k => k * k * (3 - 2 * k);
const NAH = { motorrad: 2.1, jeep: 2.8 }, HINTEN = { motorrad: [4.3, 1.75], jeep: [6.4, 2.5] }, STEIGEN = .95;

export async function einrichten(spiel) {
  const { ich, kamera, helm, merker, klang } = spiel, ton = fahrzeugton(klang), leicht = spiel.geraet.leicht, da = new Map();       // da: aufgestellte Fahrzeuge { art, f, m, eigen, … }
  let am = null, phase = '', uhr = 0, aussen = merker.lies('fahrzeugsicht') === 'aussen', licht = null, hand = false, frage = null, sichtDreh = 0, ruhig = 9, dreh0 = 0, waffenWeg = false, sicherUhr = 0, ruckeln = 0, ramm = 0, ruft = null, handKnopf = false, erklaert = false;
  let besitz = structuredClone(merker.lies('fahrzeuge') || {});
  const v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), von = new T.Vector3(), vonQ = new T.Quaternion(), helmAlt = {}, chase = new T.Vector3();
  const offen = () => !!spiel.raum?.umfang;                 // nur in der offenen Welt
  const anlagern = (x, z) => spiel.raum?.nah ? spiel.raum.nah(x, z) : [x, z];
  const staub = schneestaub(leicht ? 160 : 420); staub.mesh.visible = false; spiel.szene.add(staub.mesh);

  // ---------- Anzeige und Knöpfe ----------
  const stil = document.createElement('style'); stil.textContent = CSS; document.head.append(stil);
  const tempo = document.createElement('div'); tempo.id = 'fz-tempo'; tempo.hidden = true; tempo.innerHTML = '<b>0</b><span>km/h</span>'; spiel.hud.append(tempo);
  const knopf = Object.fromEntries(BEDIENUNG.map(b => { const k = document.createElement('button'); k.className = 'fz-knopf'; k.id = 'fz-' + b.id; k.hidden = true; k.setAttribute('aria-label', b.name); k.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${BILD[b.id]}</svg>`; spiel.hud.append(k); return [b.id, k]; }));
  const bedienbar = () => spiel.laeuft && !spiel.kameraFuehrung && !ich.gesperrt;
  const TUN = { sicht: sichtWechseln, licht: lichtWechseln, raus: () => absteigen(), rufen: () => rufen() };
  for (const [n, k] of Object.entries(knopf)) {
    k.addEventListener('contextmenu', x => x.preventDefault());
    k.addEventListener('pointerdown', x => { x.preventDefault(); if (!bedienbar()) return; if (n === 'hand') { k.setPointerCapture(x.pointerId); handKnopf = true; k.classList.add('an'); } else TUN[n](); });
    if (n === 'hand') for (const t of ['pointerup', 'pointercancel']) k.addEventListener(t, () => { handKnopf = false; k.classList.remove('an'); });
  }
  addEventListener('keydown', x => {
    if (!bedienbar()) return; if (am && x.code === 'Space') { hand = true; x.preventDefault(); } if (x.repeat) return;
    if (x.code === 'KeyH' && !am) rufen(); else if (!am || phase !== 'faehrt') return; else if (x.code === 'KeyC') sichtWechseln(); else if (x.code === 'KeyL') lichtWechseln(); else if (x.code === 'KeyE' && !spiel.benutzen) absteigen();
  });
  addEventListener('keyup', x => { if (x.code === 'Space') hand = false; }); addEventListener('blur', () => { hand = handKnopf = false; });
  function knoepfe() {
    const t = spiel.geraet.touch, an = am && phase === 'faehrt'; for (const n of ['hand', 'sicht', 'licht', 'raus']) knopf[n].hidden = !(t && an); knopf.rufen.hidden = !(t && !am && rufbar()); tempo.hidden = !an || !aussen && !t; knopf.licht.classList.toggle('an', !!an && am.licht);
  }

  // ---------- Aufstellen ----------
  /** Fahrzeug sichtbar hinstellen. eigen: Der Spieler darf damit fahren */
  async function hinstellen(art, ort, eigen) {
    if (!WERTE[art]) throw new Error('Unbekanntes Fahrzeug: ' + art); let d = da.get(art);
    if (d) { d.eigen = eigen; if (ort && d !== am) { d.f.stellen(...anlagern(ort.x, ort.z), ort.drehung || 0); d.neu = true; } await d.bereit; return d; }
    const [x, z] = anlagern(ort.x, ort.z), raum = spiel.raum; d = { art, eigen, licht: false, neu: true, f: fahrwerk(art, { x, z, drehung: ort.drehung || 0 }), hell: 0 }; da.set(art, d);
    d.bereit = (async () => {
      const m = await modell(art, fahrzeugstoff(spiel.bilder)); if (spiel.raum !== raum || da.get(art) !== d) { m.weg(); return; }
      d.m = m; d.schatten = bodenschatten(...art === 'jeep' ? [1.0, 2.1] : [.36, 1.15]); d.spur = reifenspuren(art === 'jeep' ? [[-.82, .32], [.82, .32]] : [[0, .17]], leicht ? 110 : 240);
      raum.gruppe.add(m.gruppe, d.schatten.mesh, d.spur.mesh); d.lichtAus = spiel.beleuchte(m.gruppe, { hoehe: 1 }); m.tafel.zeige(0, 0, false, '', 0);
    })(); try { await d.bereit; } catch (x) { da.delete(art); throw x; } return d;
  }
  function wegraeumen(art) { const d = da.get(art); if (!d) return; da.delete(art); d.lichtAus?.(); d.m?.weg(); d.schatten?.weg(); d.spur?.weg(); }
  function sichern() { for (const [art, d] of da) if (d.eigen) besitz[art] = { x: d.f.x, z: d.f.z, drehung: kurz(d.f.drehung) }; ablegen(); }
  /** Orte gelten modulo Umfang, die Welt läuft rundherum */
  function ablegen() { const u = spiel.raum?.umfang; if (u) for (const a of Object.keys(WERTE)) if (besitz[a]) for (const k of ['x', 'z']) besitz[a][k] = +(((besitz[a][k] % u) + u) % u).toFixed(2); merker.setze('fahrzeuge', structuredClone(besitz)); }

  // ---------- Auf- und Absteigen ----------
  function aufsteigen(d) {
    if (am || !d?.m || !d.eigen || !offen()) return false; ruft = null; am = d; phase = 'auf'; uhr = 0; hand = handKnopf = false; frageWeg(); von.copy(kamera.position); vonQ.copy(kamera.quaternion);
    waffenWeg = !!spiel.waffen?.versteckt; if (spiel.waffen) spiel.waffen.versteckt = true; Object.assign(helmAlt, { intensity: helm.intensity, distance: helm.distance, angle: helm.angle, penumbra: helm.penumbra });
    ton.aufsitzen(d.art === 'jeep'); ich.vx = ich.vz = 0; ich.fahrer = fahren; ich.drehung = dreh0 = sichtDreh = d.f.drehung; ich.neigung = -.04; ruhig = 9; if (licht === null) d.licht = dunkel(); return true;
  }
  /** Im Fahren bremst das Fahrzeug erst und hält dann an */
  function absteigen(sofort) {
    if (!am) return; if (sofort) { fertigAb(); return; } if (phase !== 'faehrt') return; if (Math.abs(am.f.v) > 1.2 || am.f.luft > .05) { phase = 'haelt'; uhr = 0; return; }
    const p = absteigeplatz(am.f, spiel.raum); if (!p) { phase = 'faehrt'; spiel.hinweis('Hier ist kein Platz zum Absteigen.'); return; }
    phase = 'ab'; uhr = 0; am.platz = p; von.copy(kamera.position); vonQ.copy(kamera.quaternion); ton.aus(); ton.aufsitzen(am.art === 'jeep'); knoepfe();
  }
  function fertigAb() {
    const d = am, p = d.platz || absteigeplatz(d.f, spiel.raum) || [d.f.x, d.f.z]; am = null; phase = ''; d.platz = null; d.f.v = d.f.q = d.f.dreh = 0; d.f.gas = 0; d.f.bremst = false; d.m?.besetzt(false, false); ton.aus(); ich.fahrer = null; ich.vx = ich.vz = 0; ich.x = p[0]; ich.z = p[1]; ich.hoehe = spiel.raum ? spiel.raum.boden(p[0], p[1]) : 0;
    if (spiel.waffen) spiel.waffen.versteckt = waffenWeg; Object.assign(helm, helmAlt); d.licht = false; if (d.m) d.m.tafel.zeige(0, 0, false, '', 0); sichern(); knoepfe(); spiel.melde('abgestiegen', d.art);
  }
  const dunkel = () => { const p = spiel.raum.probe?.(ich.x, ich.hoehe + 1, ich.z); return !!p && (p[6] + p[7] + p[8]) / 3 * spiel.allgemein.ton.value.y < .12; };
  function sichtWechseln() { if (!am) return; aussen = !aussen; merker.setze('fahrzeugsicht', aussen ? 'aussen' : 'innen'); am.m.besetzt(true, !aussen); chase.set(0, 0, 0); knoepfe(); }
  function lichtWechseln() { if (!am) return; licht = am.licht = !am.licht; ton.schalter(); knoepfe(); }
  function frageWeg() { if (frage && spiel.benutzen === frage) spiel.benutzen = null; frage = null; }

  // ---------- Fahrzeug rufen: Es fährt selbst zum Spieler ----------
  const letztes = () => { let best = null; for (const d of da.values()) if (d.eigen && d.m) { const a = Math.hypot(d.f.x - ich.x, d.f.z - ich.z); if (!best || (d.art === besitz.zuletzt) > (best.art === besitz.zuletzt) || d.art !== besitz.zuletzt && best.art !== besitz.zuletzt && a < best.a) best = { d, a, art: d.art }; } return best; };
  const rufbar = () => { if (!offen() || am || ruft) return false; const l = letztes(); return !!l && l.a > 45; };
  function rufen() {
    if (!rufbar()) return; const { d, a } = letztes(), R = spiel.raum;
    if (a > 70) for (let i = 0; i < 24; i++) {        // von hinten kommen lassen, aus dem Blickfeld
      const r = ich.drehung + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .22, x = ich.x - Math.sin(r) * 48, z = ich.z - Math.cos(r) * 48; d.f.stellen(x, z, r + Math.PI); if (absteigeplatz(d.f, R) && Math.abs(R.boden(x, z) - ich.hoehe) < 16 && frei(d.f, R)) break;
    } d.spur.leeren(); ruft = { d, t: 0 }; ton.an(d.art, true); spiel.hinweis(d.art === 'jeep' ? 'Der Jeep kommt zu dir.' : 'Das Motorrad kommt zu dir.'); knoepfe();
  }
  const frei = (f, R) => (R.kollision || []).every(([cx, cz, hx, hz, , , an]) => an === false || Math.hypot(f.x - cx, f.z - cz) > Math.hypot(hx, hz) + 2.4);
  function lotsen(dt) {
    const { d } = ruft, f = d.f, dx = ich.x - f.x, dz = ich.z - f.z, a = Math.hypot(dx, dz), soll = kurz(Math.atan2(-dx, -dz) - f.drehung); ruft.t += dt; ruft.fest = Math.abs(f.v) < .6 && ruft.t > 1.5 ? (ruft.fest || 0) + dt : 0;
    if (a < 4.6 || ruft.t > 22 || ruft.fest > 2.5) { if (a > 9) { const s = ich.drehung + Math.PI; for (const r of [s, s + .8, s - .8, s + 1.6, s - 1.6]) { f.stellen(ich.x - Math.sin(r) * 5, ich.z - Math.cos(r) * 5, r + Math.PI * .5); if (frei(f, spiel.raum)) break; } } f.v = f.q = f.dreh = f.gas = 0; f.bremst = false; ruft = null; ton.aus(); d.neu = true; sichern(); return; }
    f.takt(dt, { gas: a < 12 ? klemme((a - 4) / 22, -.5, .4) - (f.v > a * .8 ? .8 : 0) : Math.abs(soll) > 1 ? .35 : .8, lenk: klemme(-soll * 2, -1, 1) }, spiel.raum); schnee(d, dt); const s = kurz(Math.atan2(f.x - ich.x, f.z - ich.z) - ich.drehung - Math.PI); ton.setze({ k: Math.abs(f.v) / f.spitze(spiel.raum), gas: Math.max(0, f.gas), rutscht: f.rutscht, grund: f.grund, luft: f.luft > .05, fern: a, seite: klemme(-Math.sin(s) * .8, -.8, .8) }, dt);
  }

  // ---------- Fahren ----------
  function schnee(d, dt) {
    const f = d.f, g = Math.hypot(f.v, f.q); d.spur.takt(f.x, f.z, f.drehung, f.luft > .05 || g < .2 && !f.rutscht ? 0 : f.grund === 'schnee' ? 1 : f.grund === 'eis' ? .25 : 0, spiel.raum.boden); if (f.luft > .05 || f.grund === 'fels' || f.grund === 'platte') return;
    const s = Math.sin(f.drehung), c = Math.cos(f.drehung), vx = -s * f.v + c * f.q, vz = -c * f.v - s * f.q, viel = (f.grund === 'schnee' ? 1 : .45) * (Math.min(1, g / 14) * .8 + f.rutscht * 1.2 + (f.gas > .6 && g < 7 ? .8 : 0)) * (leicht ? .45 : 1); d.wurf = (d.wurf || 0) + viel * dt * 95; const e = f.W.radstand / 2;
    while (d.wurf > 1) { d.wurf--; const seite = f.W.spur ? (Math.random() < .5 ? -1 : 1) * f.W.spur / 2 : 0, x = f.x + seite * c + e * s, z = f.z - seite * s + e * c, r = f.rutscht * Math.sign(f.q || 1) * 2.2; const zw = Math.random() * dt; staub.wirf(x - vx * zw, spiel.raum.boden(x, z) + .08, z - vz * zw, vx * .42 + s * 1.6 + c * r, 1.1 + viel * 1.5, vz * .42 + c * 1.6 - s * r, .7, .20 + .16 * viel, .8 + .4 * Math.random()); }
  }
  function rammen(d, dt) {
    ramm -= dt; const f = d.f, g = Math.abs(f.v); if (g < 5 || ramm > 0 || !spiel.waffen?.ziele) return; const r = Math.sign(f.v), [vx, vz] = f.vorn(), nase = d.art === 'jeep' ? 1.7 : .7; v.set(f.x + vx * nase * r, f.y + .8, f.z + vz * nase * r); w.set(vx * r, 0, vz * r); let n = 0;
    for (const z of spiel.waffen.ziele) n += z.kegel?.(v, w, d.art === 'jeep' ? 1.3 : 1, .85, f.W.stoss * g / 15, { art: 'stoss', stoss: 1.1, gerammt: true }) || 0; if (n) { ramm = .35; f.v *= d.art === 'jeep' ? .93 : .8; ruckeln = Math.max(ruckeln, .5); ton.aufprall(5); }
  }
  /** Ersetzt die Bewegung zu Fuß (Haken in steuerung.js). r, vor: Eingabe quer und längs, -1 bis 1 */
  function fahren(dt, kam, r, vor) {
    const d = am, f = d.f, R = spiel.raum; if (!R || !d.m) return;
    // Die Handlung hat den Spieler versetzt (Speicherpunkt, Raumwechsel): Fahrzeug stehen lassen
    if (d.war && Math.hypot(ich.x - d.war[0], ich.z - d.war[1]) > .6) { const x = ich.x, z = ich.z, h = ich.drehung; fertigAb(); ich.x = x; ich.z = z; ich.drehung = h; ich.hoehe = R.boden(x, z); return; }
    uhr += dt; let gas = 0, lenk = 0, bremse = false;
    if (phase === 'faehrt') { gas = Math.abs(vor) < .04 ? 0 : klemme(vor * 1.35, -1, 1); lenk = klemme(r, -1, 1); bremse = hand || handKnopf; if (ich.gesperrt) { bremse = Math.abs(f.v) > .1; } } else if (phase === 'haelt') bremse = true;
    const vorher = f.drehung, erg = f.takt(dt, { gas, lenk, hand: bremse }, R), k = Math.abs(f.v) / f.spitze(R); if (phase === 'haelt' && Math.abs(f.v) <= 1.2 && f.luft < .05 || phase === 'haelt' && uhr > 9) { f.v *= .2; phase = 'faehrt'; absteigen(); }
    if (erg.landung > 2) { ton.landung(erg.landung); ruckeln = Math.max(ruckeln, erg.landung / 9); for (let i = 0; i < (leicht ? 8 : 20); i++) staub.wirf(f.x, f.y + .1, f.z, f.vorn()[0] * f.v * .3, 1.6, f.vorn()[1] * f.v * .3, 2.4, .3, 1.1); }
    if (erg.aufprall > 2.5) { ton.aufprall(erg.aufprall); ruckeln = Math.max(ruckeln, erg.aufprall / 10); } const weh = Math.max(0, erg.aufprall - 11) * 2.2 + Math.max(0, erg.landung - 11) * 3; if (weh > 1) spiel.leben?.schaden(Math.min(45, weh), null, 'Der Aufprall war zu hart.'); if (am !== d) return;
    // Umschauen ist frei, beim Fahren dreht sich der Blick mit und kehrt nach einer Weile nach vorn zurück
    const win = f.drehung - vorher; if (Math.abs(ich.drehung - dreh0) > 1e-5) ruhig = 0; else ruhig += dt; ich.drehung += win; let ab = kurz(ich.drehung - f.drehung); if (ruhig > 1.1 && Math.abs(f.v) > 2.5) ab *= Math.exp(-dt * 2.4 * Math.min(1, (ruhig - 1.1) * 1.5)); if (!aussen) ab = klemme(ab, -2.3, 2.3); ich.drehung = f.drehung + ab; dreh0 = ich.drehung;
    ich.x = f.x; ich.z = f.z; ich.hoehe = f.y; const si = Math.sin(f.drehung), co = Math.cos(f.drehung); ich.vx = -si * f.v + co * f.q; ich.vz = -co * f.v - si * f.q; d.war = [ich.x, ich.z];
    schnee(d, dt); rammen(d, dt); darstellen(d, dt); if (phase === 'auf' && uhr > STEIGEN * .55 && !d.innen) { d.innen = true; d.m.besetzt(true, !aussen); }
    ton.setze({ k, gas: Math.max(0, gas), rutscht: f.rutscht, grund: f.grund, luft: f.luft > .08 }, dt); kameraStellen(d, dt, kam);
    const kmh = Math.round(Math.abs(f.v) * 3.6), grad = (Math.round(-f.drehung * 180 / Math.PI) % 360 + 360) % 360; d.m.tafel.zeige(kmh, grad, phase !== 'ab', f.grund, k); tempo.firstChild.textContent = kmh;
    if (phase === 'auf' && uhr >= STEIGEN) { phase = 'faehrt'; besitz.zuletzt = d.art; ton.an(d.art); knoepfe(); spiel.melde('aufgestiegen', d.art); if (!erklaert) { erklaert = true; spiel.hinweis(spiel.geraet.touch ? 'Der linke Daumen lenkt und gibt Gas, nach unten ziehen bremst.' : 'W Gas, S Bremse, Leertaste Handbremse, C Ansicht, E absteigen', 7); } }
    if (phase === 'ab' && uhr >= STEIGEN) { d.innen = false; fertigAb(); e.setFromQuaternion(vonQ); ich.drehung = e.y; ich.neigung = e.x * .4; }
    if ((sicherUhr += dt) > 12) { sicherUhr = 0; sichern(); }
  }
  function kameraStellen(d, dt, kam) {
    const f = d.f, m = d.m, B = ich.bewegung, R = spiel.raum, g = Math.abs(f.v), rau = (f.luft > .05 ? 0 : g / 20) * (f.grund === 'fels' ? 1 : f.grund === 'schnee' ? .4 : .12); ruckeln *= Math.exp(-dt * 5); const t = spiel.zeit, wack = (Math.sin(t * 47) * .5 + Math.sin(t * 31.3) * .5) * (rau * .010 + ruckeln * .05) * B;
    m.gruppe.updateMatrixWorld(true);
    if (aussen) {
      const [weit, hoch] = HINTEN[d.art]; sichtDreh = ich.drehung + kurz(sichtDreh - ich.drehung) * Math.exp(-dt * 7); const nei = klemme(ich.neigung - .10, -1.1, .5), l = weit + g * .035, cn = Math.cos(nei); v.set(f.x, f.y + hoch * .72, f.z); w.set(Math.sin(sichtDreh) * cn, -Math.sin(nei), Math.cos(sichtDreh) * cn);
      let a = l; const tr = spiel.welt?.strahl?.(v, w, l + .3); if (tr) a = Math.max(1.2, tr.abstand - .3); d.weit = d.weit ? d.weit + (a - d.weit) * (a < d.weit ? 1 : nach(dt, 3)) : a; kam.position.copy(v).addScaledVector(w, d.weit); kam.position.y += .22; const boden = R.boden(kam.position.x, kam.position.z) + .45; if (kam.position.y < boden) kam.position.y = boden; kam.position.y += wack; e.set(nei, sichtDreh, 0); kam.quaternion.setFromEuler(e);
    } else {
      v.copy(AUGE[d.art]); v.y += wack + Math.sin(t * 1.3) * .003; const ab = kurz(ich.drehung - f.drehung); v.x += (d.art === 'jeep' ? 0 : -ab * .05) + (f.W.neigen ? -f.roll * .10 : 0); m.federung.localToWorld(v); kam.position.copy(v); d.weit = 0;
      const nick = f.nick * (.55 + .25 * B); e.set(klemme(ich.neigung - (d.art === 'jeep' ? .07 : 0) + nick * Math.cos(ab) + (f.W.neigen ? 0 : f.roll * .5 * Math.sin(ab)), -1.45, 1.45), ich.drehung, (f.W.neigen ? f.roll * .42 : f.roll * .8) * B * Math.cos(ab) + wack * .3); kam.quaternion.setFromEuler(e);
    }
    if (phase === 'auf' && uhr < STEIGEN) { const k = sanft(Math.min(1, uhr / STEIGEN)); w.copy(kam.position); q.copy(kam.quaternion); kam.position.lerpVectors(von, w, k); kam.position.y += Math.sin(k * Math.PI) * .16; kam.quaternion.slerpQuaternions(vonQ, q, k); }
    if (phase === 'ab') { const k = sanft(Math.min(1, uhr / STEIGEN)), p = d.platz; if (k > .4 && d.innen) { d.innen = false; m.besetzt(false, false); } w.set(p[0], R.boden(p[0], p[1]) + 1.68, p[1]); kam.position.lerpVectors(von, w, k); kam.position.y += Math.sin(k * Math.PI) * .18; e.setFromQuaternion(vonQ); e.x *= .4; e.z = 0; q2.setFromEuler(e); kam.quaternion.slerpQuaternions(vonQ, q2, k); }
    kam.rotation.setFromQuaternion(kam.quaternion, 'YXZ');
  }
  /** Modell, Schatten und Lampen eines Fahrzeugs auf den Stand des Fahrwerks bringen */
  function darstellen(d, dt) { const m = d.m, f = d.f, B = spiel.raum.boden; m.stelle(f, dt, B); d.schatten.lege(f, B, (f.y ?? 0) - B(f.x, f.z)); d.hell += ((d.licht ? 1 : 0) - d.hell) * nach(dt, 14); const u = m.lichter; u.schein.value = .05 + d.hell * 9; u.bremse.value = am === d ? f.bremst || phase === 'haelt' ? 5 : d.hell * 1.2 : 0; u.anzeigen.value = am === d ? 1.6 : .05; }
  /** Es gibt nur eine bewegliche Lampe im Spiel, die Helmlampe. Am Steuer wird sie zum Scheinwerfer */
  function scheinwerfer() {
    if (!am || !am.m || phase === 'auf' || phase === 'ab') { if (am) Object.assign(helm, helmAlt); return; } const f = am.f; if (!am.licht) { helm.intensity = 0; return; }
    v.set(0, am.art === 'jeep' ? 1.35 : 1.12, am.art === 'jeep' ? -1.6 : -.75).applyMatrix4(am.m.federung.matrixWorld); helm.position.copy(v); w.set(0, .1, -16).applyMatrix4(am.m.federung.matrixWorld); helm.target.position.copy(w); helm.target.updateMatrixWorld(); helm.intensity = 420 * am.hell; helm.distance = 75; helm.angle = am.art === 'jeep' ? .62 : .5; helm.penumbra = .9;
  }

  // ---------- Jedes Bild ----------
  spiel.an('takt', dt => {
    const R = spiel.raum; if (!R) return; staub.takt(); if (am) { if (spiel.kameraFuehrung) { darstellen(am, 0); ton.setze({ k: 0, gas: 0, rutscht: 0, grund: 'platte' }, dt); } else scheinwerfer(); return; }
    if (ruft) { if (!ruft.d.m) ruft = null; else if (spiel.laeuft && !spiel.kameraFuehrung) lotsen(dt); }
    let nah = null, best = 1e9;
    for (const d of da.values()) {
      if (!d.m) continue; const f = d.f, [x, z] = anlagern(f.x, f.z); if (Math.abs(x - f.x) > 1 || Math.abs(z - f.z) > 1) { f.versetzen(x - f.x, z - f.z); d.spur.leeren(); d.neu = true; }
      const a = Math.hypot(ich.x - f.x, ich.z - f.z), faehrt = ruft?.d === d; d.m.gruppe.visible = d.schatten.mesh.visible = d.spur.mesh.visible = a < 420; if (a > 420) { d.neu = true; continue; }
      if (faehrt) darstellen(d, dt); else if (d.neu || d.hell > .01 && !d.licht) { const erst = d.neu; if (erst) { d.neu = false; f.y = null; for (let i = 0; i < 25; i++) f.takt(.04, {}, { boden: R.boden, untergrund: R.untergrund }); } darstellen(d, erst ? 1 : dt); if (!f.W.spur) d.m.gruppe.rotation.z += .13; }
      if (!spiel.kameraFuehrung) wegdruecken(f); if (d.eigen && !faehrt && a < NAH[d.art] && a < best) { best = a; nah = d; }
    }
    if (frage && spiel.benutzen !== frage) frage = null;
    if (nah && offen() && bedienbar() && !spiel.leben?.tot) { if (!spiel.benutzen) { spiel.benutzen = frage = { text: nah.art === 'jeep' ? 'In den Jeep steigen' : 'Aufs Motorrad steigen', d: nah, tun: () => aufsteigen(frage?.d || nah) }; } else if (frage && frage.d !== nah) frageWeg(); } else if (frage) frageWeg();
    if (spiel.geraet.touch && knopf.rufen.hidden === rufbar()) knoepfe();
  });
  /** Zu Fuß kommt man nicht durch das Fahrzeug */
  function wegdruecken(f) { const s = Math.sin(f.drehung), c = Math.cos(f.drehung); if (Math.abs(ich.x - f.x) > 4 || Math.abs(ich.z - f.z) > 4) return; for (const [qx, qz, r] of f.W.kreise) { const dx = ich.x - (f.x + qx * c + qz * s), dz = ich.z - (f.z - qx * s + qz * c), l = Math.hypot(dx, dz), R = r * (f.W.spur ? 1 : .7) + .28; if (l < R && l > 1e-4) { ich.x += dx / l * (R - l); ich.z += dz / l * (R - l); } } }

  spiel.an('verlassen', () => { if (am) fertigAb(); else if (da.size) sichern(); ruft = null; ton.aus(true); frageWeg(); for (const a of [...da.keys()]) wegraeumen(a); });
  spiel.an('raum', () => { if (offen()) for (const art of Object.keys(WERTE)) if (besitz[art]) hinstellen(art, besitz[art], true).catch(x => console.error('Fahrzeug', x)); knoepfe(); });
  spiel.an('tot', () => { if (am) fertigAb(); }); spiel.an('pause', () => { hand = handKnopf = false; if (am) sichern(); }); spiel.geraet.beiWechsel(knoepfe);

  const api = spiel.fahrzeuge = {
    BEDIENUNG,
    /** Dem Spieler ein Fahrzeug geben. ort: { x, z, drehung (Bogenmaß) }, fehlt er, bleibt es stehen, wo zeigen() es hingestellt hat */
    async geben(art, ort) { const alt = da.get(art); besitz[art] = ort ? { x: ort.x, z: ort.z, drehung: ort.drehung || 0 } : alt ? { x: alt.f.x, z: alt.f.z, drehung: alt.f.drehung } : { x: ich.x - Math.sin(ich.drehung) * 4, z: ich.z - Math.cos(ich.drehung) * 4, drehung: ich.drehung + 1.2 }; besitz.zuletzt = art; ablegen(); if (offen()) await hinstellen(art, ort || (alt ? null : besitz[art]), true); },
    /** Als Kulisse hinstellen, der Spieler kann noch nicht damit fahren */
    async zeigen(art, ort) { if (!besitz[art]) await hinstellen(art, ort, false); },
    hat: art => !!besitz[art], get faehrt() { return am ? am.art : null; }, aufsteigen: art => aufsteigen(da.get(art)), absteigen, rufen,
    /** Ort des Fahrzeugs { x, z, drehung } oder null, zum Beispiel für die Karte */
    ort: art => { const d = da.get(art); return d ? { x: d.f.x, z: d.f.z, drehung: d.f.drehung } : besitz[art] ? { ...besitz[art] } : null; },
    bestand() { if (da.size) sichern(); return structuredClone(besitz); },
    async setzen(b) { if (am) fertigAb(); besitz = structuredClone(b || {}); merker.setze('fahrzeuge', structuredClone(besitz)); for (const art of Object.keys(WERTE)) { const d = da.get(art); if (!besitz[art]) { if (d?.eigen) wegraeumen(art); } else if (offen()) await hinstellen(art, besitz[art], true); } },
    get da() { return da; },
  };
  spiel.melde('fahrzeuge', api);
}
