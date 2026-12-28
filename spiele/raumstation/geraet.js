// Erkennt beim Start, ob das Spiel auf Handy, Tablet oder Laptop läuft, und merkt, womit gerade gespielt wird.
//   art     'handy' | 'tablet' | 'laptop', steht nach dem Start fest und bestimmt Grafikstufe und Größe der Texturen
//   touch   Bedienung mit den Fingern (true) oder mit Tastatur und Maus (false). Wechselt mit, wenn jemand am Laptop auf den
//           Bildschirm tippt oder am Tablet eine Tastatur benutzt
// Zum Ausprobieren: index.html?version=handy, ?version=tablet oder ?version=laptop

/** u: was der Browser über das Gerät verrät. Reine Funktion, geprüft von werkzeug/raumstation/geraet.test.mjs */
export function erkenne(u) {
  const { agent = '', mobil = false, finger = 0, grob = false, maus = false, kurz = 9999 } = u;
  if (/iPhone|iPod/.test(agent)) return 'handy';
  if (/iPad/.test(agent) || /Macintosh/.test(agent) && finger > 1) return 'tablet';              // ein iPad gibt sich als Mac aus, Macs haben keinen Touchscreen
  if (/Android/.test(agent)) return mobil || /Mobile/.test(agent) ? 'handy' : 'tablet';
  if (mobil || /Windows Phone|\bMobile\b/.test(agent)) return 'handy';
  if (!/Windows|CrOS|Macintosh/.test(agent) && grob && finger > 0) return kurz < 600 ? 'handy' : 'tablet';   // Android mit „Desktopwebsite“ nennt sich nur Linux
  if (grob && !maus && finger > 0) return 'tablet';                                              // Windows-Tablet ohne Tastatur
  return 'laptop';                                                                               // auch Laptops mit Touchscreen
}

const passt = q => matchMedia(q).matches;
function lesen() {
  const wunsch = new URLSearchParams(location.search).get('version'); if (['handy', 'tablet', 'laptop'].includes(wunsch)) return wunsch;
  return erkenne({
    agent: navigator.userAgent, mobil: navigator.userAgentData?.mobile, finger: navigator.maxTouchPoints || 0, grob: passt('(pointer: coarse)'),
    maus: passt('(any-pointer: fine)') && passt('(any-hover: hover)'), kurz: Math.min(screen.width, screen.height),
  });
}

const art = lesen(), horcher = new Set();
export const GERAETE = {
  // schaerfe: höchste Pixeldichte, beginn: Auflösung am Anfang (die Automatik passt sie an), glaettung: Kantenglättung, feinheit: Texturen schräg von der Seite, leicht: kleinere Texturen
  handy: { name: 'Handy', schaerfe: 2, beginn: .72, glaettung: 2, feinheit: 4, leicht: true },
  tablet: { name: 'Tablet', schaerfe: 2, beginn: .8, glaettung: 4, feinheit: 4, leicht: true },
  laptop: { name: 'Laptop', schaerfe: 2, beginn: 1, glaettung: 4, feinheit: 8, leicht: false },
};
export const geraet = {
  art, ...GERAETE[art], touch: art !== 'laptop',
  /** fn(touch) bei jedem Wechsel der Bedienung */
  beiWechsel(fn) { horcher.add(fn); return () => horcher.delete(fn); },
};
function bedienung(touch) {
  if (geraet.touch === touch) return; geraet.touch = touch; zeigen(); horcher.forEach(f => f(touch));
}
function zeigen() { document.documentElement.classList.toggle('touch', geraet.touch); document.documentElement.dataset.geraet = art; }
zeigen();
addEventListener('pointerdown', e => bedienung(e.pointerType !== 'mouse'), true);
addEventListener('keydown', e => { if (/^(Key[WASDEGRQ]|Digit|Shift)/.test(e.code)) bedienung(false); }, true);
