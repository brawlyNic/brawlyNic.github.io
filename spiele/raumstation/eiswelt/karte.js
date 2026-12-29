// Karte der Eiswelt im Menü. Der Planet ist rund: Man selbst steht in der Mitte, und an jedem Rand geht es von vorn los.
import { ORTE, PISTEN, UMFANG } from './orte.js';
import { hoehe, untergrund, spanne, modulo } from './gelaende.js';
import { EINSAETZE } from '../geschichte-welt.js';
import { zeichen, artVon, FARBE } from './kompass.js';

const N = 512, STIL = `
#w-karte{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(260px,1fr);gap:22px;align-items:start}
#w-karte canvas{position:static;display:block;width:min(100%,calc(100dvh - 130px));height:auto;aspect-ratio:1;touch-action:none;cursor:grab;background:#0d161b}
#w-karte .bild{position:sticky;top:96px}
#w-karte .zoom{position:absolute;right:10px;bottom:10px;display:flex;gap:6px}#w-karte .zoom button{width:46px;height:46px;font-size:26px;line-height:1;background:#0a1216e0;color:#fff}
#w-karte .auftrag{display:block;width:100%;padding:12px 14px;margin:0 0 8px;background:#ffffff0f;color:#b9c7c8;text-align:left;font-size:17px;line-height:1.3;border-left:4px solid #0000}
#w-karte .auftrag b{display:block;font-size:20px;line-height:1.25;font-weight:600;color:#fff}
#w-karte .auftrag:hover{background:#ffffff1c}#w-karte .auftrag.hier{background:#ffffff1c;border-color:#ffb35c}
#w-karte .auftrag.fertig b{color:#a9b9ba;text-decoration:line-through}#w-karte .auftrag.zu{opacity:.62}
#w-karte .tat{display:flex;flex-wrap:wrap;gap:8px;margin:-2px 0 14px}#w-karte .tat button{align-self:auto;margin:0}
@media(max-width:760px){#w-karte{grid-template-columns:minmax(0,1fr)}#w-karte .bild{position:relative;top:0}}
@media(max-height:480px) and (min-width:600px){#w-karte .bild{top:80px}#w-karte canvas{width:min(100%,calc(100dvh - 92px))}}`;
let grund = null, gebaut = false;
/** Schattiertes Bild des ganzen Planeten, einmal berechnet */
function relief() {
  if (grund) return grund; const f = document.createElement('canvas'); f.width = f.height = N; const c = f.getContext('2d'), b = c.createImageData(N, N), H = new Float32Array(N * N), s = UMFANG / N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = hoehe((i + .5) * s, (j + .5) * s);
  const F = { schnee: [186, 208, 216], eis: [104, 158, 176], fels: [98, 106, 110], platte: [150, 156, 156] };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, dx = H[j * N + (i + 1) % N] - H[j * N + (i + N - 1) % N], dz = H[(j + 1) % N * N + i] - H[(j + N - 1) % N * N + i], l = Math.hypot(dx, dz, 2 * s), licht = Math.max(0, (-dx * .55 - dz * .55 + 2 * s * .62) / l), k = (.16 + licht * .86) * (.70 + Math.min(.32, H[q] / 330)), a = F[untergrund((i + .5) * s, (j + .5) * s)] || F.schnee; for (let n = 0; n < 3; n++) b.data[q * 4 + n] = a[n] * k * (n === 2 ? 1.04 : n ? .97 : .88); b.data[q * 4 + 3] = 255; }
  c.putImageData(b, 0, 0); return grund = f;
}
/** Füllt die Menüseite. welt: spiel.eiswelt, weiter(): zurück ins Spiel */
export function karte(spiel, inhalt, weiter) {
  if (!gebaut) { gebaut = true; const s = document.createElement('style'); s.textContent = STIL; document.head.append(s); }
  const W = spiel.eiswelt, { ich } = spiel, wurzel = document.createElement('div'), bild = document.createElement('div'), f = document.createElement('canvas'), c = f.getContext('2d'), liste = document.createElement('div'), zoom = document.createElement('div'); wurzel.id = 'w-karte'; bild.className = 'bild'; zoom.className = 'zoom'; bild.append(f, zoom); wurzel.append(bild, liste); inhalt.append(wurzel);
  let mx = ich.x, mz = ich.z, mass = 2.2, wahl = W.verfolgt()?.id || null, finger = new Map(), bewegt = 0, abstand = 0; const entdeckt = W.entdeckt(), stand = EINSAETZE.map(e => ({ ort: e.ort, art: e.art, zustand: W.zustand(e) })), R = relief();
  const groesse = () => f.clientWidth || 500, proM = () => groesse() * mass / UMFANG;
  const XY = (x, z) => [groesse() / 2 + spanne(mx, x) * proM(), groesse() / 2 + spanne(mz, z) * proM()];
  function malen() {
    const d = Math.min(2, devicePixelRatio || 1), g = groesse(); if (f.width !== Math.round(g * d)) f.width = f.height = Math.round(g * d); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#0d161b'; c.fillRect(0, 0, g, g); c.imageSmoothingQuality = 'high';
    const k = g * mass, x0 = g / 2 - modulo(mx) * proM(), z0 = g / 2 - modulo(mz) * proM(); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const x = x0 + i * k, y = z0 + j * k; if (x < g && y < g && x + k > 0 && y + k > 0) c.drawImage(R, x, y, k + .6, k + .6); }
    c.lineJoin = 'round'; for (const [breit, farbe] of [[4.5, '#1b2a3066'], [1.8, '#f1d2a4cc']]) { c.lineWidth = breit; c.strokeStyle = farbe; for (const p of PISTEN) { const q = p.map(e => typeof e === 'string' ? [ORTE[e].x, ORTE[e].z] : e), a = XY(...q[0]); for (const sx of [0, -1, 1]) for (const sz of [0, -1, 1]) { const ox = a[0] + sx * k, oy = a[1] + sz * k; c.beginPath(); q.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](ox + (x - q[0][0]) * proM(), oy + (z - q[0][1]) * proM())); c.stroke(); } } }
    const ziel = W.verfolgt()?.ort, marke = EINSAETZE.find(e => e.id === wahl)?.ort; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 14px system-ui,sans-serif';
    const namen = [];     // zwei Orte dicht beieinander: der zweite Name rückt über sein Zeichen
    for (const [id, o] of Object.entries(ORTE)) { const da = entdeckt.includes(id), v = artVon(id, stand), [x, y] = XY(o.x, o.z); if (!da && !v.art || x < -20 || y < -20 || x > g + 20 || y > g + 20) continue; if (id === marke) { c.beginPath(); c.arc(x, y, 17, 0, 7); c.strokeStyle = '#ffb35c'; c.lineWidth = 2.5; c.stroke(); } c.globalAlpha = da ? 1 : .75; zeichen(c, v.art, x, y, 10, id === ziel ? FARBE.ziel : v.fertig ? FARBE.fertig : FARBE[v.art] || '#dfe8e6', da && !v.fertig); c.globalAlpha = 1; if (mass > 1.5 || id === marke) { c.lineWidth = 4; c.strokeStyle = '#05080ad0'; let u = y + 21; if (namen.some(q => Math.abs(q[0] - x) < 62 && Math.abs(q[1] - u) < 16)) u = y - 21; namen.push([x, u]); c.strokeText(o.kurz, x, u); c.fillStyle = '#fff'; c.fillText(o.kurz, x, u); } }
    for (const [a, z] of [['motorrad', 'M'], ['jeep', 'J']]) { const o = spiel.fahrzeuge?.ort(a); if (!o || spiel.fahrzeuge.faehrt === a) continue; const [x, y] = XY(o.x, o.z); c.beginPath(); c.arc(x, y, 9, 0, 7); c.fillStyle = '#e2682a'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#05080a'; c.stroke(); c.fillStyle = '#140a05'; c.font = '700 12px system-ui,sans-serif'; c.fillText(z, x, y + .5); c.font = '600 14px system-ui,sans-serif'; }
    const [x, y] = XY(ich.x, ich.z); c.save(); c.translate(x, y); c.rotate(-ich.drehung); c.beginPath(); c.moveTo(0, -14); c.lineTo(9, 10); c.lineTo(0, 5); c.lineTo(-9, 10); c.closePath(); c.lineWidth = 4; c.strokeStyle = '#05080a'; c.stroke(); c.fillStyle = '#ffffff'; c.fill(); c.restore();
  }
  function setzeMass(m) { mass = Math.max(1, Math.min(9, m)); malen(); }
  for (const [t, name, k] of [['+', 'Näher', 1.5], ['−', 'Weiter weg', 1 / 1.5]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', name); b.onclick = () => setzeMass(mass * k); zoom.append(b); }
  f.addEventListener('wheel', e => { e.preventDefault(); setzeMass(mass * Math.exp(-e.deltaY * .0015)); }, { passive: false });
  f.addEventListener('pointerdown', e => { f.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); bewegt = 0; abstand = 0; });
  f.addEventListener('pointermove', e => { const a = finger.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; finger.set(e.pointerId, [e.clientX, e.clientY]); bewegt += Math.hypot(dx, dy); if (finger.size > 1) { const [p, q] = [...finger.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (abstand) mass = Math.max(1, Math.min(9, mass * d / abstand)); abstand = d; } else { mx -= dx / proM(); mz -= dy / proM(); } malen(); });
  for (const t of ['pointerup', 'pointercancel']) f.addEventListener(t, e => { if (!finger.delete(e.pointerId) || t !== 'pointerup' || bewegt > 8) return; const r = f.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = 28, id = null; for (const o in ORTE) { const [a, b] = XY(ORTE[o].x, ORTE[o].z), d = Math.hypot(a - x, b - y); if (d < best) { best = d; id = o; } } const l = EINSAETZE.filter(q => q.ort === id), e2 = l.find(q => W.zustand(q) === 'offen') || l[0]; if (e2) { wahl = e2.id; fuellen(); malen(); } });
  function fuellen() {
    liste.textContent = ''; const bau = (tag, k, text, el = liste) => { const e = document.createElement(tag); if (k) e.className = k; if (text != null) e.textContent = text; el.append(e); return e; }, werke = W.werke().length; bau('p', '', werke < 5 ? `${werke} von 5 Schildwerken sind aus. Erst dann kann im Hafen ein Schiff starten.` : 'Der Schild ist aus. Im Weltraumhafen wartet ein Schiff.');
    for (const [titel, art] of [['Schildwerke', ['haupt']], ['Nebenaufträge', ['neben']], ['Flucht', ['flucht']]]) {
      bau('h3', '', titel); for (const e of EINSAETZE.filter(q => art.includes(q.art))) {
        const z = W.zustand(e), da = z !== 'gesperrt', b = bau('button', `auftrag${z === 'fertig' ? ' fertig' : da ? '' : ' zu'}${e.id === wahl ? ' hier' : ''}`); b.type = 'button'; bau('b', '', e.name, b); b.append(`${ORTE[e.ort].name}${z === 'fertig' ? ', erledigt' : ''}`); b.onclick = () => { wahl = e.id; mx = ORTE[e.ort].x; mz = ORTE[e.ort].z; fuellen(); malen(); };
        if (e.id !== wahl) continue; if (z !== 'fertig') { b.append(document.createElement('br')); b.append(da ? e.satz : `Erst nach: ${e.braucht.filter(q => W.zustand(EINSAETZE.find(k => k.id === q)) !== 'fertig').map(q => EINSAETZE.find(k => k.id === q).name).join(', ')}`); }
        const t = bau('div', 'tat'); if (z === 'offen') { const v = bau('button', 'neben', W.verfolgt()?.id === e.id ? 'Wird verfolgt' : 'Verfolgen', t); v.type = 'button'; v.disabled = W.verfolgt()?.id === e.id; v.onclick = () => { W.verfolge(e.id); fuellen(); malen(); }; } if (W.kannReisen(e.ort)) { const v = bau('button', 'neben', 'Hinreisen', t); v.type = 'button'; v.onclick = () => { weiter(); W.reise(e.ort); }; }
      }
    }
  }
  fuellen(); requestAnimationFrame(malen); const auge = new ResizeObserver(() => f.isConnected ? malen() : auge.disconnect()); auge.observe(f);
}
