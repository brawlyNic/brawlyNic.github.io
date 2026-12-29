// Kompass am oberen Rand: Himmelsrichtungen, entdeckte Gebäude und der verfolgte Einsatz mit Entfernung
import { ORTE } from './orte.js';
import { spanne } from './gelaende.js';

const STIL = `
#k-band{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);width:min(430px,34vw);height:58px;pointer-events:none}
.touch #k-band{pointer-events:auto}
@media(orientation:portrait){#k-band{top:calc(max(14px,env(safe-area-inset-top)) + 96px);width:calc(100vw - 40px)}}`;
export const FARBE = { haupt: '#8fe3ff', neben: '#ffd08a', flucht: '#ffffff', fertig: '#7f9296', ziel: '#ffb35c' };
/** Zeichen für Karte und Kompass: Sechseck = Schildwerk, Raute = Nebenquest, Dreieck = Hafen, Kreis = sonst */
export function zeichen(c, art, x, y, r, farbe, voll = true) {
  const n = { haupt: 6, neben: 4, flucht: 3 }[art]; c.beginPath(); if (!n) c.arc(x, y, r * .72, 0, 7); else for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2 - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(w) * r, y + Math.sin(w) * r); } c.closePath();
  c.lineWidth = Math.max(1.5, r * .32); c.strokeStyle = '#05080acc'; c.stroke(); if (voll) { c.fillStyle = farbe; c.fill(); } else { c.fillStyle = '#05080acc'; c.fill(); c.strokeStyle = farbe; c.lineWidth = Math.max(1.5, r * .24); c.stroke(); }
}
export const artVon = (id, einsaetze) => { const l = einsaetze.filter(e => e.ort === id); return { art: l[0]?.art, fertig: !!l.length && l.every(e => e.zustand === 'fertig'), gesperrt: !!l.length && !l.some(e => e.zustand === 'offen') }; };

export function kompass(spiel) {
  const stil = document.createElement('style'), f = document.createElement('canvas'), c = f.getContext('2d'); stil.textContent = STIL; document.head.append(stil); f.id = 'k-band'; f.hidden = true; f.setAttribute('aria-hidden', 'true'); spiel.hud.append(f); f.addEventListener('pointerup', () => { if (spiel.geraet.touch) spiel.karteZeigen?.(); }); let zuletzt = '';
  return {
    aus() { if (!f.hidden) { f.hidden = true; zuletzt = ''; } },
    takt(raum, { entdeckt, ziel, wo, einsaetze }) {
      const { ich } = spiel, blick = -ich.drehung, stand = `${blick.toFixed(3)} ${ich.x | 0} ${ich.z | 0} ${ziel}`; f.hidden = false; if (stand === zuletzt) return; zuletzt = stand;
      const d = Math.min(2, devicePixelRatio || 1), b = f.clientWidth, h = f.clientHeight; if (f.width !== Math.round(b * d) || f.height !== Math.round(h * d)) { f.width = Math.round(b * d); f.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, b, h);
      const breit = 1.15, ab = w => Math.atan2(Math.sin(w - blick), Math.cos(w - blick)), X = a => b / 2 + a / breit * b / 2, sicht = a => Math.max(0, 1 - Math.abs(a) / breit) ** .6; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#000c'; c.shadowBlur = 5;
      for (let i = 0; i < 24; i++) { const a = ab(i * Math.PI / 12); if (Math.abs(a) > breit) continue; c.globalAlpha = sicht(a); const haupt = i % 6 === 0; if (haupt) { c.fillStyle = '#fff'; c.font = '600 19px system-ui,sans-serif'; c.fillText('NOSW'[i / 6], X(a), 12); } else { c.fillStyle = '#ffffff99'; c.fillRect(X(a) - 1, i % 3 ? 10 : 7, 2, i % 3 ? 5 : 10); } }
      const l = Object.keys(ORTE).filter(id => id === ziel || entdeckt.includes(id)).map(id => { const o = id === ziel && wo || [ORTE[id].x, 0, ORTE[id].z], dx = spanne(ich.x, o[0]), dz = spanne(ich.z, o[2]); return { id, weit: Math.hypot(dx, dz), a: ab(Math.atan2(dx, -dz)) }; }).filter(o => o.id === ziel || o.weit < 2600 && o.weit > 40).sort((p, q) => (p.id === ziel) - (q.id === ziel) || q.weit - p.weit);
      for (const o of l) { const z = o.id === ziel; if (Math.abs(o.a) > breit && !z) continue; const a = Math.max(-breit * .96, Math.min(breit * .96, o.a)), v = artVon(o.id, einsaetze); c.globalAlpha = z ? 1 : sicht(a) * .85; zeichen(c, v.art, X(a), 33, z ? 9 : 6.5, z ? FARBE.ziel : v.fertig ? FARBE.fertig : FARBE[v.art] || '#dfe8e6', !v.fertig); if (z) { c.fillStyle = '#ffd9a8'; c.font = '600 14px system-ui,sans-serif'; c.fillText(o.weit < 1000 ? Math.round(o.weit) + ' m' : (o.weit / 1000).toFixed(1).replace('.', ',') + ' km', Math.max(24, Math.min(b - 24, X(a))), 51); } }
      c.globalAlpha = 1;
    },
  };
}
