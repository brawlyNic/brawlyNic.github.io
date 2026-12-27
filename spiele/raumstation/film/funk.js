// Vertonte Funksprüche und Logbücher außerhalb der Zwischenszenen. Aufnahmen: film/funk/, erzeugt von werkzeug/raumstation/stimmen.py --funk
const ORT = 'film/funk/';
/** Dateiname zu einer Zeile, genauso gerechnet in stimmen.py (FNV-1a über UTF-8) */
export function kennung(wer, text) { let h = 2166136261; for (const b of new TextEncoder().encode(`${wer}|${text}`)) h = Math.imul(h ^ b, 16777619) >>> 0; return `${wer}_${h.toString(16).padStart(8, '0')}`; }

/** spiel.stimme(wer, text) spielt die Zeile und liefert ihre Dauer in Sekunden, 0 ohne Aufnahme. text wie angezeigt, Schnipsel mit ' … ' verbunden. */
export async function sprecher(spiel) {
  const dauern = await fetch(ORT + 'dauer.json').then(a => a.ok ? a.json() : {}).catch(() => ({})), puffer = new Map(); let quelle = null, auftrag = 0;
  const lade = k => {
    if (!puffer.has(k)) { puffer.set(k, fetch(`${ORT}${k}.mp3`).then(a => a.arrayBuffer()).then(b => spiel.klang.ctx.decodeAudioData(b)).catch(() => { puffer.delete(k); return null; })); if (puffer.size > 12) puffer.delete(puffer.keys().next().value); }
    return puffer.get(k);
  };
  const stopp = () => { auftrag++; const q = quelle; quelle = null; if (!q) return; const c = spiel.klang.ctx; q.g.gain.setTargetAtTime(0, c.currentTime, .03); q.s.stop(c.currentTime + .2); };
  const stimme = (wer, text) => {
    const k = kennung(wer, text), d = dauern[k], { ctx: c, ausgang, hall } = spiel.klang; stopp(); if (!d || !c) return 0; const meiner = auftrag;
    lade(k).then(b => {
      if (!b || meiner !== auftrag) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = .85; s.connect(g); g.connect(ausgang);
      if (hall) { const n = c.createGain(); n.gain.value = wer === 'echo' || wer === 'okoye' || wer === 'rami' ? .3 : .1; g.connect(n).connect(hall); }
      s.onended = () => { if (quelle?.s === s) quelle = null; }; quelle = { s, g }; s.start();
    });
    return d;
  };
  /** Nächste Zeile schon laden, damit sie ohne Verzögerung einsetzt */
  stimme.bereit = (wer, text) => { const k = kennung(wer, text); if (dauern[k] && spiel.klang.ctx) lade(k); };
  stimme.stopp = stopp; return stimme;
}
